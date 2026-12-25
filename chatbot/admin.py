"""
admin.py — Portfolio Data API, Admin Auth & GitHub Commit-Back
==============================================================
Provides:
  GET  /api/portfolio        — Public endpoint returning live portfolio.json
  POST /api/admin/login      — Password login returning an HMAC-signed bearer token
  GET  /api/admin/portfolio  — Protected read of portfolio.json
  PUT  /api/admin/portfolio  — Protected save: updates local disk, regenerates
                               chatbot/data/experience.md & projects.md,
                               commits changes to GitHub via REST API, and
                               optionally triggers a background FAISS re-ingest.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import threading
import time
import uuid
from datetime import datetime, timezone
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Optional

from fastapi import APIRouter, BackgroundTasks, Depends, Header, HTTPException, Request
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
PORTFOLIO_PATH = DATA_DIR / "portfolio.json"
MESSAGES_PATH = DATA_DIR / "messages.json"
EXPERIENCE_MD_PATH = DATA_DIR / "experience.md"
PROJECTS_MD_PATH = DATA_DIR / "projects.md"

DEFAULT_GITHUB_REPO = "ayush1k/portfolio"
DEFAULT_GITHUB_BRANCH = "main"
TOKEN_TTL_SECONDS = 60 * 60 * 24  # 24 hours

router = APIRouter(tags=["Portfolio & Admin"])

# Simple in-memory rate limiting for /api/admin/login and /api/contact (per client IP)
_login_attempts: dict[str, list[float]] = {}
_contact_attempts: dict[str, list[float]] = {}
_login_lock = threading.Lock()
MAX_LOGIN_ATTEMPTS = 8
LOGIN_WINDOW_SECONDS = 300  # 5 minutes
MAX_CONTACT_ATTEMPTS = 5
CONTACT_WINDOW_SECONDS = 600  # 10 minutes


# ---------------------------------------------------------------------------
# Pydantic Models
# ---------------------------------------------------------------------------
class SocialLinks(BaseModel):
    linkedin: str = ""
    github: str = ""
    x: str = ""
    instagram: str = ""


class HeaderData(BaseModel):
    name: str
    title: str
    badges: list[str] = Field(default_factory=list)
    headline: str = ""
    skillsLine: str = ""
    email: str = ""
    phone: str = ""
    socials: SocialLinks = Field(default_factory=SocialLinks)


class AboutCard(BaseModel):
    title: str
    dotColor: str = "blue"
    colSpan: int = 1
    text: str


class AboutData(BaseModel):
    paragraphs: list[str] = Field(default_factory=list)
    cards: list[AboutCard] = Field(default_factory=list)


class ExperienceRole(BaseModel):
    title: str
    period: str
    location: str = ""
    bullets: list[str] = Field(default_factory=list)


class ExperienceItem(BaseModel):
    id: int | str
    company: str
    logo: Optional[str] = None
    roles: list[ExperienceRole] = Field(default_factory=list)


class ProjectItem(BaseModel):
    id: int | str
    title: str
    liveUrl: str = ""
    githubUrl: str = ""
    videoUrl: str = ""
    problem: str = ""
    architecture: str = ""
    outcome: str = ""
    technologies: list[str] = Field(default_factory=list)
    bullets: list[str] = Field(default_factory=list)


class SkillCategory(BaseModel):
    label: str
    color: str = "text-blue-500"
    skills: list[str] = Field(default_factory=list)


class EducationItem(BaseModel):
    id: int | str
    institution: str
    logo: Optional[str] = None
    degree: str
    period: str
    location: str = ""
    grade: str = ""
    highlights: list[str] = Field(default_factory=list)


class CertificateItem(BaseModel):
    id: int | str
    title: str
    issuer: str
    date: str
    credentialUrl: Optional[str] = ""
    skills: list[str] = Field(default_factory=list)


class PortfolioPayload(BaseModel):
    header: HeaderData
    about: AboutData
    experience: list[ExperienceItem] = Field(default_factory=list)
    projects: list[ProjectItem] = Field(default_factory=list)
    skills: list[SkillCategory] = Field(default_factory=list)
    education: list[EducationItem] = Field(default_factory=list)
    certificates: list[CertificateItem] = Field(default_factory=list)


class LoginRequest(BaseModel):
    password: str = Field(..., min_length=1, max_length=256)


class ContactSubmission(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: str = Field(..., min_length=3, max_length=200)
    message: str = Field(..., min_length=1, max_length=5000)
    website: str = Field(default="", max_length=200)  # honeypot anti-spam


class MessageUpdateRequest(BaseModel):
    read: bool


# ---------------------------------------------------------------------------
# Token Helpers (stdlib HMAC-SHA256, zero extra dependencies)
# ---------------------------------------------------------------------------
def _get_admin_secret() -> str:
    secret = os.getenv("ADMIN_SECRET", "").strip()
    if secret:
        return secret
    # Fallback derived from password so local dev still works cleanly
    pwd = os.getenv("ADMIN_PASSWORD", "").strip()
    if pwd:
        return hashlib.sha256(f"portfolio-admin::{pwd}".encode("utf-8")).hexdigest()
    return ""


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64url_decode(encoded: str) -> bytes:
    padding = "=" * (-len(encoded) % 4)
    return base64.urlsafe_b64decode(encoded + padding)


def create_token(ttl_seconds: int = TOKEN_TTL_SECONDS) -> str:
    secret = _get_admin_secret()
    if not secret:
        raise HTTPException(
            status_code=503,
            detail="Admin login is not configured on the server (set ADMIN_PASSWORD and ADMIN_SECRET).",
        )
    exp = int(time.time()) + ttl_seconds
    payload = _b64url_encode(json.dumps({"sub": "admin", "exp": exp}).encode("utf-8"))
    sig = hmac.new(secret.encode("utf-8"), payload.encode("ascii"), hashlib.sha256).digest()
    return f"{payload}.{_b64url_encode(sig)}"


def verify_admin_token(authorization: Optional[str] = Header(default=None)) -> bool:
    secret = _get_admin_secret()
    if not secret:
        raise HTTPException(
            status_code=503,
            detail="Admin authentication is not configured on the server.",
        )
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token.")

    token = authorization[7:].strip()
    parts = token.split(".")
    if len(parts) != 2:
        raise HTTPException(status_code=401, detail="Invalid token format.")

    payload_b64, sig_b64 = parts
    expected_sig = hmac.new(
        secret.encode("utf-8"), payload_b64.encode("ascii"), hashlib.sha256
    ).digest()
    if not hmac.compare_digest(_b64url_encode(expected_sig), sig_b64):
        raise HTTPException(status_code=401, detail="Invalid token signature.")

    try:
        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
    except Exception:
        raise HTTPException(status_code=401, detail="Malformed token payload.")

    if int(payload.get("exp", 0)) < int(time.time()):
        raise HTTPException(status_code=401, detail="Session expired. Please log in again.")

    return True


def _check_rate_limit(client_ip: str) -> None:
    now = time.time()
    with _login_lock:
        recent = [t for t in _login_attempts.get(client_ip, []) if now - t < LOGIN_WINDOW_SECONDS]
        if len(recent) >= MAX_LOGIN_ATTEMPTS:
            raise HTTPException(
                status_code=429,
                detail="Too many failed login attempts. Please try again in a few minutes.",
            )
        _login_attempts[client_ip] = recent


def _record_failed_attempt(client_ip: str) -> None:
    now = time.time()
    with _login_lock:
        recent = [t for t in _login_attempts.get(client_ip, []) if now - t < LOGIN_WINDOW_SECONDS]
        recent.append(now)
        _login_attempts[client_ip] = recent


def _clear_attempts(client_ip: str) -> None:
    with _login_lock:
        _login_attempts.pop(client_ip, None)


def _check_contact_rate_limit(client_ip: str) -> None:
    now = time.time()
    with _login_lock:
        recent = [t for t in _contact_attempts.get(client_ip, []) if now - t < CONTACT_WINDOW_SECONDS]
        if len(recent) >= MAX_CONTACT_ATTEMPTS:
            raise HTTPException(
                status_code=429,
                detail="Too many messages sent recently. Please try again later.",
            )
        recent.append(now)
        _contact_attempts[client_ip] = recent


def _load_messages() -> list[dict[str, Any]]:
    if not MESSAGES_PATH.is_file():
        return []
    try:
        data = json.loads(MESSAGES_PATH.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except Exception:
        return []


def _save_messages(messages: list[dict[str, Any]], commit_message: str) -> dict[str, Any]:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(messages, indent=2, ensure_ascii=False) + "\n"
    MESSAGES_PATH.write_text(serialized, encoding="utf-8")

    persist_env = os.getenv("PERSIST_MESSAGES_TO_GITHUB", "true").strip().lower()
    if persist_env in {"0", "false", "no"}:
        return {"committed": False, "reason": "PERSIST_MESSAGES_TO_GITHUB disabled"}

    if not os.getenv("GITHUB_TOKEN", "").strip():
        return {"committed": False, "reason": "GITHUB_TOKEN not set"}

    try:
        return commit_file_to_github("chatbot/data/messages.json", serialized, commit_message)
    except Exception as exc:
        print(f"[WARN] Failed to commit messages.json to GitHub: {exc}")
        return {"committed": False, "error": str(exc)}


# ---------------------------------------------------------------------------
# Portfolio Storage & RAG Markdown Regeneration
# ---------------------------------------------------------------------------
def load_portfolio_data() -> dict[str, Any]:
    if not PORTFOLIO_PATH.is_file():
        raise HTTPException(status_code=404, detail="portfolio.json not found.")
    return json.loads(PORTFOLIO_PATH.read_text(encoding="utf-8"))


def render_experience_md(data: dict[str, Any]) -> str:
    lines = ["# Experience", ""]
    for entry in data.get("experience", []):
        company = entry.get("company", "").strip()
        if not company:
            continue
        for role in entry.get("roles", []):
            title = role.get("title", "").strip()
            period = role.get("period", "").strip()
            location = role.get("location", "").strip()
            heading = f"## {title} — {company}" if title else f"## {company}"
            lines.append(heading)
            meta = " | ".join(part for part in [period, location] if part)
            if meta:
                lines.append(f"*{meta}*")
            lines.append("")
            for bullet in role.get("bullets", []):
                if bullet.strip():
                    lines.append(f"- {bullet.strip()}")
            lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def render_projects_md(data: dict[str, Any]) -> str:
    lines = ["# Projects", ""]
    for proj in data.get("projects", []):
        title = proj.get("title", "").strip()
        if not title:
            continue
        lines.append(f"## {title}")
        techs = [t.strip() for t in proj.get("technologies", []) if t.strip()]
        if techs:
            lines.append(f"* **Tech Stack:** {', '.join(techs)}")
        links = []
        if proj.get("liveUrl", "").strip():
            links.append(f"[Live]({proj['liveUrl'].strip()})")
        if proj.get("githubUrl", "").strip():
            links.append(f"[GitHub]({proj['githubUrl'].strip()})")
        if proj.get("videoUrl", "").strip():
            links.append(f"[Demo]({proj['videoUrl'].strip()})")
        if links:
            lines.append(f"* **Links:** {' | '.join(links)}")
        if proj.get("problem", "").strip():
            lines.append(f"* **Problem:** {proj['problem'].strip()}")
        if proj.get("architecture", "").strip():
            lines.append(f"* **Architecture:** {proj['architecture'].strip()}")
        if proj.get("outcome", "").strip():
            lines.append(f"* **Outcome:** {proj['outcome'].strip()}")
        for bullet in proj.get("bullets", []):
            if bullet.strip():
                lines.append(f"- {bullet.strip()}")
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


# ---------------------------------------------------------------------------
# GitHub Contents REST API Sync
# ---------------------------------------------------------------------------
def _github_request(method: str, url: str, token: str, payload: Optional[dict] = None) -> dict:
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "ayush-portfolio-admin",
    }
    body = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        body = json.dumps(payload).encode("utf-8")

    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def commit_file_to_github(repo_path: str, content: str, message: str) -> dict[str, Any]:
    token = os.getenv("GITHUB_TOKEN", "").strip()
    repo = os.getenv("GITHUB_REPO", DEFAULT_GITHUB_REPO).strip()
    branch = os.getenv("GITHUB_BRANCH", DEFAULT_GITHUB_BRANCH).strip()

    if not token:
        return {"committed": False, "reason": "GITHUB_TOKEN not set; saved locally only."}

    api_url = f"https://api.github.com/repos/{repo}/contents/{repo_path}"
    existing_sha = None
    try:
        meta = _github_request("GET", f"{api_url}?ref={branch}", token)
        existing_sha = meta.get("sha")
    except urllib.error.HTTPError as e:
        if e.code != 404:
            raise RuntimeError(f"GitHub GET failed for {repo_path} ({e.code}): {e.read().decode('utf-8', 'ignore')}")

    payload: dict[str, Any] = {
        "message": message,
        "content": base64.b64encode(content.encode("utf-8")).decode("ascii"),
        "branch": branch,
    }
    if existing_sha:
        payload["sha"] = existing_sha

    result = _github_request("PUT", api_url, token, payload)
    commit_info = result.get("commit", {})
    return {
        "committed": True,
        "path": repo_path,
        "sha": commit_info.get("sha", "")[:7],
        "url": commit_info.get("html_url", ""),
    }


def _reingest_in_background() -> None:
    if not (os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")):
        return
    try:
        import ingest  # type: ignore

        ingest.main()
    except Exception as exc:
        print(f"[WARN] Background RAG re-ingest failed: {exc}")


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@router.get("/api/portfolio")
def get_public_portfolio():
    """Public endpoint consumed by the React portfolio UI."""
    return load_portfolio_data()


@router.post("/api/admin/login")
def admin_login(request_body: LoginRequest, request: Request):
    """Authenticate with ADMIN_PASSWORD and return a signed bearer token."""
    client_ip = request.client.host if request.client else "unknown"
    _check_rate_limit(client_ip)

    configured_password = os.getenv("ADMIN_PASSWORD", "").strip()
    if not configured_password:
        raise HTTPException(
            status_code=503,
            detail="Admin login is not configured on the server (set ADMIN_PASSWORD).",
        )

    if not hmac.compare_digest(request_body.password, configured_password):
        _record_failed_attempt(client_ip)
        raise HTTPException(status_code=401, detail="Invalid password.")

    _clear_attempts(client_ip)
    token = create_token()
    return {"token": token, "expires_in": TOKEN_TTL_SECONDS}


@router.get("/api/admin/portfolio")
def get_admin_portfolio(_: bool = Depends(verify_admin_token)):
    """Protected endpoint returning portfolio.json plus sync configuration status."""
    return {
        "data": load_portfolio_data(),
        "github_configured": bool(os.getenv("GITHUB_TOKEN", "").strip()),
        "repo": os.getenv("GITHUB_REPO", DEFAULT_GITHUB_REPO),
        "branch": os.getenv("GITHUB_BRANCH", DEFAULT_GITHUB_BRANCH),
    }


@router.put("/api/admin/portfolio")
def save_admin_portfolio(
    payload: PortfolioPayload,
    background_tasks: BackgroundTasks,
    _: bool = Depends(verify_admin_token),
):
    """
    Validate and save portfolio data:
      1. Writes chatbot/data/portfolio.json locally for immediate updates.
      2. Regenerates chatbot/data/experience.md and chatbot/data/projects.md.
      3. Commits all three files to GitHub when GITHUB_TOKEN is configured.
      4. Schedules a background FAISS re-ingest if GEMINI_API_KEY is available.
    """
    data = payload.model_dump()
    portfolio_json_str = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
    experience_md_str = render_experience_md(data)
    projects_md_str = render_projects_md(data)

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    PORTFOLIO_PATH.write_text(portfolio_json_str, encoding="utf-8")
    EXPERIENCE_MD_PATH.write_text(experience_md_str, encoding="utf-8")
    PROJECTS_MD_PATH.write_text(projects_md_str, encoding="utf-8")

    commits = []
    commit_errors = []
    if os.getenv("GITHUB_TOKEN", "").strip():
        targets = [
            ("chatbot/data/portfolio.json", portfolio_json_str, "chore(admin): update portfolio.json"),
            ("chatbot/data/experience.md", experience_md_str, "chore(admin): sync experience.md for RAG"),
            ("chatbot/data/projects.md", projects_md_str, "chore(admin): sync projects.md for RAG"),
        ]
        for repo_path, content, msg in targets:
            try:
                res = commit_file_to_github(repo_path, content, msg)
                commits.append(res)
            except Exception as exc:
                commit_errors.append({"path": repo_path, "error": str(exc)})
        github_status = "partial" if commit_errors and commits else ("error" if commit_errors else "committed")
    else:
        github_status = "skipped_no_token"

    rag_reingest_scheduled = bool(os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY"))
    if rag_reingest_scheduled:
        background_tasks.add_task(_reingest_in_background)

    return {
        "status": "saved",
        "github_status": github_status,
        "commits": commits,
        "commit_errors": commit_errors,
        "rag_reingest_scheduled": rag_reingest_scheduled,
    }


@router.post("/api/contact")
def submit_contact_message(submission: ContactSubmission, request: Request):
    """Public endpoint to receive messages from the portfolio contact form."""
    # Silently accept honeypot bot submissions without storing
    if submission.website.strip():
        return {"status": "sent"}

    email = submission.email.strip()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    client_ip = request.client.host if request.client else "unknown"
    _check_contact_rate_limit(client_ip)

    messages = _load_messages()
    entry = {
        "id": uuid.uuid4().hex[:12],
        "name": submission.name.strip(),
        "email": email,
        "message": submission.message.strip(),
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "read": False,
    }
    messages.insert(0, entry)
    sync_result = _save_messages(messages, f"chore(messages): new message from {entry['name']}")
    return {"status": "sent", "id": entry["id"], "github_synced": bool(sync_result.get("committed"))}


@router.get("/api/admin/messages")
def get_admin_messages(_: bool = Depends(verify_admin_token)):
    """Protected endpoint returning all submitted contact messages (newest first)."""
    messages = _load_messages()
    unread = sum(1 for m in messages if not m.get("read"))
    return {"messages": messages, "total": len(messages), "unread": unread}


@router.patch("/api/admin/messages/{msg_id}")
def update_admin_message(
    msg_id: str,
    body: MessageUpdateRequest,
    _: bool = Depends(verify_admin_token),
):
    """Mark a message as read or unread."""
    messages = _load_messages()
    found = None
    for m in messages:
        if m.get("id") == msg_id:
            m["read"] = body.read
            found = m
            break
    if not found:
        raise HTTPException(status_code=404, detail="Message not found.")

    state_label = "read" if body.read else "unread"
    sync_result = _save_messages(messages, f"chore(messages): mark message {msg_id} {state_label}")
    return {"message": found, "github_synced": bool(sync_result.get("committed"))}


@router.delete("/api/admin/messages/{msg_id}")
def delete_admin_message(msg_id: str, _: bool = Depends(verify_admin_token)):
    """Delete a contact message by ID."""
    messages = _load_messages()
    remaining = [m for m in messages if m.get("id") != msg_id]
    if len(remaining) == len(messages):
        raise HTTPException(status_code=404, detail="Message not found.")

    sync_result = _save_messages(remaining, f"chore(messages): delete message {msg_id}")
    return {"status": "deleted", "id": msg_id, "github_synced": bool(sync_result.get("committed"))}

import React, { useContext, useEffect, useState } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { PortfolioContext } from '../context/PortfolioContext';
import { getBackendUrl } from './ChatbotPage';
import { LOGO_OPTIONS } from '../utils/logoMap';

const TOKEN_STORAGE_KEY = 'portfolio_admin_token';

const TABS = [
  { id: 'header', label: 'Header' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'certificates', label: 'Certificates' },
];

const DOT_COLOR_OPTIONS = ['blue', 'orange', 'emerald', 'violet', 'cyan', 'pink'];
const SKILL_COLOR_OPTIONS = [
  { value: 'text-blue-500', label: 'Blue' },
  { value: 'text-emerald-500', label: 'Emerald' },
  { value: 'text-violet-500', label: 'Violet' },
  { value: 'text-orange-500', label: 'Orange' },
  { value: 'text-cyan-500', label: 'Cyan' },
  { value: 'text-pink-500', label: 'Pink' },
];

const nextId = (items) => {
  const numericIds = (items || []).map((x) => Number(x.id)).filter((n) => !Number.isNaN(n));
  return numericIds.length ? Math.max(...numericIds) + 1 : 1;
};

const moveItem = (arr, index, delta) => {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
};

const linesToArray = (value) =>
  value
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

const commaToArray = (value) =>
  value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export default function AdminPage({ onExit }) {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { refreshPortfolio } = useContext(PortfolioContext);

  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [draft, setDraft] = useState(null);
  const [activeTab, setActiveTab] = useState('header');
  const [githubConfigured, setGithubConfigured] = useState(false);
  const [repoInfo, setRepoInfo] = useState('');
  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(null);

  const isDark = theme === 'dark';
  const pageBg = isDark ? 'bg-[#0f0f0e] text-[#e8e6e1]' : 'bg-gray-100 text-gray-900';
  const cardBg = isDark ? 'bg-[#1a1a18] border-[#2a2a28]' : 'bg-white border-gray-200';
  const subCardBg = isDark ? 'bg-[#242420]/60 border-[#2a2a28]' : 'bg-gray-50 border-gray-200';
  const inputCls = isDark
    ? 'w-full rounded-lg border border-[#32322e] bg-[#141412] px-3 py-2 text-xs text-[#e8e6e1] placeholder-[#6b665c] focus:outline-none focus:border-orange-500/60'
    : 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#179cf0]';
  const labelCls = `block text-[11px] font-semibold mb-1 ${isDark ? 'text-[#c8c4bc]' : 'text-gray-700'}`;
  const mutedCls = isDark ? 'text-[#857f72]' : 'text-gray-500';
  const primaryBtn = isDark
    ? 'bg-orange-500 hover:bg-orange-600 text-white'
    : 'bg-[#179cf0] hover:bg-[#0f7fd4] text-white';
  const ghostBtn = isDark
    ? 'border border-[#32322e] text-[#c8c4bc] hover:bg-[#242420]'
    : 'border border-gray-300 text-gray-700 hover:bg-gray-100';

  const loadAdminPortfolio = async (activeToken) => {
    setLoadingData(true);
    setSaveFeedback(null);
    try {
      const res = await fetch(`${getBackendUrl()}/api/admin/portfolio`, {
        headers: { Authorization: `Bearer ${activeToken}` },
        cache: 'no-store',
      });
      if (res.status === 401) {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken('');
        setDraft(null);
        setLoginError('Session expired. Please log in again.');
        return;
      }
      if (!res.ok) {
        throw new Error(`Failed to load portfolio (${res.status})`);
      }
      const payload = await res.json();
      setDraft(payload.data);
      setGithubConfigured(Boolean(payload.github_configured));
      setRepoInfo(`${payload.repo} (${payload.branch})`);
    } catch (err) {
      setSaveFeedback({ type: 'error', message: err.message });
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadAdminPortfolio(token);
    }
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch(`${getBackendUrl()}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || `Login failed (${res.status})`);
      }
      sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setToken(data.token);
      setPassword('');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setDraft(null);
    setSaveFeedback(null);
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    setSaveFeedback(null);
    try {
      const res = await fetch(`${getBackendUrl()}/api/admin/portfolio`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(draft),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        handleLogout();
        setLoginError('Session expired. Please log in again.');
        return;
      }
      if (!res.ok) {
        throw new Error(data.detail || `Save failed (${res.status})`);
      }
      await refreshPortfolio();

      if (data.github_status === 'committed') {
        const shas = (data.commits || []).map((c) => `${c.path} (${c.sha})`).join(', ');
        setSaveFeedback({
          type: 'success',
          message: `Saved live & committed to GitHub: ${shas}.${data.rag_reingest_scheduled ? ' RAG re-index scheduled.' : ''}`,
        });
      } else if (data.github_status === 'skipped_no_token') {
        setSaveFeedback({
          type: 'warning',
          message: `Saved locally & live! GITHUB_TOKEN is not set, so changes were not committed to GitHub.${data.rag_reingest_scheduled ? ' RAG re-index scheduled.' : ''}`,
        });
      } else {
        const errs = (data.commit_errors || []).map((e) => `${e.path}: ${e.error}`).join('; ');
        setSaveFeedback({
          type: 'warning',
          message: `Saved locally & live, but GitHub sync reported issues: ${errs}`,
        });
      }
    } catch (err) {
      setSaveFeedback({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const updateSection = (section, value) => {
    setDraft((prev) => ({ ...prev, [section]: value }));
  };

  // ── Login view ──
  if (!token) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${pageBg}`}>
        <div className={`w-full max-w-sm border rounded-2xl p-6 shadow-xl ${cardBg}`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-base font-bold">Portfolio Admin</h1>
              <p className={`text-xs mt-0.5 ${mutedCls}`}>Master login to edit &amp; sync to GitHub</p>
            </div>
            <button type="button" onClick={toggleTheme} className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer ${ghostBtn}`}>
              {isDark ? 'Light' : 'Dark'}
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className={labelCls}>Master Password</label>
              <input
                type="password"
                className={inputCls}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter ADMIN_PASSWORD"
                autoFocus
                required
              />
            </div>

            {loginError && (
              <div className="text-xs px-3 py-2 rounded-lg border border-red-500/40 bg-red-500/10 text-red-400">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className={`w-full py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${primaryBtn}`}
            >
              {loggingIn ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <button
            type="button"
            onClick={onExit}
            className={`w-full mt-3 py-2 rounded-lg text-xs font-medium cursor-pointer ${ghostBtn}`}
          >
            Back to Portfolio
          </button>
        </div>
      </div>
    );
  }

  // ── Editor view ──
  return (
    <div className={`min-h-screen py-6 px-3 sm:px-6 ${pageBg}`}>
      <div className={`max-w-5xl mx-auto border rounded-2xl shadow-2xl overflow-hidden ${cardBg}`}>
        {/* Top bar */}
        <div className={`flex flex-wrap items-center justify-between gap-3 p-4 border-b ${isDark ? 'border-[#2a2a28]' : 'border-gray-200'}`}>
          <div>
            <h1 className="text-base font-bold">Portfolio Master Panel</h1>
            <p className={`text-[11px] mt-0.5 ${mutedCls}`}>
              {githubConfigured
                ? `GitHub sync active · ${repoInfo} · auto-syncs experience.md & projects.md`
                : 'Local save mode (set GITHUB_TOKEN on Render to enable auto-commit to GitHub)'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={toggleTheme} className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${ghostBtn}`}>
              {isDark ? 'Light' : 'Dark'}
            </button>
            <button type="button" onClick={onExit} className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${ghostBtn}`}>
              View Site
            </button>
            <button type="button" onClick={handleLogout} className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${ghostBtn}`}>
              Logout
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !draft}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-60 ${primaryBtn}`}
            >
              {saving ? 'Saving...' : 'Save & Sync'}
            </button>
          </div>
        </div>

        {/* Save feedback */}
        {saveFeedback && (
          <div
            className={`mx-4 mt-4 px-3 py-2.5 rounded-lg border text-xs ${
              saveFeedback.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                : saveFeedback.type === 'warning'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-500'
                  : 'border-red-500/40 bg-red-500/10 text-red-400'
            }`}
          >
            {saveFeedback.message}
          </div>
        )}

        {/* Tabs */}
        <div className={`flex flex-wrap gap-1.5 p-4 border-b ${isDark ? 'border-[#2a2a28]' : 'border-gray-200'}`}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                activeTab === tab.id ? primaryBtn : ghostBtn
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="p-4 sm:p-5 space-y-4">
          {loadingData || !draft ? (
            <p className={`text-xs ${mutedCls}`}>Loading portfolio data...</p>
          ) : (
            <>
              {/* HEADER */}
              {activeTab === 'header' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Full Name</label>
                    <input
                      className={inputCls}
                      value={draft.header.name || ''}
                      onChange={(e) => updateSection('header', { ...draft.header, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Role Title</label>
                    <input
                      className={inputCls}
                      value={draft.header.title || ''}
                      onChange={(e) => updateSection('header', { ...draft.header, title: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelCls}>Headline / Tagline</label>
                    <textarea
                      rows={3}
                      className={inputCls}
                      value={draft.header.headline || ''}
                      onChange={(e) => updateSection('header', { ...draft.header, headline: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelCls}>Skills Accent Line</label>
                    <input
                      className={inputCls}
                      value={draft.header.skillsLine || ''}
                      onChange={(e) => updateSection('header', { ...draft.header, skillsLine: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Status Badges (comma-separated)</label>
                    <input
                      className={inputCls}
                      value={(draft.header.badges || []).join(', ')}
                      onChange={(e) => updateSection('header', { ...draft.header, badges: commaToArray(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Email</label>
                    <input
                      className={inputCls}
                      value={draft.header.email || ''}
                      onChange={(e) => updateSection('header', { ...draft.header, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Phone</label>
                    <input
                      className={inputCls}
                      value={draft.header.phone || ''}
                      onChange={(e) => updateSection('header', { ...draft.header, phone: e.target.value })}
                    />
                  </div>
                  {['linkedin', 'github', 'x', 'instagram'].map((net) => (
                    <div key={net}>
                      <label className={labelCls}>{net.toUpperCase()} URL</label>
                      <input
                        className={inputCls}
                        value={draft.header.socials?.[net] || ''}
                        onChange={(e) =>
                          updateSection('header', {
                            ...draft.header,
                            socials: { ...(draft.header.socials || {}), [net]: e.target.value },
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* ABOUT */}
              {activeTab === 'about' && (
                <div className="space-y-5">
                  <div className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-bold uppercase tracking-wider">Banner Paragraphs (supports **bold**)</h2>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection('about', {
                            ...draft.about,
                            paragraphs: [...(draft.about.paragraphs || []), ''],
                          })
                        }
                        className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${ghostBtn}`}
                      >
                        + Add Paragraph
                      </button>
                    </div>
                    {(draft.about.paragraphs || []).map((p, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between items-center">
                          <span className={`text-[10px] ${mutedCls}`}>Paragraph {i + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateSection('about', {
                                ...draft.about,
                                paragraphs: draft.about.paragraphs.filter((_, idx) => idx !== i),
                              })
                            }
                            className="text-[10px] text-red-400 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                        <textarea
                          rows={3}
                          className={inputCls}
                          value={p}
                          onChange={(e) => {
                            const next = [...draft.about.paragraphs];
                            next[i] = e.target.value;
                            updateSection('about', { ...draft.about, paragraphs: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-bold uppercase tracking-wider">Bento Cards</h2>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection('about', {
                            ...draft.about,
                            cards: [
                              ...(draft.about.cards || []),
                              { title: 'New Card', dotColor: 'blue', colSpan: 1, text: '' },
                            ],
                          })
                        }
                        className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${ghostBtn}`}
                      >
                        + Add Card
                      </button>
                    </div>
                    {(draft.about.cards || []).map((card, i) => (
                      <div key={i} className={`p-3.5 rounded-xl border space-y-2 ${subCardBg}`}>
                        <div className="flex flex-wrap gap-2 items-center justify-between">
                          <span className={`text-[11px] font-semibold ${mutedCls}`}>Card {i + 1}</span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateSection('about', { ...draft.about, cards: moveItem(draft.about.cards, i, -1) })}
                              className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              onClick={() => updateSection('about', { ...draft.about, cards: moveItem(draft.about.cards, i, 1) })}
                              className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateSection('about', {
                                  ...draft.about,
                                  cards: draft.about.cards.filter((_, idx) => idx !== i),
                                })
                              }
                              className="px-2 py-0.5 rounded text-[10px] text-red-400 border border-red-500/30 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          <input
                            className={inputCls}
                            placeholder="Title"
                            value={card.title}
                            onChange={(e) => {
                              const next = [...draft.about.cards];
                              next[i] = { ...card, title: e.target.value };
                              updateSection('about', { ...draft.about, cards: next });
                            }}
                          />
                          <select
                            className={inputCls}
                            value={card.dotColor}
                            onChange={(e) => {
                              const next = [...draft.about.cards];
                              next[i] = { ...card, dotColor: e.target.value };
                              updateSection('about', { ...draft.about, cards: next });
                            }}
                          >
                            {DOT_COLOR_OPTIONS.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                          <select
                            className={inputCls}
                            value={card.colSpan}
                            onChange={(e) => {
                              const next = [...draft.about.cards];
                              next[i] = { ...card, colSpan: Number(e.target.value) };
                              updateSection('about', { ...draft.about, cards: next });
                            }}
                          >
                            <option value={1}>Width: 1 col</option>
                            <option value={2}>Width: 2 cols</option>
                            <option value={3}>Width: Full (3 cols)</option>
                          </select>
                        </div>
                        <textarea
                          rows={2}
                          className={inputCls}
                          placeholder="Card text (supports **bold**)"
                          value={card.text}
                          onChange={(e) => {
                            const next = [...draft.about.cards];
                            next[i] = { ...card, text: e.target.value };
                            updateSection('about', { ...draft.about, cards: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* EXPERIENCE */}
              {activeTab === 'experience' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        updateSection('experience', [
                          {
                            id: nextId(draft.experience),
                            company: 'New Company',
                            logo: null,
                            roles: [{ title: 'Role Title', period: '', location: '', bullets: [''] }],
                          },
                          ...draft.experience,
                        ])
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${primaryBtn}`}
                    >
                      + Add Experience
                    </button>
                  </div>

                  {draft.experience.map((entry, idx) => (
                    <div key={entry.id} className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <span className="text-xs font-bold">{entry.company || 'Untitled'}</span>
                        <div className="flex gap-1.5">
                          <button type="button" onClick={() => updateSection('experience', moveItem(draft.experience, idx, -1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↑</button>
                          <button type="button" onClick={() => updateSection('experience', moveItem(draft.experience, idx, 1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↓</button>
                          <button
                            type="button"
                            onClick={() => updateSection('experience', draft.experience.filter((_, i) => i !== idx))}
                            className="px-2 py-0.5 rounded text-[10px] text-red-400 border border-red-500/30 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>Company / Organization</label>
                          <input
                            className={inputCls}
                            value={entry.company}
                            onChange={(e) => {
                              const next = [...draft.experience];
                              next[idx] = { ...entry, company: e.target.value };
                              updateSection('experience', next);
                            }}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Logo</label>
                          <select
                            className={inputCls}
                            value={entry.logo || ''}
                            onChange={(e) => {
                              const next = [...draft.experience];
                              next[idx] = { ...entry, logo: e.target.value || null };
                              updateSection('experience', next);
                            }}
                          >
                            {LOGO_OPTIONS.map((opt) => (
                              <option key={opt.value || 'none'} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {(entry.roles || []).map((role, rIdx) => (
                          <div key={rIdx} className={`p-3 rounded-lg border space-y-2 ${isDark ? 'border-[#32322e] bg-[#1a1a18]' : 'border-gray-200 bg-white'}`}>
                            <div className="flex justify-between items-center">
                              <span className={`text-[10px] font-semibold uppercase ${mutedCls}`}>Role {rIdx + 1}</span>
                              {entry.roles.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = [...draft.experience];
                                    next[idx] = {
                                      ...entry,
                                      roles: entry.roles.filter((_, i) => i !== rIdx),
                                    };
                                    updateSection('experience', next);
                                  }}
                                  className="text-[10px] text-red-400 cursor-pointer"
                                >
                                  Remove Role
                                </button>
                              )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                              <input
                                className={inputCls}
                                placeholder="Role title"
                                value={role.title}
                                onChange={(e) => {
                                  const next = [...draft.experience];
                                  const roles = [...entry.roles];
                                  roles[rIdx] = { ...role, title: e.target.value };
                                  next[idx] = { ...entry, roles };
                                  updateSection('experience', next);
                                }}
                              />
                              <input
                                className={inputCls}
                                placeholder="Period (e.g. Jan 2026 - Present)"
                                value={role.period}
                                onChange={(e) => {
                                  const next = [...draft.experience];
                                  const roles = [...entry.roles];
                                  roles[rIdx] = { ...role, period: e.target.value };
                                  next[idx] = { ...entry, roles };
                                  updateSection('experience', next);
                                }}
                              />
                              <input
                                className={inputCls}
                                placeholder="Location"
                                value={role.location || ''}
                                onChange={(e) => {
                                  const next = [...draft.experience];
                                  const roles = [...entry.roles];
                                  roles[rIdx] = { ...role, location: e.target.value };
                                  next[idx] = { ...entry, roles };
                                  updateSection('experience', next);
                                }}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Bullet Points (one per line)</label>
                              <textarea
                                rows={4}
                                className={inputCls}
                                value={(role.bullets || []).join('\n')}
                                onChange={(e) => {
                                  const next = [...draft.experience];
                                  const roles = [...entry.roles];
                                  roles[rIdx] = { ...role, bullets: linesToArray(e.target.value) };
                                  next[idx] = { ...entry, roles };
                                  updateSection('experience', next);
                                }}
                              />
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...draft.experience];
                            next[idx] = {
                              ...entry,
                              roles: [...(entry.roles || []), { title: '', period: '', location: '', bullets: [] }],
                            };
                            updateSection('experience', next);
                          }}
                          className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${ghostBtn}`}
                        >
                          + Add Role at {entry.company}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        updateSection('projects', [
                          {
                            id: nextId(draft.projects),
                            title: 'New Project',
                            liveUrl: '',
                            githubUrl: '',
                            videoUrl: '',
                            problem: '',
                            architecture: '',
                            outcome: '',
                            technologies: [],
                          },
                          ...draft.projects,
                        ])
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${primaryBtn}`}
                    >
                      + Add Project
                    </button>
                  </div>

                  {draft.projects.map((proj, idx) => (
                    <div key={proj.id} className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <span className="text-xs font-bold">{proj.title || 'Untitled Project'}</span>
                        <div className="flex gap-1.5">
                          <button type="button" onClick={() => updateSection('projects', moveItem(draft.projects, idx, -1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↑</button>
                          <button type="button" onClick={() => updateSection('projects', moveItem(draft.projects, idx, 1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↓</button>
                          <button
                            type="button"
                            onClick={() => updateSection('projects', draft.projects.filter((_, i) => i !== idx))}
                            className="px-2 py-0.5 rounded text-[10px] text-red-400 border border-red-500/30 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="md:col-span-2">
                          <label className={labelCls}>Title</label>
                          <input
                            className={inputCls}
                            value={proj.title}
                            onChange={(e) => {
                              const next = [...draft.projects];
                              next[idx] = { ...proj, title: e.target.value };
                              updateSection('projects', next);
                            }}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>GitHub URL</label>
                          <input
                            className={inputCls}
                            value={proj.githubUrl || ''}
                            onChange={(e) => {
                              const next = [...draft.projects];
                              next[idx] = { ...proj, githubUrl: e.target.value };
                              updateSection('projects', next);
                            }}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Live URL</label>
                          <input
                            className={inputCls}
                            value={proj.liveUrl || ''}
                            onChange={(e) => {
                              const next = [...draft.projects];
                              next[idx] = { ...proj, liveUrl: e.target.value };
                              updateSection('projects', next);
                            }}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Demo Video URL</label>
                          <input
                            className={inputCls}
                            value={proj.videoUrl || ''}
                            onChange={(e) => {
                              const next = [...draft.projects];
                              next[idx] = { ...proj, videoUrl: e.target.value };
                              updateSection('projects', next);
                            }}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Technologies (comma-separated)</label>
                          <input
                            className={inputCls}
                            value={(proj.technologies || []).join(', ')}
                            onChange={(e) => {
                              const next = [...draft.projects];
                              next[idx] = { ...proj, technologies: commaToArray(e.target.value) };
                              updateSection('projects', next);
                            }}
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className={labelCls}>Problem</label>
                          <textarea
                            rows={2}
                            className={inputCls}
                            value={proj.problem || ''}
                            onChange={(e) => {
                              const next = [...draft.projects];
                              next[idx] = { ...proj, problem: e.target.value };
                              updateSection('projects', next);
                            }}
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className={labelCls}>Architecture</label>
                          <textarea
                            rows={2}
                            className={inputCls}
                            value={proj.architecture || ''}
                            onChange={(e) => {
                              const next = [...draft.projects];
                              next[idx] = { ...proj, architecture: e.target.value };
                              updateSection('projects', next);
                            }}
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className={labelCls}>Outcome</label>
                          <textarea
                            rows={2}
                            className={inputCls}
                            value={proj.outcome || ''}
                            onChange={(e) => {
                              const next = [...draft.projects];
                              next[idx] = { ...proj, outcome: e.target.value };
                              updateSection('projects', next);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SKILLS */}
              {activeTab === 'skills' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        updateSection('skills', [
                          ...draft.skills,
                          { label: 'New Category', color: 'text-blue-500', skills: [] },
                        ])
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${primaryBtn}`}
                    >
                      + Add Category
                    </button>
                  </div>

                  {draft.skills.map((cat, idx) => (
                    <div key={idx} className={`p-4 rounded-xl border space-y-2 ${subCardBg}`}>
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-xs font-bold">{cat.label}</span>
                        <div className="flex gap-1.5">
                          <button type="button" onClick={() => updateSection('skills', moveItem(draft.skills, idx, -1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↑</button>
                          <button type="button" onClick={() => updateSection('skills', moveItem(draft.skills, idx, 1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↓</button>
                          <button
                            type="button"
                            onClick={() => updateSection('skills', draft.skills.filter((_, i) => i !== idx))}
                            className="px-2 py-0.5 rounded text-[10px] text-red-400 border border-red-500/30 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <input
                          className={inputCls}
                          placeholder="Category label"
                          value={cat.label}
                          onChange={(e) => {
                            const next = [...draft.skills];
                            next[idx] = { ...cat, label: e.target.value };
                            updateSection('skills', next);
                          }}
                        />
                        <select
                          className={inputCls}
                          value={cat.color || 'text-blue-500'}
                          onChange={(e) => {
                            const next = [...draft.skills];
                            next[idx] = { ...cat, color: e.target.value };
                            updateSection('skills', next);
                          }}
                        >
                          {SKILL_COLOR_OPTIONS.map((c) => (
                            <option key={c.value} value={c.value}>{c.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Skills (comma-separated)</label>
                        <textarea
                          rows={2}
                          className={inputCls}
                          value={(cat.skills || []).join(', ')}
                          onChange={(e) => {
                            const next = [...draft.skills];
                            next[idx] = { ...cat, skills: commaToArray(e.target.value) };
                            updateSection('skills', next);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* EDUCATION */}
              {activeTab === 'education' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        updateSection('education', [
                          {
                            id: nextId(draft.education),
                            institution: 'New Institution',
                            logo: null,
                            degree: '',
                            period: '',
                            location: '',
                            grade: '',
                            highlights: [],
                          },
                          ...draft.education,
                        ])
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${primaryBtn}`}
                    >
                      + Add Education
                    </button>
                  </div>

                  {draft.education.map((edu, idx) => (
                    <div key={edu.id} className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-xs font-bold">{edu.institution}</span>
                        <div className="flex gap-1.5">
                          <button type="button" onClick={() => updateSection('education', moveItem(draft.education, idx, -1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↑</button>
                          <button type="button" onClick={() => updateSection('education', moveItem(draft.education, idx, 1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↓</button>
                          <button
                            type="button"
                            onClick={() => updateSection('education', draft.education.filter((_, i) => i !== idx))}
                            className="px-2 py-0.5 rounded text-[10px] text-red-400 border border-red-500/30 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          className={inputCls}
                          placeholder="Institution"
                          value={edu.institution}
                          onChange={(e) => {
                            const next = [...draft.education];
                            next[idx] = { ...edu, institution: e.target.value };
                            updateSection('education', next);
                          }}
                        />
                        <select
                          className={inputCls}
                          value={edu.logo || ''}
                          onChange={(e) => {
                            const next = [...draft.education];
                            next[idx] = { ...edu, logo: e.target.value || null };
                            updateSection('education', next);
                          }}
                        >
                          {LOGO_OPTIONS.map((opt) => (
                            <option key={opt.value || 'none'} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                        <input
                          className={inputCls}
                          placeholder="Degree"
                          value={edu.degree}
                          onChange={(e) => {
                            const next = [...draft.education];
                            next[idx] = { ...edu, degree: e.target.value };
                            updateSection('education', next);
                          }}
                        />
                        <input
                          className={inputCls}
                          placeholder="Period"
                          value={edu.period}
                          onChange={(e) => {
                            const next = [...draft.education];
                            next[idx] = { ...edu, period: e.target.value };
                            updateSection('education', next);
                          }}
                        />
                        <input
                          className={inputCls}
                          placeholder="Grade (optional)"
                          value={edu.grade || ''}
                          onChange={(e) => {
                            const next = [...draft.education];
                            next[idx] = { ...edu, grade: e.target.value };
                            updateSection('education', next);
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Highlights (one per line)</label>
                        <textarea
                          rows={2}
                          className={inputCls}
                          value={(edu.highlights || []).join('\n')}
                          onChange={(e) => {
                            const next = [...draft.education];
                            next[idx] = { ...edu, highlights: linesToArray(e.target.value) };
                            updateSection('education', next);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* CERTIFICATES */}
              {activeTab === 'certificates' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        updateSection('certificates', [
                          {
                            id: nextId(draft.certificates),
                            title: 'New Certificate',
                            issuer: '',
                            date: '',
                            credentialUrl: '',
                            skills: [],
                          },
                          ...draft.certificates,
                        ])
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${primaryBtn}`}
                    >
                      + Add Certificate
                    </button>
                  </div>

                  {draft.certificates.map((cert, idx) => (
                    <div key={cert.id} className={`p-4 rounded-xl border space-y-2 ${subCardBg}`}>
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-xs font-bold">{cert.title}</span>
                        <div className="flex gap-1.5">
                          <button type="button" onClick={() => updateSection('certificates', moveItem(draft.certificates, idx, -1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↑</button>
                          <button type="button" onClick={() => updateSection('certificates', moveItem(draft.certificates, idx, 1))} className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${ghostBtn}`}>↓</button>
                          <button
                            type="button"
                            onClick={() => updateSection('certificates', draft.certificates.filter((_, i) => i !== idx))}
                            className="px-2 py-0.5 rounded text-[10px] text-red-400 border border-red-500/30 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <input
                          className={inputCls}
                          placeholder="Title"
                          value={cert.title}
                          onChange={(e) => {
                            const next = [...draft.certificates];
                            next[idx] = { ...cert, title: e.target.value };
                            updateSection('certificates', next);
                          }}
                        />
                        <input
                          className={inputCls}
                          placeholder="Issuer"
                          value={cert.issuer}
                          onChange={(e) => {
                            const next = [...draft.certificates];
                            next[idx] = { ...cert, issuer: e.target.value };
                            updateSection('certificates', next);
                          }}
                        />
                        <input
                          className={inputCls}
                          placeholder="Date (e.g. 2025)"
                          value={cert.date}
                          onChange={(e) => {
                            const next = [...draft.certificates];
                            next[idx] = { ...cert, date: e.target.value };
                            updateSection('certificates', next);
                          }}
                        />
                        <input
                          className={inputCls}
                          placeholder="Credential URL (optional)"
                          value={cert.credentialUrl || ''}
                          onChange={(e) => {
                            const next = [...draft.certificates];
                            next[idx] = { ...cert, credentialUrl: e.target.value };
                            updateSection('certificates', next);
                          }}
                        />
                      </div>
                      <input
                        className={inputCls}
                        placeholder="Skills (comma-separated)"
                        value={(cert.skills || []).join(', ')}
                        onChange={(e) => {
                          const next = [...draft.certificates];
                          next[idx] = { ...cert, skills: commaToArray(e.target.value) };
                          updateSection('certificates', next);
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

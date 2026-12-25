# Ayush Kumar — Developer Portfolio & RAG AI Twin

Welcome to my personal developer portfolio and interactive AI Twin chatbot space! This project is a monorepo containing a React + Vite frontend and a FastAPI RAG (Retrieval-Augmented Generation) chatbot backend, packaged together into a **single Docker container** served from one port.

### 🌐 Live Demo
* **Live Website:** [https://ayush-portfolio-smx6.onrender.com/](https://ayush-portfolio-smx6.onrender.com/) 
* **AI Twin Chatbot:** Accessible directly via the floating action button on the bottom right of the portfolio (same domain, same port).

---

## 🚀 Key Features

* **Glassmorphic Resume Portfolio:** A single-page application (SPA) styled with custom dark/light theme options, a sticky navigation dock, two-column layouts, and accordion project views.
* **First-Person AI Twin:** A full-page, dedicated conversational workspace where visitors can chat with my digital twin, grounded strictly in my resume data (experiences, education, skills, and projects).
* **Live GitHub Stats Tracker:** Built-in SVG-based contribution calendar rendering developer statistics.
* **Production-Grade RAG Backend:** Uses Google Gemini (`gemini-embedding-001` for embeddings and `gemini-2.5-flash` for generation) coupled with a FAISS vector database.
* **Single-Container Deployment:** Multi-stage root `Dockerfile` builds the Vite frontend and serves it directly from FastAPI alongside `/chat` and `/health`.

---

## 📁 Repository Structure

```text
portfolio/
├── Dockerfile                  # Multi-stage build (React frontend + FastAPI backend)
├── .dockerignore               # Excludes node_modules, .env, venv, vectorstore, etc.
├── README.md
├── gemini.md                   # AI session system context
├── main/                       # Frontend Application (React + Vite)
│   ├── src/
│   │   ├── components/         # Portfolio sections (Header, Experience, Projects, etc.)
│   │   │   ├── ChatbotPage.jsx   # Full-page chatbot screen (same-origin in prod)
│   │   │   └── ChatbotWidget.jsx # Floating Action Button launcher
│   │   ├── context/            # Global theme context (Light / Dark)
│   │   ├── App.jsx             # Main router and controller
│   │   └── index.css           # Tailwind CSS v4 styling entrypoint
│   └── package.json
│
└── chatbot/                    # Backend AI Twin Service (FastAPI + LangChain)
    ├── data/                   # Knowledge Base source Markdown (.md) documents
    ├── vectorstore/            # Persisted local FAISS index (built by ingest.py)
    ├── ingest.py               # Document chunking & embedding pipeline
    ├── retriever.py            # Vector database query search engine
    ├── llm_engine.py           # RAG chain wrapper (Gemini + System Persona)
    ├── main.py                 # FastAPI API + static frontend serving
    └── requirements.txt        # Python library dependencies
```

---

## 🛠️ Local Development & Setup

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v20+) and [Python 3.10+](https://www.python.org/) installed.

### 2. Configure Backend API Key
Create a `.env` file inside the `chatbot/` folder:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run the Backend API Server
```bash
cd chatbot

# Setup Virtual Environment
python3 -m venv .venv
source .venv/bin/activate

# Install Dependencies
pip install -r requirements.txt

# Chunk & Embed Markdown Data
python ingest.py

# Run FastAPI Server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
* The API will start on `http://localhost:8000`. Interactive docs are at `http://localhost:8000/docs`.

### 4. Run the Frontend App
Open a separate terminal:
```bash
cd main
npm install
npm run dev
```
* Open your browser to `http://localhost:5173`. In local dev, `ChatbotPage.jsx` automatically connects to `http://localhost:8000` (and supports GitHub Codespaces / Gitpod port mapping).

---

## 🐳 Docker Support (Single Container)

Build and run both the frontend and backend together from the **repository root**:

```bash
# Build the unified Docker image
docker build -t portfolio-app .

# Run the container (frontend + API both on port 8000)
docker run -p 8000:8000 -e GEMINI_API_KEY="your_gemini_api_key_here" portfolio-app
```

Open `http://localhost:8000` to view the portfolio and use the RAG chatbot on the same port.

---

## ☁️ Production Deployment (Render)

This repository is deployed as **one** Docker Web Service on **Render**:

1. Create a **Web Service** connected to this repository.
2. Set **Runtime** to **Docker**.
3. Leave **Root Directory** empty (repository root).
4. Set **Dockerfile Path** to `./Dockerfile`.
5. Add **Environment Variable** `GEMINI_API_KEY` with your Google Gemini API key.
6. *(Do not set `VITE_API_URL` so the frontend uses same-origin `/chat` and `/health` requests.)*

On startup, the container builds the FAISS vectorstore if `vectorstore/index.faiss` does not exist, then starts FastAPI on `$PORT` serving both the React SPA and the RAG API.

# ---------------------------------------------------------------------------
# Stage 1: Build the React + Vite frontend
# ---------------------------------------------------------------------------
FROM node:20-slim AS frontend-builder

WORKDIR /build

COPY main/package.json main/package-lock.json ./
RUN npm ci

COPY main/ ./
RUN npm run build

# ---------------------------------------------------------------------------
# Stage 2: Python + FastAPI backend serving both API and built frontend
# ---------------------------------------------------------------------------
FROM python:3.10-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PORT=8000

WORKDIR /app

# System dependencies needed for Python packages (e.g., FAISS / C-bindings)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies first for better Docker layer caching
COPY chatbot/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code and data
COPY chatbot/ ./

# Copy compiled frontend assets from Stage 1
COPY --from=frontend-builder /build/dist ./static

EXPOSE 8000

# Build the FAISS vectorstore if it doesn't already exist, then start FastAPI
CMD ["sh", "-c", "if [ ! -f vectorstore/index.faiss ]; then python ingest.py; fi && uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]

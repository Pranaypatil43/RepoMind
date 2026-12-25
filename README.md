# RepoMind — AI Repository Intelligence

Turn any GitHub repository into AI-powered insights with beautiful visualizations and intelligent answers.

## Stack
- **Frontend:** React 18 + Vite → deployed on Vercel
- **Backend:** FastAPI + Python → deployed on Render
- **AI:** Groq LLM + HuggingFace Sentence Transformers
- **Search:** FAISS vector store
- **GitHub:** GitHub REST API

## Features
- Repository summary with architecture diagrams
- AI code explainer with step-by-step analysis
- Ask Repository — chat with your codebase (ChatGPT-style history)
- Repository comparison with detailed AI analysis
- Dark / Light theme

## Local Development

### Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # fill in your keys
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local   # set VITE_API_URL=http://localhost:8000
npm run dev
```

## Deployment

### Backend → Render
1. Push code to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo, set **Root Directory** to `backend`
4. Build command: `pip install -r requirements.txt`
5. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables:
   - `GITHUB_TOKEN`
   - `GROQ_API_KEY`
   - `FRONTEND_URL` → your Vercel URL (e.g. `https://repomind.vercel.app`)

### Frontend → Vercel
1. Go to [vercel.com](https://vercel.com) → New Project
2. Connect your GitHub repo, set **Root Directory** to `frontend`
3. Framework preset: **Vite**
4. Add environment variable:
   - `VITE_API_URL` → your Render backend URL (e.g. `https://repomind-backend.onrender.com`)
5. Deploy

## Environment Variables

### Backend (`.env`)
```
GITHUB_TOKEN=ghp_xxxxxxxxxxxx
GROQ_API_KEY=gsk_xxxxxxxxxxxx
FRONTEND_URL=https://your-app.vercel.app
```

### Frontend (`.env.local`)
```
VITE_API_URL=https://your-backend.onrender.com
```

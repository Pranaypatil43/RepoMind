import os
import os
import sys
from urllib.parse import urlparse
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import uvicorn

load_dotenv()

from modules.github.github_client import get_repository
from modules.github.repo_fetcher import get_repository_files, get_file_content
from modules.github.file_filter import filter_files
from modules.processing.code_chunker import chunk_code
from modules.rag.embeddings import model, create_embeddings
from modules.rag.vector_store import create_vector_store
from modules.rag.rag_chain import answer_question
from modules.analytics.repo_stats import calculate_stats
from modules.analytics.tech_detector import detect_technologies
from modules.ai.repo_summarizer import summarize_repository
from modules.ai.code_explainer import explain_code
from modules.ai.repo_comparator import compare_repositories

app = FastAPI(title="RepoMind API")

# Allow localhost for dev + any Vercel deployment URL
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
]

# Add Vercel frontend URL from env if set
FRONTEND_URL = os.getenv("FRONTEND_URL", "")
if FRONTEND_URL:
    ALLOWED_ORIGINS.append(FRONTEND_URL)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Server-side session store: keyed by repo_url
_sessions: dict = {}


def parse_github_url(url: str):
    parsed = urlparse(url.strip())
    if parsed.hostname not in ("github.com", "www.github.com"):
        raise ValueError("Please enter a valid GitHub URL.")
    parts = parsed.path.strip("/").split("/")
    if len(parts) < 2 or not parts[0] or not parts[1]:
        raise ValueError("GitHub URL must contain owner and repository.")
    return parts[0], parts[1].removesuffix(".git")


class AnalyzeRequest(BaseModel):
    repo_url: str


class AskRequest(BaseModel):
    repo_url: str
    question: str


class ExplainRequest(BaseModel):
    repo_url: str
    file_path: str


class CompareRequest(BaseModel):
    repo_url1: str
    repo_url2: str


@app.post("/api/analyze")
def analyze(req: AnalyzeRequest):
    try:
        owner, repo_name = parse_github_url(req.repo_url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    try:
        repo_info = get_repository(owner, repo_name)
        default_branch = repo_info.get("default_branch", "main")
        raw_files = get_repository_files(owner, repo_name, branch=default_branch)
        files = filter_files(raw_files)

        chunks = []
        for file_path in files:
            try:
                content = get_file_content(owner, repo_name, file_path)
                file_chunks = chunk_code(file_path, content)
                chunks.extend(file_chunks)
            except Exception:
                continue

        if not chunks:
            raise HTTPException(status_code=422, detail="No readable source files found in this repository.")

        texts = [item["content"] for item in chunks]
        embeddings = create_embeddings(texts)
        index = create_vector_store(embeddings)

        summary_content = "\n\n".join(
            f"File: {item['file_path']}\n{item['content']}"
            for item in chunks[:10]
        )
        summary = summarize_repository(summary_content)
        stats = calculate_stats(files)
        technologies = detect_technologies(files)

        _sessions[req.repo_url] = {
            "repo_info": repo_info,
            "files": files,
            "chunks": chunks,
            "index": index,
            "summary": summary,
        }

        return {
            "repo_info": repo_info,
            "stats": stats,
            "summary": summary,
            "summary_sections": summary,
            "technologies": technologies,
            "files": files,
            "chunks_count": len(chunks),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ask")
def ask(req: AskRequest):
    session = _sessions.get(req.repo_url)
    if not session:
        raise HTTPException(status_code=404, detail="Repository not analyzed. Call /api/analyze first.")
    try:
        answer_sections, sources = answer_question(
            req.question,
            model,
            session["index"],
            session["chunks"],
        )
        return {"answer": answer_sections, "answer_sections": answer_sections, "sources": sources}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/explain")
def explain(req: ExplainRequest):
    session = _sessions.get(req.repo_url)
    if not session:
        raise HTTPException(status_code=404, detail="Repository not analyzed. Call /api/analyze first.")
    try:
        repo_info = session["repo_info"]
        owner = repo_info["owner"]["login"]
        repo_name = repo_info["name"]
        code = get_file_content(owner, repo_name, req.file_path)
        explanation = explain_code(code)
        return {"explanation": explanation, "explanation_sections": explanation}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/compare")
def compare(req: CompareRequest):
    try:
        owner1, name1 = parse_github_url(req.repo_url1)
        owner2, name2 = parse_github_url(req.repo_url2)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    try:
        repo1_data = get_repository(owner1, name1)
        repo2_data = get_repository(owner2, name2)

        info1 = f"""
Repository: {repo1_data.get('full_name')}
Description: {repo1_data.get('description')}
Primary Language: {repo1_data.get('language')}
Stars: {repo1_data.get('stargazers_count')}
Forks: {repo1_data.get('forks_count')}
Open Issues: {repo1_data.get('open_issues_count')}
Default Branch: {repo1_data.get('default_branch')}
License: {repo1_data.get('license', {}).get('name', 'None') if repo1_data.get('license') else 'None'}
Last Updated: {repo1_data.get('updated_at', '')[:10]}
Topics: {', '.join(repo1_data.get('topics', []))}
Homepage: {repo1_data.get('homepage', '')}
"""
        info2 = f"""
Repository: {repo2_data.get('full_name')}
Description: {repo2_data.get('description')}
Primary Language: {repo2_data.get('language')}
Stars: {repo2_data.get('stargazers_count')}
Forks: {repo2_data.get('forks_count')}
Open Issues: {repo2_data.get('open_issues_count')}
Default Branch: {repo2_data.get('default_branch')}
License: {repo2_data.get('license', {}).get('name', 'None') if repo2_data.get('license') else 'None'}
Last Updated: {repo2_data.get('updated_at', '')[:10]}
Topics: {', '.join(repo2_data.get('topics', []))}
Homepage: {repo2_data.get('homepage', '')}
"""

        result = compare_repositories(info1, info2)
        return {"result": result}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/files")
def get_files(repo_url: str):
    session = _sessions.get(repo_url)
    if not session:
        raise HTTPException(status_code=404, detail="Repository not analyzed. Call /api/analyze first.")
    return {"files": session["files"]}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

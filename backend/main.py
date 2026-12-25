
import os
import gc
from urllib.parse import urlparse

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import uvicorn

load_dotenv()

app = FastAPI(title="RepoMind API")

# Memory limits for Render's free instance
MAX_FILES = 40
MAX_CHUNKS = 150
MAX_FILE_CHARS = 50000

# CORS
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
]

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

# Store only one analyzed repository to reduce RAM usage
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


@app.get("/")
def health():
    return {"status": "RepoMind API is running"}


@app.post("/api/analyze")
def analyze(req: AnalyzeRequest):

    # Lazy imports
    from modules.github.github_client import get_repository
    from modules.github.repo_fetcher import (
        get_repository_files,
        get_file_content,
    )
    from modules.github.file_filter import filter_files
    from modules.processing.code_chunker import chunk_code
    from modules.rag.embeddings import model, create_embeddings
    from modules.rag.vector_store import create_vector_store
    from modules.analytics.repo_stats import calculate_stats
    from modules.analytics.tech_detector import detect_technologies
    from modules.ai.repo_summarizer import summarize_repository

    try:
        owner, repo_name = parse_github_url(req.repo_url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    try:
        # Release memory used by a previously analyzed repository
        _sessions.clear()
        gc.collect()

        # Get repository information
        repo_info = get_repository(owner, repo_name)

        default_branch = repo_info.get("default_branch", "main")

        raw_files = get_repository_files(
            owner,
            repo_name,
            branch=default_branch,
        )

        files = filter_files(raw_files)

        # Limit the number of files processed
        selected_files = files[:MAX_FILES]

        chunks = []

        # Process files one at a time
        for file_path in selected_files:

            if len(chunks) >= MAX_CHUNKS:
                break

            try:
                content = get_file_content(
                    owner,
                    repo_name,
                    file_path,
                )

                # Avoid processing extremely large files
                content = content[:MAX_FILE_CHARS]

                file_chunks = chunk_code(file_path, content)

                # Add only the remaining allowed chunks
                remaining = MAX_CHUNKS - len(chunks)

                chunks.extend(file_chunks[:remaining])

                del content
                del file_chunks

            except Exception as e:
                print(f"Skipping file {file_path}: {e}")
                continue

        if not chunks:
            raise HTTPException(
                status_code=422,
                detail="No readable source files found.",
            )

        print(f"Files selected: {len(selected_files)}")
        print(f"Chunks generated: {len(chunks)}")

        # Generate embeddings
        texts = [item["content"] for item in chunks]

        embeddings = create_embeddings(texts)

        del texts
        gc.collect()

        # Create FAISS vector index
        index = create_vector_store(embeddings)

        del embeddings
        gc.collect()

        # Generate repository summary
        summary_content = "\n\n".join(
            f"File: {item['file_path']}\n{item['content']}"
            for item in chunks[:10]
        )

        summary = summarize_repository(summary_content)

        del summary_content
        gc.collect()

        # Repository statistics and technologies
        stats = calculate_stats(selected_files)

        technologies = detect_technologies(selected_files)

        # Save session
        _sessions[req.repo_url] = {
            "repo_info": repo_info,
            "files": selected_files,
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
            "files": selected_files,
            "chunks_count": len(chunks),
        }

    except HTTPException:
        raise

    except Exception as e:
        gc.collect()
        print(f"Repository analysis error: {e}")

        raise HTTPException(
            status_code=500,
            detail=str(e),
        )


@app.post("/api/ask")
def ask(req: AskRequest):

    from modules.rag.embeddings import model
    from modules.rag.rag_chain import answer_question

    session = _sessions.get(req.repo_url)

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Repository not analyzed. Call /api/analyze first.",
        )

    try:
        answer, sources = answer_question(
            req.question,
            model,
            session["index"],
            session["chunks"],
        )

        return {
            "answer": answer,
            "answer_sections": answer,
            "sources": sources,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/explain")
def explain(req: ExplainRequest):

    from modules.github.repo_fetcher import get_file_content
    from modules.ai.code_explainer import explain_code

    session = _sessions.get(req.repo_url)

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Repository not analyzed. Call /api/analyze first.",
        )

    try:
        repo_info = session["repo_info"]

        owner = repo_info["owner"]["login"]
        repo_name = repo_info["name"]

        code = get_file_content(
            owner,
            repo_name,
            req.file_path,
        )

        explanation = explain_code(code)

        return {
            "explanation": explanation,
            "explanation_sections": explanation,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/compare")
def compare(req: CompareRequest):

    from modules.github.github_client import get_repository
    from modules.ai.repo_comparator import compare_repositories

    try:
        owner1, name1 = parse_github_url(req.repo_url1)
        owner2, name2 = parse_github_url(req.repo_url2)

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    try:
        repo1 = get_repository(owner1, name1)
        repo2 = get_repository(owner2, name2)

        def build_info(r):
            return (
                f"Repository: {r.get('full_name')}\n"
                f"Description: {r.get('description')}\n"
                f"Primary Language: {r.get('language')}\n"
                f"Stars: {r.get('stargazers_count')}\n"
                f"Forks: {r.get('forks_count')}\n"
                f"Open Issues: {r.get('open_issues_count')}\n"
                f"Default Branch: {r.get('default_branch')}\n"
                f"License: {r.get('license', {}).get('name', 'None') if r.get('license') else 'None'}\n"
                f"Last Updated: {r.get('updated_at', '')[:10]}\n"
                f"Topics: {', '.join(r.get('topics', []))}\n"
                f"Homepage: {r.get('homepage', '')}\n"
            )

        result = compare_repositories(
            build_info(repo1),
            build_info(repo2),
        )

        return {"result": result}

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/files")
def get_files(repo_url: str):

    session = _sessions.get(repo_url)

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Repository not analyzed.",
        )

    return {"files": session["files"]}


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )

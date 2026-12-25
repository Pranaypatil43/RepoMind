
import requests
from config.settings import GITHUB_TOKEN


def get_repository_files(owner, repo, branch="main"):
    headers = {}
    if GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"

    # Try the given branch first, then fall back to 'master'
    branches_to_try = [branch] if branch != "main" else ["main", "master"]

    for b in branches_to_try:
        url = f"https://api.github.com/repos/{owner}/{repo}/git/trees/{b}?recursive=1"
        response = requests.get(url, headers=headers, timeout=30)
        if response.status_code == 200:
            return response.json()["tree"]

    # Last resort: use the API to get the actual default branch
    meta_url = f"https://api.github.com/repos/{owner}/{repo}"
    meta = requests.get(meta_url, headers=headers, timeout=15)
    meta.raise_for_status()
    default_branch = meta.json().get("default_branch", "main")
    url = f"https://api.github.com/repos/{owner}/{repo}/git/trees/{default_branch}?recursive=1"
    response = requests.get(url, headers=headers, timeout=30)
    response.raise_for_status()
    return response.json()["tree"]


def get_file_content(owner, repo, path):
    url = f"https://raw.githubusercontent.com/{owner}/{repo}/HEAD/{path}"
    response = requests.get(url, timeout=15)
    response.raise_for_status()
    return response.text

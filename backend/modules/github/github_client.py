import requests
from config.settings import GITHUB_TOKEN


def get_repository(owner, repo):
    url = f"https://api.github.com/repos/{owner}/{repo}"

    headers = {}

    if GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"

    response = requests.get(url, headers=headers, timeout=15)

    if response.status_code != 200:
        raise Exception(
            f"GitHub API Error {response.status_code}: {response.text}"
        )

    return response.json()
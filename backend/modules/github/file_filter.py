
import os

ALLOWED_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx",
    ".java", ".cpp", ".c", ".h",
    ".html", ".css", ".json",
    ".md", ".txt", ".sql"
}

IGNORED_DIRS = {
    "node_modules", ".git", "dist",
    "build", "__pycache__", "venv",
    ".next", ".venv", "coverage"
}

IGNORED_FILES = {
    ".env", ".env.local", ".env.production",
    ".env.development"
}

# Maximum number of files to analyze
MAX_FILES = 40


def filter_files(files):
    filtered = []

    for file in files:
        path = file["path"]
        filename = os.path.basename(path)
        extension = os.path.splitext(filename)[1].lower()

        if file["type"] != "blob":
            continue

        if filename in IGNORED_FILES:
            continue

        if filename.startswith(".env."):
            continue

        if any(part in IGNORED_DIRS for part in path.split("/")):
            continue

        if extension not in ALLOWED_EXTENSIONS:
            continue

        filtered.append(path)

        if len(filtered) >= MAX_FILES:
            break

    return filtered

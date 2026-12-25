
from collections import Counter
import os


def calculate_stats(files):
    extensions = [
        os.path.splitext(path)[1].lower()
        for path in files
    ]

    return {
        "total_files": len(files),
        "language_distribution": dict(Counter(extensions))
    }

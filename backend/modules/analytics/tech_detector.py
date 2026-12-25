
def detect_technologies(files):
    technologies = set()

    for path in files:
        name = path.lower().split("/")[-1]

        if name == "package.json":
            technologies.add("Node.js")

        if name == "requirements.txt":
            technologies.add("Python")

        if name == "pom.xml":
            technologies.add("Maven / Java")

        if name == "vite.config.js":
            technologies.add("Vite")

        if name == "manage.py":
            technologies.add("Django")

        if name == "next.config.js":
            technologies.add("Next.js")

    return sorted(technologies)

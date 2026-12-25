from modules.ai.llm import generate_answer


def summarize_repository(content):
    question = (
        "You are an expert technical writer analyzing a GitHub repository. Write a comprehensive, detailed repository analysis in markdown format. Be thorough and detailed — this is the main summary the user will read.\n\n"
        "Structure your response with these sections using ## headings:\n\n"
        "## 📋 Project Overview\n"
        "Detailed description of what the project does, its purpose, and goals.\n\n"
        "## 🎯 Problem It Solves\n"
        "What problem does this project address?\n\n"
        "## ✨ Main Features\n"
        "Bullet list of all main features found in the code.\n\n"
        "## 🛠️ Technology Stack\n"
        "List all technologies, frameworks, libraries found. Use a table with columns: Technology | Purpose | Evidence.\n\n"
        "## 🏗️ Architecture\n"
        "Explain the architecture. Include a Mermaid diagram:\n"
        "```mermaid\n"
        "flowchart TD\n"
        "    ...\n"
        "```\n"
        "Base the diagram ONLY on actual files and structure found in the code.\n\n"
        "## 📁 Project Structure\n"
        "Show the folder structure as a code block.\n\n"
        "## 📂 Important Files\n"
        "For each important file found, explain its responsibility.\n\n"
        "## 🔄 Application Workflow\n"
        "Explain the main workflow step by step. Include a Mermaid flowchart if helpful.\n\n"
        "## 🔌 External APIs and Integrations\n"
        "List any external APIs or services used (only if found in the code).\n\n"
        "## 💡 Key Observations\n"
        "Important findings, patterns, or notes about the codebase.\n\n"
        "IMPORTANT: Only describe what is actually in the provided code. Never invent features, technologies, or files not present. Be comprehensive and detailed.\n\n"
        "MERMAID RULES — follow exactly or the diagram will break:\n"
        "- Use only simple flowchart TD syntax\n"
        "- Node labels must NOT contain: ( ) % & | < > / \\ ; , — wrap labels in double quotes if needed: A[\"label\"]\n"
        "- Do NOT use %% comments anywhere in the diagram\n"
        "- Use --> for arrows without labels, or -- label --> for labeled arrows\n"
        "- Keep node IDs short: A, B, C or single words\n"
        "- Example valid syntax: flowchart TD\\n    A[User] --> B[Frontend]\\n    B --> C[Backend]"
    )

    return generate_answer(question, content)

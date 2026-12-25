from modules.rag.retriever import retrieve_code
from modules.ai.llm import generate_answer


def answer_question(question, model, index, chunks):
    results = retrieve_code(question, model, index, chunks)

    if not results:
        return "No relevant code found in the repository for this question.", []

    context = "\n\n".join(
        f"File: {item['file_path']}\n{item['content']}"
        for item in results
    )

    source_paths = [item["file_path"] for item in results]
    source_list_str = "\n".join(f"- {p}" for p in source_paths)

    prompt = (
        "You are an expert AI developer assistant explaining a GitHub repository to a developer. "
        "Answer the following question using markdown. Focus on EXPLANATION and UNDERSTANDING — not on dumping raw code.\n\n"
        "RESPONSE RULES:\n"
        "- Prioritize theory, concepts, and explanations in plain language\n"
        "- Use bullet points and numbered lists to explain ideas clearly\n"
        "- Only show code snippets when they are essential to understand the answer — keep snippets SHORT (max 20 lines)\n"
        "- Never paste entire files or long raw code blocks\n"
        "- If showing code, always explain what it does BEFORE and AFTER the snippet\n"
        "- Use ## headings to organize the response into clear sections\n"
        "- Be thorough and educational — explain WHY things work the way they do\n"
        "- Reference actual file paths from the context\n"
        "- End with a **📂 Source Files** section listing the files used\n\n"
        "RESPONSE FORMAT based on question type:\n"
        "- Architecture questions: explain components and their roles, include a simple Mermaid diagram, explain how they connect\n"
        "- Technology/library questions: what it is, why this project uses it, how it's configured here, its role in the system\n"
        "- How-it-works questions: step-by-step numbered explanation, one small code snippet if needed, flow diagram if helpful\n"
        "- Concept questions: plain language explanation, real-world analogy if helpful, then how it applies to this repo\n"
        "- General questions: clear explanation with bullet points, reference relevant files\n\n"
        "MERMAID RULES (only use when it genuinely helps):\n"
        "- Use only simple flowchart TD syntax\n"
        "- Node labels must NOT contain: ( ) % & | < > / \\ ; , — wrap in double quotes: A[\"label\"]\n"
        "- No %% comments anywhere in the diagram\n"
        "- Use --> for arrows, -- label --> for labeled arrows\n"
        "- Keep node IDs short single words\n\n"
        "Never invent code, file names, or features not in the retrieved context.\n\n"
        f"Question: {question}\n\n"
        f"Source files retrieved:\n{source_list_str}"
    )

    raw = generate_answer(prompt, context)
    return raw, results

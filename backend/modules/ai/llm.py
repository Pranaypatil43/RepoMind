from groq import Groq
from config.settings import GROQ_API_KEY

_client = None


def _get_client():
    global _client
    if _client is None:
        _client = Groq(api_key=GROQ_API_KEY)
    return _client


def generate_answer(question, context):
    response = _get_client().chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "system",
                "content": (
                    "You are an expert AI developer assistant specializing in GitHub repository analysis. "
                    "You provide detailed, thorough, technically accurate explanations using rich markdown formatting. "
                    "Use ## headings, ### subheadings, **bold**, `code`, bullet points, numbered lists, tables, and code blocks. "
                    "Always be comprehensive and detailed. Never give short answers. "
                    "Use actual code and file paths from the provided context. Never invent information not in the context."
                )
            },
            {
                "role": "user",
                "content": f"Repository code:\n{context}\n\nQuestion: {question}"
            }
        ],
        temperature=0.2,
        max_tokens=8000
    )

    return response.choices[0].message.content

from modules.ai.llm import generate_answer


def compare_repositories(repo1_info: str, repo2_info: str) -> str:
    """
    repo1_info and repo2_info are rich text blocks with all metadata.
    """
    question = '''
You are an expert software architect comparing two GitHub repositories. Write a comprehensive, detailed comparison in markdown. Be thorough — this is the main output the user will read.

Use this exact structure:

## 🎯 Overview
One paragraph summarizing what each repo does and the core purpose of comparing them.

## 📊 Quick Comparison Table
A markdown table with these rows and two columns (one per repo):
| Metric | {repo1_name} | {repo2_name} |
|--------|-------------|-------------|
| Primary Language | | |
| Stars | | |
| Forks | | |
| Open Issues | | |
| Default Branch | | |
| License | | |
| Last Updated | | |

## 🎯 Main Goals & Purpose
### {repo1_name}
Explain the main goal and use case.
### {repo2_name}
Explain the main goal and use case.

## 🛠️ Technology Stack Comparison
### {repo1_name}
Bullet list of technologies, frameworks, libraries detected.
### {repo2_name}
Bullet list of technologies, frameworks, libraries detected.

## 🏗️ Architecture Comparison
Compare the architectural approach of both repos. Mention patterns used (MVC, microservices, monorepo, etc.). Include a Mermaid diagram showing both architectures side by side if possible:
```mermaid
flowchart LR
    subgraph Repo1["reponame1"]
        ...
    end
    subgraph Repo2["reponame2"]
        ...
    end
```

## ✨ Key Features Comparison
| Feature Area | {repo1_name} | {repo2_name} |
|-------------|-------------|-------------|
List 5-8 feature areas and compare them.

## 💪 Strengths
### {repo1_name}
Bullet list of strengths.
### {repo2_name}
Bullet list of strengths.

## ⚠️ Weaknesses / Limitations
### {repo1_name}
Bullet list of weaknesses.
### {repo2_name}
Bullet list of weaknesses.

## 🔄 Similarities
Bullet list of things both repos have in common.

## 🔀 Key Differences
Bullet list of the most important differences.

## 🏆 Verdict
When to choose {repo1_name} vs {repo2_name}. Clear recommendation based on use case.

MERMAID RULES:
- Use only simple flowchart LR or TD syntax
- Node labels must NOT contain: ( ) % & | < > / \\ ; , — wrap in double quotes: A["label"]
- No %% comments
- Use --> for arrows, -- label --> for labeled arrows
- Keep node IDs short single words

IMPORTANT: Base everything on the actual repository data provided. Never invent features. Be comprehensive and detailed.
'''

    context = f"""
REPOSITORY 1:
{repo1_info}

REPOSITORY 2:
{repo2_info}
"""

    return generate_answer(question, context)

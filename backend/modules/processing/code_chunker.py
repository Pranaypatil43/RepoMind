
def chunk_code(file_path, content, chunk_size=1000, overlap=150):
    chunks = []
    start = 0

    while start < len(content):
        end = start + chunk_size

        chunks.append({
            "file_path": file_path,
            "content": content[start:end]
        })

        start += chunk_size - overlap

    return chunks

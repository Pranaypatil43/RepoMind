
import numpy as np


def retrieve_code(question, model, index, chunks, top_k=3):
    question_vector = model.encode([question])
    question_vector = np.array(question_vector).astype("float32")

    distances, indices = index.search(question_vector, top_k)

    results = []

    for i in indices[0]:
        if i != -1:
            results.append(chunks[i])

    return results

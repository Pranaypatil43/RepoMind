import os
import numpy as np

_model = None


def _get_model():
    global _model
    if _model is None:
        from fastembed import TextEmbedding
        # Use HF_TOKEN if available to avoid rate limits
        hf_token = os.getenv("HF_TOKEN")
        if hf_token:
            os.environ["HUGGING_FACE_HUB_TOKEN"] = hf_token
        _model = TextEmbedding(model_name="BAAI/bge-small-en-v1.5")
    return _model


class _LazyModel:
    """Proxy — loads fastembed model only on first encode() call."""
    def encode(self, texts, **kwargs):
        embeddings = list(_get_model().embed(texts))
        return np.array(embeddings)


model = _LazyModel()


def create_embeddings(texts):
    embeddings = list(_get_model().embed(texts))
    return np.array(embeddings)

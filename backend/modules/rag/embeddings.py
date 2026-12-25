import numpy as np

_model = None


def _get_model():
    global _model
    if _model is None:
        from fastembed import TextEmbedding
        # BAAI/bge-small-en-v1.5 — ~67MB ONNX, no PyTorch needed
        _model = TextEmbedding(model_name="BAAI/bge-small-en-v1.5")
    return _model


class _LazyModel:
    """Proxy — loads fastembed model only on first encode() call."""

    def encode(self, texts, **kwargs):
        m = _get_model()
        embeddings = list(m.embed(texts))
        return np.array(embeddings)


model = _LazyModel()


def create_embeddings(texts):
    m = _get_model()
    embeddings = list(m.embed(texts))
    return np.array(embeddings)

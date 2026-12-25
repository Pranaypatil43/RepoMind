
from sentence_transformers import SentenceTransformer

_model = None


def _get_model():
    global _model
    if _model is None:
        _model = SentenceTransformer("all-MiniLM-L6-v2")
    return _model


class _LazyModel:
    """Proxy that loads the SentenceTransformer on first attribute access."""

    def __getattr__(self, name):
        return getattr(_get_model(), name)

    def encode(self, *args, **kwargs):
        return _get_model().encode(*args, **kwargs)


model = _LazyModel()


def create_embeddings(texts):
    return _get_model().encode(texts, convert_to_numpy=True)

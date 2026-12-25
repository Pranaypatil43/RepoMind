# Pre-downloads the fastembed model during build so it's cached at runtime
# Run this as part of the build command on Render
from fastembed import TextEmbedding
print("Downloading fastembed model...")
model = TextEmbedding(model_name="BAAI/bge-small-en-v1.5")
print("Model ready.")

from pathlib import Path
import hashlib, zipfile
base = Path(__file__).resolve().parent
output = base / "Valcrest_ItemKit_V35.zip"
parts = sorted((base / "parts").glob("Valcrest_ItemKit_V35.zip.part*"))
assert len(parts) == 33, "Missing parts"
assert not output.exists(), "Output already exists"
data = b"".join(p.read_bytes() for p in parts)
assert len(data) == 45544474, "Size mismatch"
assert hashlib.sha256(data).hexdigest() == "abb422b7106a9a35187ad749014eaa039d93bfa6e73d1280e3702b1e6ce8c6fd", "Hash mismatch"
with output.open("xb") as f: f.write(data)
with zipfile.ZipFile(output) as z:
    assert z.testzip() is None, "ZIP verification failed"
print(output)

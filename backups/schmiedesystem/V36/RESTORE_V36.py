from pathlib import Path
import hashlib, zipfile
base=Path(__file__).resolve().parent
output=base/"Valcrest_ItemKit_V36_Patch.zip"
parts=sorted((base/"parts").glob("Valcrest_ItemKit_V36_Patch.zip.part*"))
assert len(parts)==11, "missing parts"
assert not output.exists(), "output exists"
data=b"".join(p.read_bytes() for p in parts)
assert len(data)==14733848, "size mismatch"
assert hashlib.sha256(data).hexdigest()=="947d195bae449e2cee858b6cd1aec04965f532c06fe8d164e3b0f727350bd629", "hash mismatch"
with output.open("xb") as f: f.write(data)
with zipfile.ZipFile(output) as z: assert z.testzip() is None
print(output)

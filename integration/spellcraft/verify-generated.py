"""Verify rebuilt HTML against the original archived Git blobs, without network."""
import hashlib
import json
import pathlib
import sys
manifest = json.loads(pathlib.Path(sys.argv[1]).read_text())
folder = pathlib.Path(sys.argv[2])
prefix = "Valcrest_Research_1.5/electrica/"
expected = {pathlib.Path(x["path"]).name: x for x in manifest["files"]
            if x["path"].startswith(prefix) and x["path"].endswith(".html")}
assert len(expected) == 5
assert {p.name for p in folder.glob("Valcrest_*.html")} == set(expected)
for name, record in expected.items():
    data = (folder / name).read_bytes()
    blob = hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()
    assert len(data) == record["bytes"] and blob == record["blob"], name
print("PASS: five regenerated HTML files match archived Git blobs")

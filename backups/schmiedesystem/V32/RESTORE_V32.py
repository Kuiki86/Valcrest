#!/usr/bin/env python3
"""Run in the V32 backup folder. Restores and SHA-256-checks the exact ZIP."""
import hashlib
from pathlib import Path
from zipfile import ZipFile
root=Path(__file__).resolve().parent
pieces=[root/"parts"/f"Valcrest_ItemKit_V32.zip.part{i:03d}" for i in range(15)]
dest=root/"Valcrest_ItemKit_V32.zip"
expected="e2ea83967153d9ba226577eb1f76609a234eaa5a680f50a53c57c54dcf1dad8d"
if dest.exists():
    raise SystemExit(f"Refusing to overwrite {dest}")
tmp=dest.with_suffix(".zip.tmp")
try:
    h=hashlib.sha256()
    with tmp.open("xb") as out:
        for part in pieces:
            data=part.read_bytes();h.update(data);out.write(data)
    if h.hexdigest()!=expected:
        raise ValueError("SHA-256 mismatch")
    with ZipFile(tmp) as z:
        if z.testzip() is not None: raise ValueError("Invalid ZIP")
    tmp.rename(dest)
    print("Verified:",dest)
finally:
    if tmp.exists(): tmp.unlink()

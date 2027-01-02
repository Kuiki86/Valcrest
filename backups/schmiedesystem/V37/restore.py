from pathlib import Path
import hashlib, zipfile
base=Path(__file__).parent
parts=sorted((base/'parts').glob('Valcrest_ItemKit_V37_Patch.zip.part[0-9][0-9][0-9]'))
assert len(parts)==13, 'Missing parts'
out=base/'Valcrest_ItemKit_V37_Patch.zip'
out.write_bytes(b''.join(p.read_bytes() for p in parts))
assert out.stat().st_size==17695646
assert hashlib.sha256(out.read_bytes()).hexdigest()=='21333974e4be57ae783d8d63866f78ab006e64f5d4c455fd8c771c568f7c5a07'
with zipfile.ZipFile(out) as z: assert z.testzip() is None
print(out, 'verified')

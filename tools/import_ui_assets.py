#!/usr/bin/env python3
"""Validate a ZIP of WebP assets and stage a versioned, byte-identical import."""
import argparse, hashlib, io, json, re, stat, zipfile
from pathlib import Path
from PIL import Image

def inspect(archive, expected_sha, count):
    if archive.stat().st_size > 64*1024*1024:
        raise ValueError("archive too large")
    if hashlib.sha256(archive.read_bytes()).hexdigest() != expected_sha.lower():
        raise ValueError("archive SHA256 mismatch")
    assets = {}
    seen = set()
    with zipfile.ZipFile(archive) as z:
        if len(z.infolist()) > 2000 or sum(i.file_size for i in z.infolist()) > 128*1024*1024:
            raise ValueError("archive expansion limit")
        for i in z.infolist():
            name = i.filename
            parts = name.rstrip("/").split("/")
            if any(p in ("", ".", "..") for p in parts) or "\\" in name or ":" in name or stat.S_ISLNK(i.external_attr >> 16):
                raise ValueError("unsafe archive entry: "+name)
            if name in seen:
                raise ValueError("duplicate archive entry")
            seen.add(name)
            if i.is_dir() or not name.lower().endswith(".webp"):
                continue
            filename = parts[-1]
            if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9_.-]*\.webp", filename) or filename.lower() in assets:
                raise ValueError("invalid or duplicate WebP basename: "+filename)
            if i.file_size > 16*1024*1024:
                raise ValueError("image too large")
            data = z.read(i)
            with Image.open(io.BytesIO(data)) as im:
                if im.format != "WEBP" or im.width*im.height > 16000000 or getattr(im,"n_frames",1) != 1:
                    raise ValueError("invalid WebP: "+filename)
                im.load()
                meta = dict(filename=filename, sha256=hashlib.sha256(data).hexdigest(), bytes=len(data), width=im.width, height=im.height, mode=im.mode)
            assets[filename.lower()] = (data, meta)
        if z.testzip() is not None:
            raise ValueError("ZIP CRC mismatch")
    if len(assets) != count or count < 1:
        raise ValueError(f"expected {count} WebP files, found {len(assets)}")
    return assets

def main():
    p = argparse.ArgumentParser()
    p.add_argument("archive", type=Path)
    p.add_argument("--sha256", required=True)
    p.add_argument("--count", type=int, required=True)
    p.add_argument("--pack", required=True)
    p.add_argument("--apply", action="store_true")
    args = p.parse_args()
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,63}", args.pack):
        p.error("invalid pack identifier")
    assets = inspect(args.archive, args.sha256, args.count)
    manifest = dict(pack=args.pack, archive_sha256=args.sha256.lower(), assets=[v[1] for k,v in sorted(assets.items())])
    if args.apply:
        root = Path("assets/ui_v2/imported")
        target = root / args.pack
        if target.exists() or any(p.is_symlink() for p in (Path("assets"),Path("assets/ui_v2"),root,target)):
            raise ValueError("existing or unsafe destination")
        target.mkdir(parents=True)
        for data, meta in assets.values():
            path = target / meta["filename"]
            path.write_bytes(data)
            if hashlib.sha256(path.read_bytes()).hexdigest() != meta["sha256"]:
                raise ValueError("write verification failed")
        (target/"manifest.json").write_text(json.dumps(manifest, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(manifest, indent=2))

if __name__ == "__main__":
    main()

import hashlib
import io
import tempfile
import unittest
import zipfile
from pathlib import Path
from PIL import Image
from import_ui_assets import inspect

class ImportTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.archive = Path(self.tmp.name) / "package.zip"
        buf = io.BytesIO()
        Image.new("RGBA", (16, 16), (20, 40, 60, 128)).save(buf, format="WEBP", lossless=True)
        self.data = buf.getvalue()

    def pack(self, entries):
        with zipfile.ZipFile(self.archive, "w") as z:
            for name, data in entries:
                z.writestr(name, data)
        return hashlib.sha256(self.archive.read_bytes()).hexdigest()

    def test_preserves_bytes_and_alpha(self):
        sha = self.pack([("graphics/a.webp", self.data), ("readme.txt", b"ignored")])
        data, meta = inspect(self.archive, sha, 1)["a.webp"]
        self.assertEqual(data, self.data)
        self.assertEqual(meta["sha256"], hashlib.sha256(self.data).hexdigest())
        self.assertEqual(meta["mode"], "RGBA")

    def test_wrong_hash(self):
        self.pack([("a.webp", self.data)])
        with self.assertRaises(ValueError):
            inspect(self.archive, "0"*64, 1)

    def test_wrong_count(self):
        sha = self.pack([("a.webp", self.data)])
        with self.assertRaises(ValueError):
            inspect(self.archive, sha, 2)

    def test_traversal(self):
        sha = self.pack([("../a.webp", self.data)])
        with self.assertRaises(ValueError):
            inspect(self.archive, sha, 1)

    def test_duplicate_basename(self):
        sha = self.pack([("a/x.webp", self.data), ("b/X.webp", self.data)])
        with self.assertRaises(ValueError):
            inspect(self.archive, sha, 2)

    def test_invalid_image(self):
        sha = self.pack([("a.webp", b"not an image")])
        with self.assertRaises((ValueError, OSError)):
            inspect(self.archive, sha, 1)

if __name__ == "__main__":
    unittest.main()

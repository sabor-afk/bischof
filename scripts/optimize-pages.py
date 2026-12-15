"""Extract repeated inline photos without changing their encoded bytes."""
import base64
import hashlib
import re
from pathlib import Path

root = Path("dist")
assets = root / "media-v2"
assets.mkdir(exist_ok=True)

def extract(match):
    data = base64.b64decode(match[1], validate=True)
    if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        raise ValueError("Invalid WebP")
    name = hashlib.sha256(data).hexdigest()[:24] + ".webp"
    (assets / name).write_bytes(data)
    return "/media-v2/" + name

for page in root.glob("*.html"):
    html = page.read_text(encoding="utf-8")
    html = re.sub(r"data:image/webp;base64,([A-Za-z0-9+/=]{5000,})", extract, html)
    page.write_text(html, encoding="utf-8")

catalog = (root / "catalogo-interativo.html").read_text(encoding="utf-8")
images = set(re.findall(r'catalogo-hd/[0-9]+\.webp', catalog))
if not images or any(not (root / src).is_file() or not (root / src).stat().st_size for src in images):
    raise SystemExit("Missing catalog images")
print(f"Catalog assets verified: {len(images)}")

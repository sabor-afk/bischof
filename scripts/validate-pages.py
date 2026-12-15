"""Check the actual Pages output, including clean URLs and local anchors."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import subprocess
import xml.etree.ElementTree as ET

root = Path("dist")
class Document(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids, self.refs, self.robots, self.canonical = set(), [], "", ""
        self.script = False
        self.feed(path.read_text(encoding="utf-8"))
        self.close()
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        if tag == "meta" and a.get("name") == "robots":
            self.robots = a["content"]
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical = a["href"]
        if tag == "script":
            self.script = a.get("type", "") in ("", "module", "text/javascript")
        for key in ("href", "src"):
            if a.get(key):
                self.refs.append(a[key])
    def handle_endtag(self, tag):
        if tag == "script":
            self.script = False
    def handle_data(self, data):
        if self.script and data.strip():
            subprocess.run(["node","--input-type=module","--check"],input=data.encode(),check=True)

docs = {p.name: Document(p) for p in root.glob("*.html")}
public = {"index.html", "catalogo-interativo.html", "privacidade.html", "formulario-bischof.html"}
assert (public | {"404.html","sabor-do-alemao.html"}) <= docs.keys()
live = (root / "sitemap.xml").exists()
urls = set()
for name, doc in docs.items():
    if live and name in public:
        url = "https://bischof.com.br/" + ("" if name=="index.html" else name[:-5])
        assert doc.canonical == url and doc.robots == "index,follow", name
        urls.add(url)
    else:
        assert "noindex" in doc.robots, name
    for ref in doc.refs:
        u = urlsplit(ref)
        if u.scheme or u.netloc:
            continue
        path = unquote(u.path).lstrip("/") or ("index.html" if u.path else name)
        if not Path(path).suffix:
            path += ".html"
        assert (root / path).is_file() and (root / path).stat().st_size, (name,ref)
        if u.fragment and path in docs:
            assert unquote(u.fragment) in docs[path].ids, (name,ref)
if live:
    assert urls == {e.text for e in ET.parse(root/"sitemap.xml").findall(".//{*}loc")}
else:
    assert "X-Robots-Tag: noindex" in (root/"_headers").read_text()
print("Validated",len(docs),"pages, internal links, scripts and robots.")

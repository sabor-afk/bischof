"""Prepare official-domain SEO in the generated directory, never in source."""
from pathlib import Path

root = Path("dist")
domain = "https://bischof.com.br"
for name, route in (("index.html", "/"), ("catalogo-interativo.html", "/catalogo-interativo"), ("privacidade.html", "/privacidade"), ("formulario-bischof.html", "/formulario-bischof")):
    path = root / name
    html = path.read_text(encoding="utf-8")
    old = '<meta name="robots" content="noindex,nofollow,noarchive">'
    if html.count(old) != 1:
        raise SystemExit(f"Expected one staging robots meta in {name}")
    html = html.replace("https://bischof.pages.dev/", domain + "/")
    html = html.replace(old, '<meta name="robots" content="index,follow">\n<link rel="canonical" href="' + domain + route + '">')
    if name == "privacidade.html":
        html = html.replace("formulário comercial da versão de teste do site", "formulário comercial do site")
    path.write_text(html, encoding="utf-8")
headers = root / "_headers"
raw = headers.read_text(encoding="utf-8")
rule = "  X-Robots-Tag: noindex, nofollow, noarchive\n"
if raw.count(rule) != 1:
    raise SystemExit("Expected one staging robots header")
headers.write_text(raw.replace(rule, "") + "\nhttps://bischof-v2-teste.pages.dev/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n\nhttps://bischof.pages.dev/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n", encoding="utf-8")
(root / "robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: " + domain + "/sitemap.xml\n", encoding="utf-8")
urls = ["/", "/catalogo-interativo", "/privacidade", "/formulario-bischof"]
(root / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join("  <url><loc>" + domain + route + "</loc></url>\n" for route in urls) + "</urlset>\n", encoding="utf-8")
print("Official-domain SEO enabled; 404 remains noindex.")

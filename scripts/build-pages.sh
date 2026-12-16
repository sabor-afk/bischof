#!/usr/bin/env bash
# Build only the V2 site and its explicitly referenced legacy assets.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
mkdir -p dist/img dist/pdf
cp -R site-v2/. dist/
for logo in logo-sabor-do-alemao.webp logo-delicks.webp logo-disk-salgadinhos.webp logo-serra-da-canastra.webp logo-daniza.webp logo-mein-haus.webp logo-italiana-gourmet.webp og-image-bischof.webp; do
  test -s "img/$logo"
  if [ ! -e "dist/img/$logo" ]; then
    cp "img/$logo" "dist/img/$logo"
  fi
done
cp catalogo-interativo.html dist/
node scripts/catalog-data.cjs
npm install --prefix .catalog-tools --no-audit --no-fund --ignore-scripts @sparticuz/chromium@131.0.1 puppeteer-core@23.11.1
NODE_PATH="$PWD/.catalog-tools/node_modules" node scripts/catalog-pdf.cjs
for file in index.html formulario-bischof.html privacidade.html 404.html _headers robots.txt js/site-v2.mjs catalogo-interativo.html pdf/catalogo-bischof.pdf; do
  test -s "dist/$file"
done
for js in dist/js/*.mjs; do node --check "$js"; done
python3 scripts/optimize-pages.py
# Production SEO is explicitly enabled only for the official branch.
if [[ "${CF_PAGES_BRANCH:-}" == "site-bischof-v2" && "${BISCHOF_PUBLIC_INDEX:-0}" == "1" ]]; then
  python3 scripts/production-seo.py
fi
python3 scripts/validate-pages.py
echo "Bischof V2: build em dist/ concluída."

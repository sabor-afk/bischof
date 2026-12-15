# Integração nativa com Cloudflare Pages

Projeto existente: bischof. Branch de produção: site-bischof-v2.
Build: bash scripts/build-pages.sh. Saída: dist. Raiz: repositório.

Antes da conexão oficial, testar a branch de revisão em projeto Pages separado, sem domínio personalizado, e comparar com o site publicado, especialmente catálogo, formulário, marcas e rotas. O catálogo neste repositório é o arquivo existente, não uma atualização de dezembro validada.

A compilação padrão mantém noindex. Após confirmar domínio oficial, redirecionamentos e versão correta, adicionar apenas no ambiente Produção da Cloudflare a variável BISCHOF_PUBLIC_INDEX=1. O script exige também CF_PAGES_BRANCH=site-bischof-v2; previews permanecem noindex. Verificar cabeçalhos HTTP, canonical e sitemap após o deploy. O catálogo interativo antigo não entra no sitemap até revisão específica. Configurar redirecionamento do hostname pages.dev para domínio oficial no painel, sem afetar previews.

A GitHub Action apenas valida o build; não publica. Não conectar produção antes de incorporar este PR.

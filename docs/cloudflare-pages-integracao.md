# Bischof V2

A versão de homologação usa bischof-v2-teste. Execute bash scripts/build-pages.sh na raiz e publique somente dist. O build testa páginas, links, âncoras, imagens do catálogo e sintaxe JavaScript. O workflow do GitHub apenas valida.

## Domínio oficial

1. Confirme o projeto de produção e a branch site-bischof-v2 no Pages. Registre o deploy anterior para reversão. Preserve os registros de e-mail e os demais serviços DNS.
2. Confira bischof.com.br, certificado HTTPS e redirecionamentos de www e do hostname público pages.dev. Preserve caminhos e consultas, sem redirecionar as prévias.
3. Somente com o domínio oficial validado, configure BISCHOF_PUBLIC_INDEX=1 no ambiente de produção e faça novo deploy. A branch também precisa ser site-bischof-v2.
4. Confira robots.txt, sitemap.xml, canonical e ausência de noindex no domínio oficial nas quatro páginas do sitemap. A página temporária da Sabor do Alemão e a 404 permanecem fora da indexação.
5. Verifique a propriedade no Search Console e envie https://bischof.com.br/sitemap.xml. Confira o site no Perfil da Empresa.

## Verificação manual

Teste o catálogo PT/EN, o PDF, o mapa, o link de avaliação, o formulário até a abertura do WhatsApp e uma URL inexistente. Não envie dados durante o teste. Se houver regressão, restaure o deploy anterior.

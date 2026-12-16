# Norfrutas | Projeto editável do site institucional

Site estático da **Norfrutas** preparado para publicação em `https://www.norfrutas.com.br/`, com versões em português do Brasil (`/`), inglês dos EUA (`/en/`) e espanhol (`/es/`), vídeo cinematográfico na abertura e fluxo comercial via WhatsApp.

## Testar localmente no Windows

Para abrir diretamente sem servidor, dê dois cliques em `index.html` na raiz da pasta `Norfrutas` (arquivo apenas de prévia local, com `noindex,nofollow`). Para testar como em produção (servindo `dist/` na raiz, com rotas `/`, `/en/` e `/es/`):

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory dist
```

(Ou usando Node.js apontando a raiz do servidor estático para `dist/`.) Depois acesse `http://127.0.0.1:8000/`, `http://127.0.0.1:8000/en/` e `http://127.0.0.1:8000/es/`.

## Onde editar

- `dist/index.html`: página principal em português do Brasil (`/`).
- `tools/translations.psv` e `tools/build_languages.py`: tabela e gerador para manter `dist/en/index.html` (`/en/`) e `dist/es/index.html` (`/es/`) sincronizados.
- `dist/style.css`, `dist/app.js` e `dist/language.js`: visual, menu, filtros, animações, controle de vídeo, preservação de seção no seletor de idioma e prévia da mensagem de WhatsApp.
- `dist/assets`: mídias publicadas (`filme-norfrutas.mp4`, `filme-norfrutas.webp`, `og-norfrutas.jpg`, `favicon.png`, `apple-touch-icon.png` e imagens de produto). A pasta `midia-fonte` guarda originais para futuras edições; a cena de creme e a imagem de polpas são ilustrativas.
- Mantenha o WhatsApp comercial em `(91) 98877-5308`. O formulário apenas prepara a mensagem para revisão e não armazena nem envia dados automaticamente.

## Publicação na raiz de `https://www.norfrutas.com.br/`

Publique **somente o conteúdo interno de `dist/`** na pasta pública raiz do domínio (ex.: `public_html/`, `www/` ou diretório de saída configurado como `dist`). **Não envie o `index.html` da raiz do repositório** (ele existe apenas para prévia local e redireciona para `dist/index.html`).

Estrutura esperada na raiz publicada:

- `/index.html` -> responde `https://www.norfrutas.com.br/` (HTTP 200)
- `/en/index.html` -> responde `https://www.norfrutas.com.br/en/` (HTTP 200)
- `/es/index.html` -> responde `https://www.norfrutas.com.br/es/` (HTTP 200)
- `/robots.txt` -> `https://www.norfrutas.com.br/robots.txt` (HTTP 200)
- `/sitemap.xml` -> `https://www.norfrutas.com.br/sitemap.xml` (HTTP 200)
- `/assets/og-norfrutas.jpg` -> imagem de compartilhamento (HTTP 200)

## Redirecionamento dos endereços antigos `/dist/` (sem loop, preservando query e âncora)

Como a raiz publicada não terá mais uma pasta `/dist/` nem o antigo `index.html` que redirecionava para `/dist/`, redirecionar `/dist/*` para `/*` não cria loop. Os navegadores preservam automaticamente o fragmento `#secao` (âncora) em redirecionamentos `301`, e as regras abaixo preservam a query string (`?utm_source=...`):

### Apache (`.htaccess` na raiz publicada)

```apache
RewriteEngine On
RewriteRule ^dist/en(?:/index\.html|/)?$ /en/ [R=301,L,QSA]
RewriteRule ^dist/es(?:/index\.html|/)?$ /es/ [R=301,L,QSA]
RewriteRule ^dist(?:/index\.html|/)?$ / [R=301,L,QSA]
RewriteRule ^dist/(.+)$ /$1 [R=301,L,QSA]
```

### Nginx

```nginx
location ~* ^/dist/en(?:/index\.html|/)?$ { return 301 /en/$is_args$args; }
location ~* ^/dist/es(?:/index\.html|/)?$ { return 301 /es/$is_args$args; }
location ~* ^/dist(?:/index\.html|/)?$    { return 301 /$is_args$args; }
location ~* ^/dist/(.+)$                  { return 301 /$1$is_args$args; }
```

### Cloudflare (Redirect Rules / Bulk Redirects)

- Habilite **Preserve query string** nas regras (o `#hash` é mantido pelo navegador):
  - `/dist/en` e `/dist/en/*` -> `301` para `https://www.norfrutas.com.br/en/`
  - `/dist/es` e `/dist/es/*` -> `301` para `https://www.norfrutas.com.br/es/`
  - `/dist` e `/dist/index.html` e `/dist/` -> `301` para `https://www.norfrutas.com.br/`

### Netlify (`_redirects` dentro da raiz publicada)

```txt
/dist/en/index.html  /en/  301!
/dist/en             /en/  301!
/dist/en/            /en/  301!
/dist/es/index.html  /es/  301!
/dist/es             /es/  301!
/dist/es/            /es/  301!
/dist/index.html     /     301!
/dist                /     301!
/dist/               /     301!
/dist/*              /:splat 301!
```

### Vercel (`vercel.json`)

```json
{
  "redirects": [
    { "source": "/dist/en/index.html", "destination": "/en/", "permanent": true },
    { "source": "/dist/en", "destination": "/en/", "permanent": true },
    { "source": "/dist/es/index.html", "destination": "/es/", "permanent": true },
    { "source": "/dist/es", "destination": "/es/", "permanent": true },
    { "source": "/dist/index.html", "destination": "/", "permanent": true },
    { "source": "/dist", "destination": "/", "permanent": true },
    { "source": "/dist/:path*", "destination": "/:path*", "permanent": true }
  ]
}
```

## Backup e reversão

- Antes de subir a nova versão na hospedagem, faça cópia completa da pasta pública atual do servidor (ex.: `backup-public_html-YYYY-MM-DD`).
- No repositório local, o estado anterior às alterações foi preservado na branch local `backup-antes-ajustes-2026-12-16`. Para reverter localmente: `git checkout backup-antes-ajustes-2026-12-16` (ou restaurar a cópia de segurança na hospedagem).

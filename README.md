# Norfrutas | Site institucional

Site estático da **Norfrutas** organizado diretamente na raiz para publicação em `https://www.norfrutas.com.br/`, com versões em português do Brasil (`/`), inglês dos EUA (`/en/`) e espanhol (`/es/`), vídeo cinematográfico na abertura e fluxo comercial via WhatsApp.

## Testar localmente no Windows

Para abrir diretamente sem servidor, dê dois cliques em `index.html` na raiz da pasta `Norfrutas`. Para testar como em produção (com rotas limpas `/`, `/en/` e `/es/`):

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

(Ou usando Node.js servindo a raiz da pasta `Norfrutas`.) Depois acesse `http://127.0.0.1:8000/`, `http://127.0.0.1:8000/en/` e `http://127.0.0.1:8000/es/`.

## Estrutura do projeto

- `index.html`: página principal em português do Brasil (`/`).
- `en/index.html` e `es/index.html`: versões em inglês dos EUA (`/en/`) e espanhol (`/es/`).
- `style.css`, `app.js` e `language.js`: visual, menu, filtros, animações, controle de vídeo, preservação de seção no seletor de idioma e prévia da mensagem de WhatsApp.
- `assets/`: mídias publicadas (`filme-norfrutas.mp4`, `filme-norfrutas.webp`, `og-norfrutas.jpg`, `favicon.png`, `apple-touch-icon.png` e imagens de produto).
- `robots.txt` e `sitemap.xml`: indexação e mapa do site na raiz (`tools/` e `midia-fonte/` bloqueados no `robots.txt`).
- `tools/translations.psv` e `tools/build_languages.py`: tabela e gerador para manter `en/index.html` e `es/index.html` sincronizados a partir de `index.html`.
- `midia-fonte/`: originais para futuras edições; a cena de creme e a imagem de polpas são ilustrativas.
- Mantenha o WhatsApp comercial em `(91) 98877-5308`. O formulário apenas prepara a mensagem para revisão e não armazena nem envia dados automaticamente.

## Estrutura publicada em `https://www.norfrutas.com.br/`

- `/index.html` -> responde `https://www.norfrutas.com.br/` (HTTP 200)
- `/en/index.html` -> responde `https://www.norfrutas.com.br/en/` (HTTP 200)
- `/es/index.html` -> responde `https://www.norfrutas.com.br/es/` (HTTP 200)
- `/robots.txt` -> `https://www.norfrutas.com.br/robots.txt` (HTTP 200)
- `/sitemap.xml` -> `https://www.norfrutas.com.br/sitemap.xml` (HTTP 200)
- `/assets/og-norfrutas.jpg` -> imagem de compartilhamento (HTTP 200)

## Redirecionamento dos endereços antigos `/dist/` (sem loop, preservando query e âncora)

Como a pasta `/dist/` não existe mais na raiz publicada, redirecionar `/dist/*` para `/*` não cria loop. Os navegadores preservam automaticamente o fragmento `#secao` (âncora) em redirecionamentos `301`, e as regras abaixo preservam a query string (`?utm_source=...`):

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
  - `/dist`, `/dist/` e `/dist/index.html` -> `301` para `https://www.norfrutas.com.br/`

### Netlify (`_redirects` na raiz publicada)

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

- No repositório local, o estado anterior com a pasta `dist/` está preservado nos commits anteriores (`77de97e` e branch `backup-antes-ajustes-2026-12-16`).

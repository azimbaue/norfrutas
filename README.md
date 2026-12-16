# Norfrutas | Projeto editável para o Google Antigravity

Cópia da versão 5 da prévia privada, com o site estático, os três idiomas e o vídeo cinematográfico. A cópia não contém senhas, permissões do Sites, configuração de DNS nem o vínculo de publicação original.

## Abrir no Windows

Para abrir diretamente, dê dois cliques em `index.html` na raiz da pasta Norfrutas. Para testar com um servidor HTTP, siga os passos abaixo.

1. Extraia tudo do ZIP. Abra a pasta `Norfrutas` inteira no Google Antigravity (projeto com pasta local), não apenas a pasta `dist`.
2. Abra o terminal na raiz dessa pasta e execute:
   ```powershell
   py -m http.server 8000 --bind 127.0.0.1 --directory dist
   ```
   Se o Windows tiver o Python instalado, mas não reconhecer `py`, use `python` no lugar. O site não depende de Node, npm, banco de dados, Python ou FFmpeg para ser publicado em uma hospedagem estática. O Python só ajuda a iniciar a prévia local e a atualizar traduções.
3. No navegador, acesse `http://localhost:8000/`. Use o seletor PT / EN / ES. Para encerrar o servidor local, pressione Ctrl+C.

## Onde editar

- `dist/index.html`: página principal em português do Brasil.
- `tools/translations.psv`: tabela português, inglês dos EUA e espanhol. Edite a página principal e a tabela, depois rode `py tools/build_languages.py` na raiz para gerar `dist/en/index.html` e `dist/es/index.html` juntos.
- `dist/style.css` e `dist/app.js`: estilo, menu, filtros, animações, vídeo e preparação da mensagem de WhatsApp.
- `dist/assets`: mídias em uso, inclusive `filme-norfrutas.mp4` e `filme-norfrutas.webp`. A pasta `midia-fonte` contém imagens de origem para futuras edições do vídeo; a cena de creme é ilustrativa, não fotografia de um produto da marca.
- Mantenha o WhatsApp comercial da Norfrutas em (91) 98877-5308. O formulário só prepara uma mensagem; não armazena dados nem envia automaticamente.

## Evitar perder o ponto de partida

Guarde este ZIP original. Se usar GitHub, crie um repositório privado separado e registre um primeiro commit antes de editar. No Antigravity, peça uma alteração por vez no projeto existente, sem recriar o site.

Para publicação, envie o conteúdo de `dist/` para a raiz de `https://www.norfrutas.com.br`. O pacote de produção já inclui `robots.txt`, `sitemap.xml`, `canonical`, `hreflang`, Open Graph (`og-norfrutas.jpg`), favicons e dados estruturados (JSON-LD) prontos para indexação nos três idiomas.

Alterar os arquivos desta cópia não modifica a prévia original do ChatGPT Sites, o domínio oficial nem registros de e-mail. A configuração de publicação e de acesso é feita separadamente.

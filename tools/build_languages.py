#!/usr/bin/env python3
"""Build the two translated pages from dist/index.html and the translation table."""
import html
import re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
src=(dist/'index.html').read_text(encoding='utf-8')
words={}
for line in (root/'tools/translations.psv').read_text(encoding='utf-8').splitlines():
    pt,en,es=line.split('|')
    words[pt]=(en,es)
words['Norfrutas | Açaí, polpas e sorvetes para o seu negócio']=('Norfrutas | Açaí, fruit purées and ice cream for your business','Norfrutas | Açaí, pulpas y helados para tu negocio')
names={'pt-BR':'Português do Brasil','en':'English (US)','es':'Español'}
paths={'pt-BR':'index.html','en':'en/index.html','es':'es/index.html'}
def prefix(lang):
    return '' if lang=='pt-BR' else '../'
abbr={'pt-BR':'PT','en':'EN','es':'ES'}
labels={'pt-BR':'Idioma','en':'Language','es':'Idioma'}
locale={'pt-BR':'pt-BR','en':'en-US','es':'es'}
def switch(lang):
    links=''.join(f'<a href="{prefix(lang)}{paths[l]}" lang="{locale[l]}" hreflang="{locale[l]}" aria-label="{names[l]}" title="{names[l]}"'+(' aria-current="page"' if lang==l else '')+f'>{abbr[l]}</a>' for l in names)
    return f'<div class="lang-switch" role="group" aria-label="{labels[lang]}">{links}</div>'
def page(lang):
    idx=0 if lang=='en' else 1
    misses=set()
    def tr(raw,record=True):
        s=html.unescape(raw.strip()); key=' '.join(s.split())
        if key in words:
            leading=raw[:len(raw)-len(raw.lstrip())]; trailing=raw[len(raw.rstrip()):]
            return leading+html.escape(words[key][idx],quote=True)+trailing
        if record and key and not (key in {'Norfrutas','White Label','Açaí Brasil','●','•','·','norfrutas@hotmail.com','@acainorfrutas'} or key.startswith('WhatsApp:')):
            misses.add(key)
        return raw
    a=re.sub(r'<html lang="pt-BR">',f'<html lang="{locale[lang]}">',src)
    # Keep option values and data-profile language-neutral for preselected links.
    a=re.sub(r'<option>([^<]+)</option>',lambda m:f'<option value="{html.escape(html.unescape(m[1]),quote=True)}">{m[1]}</option>',a)
    a=re.sub(r'>([^<>]+)<',lambda m:'>'+tr(m[1])+'<',a)
    a=re.sub(r'(\b(?:alt|aria-label|placeholder)=")([^"]*)(")',lambda m:m[1]+tr(m[2])+m[3],a)
    a=re.sub(r'(<meta name="description" content=")([^"]*)(")',lambda m:m[1]+tr(m[2])+m[3],a)
    a=re.sub(r'((?:href|src|poster)=")(?=((?:assets/|style\.css|app\.js|language\.js)))',r'\1../',a)
    pt='Ol%C3%A1%2C%20gostaria%20de%20conversar%20sobre%20o%20White%20Label%20da%20Norfrutas.'
    from urllib.parse import quote
    greeting={'en':'Hello, I’d like to discuss a Norfrutas White Label project.','es':'Hola, me gustaría hablar sobre un proyecto White Label de Norfrutas.'}
    a=a.replace(pt,quote(greeting[lang],safe=''))
    if misses: raise ValueError(f'{lang}: missing translations: {sorted(misses)}')
    return a
def with_nav(s,lang):
    s=re.sub(r'<div class="lang-switch" role="group" aria-label="[^"]*">.*?</div>','',s)
    s=re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">','',s)
    if '</nav>' not in s: raise ValueError('Missing navigation')
    s=s.replace('</nav>','</nav>'+switch(lang),1)
    alternates=''.join(f'<link rel="alternate" hreflang="{locale[l]}" href="{prefix(lang)}{u}">' for l,u in paths.items())+f'<link rel="alternate" hreflang="x-default" href="{prefix(lang)}index.html">'
    return s.replace('</head>',alternates+'</head>',1)
for lg in ('en','es'):
    # Strip generated switch and alternates before extraction when rerunning.
    src=re.sub(r'<div class="lang-switch" role="group" aria-label="[^"]*">.*?</div>','',src)
    src=re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">','',src)
    p=dist/lg/'index.html';p.parent.mkdir(exist_ok=True)
    p.write_text(with_nav(page(lg),lg),encoding='utf-8')
(dist/'index.html').write_text(with_nav(src,'pt-BR'),encoding='utf-8')

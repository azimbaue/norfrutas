#!/usr/bin/env python3
"""Build the two translated pages from index.html and the translation table."""
import html
import json
import re
from pathlib import Path
from urllib.parse import quote

SITE_ORIGIN = 'https://www.norfrutas.com.br'
root = Path(__file__).resolve().parents[1]
src = (root / 'index.html').read_text(encoding='utf-8')
words = {}
for line in (root / 'tools/translations.psv').read_text(encoding='utf-8').splitlines():
    pt, en, es = line.split('|')
    words[pt] = (en, es)
words['Norfrutas | Açaí, polpas e sorvetes para o seu negócio'] = (
    'Norfrutas | Açaí, fruit purées and ice cream for your business',
    'Norfrutas | Açaí, pulpas y helados para tu negocio',
)
names = {'pt-BR': 'Português do Brasil', 'en': 'English (US)', 'es': 'Español'}
paths = {'pt-BR': './', 'en': 'en/', 'es': 'es/'}
canonical_urls = {
    'pt-BR': f'{SITE_ORIGIN}/',
    'en': f'{SITE_ORIGIN}/en/',
    'es': f'{SITE_ORIGIN}/es/',
}
og_locales = {'pt-BR': 'pt_BR', 'en': 'en_US', 'es': 'es_ES'}
og_descriptions = {
    'pt-BR': 'Conheça nossas linhas e fale com o comercial sobre distribuição, representação ou White Label.',
    'en': 'Explore our product ranges and talk to our sales team about distribution, sales representation or White Label.',
    'es': 'Conoce nuestras líneas y habla con el equipo comercial sobre distribución, representación o White Label.',
}
og_image_alts = {
    'pt-BR': 'Logo oficial da Norfrutas',
    'en': 'Official Norfrutas logo',
    'es': 'Logotipo oficial de Norfrutas',
}
abbr = {'pt-BR': 'PT', 'en': 'EN', 'es': 'ES'}
labels = {'pt-BR': 'Idioma', 'en': 'Language', 'es': 'Idioma'}
locale = {'pt-BR': 'pt-BR', 'en': 'en-US', 'es': 'es'}


def prefix(lang):
    return '' if lang == 'pt-BR' else '../'


def switch(lang):
    def rel_href(target_lang):
        if lang == target_lang:
            return './'
        if lang == 'pt-BR':
            return paths[target_lang]
        return '../' if target_lang == 'pt-BR' else '../' + paths[target_lang]

    links = ''.join(
        f'<a href="{rel_href(l)}" lang="{locale[l]}" hreflang="{locale[l]}" '
        f'aria-label="{names[l]}" title="{names[l]}"'
        + (' aria-current="page"' if lang == l else '')
        + f'>{abbr[l]}</a>'
        for l in names
    )
    return f'<div class="lang-switch" role="group" aria-label="{labels[lang]}">{links}</div>'


def strip_generated(s):
    s = re.sub(r'<div class="lang-switch" role="group" aria-label="[^"]*">.*?</div>', '', s)
    s = re.sub(r'<link rel="(?:canonical|alternate)"[^>]*>', '', s)
    s = re.sub(r'<meta (?:property="og:[^"]*"|name="twitter:[^"]*")[^>]*>', '', s)
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', '', s)
    return s


def build_seo_tags(s, lang):
    title_m = re.search(r'<title>([^<]+)</title>', s)
    desc_m = re.search(r'<meta name="description" content="([^"]*)">', s)
    title = html.unescape(title_m.group(1)) if title_m else 'Norfrutas'
    desc = og_descriptions.get(lang) or (html.unescape(desc_m.group(1)) if desc_m else '')
    url = canonical_urls[lang]
    og_image = f'{SITE_ORIGIN}/assets/og-norfrutas-logo-v2.jpg'
    alt_locales = ''.join(
        f'<meta property="og:locale:alternate" content="{og_locales[l]}">'
        for l in names if l != lang
    )
    alternates = (
        f'<link rel="canonical" href="{url}">'
        + ''.join(f'<link rel="alternate" hreflang="{locale[l]}" href="{canonical_urls[l]}">' for l in names)
        + f'<link rel="alternate" hreflang="x-default" href="{canonical_urls["pt-BR"]}">'
    )
    social = (
        f'<meta property="og:type" content="website">'
        f'<meta property="og:site_name" content="Norfrutas">'
        f'<meta property="og:locale" content="{og_locales[lang]}">{alt_locales}'
        f'<meta property="og:url" content="{url}">'
        f'<meta property="og:title" content="{html.escape(title, quote=True)}">'
        f'<meta property="og:description" content="{html.escape(desc, quote=True)}">'
        f'<meta property="og:image" content="{og_image}">'
        f'<meta property="og:image:type" content="image/jpeg">'
        f'<meta property="og:image:width" content="1200">'
        f'<meta property="og:image:height" content="630">'
        f'<meta property="og:image:alt" content="{html.escape(og_image_alts[lang], quote=True)}">'
        f'<meta name="twitter:card" content="summary_large_image">'
        f'<meta name="twitter:title" content="{html.escape(title, quote=True)}">'
        f'<meta name="twitter:description" content="{html.escape(desc, quote=True)}">'
        f'<meta name="twitter:image" content="{og_image}">'
    )
    faqs = [
        {
            '@type': 'Question',
            'name': html.unescape(q),
            'acceptedAnswer': {'@type': 'Answer', 'text': html.unescape(a)},
        }
        for q, a in re.findall(r'<details><summary>([^<]+)</summary><p>([^<]+)</p></details>', s)
    ]
    ld = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Organization',
                '@id': f'{SITE_ORIGIN}/#organization',
                'name': 'Norfrutas',
                'legalName': 'Norfrutas LTDA',
                'url': f'{SITE_ORIGIN}/',
                'logo': f'{SITE_ORIGIN}/assets/logo.webp',
                'image': og_image,
                'foundingDate': '2006-06',
                'email': 'norfrutas@hotmail.com',
                'telephone': '+55-91-98877-5308',
                'address': {
                    '@type': 'PostalAddress',
                    'addressLocality': 'Castanhal',
                    'addressRegion': 'PA',
                    'addressCountry': 'BR',
                },
                'sameAs': ['https://www.instagram.com/acainorfrutas/', 'https://www.facebook.com/acainorfrutas'],
                'contactPoint': {
                    '@type': 'ContactPoint',
                    'contactType': 'sales',
                    'telephone': '+55-91-98877-5308',
                    'email': 'norfrutas@hotmail.com',
                    'availableLanguage': ['pt-BR', 'en', 'es'],
                },
            },
            {
                '@type': 'WebSite',
                '@id': f'{SITE_ORIGIN}/#website',
                'url': f'{SITE_ORIGIN}/',
                'name': 'Norfrutas',
                'inLanguage': locale[lang],
                'publisher': {'@id': f'{SITE_ORIGIN}/#organization'},
            },
            {'@type': 'FAQPage', 'mainEntity': faqs},
        ],
    }
    json_ld = f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(",", ":"))}</script>'
    return alternates + social, json_ld


def page(base_src, lang):
    idx = 0 if lang == 'en' else 1
    misses = set()

    def tr(raw, record=True):
        s = html.unescape(raw.strip())
        key = ' '.join(s.split())
        if key in words:
            leading = raw[: len(raw) - len(raw.lstrip())]
            trailing = raw[len(raw.rstrip()) :]
            return leading + html.escape(words[key][idx], quote=True) + trailing
        if record and key and not (
            key in {'Norfrutas', 'White Label', 'Açaí Brasil', '●', '•', '·', 'norfrutas@hotmail.com', '@acainorfrutas', 'Instagram: @acainorfrutas', 'Facebook: /acainorfrutas', 'Gambare'}
            or key.startswith('WhatsApp:')
        ):
            misses.add(key)
        return raw

    a = re.sub(r'<html lang="pt-BR">', f'<html lang="{locale[lang]}">', base_src)
    a = re.sub(
        r'<option>([^<]+)</option>',
        lambda m: f'<option value="{html.escape(html.unescape(m[1]), quote=True)}">{m[1]}</option>',
        a,
    )
    a = re.sub(r'>([^<>]+)<', lambda m: '>' + tr(m[1]) + '<', a)
    a = re.sub(r'(\b(?:alt|aria-label|placeholder)=")([^"]*)(")', lambda m: m[1] + tr(m[2]) + m[3], a)
    a = re.sub(r'(<meta name="description" content=")([^"]*)(")', lambda m: m[1] + tr(m[2]) + m[3], a)
    a = re.sub(r'((?:href|src|poster)=")(?=((?:assets/|style\.css|app\.js|language\.js)))', r'\1../', a)
    pt = 'Ol%C3%A1%2C%20gostaria%20de%20conversar%20sobre%20o%20White%20Label%20da%20Norfrutas.'
    greeting = {
        'en': 'Hello, I’d like to discuss a Norfrutas White Label project.',
        'es': 'Hola, me gustaría hablar sobre un proyecto White Label de Norfrutas.',
    }
    a = a.replace(pt, quote(greeting[lang], safe=''))
    if misses:
        raise ValueError(f'{lang}: missing translations: {sorted(misses)}')
    return a


def with_nav_and_seo(s, lang):
    s = strip_generated(s)
    if '</nav>' not in s:
        raise ValueError('Missing navigation')
    s = s.replace('</nav>', '</nav>' + switch(lang), 1)
    head_meta, json_ld = build_seo_tags(s, lang)
    s = s.replace('<link rel="icon"', head_meta + '<link rel="icon"', 1)
    s = s.replace('</head>', json_ld + '</head>', 1)
    return s


clean_src = strip_generated(src)
for lg in ('en', 'es'):
    p = root / lg / 'index.html'
    p.parent.mkdir(exist_ok=True)
    p.write_text(with_nav_and_seo(page(clean_src, lg), lg), encoding='utf-8')
(root / 'index.html').write_text(with_nav_and_seo(clean_src, 'pt-BR'), encoding='utf-8')

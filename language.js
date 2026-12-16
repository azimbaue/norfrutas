(() => {
  const isFile = location.protocol === 'file:';
  const pages = isFile
    ? { pt: 'index.html', en: 'en/index.html', es: 'es/index.html' }
    : { pt: './', en: 'en/', es: 'es/' };
  const supported = code => Object.prototype.hasOwnProperty.call(pages, code);
  const current = document.documentElement.lang.split('-')[0];
  const url = new URL(location.href);
  const explicit = url.searchParams.get('lang');
  if (!supported(explicit)) return;

  try { localStorage.setItem('norfrutas-lang', explicit); } catch {}
  if (current === explicit) return;

  const target = new URL(pages[explicit], document.currentScript.src);
  const params = new URLSearchParams(url.search);
  params.delete('lang');
  target.search = params.toString() ? '?' + params.toString() : '';
  target.hash = url.hash;
  if (target.href !== url.href) location.replace(target.href);
})();

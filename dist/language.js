(() => {
  const pages = { pt: 'index.html', en: 'en/index.html', es: 'es/index.html' };
  const url = new URL(location.href);
  const explicit = url.searchParams.get('lang');
  const browser = (navigator.language || 'pt').toLowerCase().split('-')[0];
  const supported = code => Object.prototype.hasOwnProperty.call(pages, code);
  const preferred = supported(explicit) ? explicit : supported(browser) ? browser : 'pt';
  if (document.documentElement.lang.split('-')[0] === preferred) return;

  const target = new URL(pages[preferred], document.currentScript.src);
  target.search = url.search;
  target.hash = url.hash;
  if (target.href !== url.href) location.replace(target.href);
})();

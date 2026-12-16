(() => {
  const pages = { pt: 'index.html', en: 'en/index.html', es: 'es/index.html' };
  const supported = code => Object.prototype.hasOwnProperty.call(pages, code);
  const current = document.documentElement.lang.split('-')[0];
  const url = new URL(location.href);
  const explicit = url.searchParams.get('lang');
  const key = 'norfrutas-lang';
  const readSaved = () => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  const saveChoice = code => {
    try { localStorage.setItem(key, code); } catch {}
  };

  let preferred = current;
  if (supported(explicit)) {
    preferred = explicit;
    saveChoice(explicit);
  } else if (current === 'pt') {
    const saved = readSaved();
    const browser = (navigator.language || 'pt').toLowerCase().split('-')[0];
    preferred = supported(saved) ? saved : supported(browser) ? browser : 'pt';
  }

  if (current === preferred) return;

  const target = new URL(pages[preferred], document.currentScript.src);
  target.search = url.search;
  target.hash = url.hash;
  if (target.href !== url.href) location.replace(target.href);
})();

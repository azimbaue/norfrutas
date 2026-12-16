const translations={"pt":{"rangeOne":"1 linha exibida","rangeMany":"{n} linhas exibidas","productPrompt":"Gostaria de saber mais sobre a linha {name}.","greeting":"Olá, equipe Norfrutas!","name":"Nome","interest":"Interesse","city":"Cidade/UF","company":"Empresa","message":"Mensagem"},"en":{"rangeOne":"1 product range shown","rangeMany":"{n} product ranges shown","productPrompt":"I’d like to know more about the {name} range.","greeting":"Hello, Norfrutas sales team!","name":"Name","interest":"Interest","city":"City/region","company":"Company","message":"Message","products":{"acai":["Açaí and blends","For businesses that serve or resell açaí.",["Bowls and cups with fruit and toppings","Shakes and smoothies","Desserts and portions for resale"]],"polpas":["Fruit purées","Fruit bases for everyday preparation.",["Juices and drinks","Smoothies","Desserts and other recipes"]],"cremes":["Dessert creams","Options for creating recipes and adding variety to your display.",["Layered desserts","Menu pairings","Individual dessert portions"]],"sorvetes":["Ice cream and sorbets","Frozen desserts for resale and foodservice.",["Display cases and retail outlets","Dessert menus","Events and gatherings"]]}},"es":{"rangeOne":"1 línea visible","rangeMany":"{n} líneas visibles","productPrompt":"Me gustaría saber más sobre la línea {name}.","greeting":"¡Hola, equipo comercial de Norfrutas!","name":"Nombre","interest":"Interés","city":"Ciudad/región","company":"Empresa","message":"Mensaje","products":{"acai":["Açaí y mezclas","Una línea para negocios que sirven o revenden açaí.",["Boles y copas con frutas y complementos","Batidos y smoothies","Postres y porciones para reventa"]],"polpas":["Pulpas de frutas","Una base de fruta para las preparaciones del día a día.",["Jugos y bebidas","Batidos","Postres y otras recetas"]],"cremes":["Cremas","Opciones para crear recetas y variar las combinaciones de la vitrina.",["Preparación de copas","Combinaciones en el menú","Postres en porciones"]],"sorvetes":["Helados y sorbetes","Helados para reventa y servicio de postres.",["Vitrinas y puntos de venta","Menús de postres","Eventos y celebraciones"]]}}};
const lang=document.documentElement.lang.split("-")[0];
const ui=translations[lang]||translations.pt;
const isFile=location.protocol==="file:";
let activeSectionId="";
for (const link of document.querySelectorAll(".lang-switch a")) {
  const code = link.lang.split("-")[0];
  const rawHref = link.getAttribute("href") || "./";
  const resolvedHref = isFile && rawHref.endsWith("/") ? rawHref + "index.html" : rawHref;
  const target = new URL(resolvedHref, location.href);
  const params = new URLSearchParams(location.search);
  params.delete("lang");
  target.search = params.toString() ? "?" + params.toString() : "";
  const update = () => {
    const hash = location.hash || (activeSectionId ? "#" + activeSectionId : "");
    link.href = target.href + hash;
  };
  update();
  addEventListener("hashchange", update);
  link.addEventListener("click", () => {
    update();
    try { localStorage.setItem("norfrutas-lang", code); } catch {}
  });
}
const menu=document.querySelector('.menu'),nav=document.querySelector('#nav');menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu.setAttribute('aria-expanded','false');nav.classList.remove('open');menu.focus()}});const filter=document.querySelectorAll('[data-filter]'),cards=document.querySelectorAll('[data-category]');for(const button of filter)button.addEventListener('click',()=>{const category=button.dataset.filter;filter.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let n=0;cards.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;if(!card.hidden)n++});document.querySelector('#count').textContent=n===1?ui.rangeOne:ui.rangeMany.replace('{n}',n)});const data=ui.products||{acai:['Açaí e mix','Uma linha para operações que servem ou revendem açaí.',['Tigelas e taças com frutas e complementos','Vitaminas e smoothies','Sobremesas e porções para revenda']],polpas:['Polpas de frutas','Uma base de fruta para o preparo no dia a dia.',['Sucos e bebidas','Smoothies','Sobremesas e outras receitas']],cremes:['Cremes','Opções para compor receitas e variar as combinações da vitrine.',['Montagem de taças','Combinações no cardápio','Sobremesas servidas em porções']],sorvetes:['Sorvetes e sorbets','Gelados para revenda e serviço de sobremesa.',['Vitrines e pontos de revenda','Cardápio de sobremesas','Eventos e confraternizações']]};const dialog=document.querySelector('#product-dialog'),close=document.querySelector('#close-dialog'),consult=document.querySelector('#consult-product');let current='',lastAutoPrompt='';document.querySelectorAll('[data-product]').forEach(b=>b.addEventListener('click',()=>{const [title,desc,uses]=data[b.dataset.product];current=title;document.querySelector('#product-title').textContent=title;document.querySelector('#product-description').textContent=desc;document.querySelector('#product-uses').replaceChildren(...uses.map(use=>{const li=document.createElement('li');li.textContent=use;return li}));dialog.showModal();close.focus()}));close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});const perfil=document.querySelector('#perfil'),form=document.querySelector('#lead'),handoff=document.querySelector('#handoff'),mensagem=document.querySelector('#mensagem');document.querySelectorAll('[data-profile]').forEach(a=>a.addEventListener('click',()=>{perfil.value=a.dataset.profile;handoff.hidden=true;requestAnimationFrame(()=>perfil.focus({preventScroll:true}))}));consult.addEventListener('click',()=>{perfil.value='Produtos';const nextPrompt=ui.productPrompt.replace('{name}',current);if(!mensagem.value.trim()||mensagem.value.trim()===lastAutoPrompt){mensagem.value=nextPrompt;lastAutoPrompt=nextPrompt}handoff.hidden=true;dialog.close();requestAnimationFrame(()=>perfil.focus({preventScroll:true}))});form.addEventListener('input',()=>handoff.hidden=true);form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const val=id=>document.querySelector(id).value.trim(),name=val('#nome'),city=val('#cidade'),company=val('#empresa-nome'),msg=mensagem.value.trim();if(!name||!city){const field=document.querySelector(name?'#cidade':'#nome');field.value='';field.reportValidity();return}const draft=[ui.greeting,ui.name+': '+name,ui.interest+': '+perfil.selectedOptions[0].textContent,ui.city+': '+city,company?ui.company+': '+company:'',msg?ui.message+': '+msg:''].filter(Boolean).join('\n');document.querySelector('#draft').textContent=draft;const wa=document.querySelector('#whatsapp');wa.href='https://wa.me/5591988775308?text='+encodeURIComponent(draft);handoff.hidden=false;wa.focus({preventScroll:true})});

/* Motion layer, shared by Portuguese, English and Spanish. */
(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const canAnimate = () => !preference.matches && typeof Element.prototype.animate === 'function';
  const animations = new Set();
  const play = (element, frames, timing) => {
    if (!canAnimate()) return null;
    const animation = element.animate(frames, timing);
    animations.add(animation);
    const retire = () => animations.delete(animation);
    animation.addEventListener('finish', retire, {once: true});
    animation.addEventListener('cancel', retire, {once: true});
    return animation;
  };
  preference.addEventListener?.('change', () => {
    if (preference.matches) for (const animation of animations) animation.cancel();
  });
  const fadeUp = (element, duration = 400, rise = 13, delay = 0) => play(element, [
    {opacity: .72, transform: 'translateY(' + rise + 'px)'},
    {opacity: 1, transform: 'translateY(0)'}
  ], {duration, delay, fill: 'backwards', easing: 'cubic-bezier(.22,.61,.36,1)'});

  const sections = [...document.querySelectorAll(
    '.section-head, .about-inner > div:last-child, .wl-grid, .wl-process, .contact-inner > div:first-child, .faq > div:first-child'
  )];
  if ('IntersectionObserver' in window) {
    const entrance = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entrance.unobserve(entry.target);
        fadeUp(entry.target);
      }
    }, {rootMargin: '0px 0px -28px 0px', threshold: 0.12});
    for (const section of sections) entrance.observe(section);
  }

  const links = [...document.querySelectorAll('#nav a[href^="#"]')];
  const destinations = [...new Set(links.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean))]
    .sort((a,b) => a === b ? 0 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  let frame = 0;
  let lastSection;
  const highlightSection = () => {
    frame = 0;
    const boundary = Math.min(150, innerHeight * .22);
    let active = null;
    for (const element of destinations) {
      const top = element.getBoundingClientRect().top;
      if (top > boundary) break;
      active = element;
    }
    if (lastSection === active) return;
    lastSection = active;
    activeSectionId = active ? active.id : '';
    for (const link of links) {
      if (active && link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };
  const queueHighlight = () => { if (!frame) frame = requestAnimationFrame(highlightSection); };
  addEventListener('scroll', queueHighlight, {passive: true});
  addEventListener('resize', queueHighlight, {passive: true});
  addEventListener('hashchange', queueHighlight);
  queueHighlight();

  document.addEventListener('click', event => {
    const element = event.target.closest('.pill, .filters button, .menu, .lang-switch a');
    if (!element || event.defaultPrevented || !canAnimate()) return;
    if (element.matches('.filters button')) {
      [...document.querySelectorAll('.product:not([hidden])')].forEach((card,index) => fadeUp(card, 290, 8, index * 32));
    }
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dot = document.createElement('span');
    dot.className = 'motion-ripple';
    dot.setAttribute('aria-hidden', 'true');
    const x = event.detail > 0 ? Math.max(0, Math.min(rect.width, event.clientX - rect.left)) : rect.width / 2;
    const y = event.detail > 0 ? Math.max(0, Math.min(rect.height, event.clientY - rect.top)) : rect.height / 2;
    dot.style.left = x + 'px';
    dot.style.top = y + 'px';
    element.append(dot);
    const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
    const animation = play(dot, [
      {opacity: .22, transform: 'translate(-50%,-50%) scale(.2)'},
      {opacity: 0, transform: 'translate(-50%,-50%) scale(' + (radius / 5) + ')'}
    ], {duration: 390, easing: 'ease-out'});
    if (animation) animation.finished.then(() => dot.remove(), () => dot.remove());
    else dot.remove();
  });
})();


/* Silent film playback with accessible play/pause control and static fallback. */
(() => {
  const stage = document.querySelector('.cinema');
  if (!stage) return;
  const video = stage.querySelector('video');
  const source = video.querySelector('source');
  const button = stage.querySelector('.cinema-toggle');
  const label = stage.querySelector('.cinema-label');
  const srcUrl = source?.dataset.src || '';
  const language = document.documentElement.lang.split('-')[0];
  const [playLabel, pauseLabel] = ({
    pt: ['Reproduzir vídeo','Pausar vídeo'],
    en: ['Play video','Pause video'],
    es: ['Reproducir vídeo','Pausar vídeo']
  })[language] || ['Reproduzir vídeo','Pausar vídeo'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = navigator.connection?.saveData === true;
  const key = 'norfrutas-film-paused';
  const storePause = paused => {
    try { sessionStorage.setItem(key, paused ? '1' : '0'); } catch {}
  };
  let choice = null;
  try { if (sessionStorage.getItem(key) === '1') choice = false; } catch {}
  let visible = !('IntersectionObserver' in window);
  let failed = !srcUrl;

  const refreshUI = (isPlaying = !video.paused && !video.ended) => {
    stage.classList.toggle('is-playing', isPlaying);
    button.setAttribute('aria-pressed', String(isPlaying));
    label.textContent = isPlaying ? pauseLabel : playLabel;
  };
  const stop = () => {
    video.pause();
    refreshUI(false);
  };
  const start = () => {
    if (failed) return;
    if (!video.getAttribute('src')) {
      video.src = srcUrl;
      video.load();
    }
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    const playPromise = video.play();
    refreshUI(true);
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(() => {
        if (choice === false || document.hidden || (!visible && choice !== true)) {
          stop();
          return;
        }
        stage.classList.add('is-ready');
        refreshUI(true);
      }).catch(() => {
        refreshUI(false);
      });
    }
  };
  const update = () => {
    if (failed) return;
    const allowed = choice === true || (choice !== false && !motion.matches && !saveData);
    if (!allowed || !visible || document.hidden) {
      stop();
      return;
    }
    start();
  };
  const handleError = () => {
    failed = true;
    video.pause();
    stage.classList.remove('is-ready', 'is-playing');
    button.hidden = true;
  };

  video.addEventListener('playing', () => {
    stage.classList.add('is-ready');
    refreshUI(true);
  });
  video.addEventListener('pause', () => refreshUI(false));
  video.addEventListener('error', handleError);
  if (source) source.addEventListener('error', handleError);

  button.addEventListener('click', () => {
    if (failed) return;
    const isPlaying = stage.classList.contains('is-playing') && !video.paused;
    choice = !isPlaying;
    storePause(!choice);
    if (choice) start();
    else stop();
  });

  motion.addEventListener?.('change', () => {
    if (motion.matches) {
      if (choice === true) choice = null;
      stage.classList.remove('is-ready');
    }
    update();
  });
  document.addEventListener('visibilitychange', update);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, {threshold: .12});
    observer.observe(stage.querySelector('.cinema-screen'));
  }

  button.hidden = failed;
  refreshUI(false);
  update();
})();

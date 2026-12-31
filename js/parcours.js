// Accueil : un parcours de 24 mois que l'on fait avancer dans le paysage.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const ico = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap;
if (window.gsap) gsap.defaults({ ease: 'power3.out', duration: .5 });
{
  const etapes = [
    { m: 0, n: 'Diagnostic initial', tag: 'Entrée en parcours', f: [0, 0, 0], c: 10, a: 'Fixer le premier point d’étape' },
    { m: 6, n: 'Point d’étape', tag: 'Parcours à jour', f: [1, 1, 0], c: 35, a: 'Inscrire Lina au code de la route' },
    { m: 12, n: 'Évaluation', tag: 'Parcours à jour', f: [1, 3, 1], c: 58, a: 'Préparer une immersion' },
    { m: 16, n: 'Immersion', tag: 'En entreprise', f: [2, 3, 3], c: 72, a: 'Faire signer le compte rendu' },
    { m: 21, n: 'Alerte agrément', tag: 'Fin d’agrément dans 3 mois', f: [3, 3, 3], c: 84, a: 'Préparer la sortie et le relais', hot: 1 },
    { m: 24, n: 'CDI signé', tag: 'Sortie : emploi durable', f: [3, 3, 3], c: 91, a: 'Prendre des nouvelles après la sortie', ok: 1 }
  ];
  const freins = ['Mobilité', 'Logement', 'Accès au numérique'], etats = ['Identifié', 'En cours', 'Partiellement résolu', 'Résolu'];
  const svg = $('#land'), scene = $('#scene'), route = $('#R'), L = route.getTotalLength(), H = 295;
  const N = 150, P = [], half = t => 10 - 5 * t;
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = route.getPointAtLength(Math.max(0, t * L - 1)), b = route.getPointAtLength(Math.min(L, t * L + 1)), p = route.getPointAtLength(t * L);
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    // la largeur se tasse verticalement : le chemin est vu de biais
    P.push({ x: p.x, y: p.y, nx: -(b.y - a.y) / d * half(t), ny: (b.x - a.x) / d * half(t) * .62 });
  }
  const at = t => { const k = Math.min(N, Math.max(0, t * N)), i = Math.min(N - 1, Math.floor(k)), r = k - i, a = P[i], b = P[i + 1], o = {}; for (const q in a) o[q] = a[q] + (b[q] - a[q]) * r; return o; };
  const ribbon = (t, dy = 0) => {
    const n = Math.floor(t * N), l = P.slice(0, n + 1); l.push(at(t));
    const g = (s, a) => a.map(p => (p.x + s * p.nx).toFixed(1) + ' ' + (p.y + s * p.ny + dy).toFixed(1));
    return 'M' + [...g(1, l), ...g(-1, l).reverse()].join('L') + 'Z';
  };
  $('#tr-0').setAttribute('d', ribbon(1)); $('#tr-b').setAttribute('d', ribbon(1, 6));

  $('#pins').innerHTML = etapes.map((e, i) => `<button data-i="${i}" class="${e.hot ? 'hot' : ''}"><i></i><span>${e.n}</span></button>`).join('');
  const pins = $$('#pins button'), range = $('#mois');
  $('#f-freins').innerHTML = freins.map(f => `<li><span>${f}</span><b data-e=""></b></li>`).join('');
  const chips = $$('#f-freins b'), state = { m: 12 };
  let cur = -1, W = 0, Hp = 0;

  const camera = x => {
    const r = W / Hp; let w, h, x0, y0;
    if (r >= 1600 / H) { w = 1600; h = 1600 / r; x0 = 0; y0 = (H - h) / 2; }
    else { h = H; w = H * r; y0 = 0; x0 = Math.min(1600 - w, Math.max(0, x - w / 2)); }
    svg.setAttribute('viewBox', `${x0} ${y0} ${w} ${h}`);
    return { x0, y0, k: W / w };
  };
  const swap = (el, txt) => {
    if (!calm) { el.textMotion?.kill(); gsap.set(el,{opacity:1,y:0}); }
    if (el.textContent === txt) return;
    if (calm || cur < 0) { el.textContent = txt; return; }
    gsap.killTweensOf(el);
    el.textMotion = gsap.timeline().to(el, { opacity: 0, y: -4, duration: .12, ease: 'power1.in' }).add(() => { el.textContent = txt; }).fromTo(el, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: .28 });
  };
  const draw = () => {
    const m = state.m, t = m / 24, p = at(t), c = camera(p.x), s = 1.25 - .4 * t;
    $('#tr-1').setAttribute('d', ribbon(t));
    const w = Math.sin(t * L / 9) * (calm ? .4 : 1) * 26;
    $('#walker').setAttribute('transform', `translate(${p.x} ${p.y}) scale(${s})`);
    $('#legf').setAttribute('transform', `rotate(${w} 0 -24)`); $('#legb').setAttribute('transform', `rotate(${-w} 0 -24)`);
    $('#armf').setAttribute('transform', `rotate(${-w} 1 -43)`); $('#armb').setAttribute('transform', `rotate(${w} 0 -44)`);
    let i = 0; etapes.forEach((e, k) => { if (m >= e.m - .01) i = k; });
    pins.forEach((b, k) => {
      const q = at(etapes[k].m / 24), x = (q.x - c.x0) * c.k, y = (q.y - c.y0) * c.k;
      b.style.transform = `translate(${x}px,${y}px)`;
      const clipped = x < 51 || x > W - 51;
      b.style.visibility = clipped ? 'hidden' : 'visible';
      b.classList.toggle('done', m >= etapes[k].m - .01); b.classList.toggle('on', k === i);
      b.setAttribute('aria-pressed', k === i);
    });
    const e = etapes[i], n = etapes[i + 1], f = n ? (m - e.m) / (n.m - e.m) : 0, comp = Math.round(e.c + (n ? (n.c - e.c) * f : 0));
    $('#f-comp').textContent = comp; $('#f-bar').style.transform = `scaleX(${comp / 100})`;
    $('#m-lab').textContent = 'Mois ' + Math.round(m); range.value = m; range.style.setProperty('--p', t * 100 + '%');
    range.setAttribute('aria-valuetext', `Mois ${Math.round(m)} sur 24, ${e.n}`);
    if (i !== cur) {
      swap($('#f-step'), e.n); swap($('#f-tag'), e.tag); swap($('#f-next'), e.a);
      $('#f-tag').className = e.hot ? 'hot' : e.ok ? 'ok' : '';
      chips.forEach((b, k) => { swap(b, etats[e.f[k]]); b.dataset.e = e.f[k]; });
      cur = i;
    }
  };
  const size = () => { W = scene.clientWidth; Hp = scene.clientHeight; if (W) draw(); };
  const ro = new ResizeObserver(size); ro.observe(scene); size();

  const play = $('#play'); let tw = null;
  const icon = on => { play.innerHTML = ico(on ? 'pause' : 'play'); play.setAttribute('aria-label', on ? 'Mettre en pause' : calm ? 'Afficher l’étape suivante' : 'Lire le parcours'); };
  const stop = () => { if (tw) tw.kill(); tw = null; icon(false); };
  const go = (m, d, ease = 'power2.inOut') => {
    stop(); if (calm) { state.m = m; draw(); return; }
    icon(true); tw = gsap.to(state, { m, duration: d, ease, onUpdate: draw, onComplete: stop });
  };
  range.addEventListener('input', () => { stop(); state.m = +range.value; draw(); });
  pins.forEach((b, k) => b.addEventListener('click', () => go(etapes[k].m, .5 + Math.abs(etapes[k].m - state.m) * .07)));
  play.addEventListener('click', () => { if (tw) return stop(); if (state.m > 23.9) { state.m = 0; draw(); } if (calm) return go(etapes.find(e => e.m > state.m)?.m ?? 0, 0); go(24, (24 - state.m) * .42 + .4, 'none'); });
  if (!calm) {
    gsap.from('.pitch > *, .fiche', { y: 14, opacity: .25, stagger: .07, duration: .65, clearProps: 'transform,opacity' });
    state.m = 0; draw(); go(12, 3.8);
  }
  if (calm) play.setAttribute('aria-label','Afficher l’étape suivante');
  const header = $('.top');
  const scrolled = () => header.classList.toggle('scrolled', scrollY > 26);
  addEventListener('scroll', scrolled, {passive:true}); scrolled();
  document.addEventListener('click', e => {
    if (!e.target.closest('.bar')) close();
    if (e.target.closest('[data-start]')) return stop();
    const link = e.target.closest('a[href^="#"]');
    if (!link || calm || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    target.scrollIntoView({behavior:'smooth'});
    if (target !== document.body) {
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
      target.focus({preventScroll:true});
    }
  });

  const bg = $('#burger'), menu = $('#menu'), close = () => { menu.classList.remove('open'); bg.setAttribute('aria-expanded', false); };
  bg.addEventListener('click', () => bg.setAttribute('aria-expanded', menu.classList.toggle('open')));
  menu.addEventListener('click', e => e.target.closest('a') && close());
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { close(); bg.focus(); } });
}

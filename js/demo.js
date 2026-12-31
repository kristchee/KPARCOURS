// Démo : un petit état partagé, cinq pages, des compteurs calculés à partir des données.
{
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const etats = ['Identifié', 'En cours de résolution', 'Partiellement résolu', 'Résolu'];
  const lundi = new Date(); lundi.setHours(0, 0, 0, 0);
  { const j = lundi.getDay(); lundi.setDate(lundi.getDate() + (j === 0 ? 1 : j === 6 ? 2 : 1 - j)); }
  const jour = i => { const d = new Date(lundi); d.setDate(d.getDate() + i); return d; };
  const ini = n => n.split(' ').map(x => x[0]).join('');
  const neuf = () => ({
    page: 'tableau', q: '', tri: 'prio', sel: 0, doc: 0, per: 12, etp: 14, add: false,
    gens: [
      { n: 'Lina Martin', j: 'Agente d’entretien', r: 'Camille Durand', m: 21, v: 6, c: 84, w: 'Fin d’agrément dans 3 mois', f: { 'Mobilité': 2, 'Logement': 3, 'Accès au numérique': 3 } },
      { n: 'Yanis Bernard', j: 'Aide-maraîcher', r: 'Camille Durand', m: 9, v: 48, c: 46, w: 'Point d’étape à faire', f: { 'Savoirs de base': 1, 'Mobilité': 1 } },
      { n: 'Awa Diallo', j: 'Commis de cuisine', r: 'Idir Belkacem', m: 14, v: 11, c: 67, w: 'Contrat : fin dans 18 jours', f: { 'Garde d’enfant': 2, 'Qualification': 1 } },
      { n: 'Marc Leroy', j: 'Agent de tri', r: 'Idir Belkacem', m: 3, v: 19, c: 22, w: 'N° PASS à renseigner', f: { 'Logement': 0, 'Dettes': 1 } },
      { n: 'Sofia Pereira', j: 'Couturière', r: 'Camille Durand', m: 7, v: 4, c: 53, w: '', f: { 'Français': 1 } },
      { n: 'Karim Haddad', j: 'Peintre en bâtiment', r: 'Idir Belkacem', m: 17, v: 9, c: 78, w: '', f: { 'Mobilité': 3, 'Santé': 2 } },
      { n: 'Nadège Colin', j: 'Agente d’entretien', r: 'Camille Durand', m: 11, v: 13, c: 61, w: '', f: { 'Isolement': 2 } }
    ],
    rdv: [
      { d: 0, h: '09:00', t: 'Entretien de suivi', p: 'Lina Martin' }, { d: 1, h: '10:30', t: 'Bilan d’immersion', p: 'Yanis Bernard' },
      { d: 2, h: '14:00', t: 'Atelier CV', p: 'Awa Diallo, Karim Haddad' }, { d: 3, h: '09:30', t: 'Point d’étape', p: 'Sofia Pereira' }
    ],
    docs: [
      { t: 'Compte rendu d’entretien', p: 'Lina Martin', s: [0, 0], x: ['Lina a visité deux logements proches du chantier et garde le second.', 'Elle passe l’examen du code le mois prochain.', 'Prochain point fixé dans trois semaines.'] },
      { t: 'Évaluation des compétences', p: 'Awa Diallo', s: [0, 0], x: ['Consignes d’hygiène acquises, autonomie en cours.', 'Awa souhaite tenir seule le poste des entrées.', 'Une formation HACCP est demandée.'] },
      { t: 'Émargement, atelier CV', p: 'Karim Haddad', s: [1, 1], x: ['Atelier de deux heures, deux participants.'] }
    ]
  });
  let S = neuf(), first = true, sign = null;
  const app = $('#app'), view = $('#view');
  const pages = { tableau: ['layout-dashboard', 'Tableau de bord'], suivi: ['users-round', 'Suivi des salariés'], agenda: ['calendar-days', 'Agenda'], signatures: ['signature', 'Signatures'], bilans: ['chart-column', 'Bilans'] };
  const aSigner = () => S.docs.filter(d => d.s.includes(0)).length, aTraiter = () => S.gens.filter(g => g.w).length;

  const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); };
  const stat = (n, t, p, i, c) => `<button class="stat" data-go="${p}"><i class="${c}">${ico(i)}</i><span>${t}</span><b>${n}</b></button>`;
  const mois = [...Array(6)].map((_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + i); return d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', ''); });
  const flux = [[3, 1], [2, 2], [4, 1], [1, 3], [3, 2], [2, 1]];

  const V = {
    tableau: () => `<div class="stats">${stat(S.gens.length, 'Parcours en cours', 'suivi', 'users-round', 'v')}${stat(aTraiter(), 'Parcours à traiter', 'suivi', 'route', 'b')}${stat(S.rdv.length, 'Rendez-vous cette semaine', 'agenda', 'calendar-days', 'p')}${stat(aSigner(), 'Documents à signer', 'signatures', 'signature', 'o')}</div>
      <div class="duo"><div class="card"><h4>Entrées et sorties</h4><p class="key"><i class="k1"></i>Entrées<i class="k2"></i>Sorties</p><div class="cols">${flux.map((f, i) => `<div><span class="pair"><i class="k1 grow" style="height:${f[0] * 22}%" title="${f[0]} entrées"></i><i class="k2 grow" style="height:${f[1] * 22}%" title="${f[1]} sorties"></i></span><small>${mois[i]}</small></div>`).join('')}</div></div>
      <div class="card"><h4>Demandent votre attention</h4><ul class="todo">${S.gens.map((g, i) => g.w ? `<li><button data-open="${i}"><b>${g.n}</b><span>${g.w}</span>${ico('chevron-right')}</button></li>` : '').join('') || '<li class="vide">Rien d’urgent : tous les parcours sont suivis.</li>'}</ul></div></div>`,
    suivi: () => {
      const g = S.gens[S.sel];
      return `<div class="outils"><label class="find">${ico('search')}<input id="q" type="search" placeholder="Rechercher un salarié, un métier" aria-label="Rechercher un salarié, un métier" value="${esc(S.q)}"></label><select id="tri" aria-label="Trier la liste"><option value="prio">Priorité d’abord</option><option value="agr">Fin d’agrément la plus proche</option><option value="anc">Dernier entretien le plus ancien</option></select></div>
      <div class="duo suivi"><ul class="gens" id="gens"></ul><div class="card dossier"><header>${S.sel === 0 ? '<img class="ava" src="images/lina.webp" alt="">' : `<b class="ava">${ini(g.n)}</b>`}<div><h4>${g.n}</h4><span>${g.j}. Référent : ${g.r}</span></div></header>
      <div class="lig"><span>Agrément</span><b>${g.m} mois sur 24</b></div><div class="jauge"><i class="growx" style="width:${g.m / 24 * 100}%"></i></div>
      <div class="lig"><span>Compétences acquises</span><b>${g.c} %</b></div><div class="jauge"><i class="growx" style="width:${g.c}%"></i></div>
      <h5>Freins à l’emploi</h5><ul class="fr">${Object.entries(g.f).map(([k, e]) => `<li><span>${k}</span><button data-frein="${k}" data-e="${e}" aria-label="${k} : ${etats[e]}. Passer à l’état suivant">${etats[e]}</button></li>`).join('')}</ul>
      <div class="acts">${g.w ? `<button class="b1" data-fait>Marquer comme traité</button>` : ''}<button class="b2" data-rdv="${esc(g.n)}">Fixer un entretien</button></div></div></div>`;
    },
    agenda: () => `<div class="outils"><p>Semaine du ${jour(0).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</p><button class="b1" data-add>${ico('plus')}Nouvel événement</button></div>
      ${S.add ? `<form id="ev" class="card ev"><label>Titre<input id="e-t" value="Entretien de suivi" maxlength="50" required></label><label>Avec<select id="e-p">${S.gens.map(g => `<option ${g.n === S.add ? 'selected' : ''}>${g.n}</option>`).join('')}</select></label><label>Jour<select id="e-d">${[0, 1, 2, 3, 4].map(i => `<option value="${i}" ${i === 4 ? 'selected' : ''}>${jour(i).toLocaleDateString('fr-FR', { weekday: 'long' })}</option>`).join('')}</select></label><label>Heure<input id="e-h" type="time" value="11:00" required></label><div class="acts"><button class="b1">Ajouter à l’agenda</button><button class="b2" type="button" data-annule>Annuler</button></div></form>` : ''}
      <div class="sem">${[0, 1, 2, 3, 4].map(i => { const d = jour(i), l = S.rdv.filter(r => r.d === i).sort((a, b) => a.h.localeCompare(b.h)); return `<div class="${d.toDateString() === new Date().toDateString() ? 'auj' : ''}"><h4>${d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '')} <b>${d.getDate()}</b></h4>${l.map(r => `<div class="rv ${r.neuf ? 'neuf' : ''}"><time>${r.h}</time><b>${esc(r.t)}</b><span>${esc(r.p)}</span></div>`).join('') || '<p class="vide">Rien de prévu</p>'}</div>`; }).join('')}</div>`,
    signatures: () => {
      const d = S.docs[S.doc], k = d.s.indexOf(0), qui = [d.p, 'Camille Durand'];
      return `<div class="duo sig"><ul class="gens">${S.docs.map((x, i) => { const r = x.s.filter(v => !v).length; return `<li><button data-doc="${i}" aria-pressed="${i === S.doc}"><b>${x.t}</b><span>${x.p}</span><em class="${r ? '' : 'ok'}">${r ? `${r} signature${r > 1 ? 's' : ''} attendue${r > 1 ? 's' : ''}` : 'Définitif'}</em></button></li>`; }).join('')}</ul>
      <div class="card papier"><h4>${d.t}</h4>${d.x.map(p => `<p>${p}</p>`).join('')}
      <div class="sigs">${qui.map((q, i) => `<div><span>${q}</span>${d.s[i] ? (d.img && d.img[i] ? `<img alt="Signature de ${q}" src="${d.img[i]}">` : `<b class="man">${q}</b>`) : '<i>Pas encore signé</i>'}</div>`).join('')}</div>
      ${k < 0 ? `<p class="tampon">${ico('check')}Définitif, rangé dans le dossier</p>` : `<div class="pad"><label for="pad">${k ? 'Passez l’appareil à' : 'À vous de signer,'} <b>${qui[k]}</b></label><canvas id="pad" role="img" aria-label="Cadre de signature"></canvas><div class="acts"><button class="b1" data-signer disabled>Enregistrer ma signature</button><button class="b2" data-nom>Utiliser le nom fictif</button><button class="b2" data-efface aria-label="Effacer le trait">${ico('undo-2')}</button></div></div>`}</div></div>`;
    },
    bilans: () => {
      const D = { 6: [3, 2, 2, 3], 12: [8, 5, 4, 5] }[S.per], C = ['Emploi durable', 'Emploi de transition', 'Sortie positive', 'Autre sortie'], T = D.reduce((a, b) => a + b), dyn = Math.round((T - D[3]) / T * 100), mx = Math.max(...D), real = { 6: 11.8, 12: 12.6 }[S.per], pc = Math.round(real / S.etp * 100);
      return `<div class="outils"><div class="seg" role="group" aria-label="Période">${[6, 12].map(p => `<button data-per="${p}" aria-pressed="${p === S.per}">${p} derniers mois</button>`).join('')}</div></div>
      <div class="duo"><div class="card"><h4>Sorties par catégorie</h4><div class="hb">${C.map((c, i) => `<div><span>${c}</span><i><u class="growx c${i}" style="width:${D[i] / mx * 100}%"></u></i><b>${D[i]}</b></div>`).join('')}</div></div>
      <div class="card"><h4>Sorties dynamiques</h4><p class="gros"><b data-n="${dyn}">${dyn}</b> %</p><p class="aide">${T - D[3]} sorties sur ${T} : emploi durable, emploi de transition ou sortie positive.</p>
      <h4>ETP réalisés</h4><div class="lig"><span>${String(real).replace('.', ',')} sur <input id="etp" type="number" min="1" max="200" value="${S.etp}" aria-label="ETP conventionnés"> conventionnés</span><b id="pc">${pc} %</b></div><div class="jauge"><i id="pcb" style="width:${Math.min(100, pc)}%"></i></div></div></div>`;
    }
  };

  const liste = () => {
    const el = $('#gens'); if (!el) return;
    const n = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = n(S.q);
    const o = { prio: (a, b) => (b.w ? 1 : 0) - (a.w ? 1 : 0) || b.m - a.m, agr: (a, b) => b.m - a.m, anc: (a, b) => b.v - a.v }[S.tri];
    const old = new Map([...el.children].map(l => [l.dataset.k, l.getBoundingClientRect().top]));
    const l = S.gens.map((g, i) => ({ ...g, i })).filter(g => n(g.n + ' ' + g.j).includes(q)).sort(o);
    el.innerHTML = l.map(g => `<li data-k="${g.i}"><button data-sel="${g.i}" aria-pressed="${g.i === S.sel}"><b>${g.n}</b><span>${S.tri === 'anc' ? `Dernier entretien il y a ${g.v} jours` : S.tri === 'agr' ? `Fin d’agrément dans ${24 - g.m} mois` : g.j}</span><em class="${g.w ? '' : 'ok'}">${g.w || 'À jour'}</em></button></li>`).join('') || '<li class="vide">Aucun salarié ne correspond. Essayez un autre nom ou métier.</li>';
    if (!calm) [...el.children].forEach(c => { const y = old.get(c.dataset.k); if (y != null) { const d = y - c.getBoundingClientRect().top; if (d) gsap.from(c, { y: d, duration: .4, clearProps: 'transform' }); } });
  };

  const tabs = () => { $('#tabs').innerHTML = Object.entries(pages).map(([k, [i, t]]) => { const n = k === 'signatures' ? aSigner() : 0; return `<button role="tab" id="tab-${k}" data-go="${k}" aria-controls="view" aria-selected="${k === S.page}" tabindex="${k === S.page ? 0 : -1}">${ico(i)}<span>${t}</span>${n ? `<em>${n}</em>` : ''}</button>`; }).join(''); };
  const show = (anim = true) => {
    tabs(); $('#s-title').textContent = pages[S.page][1]; view.setAttribute('aria-labelledby', 'tab-' + S.page);
    view.innerHTML = V[S.page](); sign = null;
    if (S.page === 'suivi') { $('#tri').value = S.tri; liste(); }
    if (S.page === 'signatures') pad();
    if (S.page === 'agenda') S.rdv.forEach(r => { delete r.neuf; });
    syncGuide();
    if (!anim || calm || first) { first = false; return; }
    gsap.fromTo(view, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .3, clearProps: 'all' });
    const g = view.querySelectorAll('.grow'), h = view.querySelectorAll('.growx');
    if (g.length) gsap.from(g, { scaleY: 0, transformOrigin: 'bottom', duration: .6, stagger: .025 });
    if (h.length) gsap.from(h, { scaleX: 0, transformOrigin: 'left', duration: .6, stagger: .05 });
  };
  const go = p => { const o = S.page; S.page = p; if (p !== 'agenda') S.add = false; show(o !== p); const t = $('#tab-' + p), b = $('#tabs'); b.scrollTo({ left: t.offsetLeft - 40, behavior: calm ? 'auto' : 'smooth' }); };

  const pad = () => {
    const c = $('#pad'); if (!c) return;
    const r = Math.min(2, devicePixelRatio || 1), x = c.getContext('2d'); c.width = c.clientWidth * r; c.height = c.clientHeight * r; x.scale(r, r);
    x.lineWidth = 2.4; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = '#16243f';
    const b = view.querySelector('[data-signer]'); let on = false, l;
    const p = e => { const q = c.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
    c.onpointerdown = e => { on = true; c.setPointerCapture(e.pointerId); l = p(e); };
    c.onpointermove = e => { if (!on) return; const n = p(e); x.beginPath(); x.moveTo(...l); x.lineTo(...n); x.stroke(); l = n; b.disabled = false; };
    c.onpointerup = c.onpointercancel = () => { on = false; };
    sign = { clear() { x.clearRect(0, 0, c.width, c.height); b.disabled = true; }, nom(n) { this.clear(); x.font = 'italic 30px "Snell Roundhand","Segoe Script","Brush Script MT",cursive'; x.textBaseline = 'middle'; x.fillText(n, 18, c.clientHeight / 2); b.disabled = false; }, url: () => c.toDataURL() };
  };

  app.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.go) go(d.go);
    else if (d.open) { S.sel = +d.open; S.q = ''; go('suivi'); }
    else if (d.sel) { S.sel = +d.sel; show(false); if (!calm) gsap.from('.dossier', { opacity: 0, x: 8, duration: .3, clearProps: 'all' }); view.querySelector(`[data-sel="${d.sel}"]`)?.focus({ preventScroll: true }); }
    else if (d.frein) { const f = S.gens[S.sel].f; f[d.frein] = (f[d.frein] + 1) % 4; const v = f[d.frein]; b.dataset.e = v; b.textContent = etats[v]; b.setAttribute('aria-label', `${d.frein} : ${etats[v]}. Passer à l’état suivant`); if (!calm) gsap.fromTo(b, { scale: .94 }, { scale: 1, duration: .3, clearProps: 'transform' }); if (v === 3) toast(`Frein levé : ${d.frein.toLowerCase()}`); }
    else if ('fait' in d) { S.gens[S.sel].w = ''; show(false); toast('Parcours à jour'); }
    else if (d.rdv) { S.add = d.rdv; go('agenda'); $('#e-t').focus({ preventScroll: true }); }
    else if ('add' in d) { S.add = S.add ? false : S.gens[0].n; show(false); if (S.add) $('#e-t').focus({ preventScroll: true }); }
    else if ('annule' in d) { S.add = false; show(false); }
    else if (d.doc) { S.doc = +d.doc; show(false); view.querySelector(`[data-doc="${d.doc}"]`).focus({ preventScroll: true }); }
    else if ('efface' in d) sign.clear();
    else if ('nom' in d) { const x = S.docs[S.doc]; sign.nom([x.p, 'Camille Durand'][x.s.indexOf(0)]); }
    else if ('signer' in d) { const x = S.docs[S.doc], k = x.s.indexOf(0); (x.img ||= [])[k] = sign.url(); x.s[k] = 1; show(false); if (x.s.includes(0)) toast('Votre signature est enregistrée'); else { toast('Document rangé dans le dossier'); if (!calm) gsap.from('.tampon', { opacity: 0, scale: 1.25, rotate: -4, duration: .45, ease: 'back.out(1.6)' }); } }
    else if (d.per) { S.per = +d.per; show(false); if (!calm) gsap.from(view.querySelectorAll('.growx'), { scaleX: 0, transformOrigin: 'left', duration: .5, stagger: .04 }); }
    else if (d.look) { app.dataset.look = d.look; looks(); }
  });
  app.addEventListener('input', e => {
    if (e.target.id === 'q') { S.q = e.target.value; liste(); }
    if (e.target.id === 'etp') { const v = +e.target.value; if (v > 0) { S.etp = v; const p = Math.round((S.per === 6 ? 11.8 : 12.6) / v * 100); $('#pc').textContent = p + ' %'; $('#pcb').style.width = Math.min(100, p) + '%'; } }
  });
  app.addEventListener('change', e => { if (e.target.id === 'tri') { S.tri = e.target.value; liste(); } });
  app.addEventListener('submit', e => { e.preventDefault(); if (e.target.id !== 'ev') return; const t = $('#e-t').value.trim(); if (!t) return; S.rdv.push({ d: +$('#e-d').value, h: $('#e-h').value, t, p: $('#e-p').value, neuf: 1 }); S.add = false; show(false); toast('Rendez-vous ajouté'); if (!calm) gsap.from('.neuf', { opacity: 0, y: -10, duration: .45 }); });
  const fleches = (box, sel) => box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = [...box.querySelectorAll(sel)], i = l.indexOf(document.activeElement), j = (i + d + l.length) % l.length; l[j].click(); box.querySelectorAll(sel)[j].focus({ preventScroll: true }); });
  fleches($('#tabs'), '[role=tab]'); window.fleches = fleches;

  const themes = { classique: 'Classique', epure: 'Épuré', lumineux: 'Lumineux', verre: 'Verre', sombre: 'Sombre' };
  const looks = () => { $('#looks').innerHTML = Object.entries(themes).map(([k, t]) => `<button data-look="${k}" aria-pressed="${app.dataset.look === k}" aria-label="Thème ${t}" title="${t}"><i class="${k}"></i></button>`).join(''); };

  // La visite utilise les vrais écrans de la démo, y compris en navigation libre.
  const steps = [
    ['tableau', 'Repérez une échéance', 'L’agrément de Lina se termine dans trois mois. Ouvrez son alerte pour préparer la suite.', '[data-open="0"]'],
    ['suivi', 'Levez un frein à l’emploi', 'Lina a trouvé un moyen de transport. Cliquez sur l’état de sa mobilité pour passer à « Résolu ».', '[data-frein="Mobilité"]'],
    ['agenda', 'Préparez le prochain entretien', 'Planifiez un rendez-vous avec Lina. Il sera aussitôt comptabilisé sur le tableau de bord.', '[data-add]'],
    ['signatures', 'Faites signer le compte rendu', 'Utilisez les noms fictifs de Lina et de Camille, puis enregistrez chaque signature.', '[data-nom]'],
    ['bilans', 'Mesurez les sorties vers l’emploi', 'Passez de douze à six mois pour comparer la part des sorties dynamiques.', '[data-per="6"]']
  ];
  const guide = $('#tour'), next = $('#t-go'), back = $('#t-back'), close = $('#t-close');
  let guided = false, finished = false, current = 0;
  let periodChanged = false;
  function showGuide() {
    $('.tour-anchor').scrollIntoView({block:'start', behavior:calm ? 'instant' : 'smooth'});
    guide.focus({preventScroll:true});
  }
  function syncGuide() {
    current = steps.findIndex(step => step[0] === S.page);
    const [, title, description, selector] = steps[current];
    let hint = description;
    let target = view.querySelector(selector);
    if (current === 0 && !target) {
      hint = 'Le dossier de Lina est à jour. Explorez les autres alertes ou passez à la suite.';
    } else if (current === 1) {
      const person = S.gens[S.sel];
      if (S.sel !== 0) {
        hint = 'Consultez les freins de ' + person.n + ' ou sélectionnez Lina pour reprendre son exemple.';
        target = view.querySelector('[data-sel="0"]');
      } else if (person.f.Mobilité === 3) {
        hint = 'Mobilité résolue. Vous pouvez maintenant fixer un entretien pour préparer la sortie de Lina.';
        target = view.querySelector('[data-rdv]');
      } else if (person.f.Mobilité < 2) {
        hint = 'Cliquez sur le statut de la mobilité jusqu’à ce que le frein soit résolu.';
      }
    } else if (current === 2) {
      if (S.add) {
        hint = 'Choisissez un jour et une heure, puis ajoutez le rendez-vous à l’agenda.';
        target = view.querySelector('#ev .b1');
      } else if (S.rdv.length > initialAppointments) {
        hint = 'Rendez-vous ajouté. Votre agenda compte maintenant ' + S.rdv.length + ' rendez-vous cette semaine.';
        target = view.querySelector('.neuf');
      }
    } else if (current === 3) {
      const pending = S.docs[S.doc].s.filter(v => !v).length;
      if (pending === 1) hint = 'Une signature reste à recueillir. Utilisez le deuxième nom fictif pour finaliser le document.';
      if (!pending) hint = 'Le document est signé et classé dans le dossier. Passez au bilan de votre structure.';
      const save = view.querySelector('[data-signer]:enabled');
      if (save) target = save;
    } else if (current === 4) {
      target = view.querySelector('[data-per][aria-pressed=false]');
      hint = periodChanged ? 'Sur 6 mois, 7 sorties sur 10 sont dynamiques, contre 17 sur 22 sur l’année.' : 'Changez la période du bilan pour comparer la part des sorties dynamiques.';
    }
    app.querySelectorAll('.spotlight').forEach(el => el.classList.remove('spotlight'));
    if (guided && target) target.classList.add('spotlight');
    guide.classList.toggle('guiding',guided);
    guide.style.setProperty('--t', guided ? (current + 1) / steps.length : 0);
    $('#t-n').textContent = guided ? (current + 1) + ' / ' + steps.length : '';
    $('#t-title').textContent = guided ? title : finished ? 'Visite terminée' : 'Démo interactive';
    $('#t-txt').textContent = guided ? hint : finished ? 'Continuez librement ou présentez-nous les besoins de votre équipe.' : 'Essayez cinq actions du quotidien avec des données fictives.';
    next.textContent = !guided ? finished ? 'Revoir la visite' : 'Commencer la visite' : current === steps.length - 1 ? 'Terminer' : 'Suivant';
    back.hidden = !guided || current === 0;
    close.hidden = !guided;
    $('#recap').hidden = !finished;
  }
  const initialAppointments = S.rdv.length;
  function start(step, fresh = false) {
    guided = true;
    finished = false;
    if (fresh) {
      periodChanged = false;
      S.sel = 0; S.doc = 0; S.q = ''; S.add = false;
    }
    go(steps[step][0]);
    showGuide();
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[data-start]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    start(Number(link.dataset.start),true);
  });
  app.addEventListener('click', e => {
    if (e.target.closest('[data-per]')) periodChanged = true;
    if (!guided) return;
    syncGuide();
    if (e.target.closest('[data-go],[data-open],[data-rdv],[data-sel],[data-doc]')) {
      $('.tour-anchor').scrollIntoView({block:'start'});
    }
  });
  app.addEventListener('pointerup', e => { if (guided && e.target.id === 'pad') syncGuide(); });
  next.onclick = () => {
    if (!guided) return start(0,true);
    if (current < steps.length - 1) return start(current + 1);
    guided = false; finished = true; syncGuide();
    $('#recap a').focus({preventScroll:true});
    requestAnimationFrame(() => $('#recap').scrollIntoView({block:'center', behavior:calm ? 'instant' : 'smooth'}));
  };
  back.onclick = () => start(current - 1);
  close.onclick = () => { guided = false; syncGuide(); next.focus(); };
  $('#reset').onclick = () => {
    S = neuf(); guided = finished = periodChanged = false;
    app.dataset.look = 'classique'; looks(); show(false); toast('Démo réinitialisée'); showGuide();
  };
  looks(); show(false);
  // Attendre la restauration de la position de défilement du navigateur.
  function openSharedDemo() {
    if (location.hash !== '#demo') return;
    guided = true;
    finished = false;
    go('tableau');
    requestAnimationFrame(() => {
      if (location.hash !== '#demo') return;
      guide.focus({preventScroll:true});
      $('.tour-anchor').scrollIntoView({block:'start', behavior:'instant'});
    });
  }
  window.addEventListener('pageshow', event => { if (!event.persisted) openSharedDemo(); });
  window.addEventListener('hashchange', openSharedDemo);
}

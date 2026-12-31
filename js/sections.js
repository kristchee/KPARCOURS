// Évaluation, bilan, droits, assistant, contact.
{
  // --- Radar à deux voix
  const NS = ['Non acquis', 'En cours', 'Acquis'], comp = ['Consignes', 'Ponctualité', 'Travail en équipe', 'Geste technique', 'Sécurité', 'Autonomie'];
  const pts = [{ n: 'Mois 3', e: [1, 1, 1, 0, 0, 0], s: [2, 1, 2, 1, 1, 1] }, { n: 'Mois 9', e: [2, 1, 2, 1, 1, 0], s: [2, 2, 2, 1, 0, 1] }, { n: 'Mois 15', e: [2, 2, 2, 1, 2, 1], s: [2, 2, 2, 2, 2, 0] }];
  let cur = 1; const svg = $('#radar'), cx = 260, cy = 220, R = 150, live = { e: [...pts[1].e], s: [...pts[1].s] };
  const xy = (i, r) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  const rad = v => R * (v + 1) / 3, poly = l => l.map((v, i) => xy(i, rad(v)).map(n => n.toFixed(1)).join(',')).join(' ');
  svg.insertAdjacentHTML('beforeend', [0, 1, 2].map(k => `<polygon points="${poly(Array(6).fill(k))}" class="rg"/>`).join('') + comp.map((c, i) => { const [x, y] = xy(i, R), [u, v] = xy(i, R + 22); return `<path d="M${cx} ${cy}L${x} ${y}" class="rg"/><text x="${u}" y="${v + 5}" text-anchor="${i % 3 === 0 ? 'middle' : i < 3 ? 'start' : 'end'}">${c}</text>`; }).join('') + '<polygon id="pe"/><polygon id="ps"/><g id="de"></g><g id="ds"></g>');
  const draw = () => { $('#pe').setAttribute('points', poly(live.e)); $('#ps').setAttribute('points', poly(live.s)); for (const k of ['e', 's']) $('#d' + k).innerHTML = live[k].map((v, i) => { const [x, y] = xy(i, rad(v)); return `<circle cx="${x}" cy="${y}" r="${k === 'e' ? 5 : 4}"/>`; }).join(''); };
  const morph = () => { for (const k of ['e', 's']) { const to = pts[cur][k]; if (calm) live[k] = [...to]; else gsap.to(live[k], { ...Object.fromEntries(to.map((v, i) => [i, v])), duration: .7, ease: 'power3.inOut', onUpdate: draw, overwrite: true }); } if (calm) draw(); texte(); };
  const texte = () => {
    const p = pts[cur], g = comp.filter((_, i) => p.e[i] !== p.s[i]), a = p.e.filter(v => v === 2).length;
    $('#gap').textContent = g.length ? g.join(', ') : 'Aucun écart : les deux regards concordent';
    $('#pts').innerHTML = pts.map((x, i) => `<button data-p="${i}" aria-pressed="${i === cur}">${x.n}</button>`).join('');
    $('#grille').innerHTML = `<div class="gh"><span></span><b class="ke">Encadrant</b><b class="ks">Auto-évaluation</b></div>` + comp.map((c, i) => `<div class="gr"><span>${c}</span>${['e', 's'].map(k => `<button class="${k}" data-k="${k}" data-i="${i}" data-v="${p[k][i]}" aria-label="${c}, ${k === 'e' ? 'encadrant' : 'auto-évaluation'} : ${NS[p[k][i]]}. Changer">${NS[p[k][i]]}</button>`).join('')}</div>`).join('') + `<p><b>${Math.round(a / 6 * 100)} %</b> de compétences acquises, selon l’encadrant seul. Cliquez sur une appréciation pour la changer.</p>`;
  };
  $('#pts').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cur = +b.dataset.p; morph(); $(`#pts [data-p="${cur}"]`).focus({ preventScroll: true }); });
  $('#grille').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const { k, i } = b.dataset; pts[cur][k][i] = (pts[cur][k][i] + 1) % 3; morph(); $(`#grille [data-k="${k}"][data-i="${i}"]`).focus({ preventScroll: true }); });
  draw(); texte();

  // --- Diapositives du bilan
  const bars = (l, m) => l.map(([t, v, c]) => `<div><span>${t}</span><i><u style="width:${v / m * 100}%;background:${c || 'var(--c1,var(--petrol))'}"></u></i><b>${v}</b></div>`).join('');
  const es = [[4, 2], [2, 1], [3, 3], [5, 2], [1, 3], [3, 2], [2, 4], [4, 1]];
  $('#deck').innerHTML = [
    ['Les chiffres clés de la période', `<div class="dk"><p><b>38</b>personnes accompagnées</p><p><b>12,6</b>ETP réalisés</p><p><b>77 %</b>de sorties dynamiques</p></div>`],
    ['Entrées et sorties, mois par mois', `<div class="dc">${es.map(([a, b]) => `<span><i style="height:${a * 19}%"></i><i style="height:${b * 19}%"></i></span>`).join('')}</div><p class="key"><i class="k1"></i>Entrées<i class="k2"></i>Sorties</p>`],
    ['Les freins à l’emploi identifiés et levés', `<div class="hb">${bars([['Mobilité', 14], ['Logement', 9], ['Santé', 7], ['Numérique', 11]], 14)}</div>`],
    ['Sorties par catégorie', `<div class="hb">${bars([['Emploi durable', 8, 'var(--petrol)'], ['Transition', 5, 'var(--coral)'], ['Positive', 4, 'var(--blue)'], ['Autre', 5, '#a9b8cc']], 8)}</div>`]
  ].map(([t, h]) => `<article><h3>${t}</h3>${h}</article>`).join('');
  // Déplier les diapositives à leur apparition, sans modifier la position de la page.
  if (!calm && 'IntersectionObserver' in window) {
    const deck = $('#deck');
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      if (matchMedia('(min-width: 1000px)').matches) {
        gsap.from('#deck article', {
          x: i => (1.5 - i) * deck.clientWidth * .17,
          y: i => 24 - i * 5, rotate: i => (i - 1.5) * 2.4,
          duration: .85, stagger: .045, clearProps: 'transform'
        });
      }
    }, {threshold:.1});
    observer.observe(deck);
  }

  // --- Postes et droits
  const mods = ['Fiches salariés', 'Contrats', 'Parcours', 'Évaluations', 'Données sensibles', 'Bilans', 'Postes et droits'], niv = ['Aucun', 'Lecture', 'Écriture'];
  const roles = [
    ['Conseiller en insertion', 'Préparer l’entretien en un coup d’œil', 'Le projet, les freins, le dernier compte rendu et la prochaine action tiennent dans la même fiche. Les points d’étape se placent seuls dans l’agenda.', [2, 1, 2, 2, 2, 1, 0]],
    ['Encadrant technique', 'Évaluer depuis l’atelier', 'Une grille par métier, des repères pour distinguer les faits des impressions, et la signature sur place à la fin de l’échange.', [1, 0, 1, 2, 0, 0, 0]],
    ['Responsable RH', 'Garder les contrats à jour', 'Échéances, renouvellements, signatures et documents à valider sont réunis. Chaque modification laisse une trace au journal.', [2, 2, 1, 1, 0, 1, 1]],
    ['Direction', 'Piloter sans relancer l’équipe', 'Sorties, ETP réalisés et parcours à traiter se lisent en direct. Le bilan d’activité part en présentation ou en PDF.', [2, 2, 2, 2, 2, 2, 2]],
    ['Salarié en insertion', 'Prendre part à son parcours', 'La personne dit où elle pense en être, lit les documents qui la concernent et les signe elle-même.', [0, 0, 0, 1, 0, 0, 0]]
  ];
  $('#rights').innerHTML = mods.map(m => `<div><span>${m}</span><i><u></u></i><b></b></div>`).join('');
  const rows = $$('#rights>div');
  const role = (n, focus) => {
    $('#rtabs').innerHTML = roles.map((r, i) => `<button role="tab" id="ro-${i}" aria-controls="rpan" aria-selected="${i === n}" tabindex="${i === n ? 0 : -1}">${r[0]}</button>`).join('');
    const r = roles[n]; $('#rpan').setAttribute('aria-labelledby', 'ro-' + n); $('#r-h').textContent = r[1]; $('#r-p').textContent = r[2];
    const [label, step] = [
      ['Ouvrir le dossier de Lina', 1], ['Tester la grille de compétences', null],
      ['Essayer la signature', 3], ['Comparer deux bilans', 4], ['Essayer l’auto-évaluation', null]
    ][n];
    const action = $('#role-action');
    action.innerHTML = label + ico('arrow-right');
    action.href = step == null ? '#evaluation' : '#demo';
    if (step == null) delete action.dataset.start;
    else action.dataset.start = step;
    rows.forEach((d, i) => { d.dataset.n = r[3][i]; d.querySelector('b').textContent = niv[r[3][i]]; });
    if (focus) { $('#ro-' + n).focus({ preventScroll: true }); if (!calm) gsap.fromTo(['#r-h', '#r-p'], { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .35, stagger: .05 }); }
  };
  $('#rtabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) role(+b.id.slice(3), true); });
  window.fleches($('#rtabs'), '[role=tab]'); role(0);

  // --- Assistant de direction
  const qa = [
    ['Combien de freins ont été levés ce trimestre ?', '17 freins levés, surtout la mobilité.', [['Mobilité', 7], ['Numérique', 5], ['Logement', 3], ['Santé', 2]]],
    ['Quels agréments se terminent bientôt ?', '6 agréments prennent fin d’ici trois mois.', [['Ce mois-ci', 1], ['Mois prochain', 2], ['Dans 3 mois', 3]]],
    ['D’où viennent les personnes entrées cette année ?', '24 entrées, orientées d’abord par France Travail.', [['France Travail', 13], ['Mission locale', 6], ['Conseil départemental', 3], ['Autre', 2]]]
  ];
  const ask = (n, anim) => {
    const [q, a, l] = qa[n], mx = Math.max(...l.map(x => x[1]));
    $('#qs').innerHTML = qa.map((x, i) => `<button aria-pressed="${i === n}" data-q="${i}">${x[0]}</button>`).join('');
    $('#answer').innerHTML = `<p class="qq">${q}</p><div class="aa"><p>${ico('sparkles')}<b>${a}</b></p><div class="hb">${bars(l, mx)}</div><small>Réponse d’exemple, chiffres fictifs</small></div>`;
    if (anim) { $(`#qs [data-q="${n}"]`).focus({ preventScroll: true }); if (!calm) gsap.timeline().from('.qq', { opacity: 0, y: 8, duration: .25 }).from('.aa', { opacity: 0, y: 10, duration: .35 }, '+=.12').from('#answer u', { scaleX: 0, transformOrigin: 'left', duration: .55, stagger: .06 }, '-=.15'); }
  };
  $('#qs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(+b.dataset.q, true); }); ask(0);

  // --- Message de contact, relu avant envoi
  const suj = ['Suivi des parcours', 'Évaluation', 'Signatures', 'Bilans et PowerPoint', 'Droits et confidentialité', 'Reprise de nos données'], pris = new Set([0, 3]);
  $('#sujets').innerHTML = suj.map((s, i) => `<input type="checkbox" id="s-${i}" ${pris.has(i) ? 'checked' : ''}><label for="s-${i}">${s}</label>`).join('');
  const mail = () => {
    const n = $('#c-nom').value.trim(), l = suj.filter((_, i) => $('#s-' + i).checked), obj = 'Présentation de KParcours' + (n ? ' pour ' + n : '');
    const txt = `Bonjour,\n\nNous sommes ${n ? n + ', ' : 'une structure de type '}${$('#c-type').value.toLowerCase()}, et nous aimerions découvrir KParcours en visio.\n\n${l.length ? 'Nous voudrions voir en priorité :\n' + l.map(x => '- ' + x).join('\n') + '\n\n' : ''}${$('#c-dispo').value.trim() ? 'Nos disponibilités pour la visio sont les suivantes : ' + $('#c-dispo').value.trim() + '\n\n' : ''}Merci de nous proposer un créneau.`;
    $('#m-obj').textContent = obj; $('#m-body').textContent = txt;
    $('#m-send').href = `mailto:contact@kamali.fr?subject=${encodeURIComponent(obj)}&body=${encodeURIComponent(txt)}`;
    return `À : contact@kamali.fr\nObjet : ${obj}\n\n${txt}`;
  };
  $('#form').addEventListener('input', mail); $('#form').addEventListener('submit', e => e.preventDefault()); mail();
  $('#m-copy').addEventListener('click', async e => { const s = e.currentTarget.querySelector('span'); try { await navigator.clipboard.writeText(mail()); s.textContent = 'Message copié'; } catch { s.textContent = 'Sélectionnez le texte pour le copier'; } setTimeout(() => { s.textContent = 'Copier le message'; }, 2400); });
}

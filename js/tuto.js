// Le tutoriel du premier lancement : il ouvre les vraies fenêtres, encadre ce dont il parle et laisse le joueur appuyer lui-même.
// Il s'ouvre une seule fois par partie (S.seen.tuto) ; « Aide » permet de le revoir.
//
// Une étape : { at, el, title, text }
//   at     l'écran où elle se passe. S'il n'est pas ouvert, elle l'ouvre ; un combat ne se rouvre pas, le tutoriel s'arrête
//   el     ce qu'elle encadre : un sélecteur, ou une fonction qui donne un rectangle. Sans lui, la bulle est au milieu
//   done   si elle est là, pas de bouton « Suivant » : l'étape passe quand done() est vrai. Le joueur peut toucher ce qui est encadré
//   next   pour une étape à `done` : ce que fait « Suivant » si l'élément encadré n'est pas là
//   live   le joueur a tout l'écran et le combat avance (pas de voile, bulle en haut). 'still' : tout l'écran, mais le combat attend
//   enter  à l'ouverture de l'étape ; yes / no : les boutons d'une question
export function createTuto({ S, save, screen, go, modal, battle, view, touch, sfx, music, img, guide, start, letGo, over, gift }) {
  const $ = (s) => document.querySelector(s), seen = (e) => { const r = e?.getBoundingClientRect(); return r && r.width && r.height ? r : null; };
  const tap = touch ? 'Touche' : 'Clique sur', on = (k) => () => screen() === k, hero = () => battle().B?.towers[0];
  const spot = () => { const w = hero(), { BV } = battle(); if (!w || !BV) return null; const [x, y] = BV.ledge.at(w.x, w.y), k = view.s; if (x < 8 || x > view.LW - 8 || y < 20 || y > view.LH) return null; return { left: (x - 15) * k, right: (x + 15) * k, top: (y - 27) * k, bottom: (y + 5) * k }; };
  let from = null; // où le joueur était quand on lui a demandé de marcher
  const STEPS = [
    { at: 'home', title: () => (S().story || S().best ? 'Content de te revoir !' : 'Bienvenue dans World Defense !'), text: 'Je te montre le jeu en deux minutes. Tu peux passer quand tu veux.', prize: true, yes: 'C\'est parti' },
    { at: 'home', el: '.menu [data-a=play]', title: 'Jouer', text: `Il y a deux modes de jeu. ${tap} «\u00a0Jouer\u00a0» pour les voir.`, done: on('play'), next: () => go('play') },
    { at: 'play', el: '.side[data-side=rush] .in', title: 'World Rush', text: 'Une montagne sans fin. Tu montes de niveau en niveau, avec des villages pour souffler et des World Events qui changent les règles.' },
    { at: 'play', el: '.side[data-side=story] .in', title: 'Histoire', text: `Dix parties jusqu'au World Boss, puis les World Stages, plus durs. ${tap} «\u00a0Histoire\u00a0».`, done: on('story'), next: () => go('story') },
    { at: 'story', el: '.storybox', title: 'Un niveau', text: 'Ici, tu vois ses ennemis, ses dangers et ses gemmes. Commence par l\'Histoire : le World Rush est plus long.' },
    { at: 'story', el: '#nav [data-a=summon]', title: 'Invoquer', text: `Les gemmes servent à obtenir des héros. ${tap} «\u00a0Invoquer\u00a0».`, done: on('summon'), next: () => go('summon') },
    { at: 'summon', el: '.ban:not(.off) .stars', title: 'La bannière', text: 'Voici les héros à l\'honneur : un Mythique et un Légendaire. Ils ont plus de chances de sortir, et ils changent toutes les heures.' },
    { at: 'summon', el: '.ban:not(.off) footer > [data-n="1"], .ban:not(.off) footer > [data-n="10"]', free: true, title: 'Tes invocations', text: 'Une par une, ou dix d\'un coup pour payer moins cher et avoir au moins un Rare. Tu peux essayer maintenant, ou garder tes gemmes.' },
    { at: 'summon', el: '.ban:not(.off) .gauges', title: 'Les garanties', text: 'Pas de chance ? Quand une jauge est pleine, le héros à l\'honneur est à toi.' },
    { at: 'summon', el: '#nav [data-a=team]', title: 'Équipe', text: `${tap} «\u00a0Équipe\u00a0» pour choisir qui se bat.`, done: on('team'), next: () => go('team') },
    { at: 'team', el: '.slots', title: 'Tes cinq places', text: `Seuls ces héros viennent en combat. ${touch ? 'Garde le doigt sur un héros de la réserve, puis glisse-le' : 'Glisse un héros de la réserve'} sur une place pour l'ajouter.` },
    { at: 'team', el: '.slots .hc[data-id]', title: 'Choisis un héros', text: `${tap} ce héros pour ouvrir sa fiche.`, enter: () => { picked = false; }, done: () => picked, next: () => { picked = true; } },
    { at: 'team', el: '.up2 [data-a=train], .up2 [data-a=evolve]', title: 'Monter de niveau', text: 'Avec de l\'or, ton héros gagne des niveaux et ses stats montent.' },
    { at: 'team', el: '.up2 .forms', title: 'Les évolutions', text: 'Chaque héros a trois formes. Au niveau maximum, il peut évoluer : il change d\'apparence et gagne des pouvoirs. Certains évoluent à leur façon, lis bien leur fiche.' },
    { at: 'team', el: '.up2 [data-a=rstat]', title: 'Les rerolls', text: 'Un dé relance les stats, notées de D à S. Juste en dessous, un cristal de trait donne un bonus spécial à ton héros.' },
    { at: 'team', el: '.up2 .gear', title: 'L\'équipement', text: 'Une tête, un torse et des bottes par héros. Les mini-boss du World Rush en lâchent.' },
    { at: 'team', el: '#nav [data-a=defis]', title: 'Quêtes', text: `${tap} «\u00a0Quêtes\u00a0» pour gagner des gemmes.`, done: on('defis'), next: () => go('defis') },
    { at: 'defis', el: '.dq', title: 'Les quêtes du jour', text: 'Trois quêtes par jour, avec des gemmes. Quand les trois sont finies, tu ouvres le Coffre du jour.' },
    { at: 'defis', el: '.qtabs [data-a=dduel]', title: 'Les défis', text: 'Des combats spéciaux, pour faire évoluer certains héros. Garde-les pour plus tard.' },
    { at: 'defis', title: 'Et maintenant, un combat !', text: 'On joue la première partie de l\'Histoire ensemble ?', prize: true, yes: 'Combattre', no: 'Plus tard' },
    { at: 'battle', enter: start, el: '.hud .mana', title: 'Les Éclats', text: 'Ils servent à poser et à améliorer tes héros. Tu en gagnes à chaque ennemi battu.' },
    { at: 'battle', live: 'still', el: '.hud .card', title: 'Pose un héros', text: touch ? 'Glisse ce héros sur la montagne, tout près du sentier.' : 'Glisse ce héros sur la montagne, tout près du sentier, ou clique sur lui puis sur la montagne.', done: () => !!hero() },
    { at: 'battle', live: true, enter: () => { letGo(); from = null; }, title: 'Marche', text: touch ? 'Pose ton doigt sur la montagne et glisse. Ta lanterne attaque toute seule l\'ennemi le plus proche.' : 'Avance avec ZQSD ou les flèches. Ta lanterne attaque toute seule l\'ennemi le plus proche.', done: () => { const m = battle().B.me; from ||= { x: m.x, y: m.y }; return Math.hypot(m.x - from.x, m.y - from.y) > 1.6; } },
    { at: 'battle', el: spot, title: 'Améliore-le', text: `${tap} ton héros.`, done: () => !!battle().BV?.sel, next: () => { battle().BV.sel = hero(); } },
    { at: 'battle', el: '.tw [data-a=rankup]', free: true, title: 'Son rang', text: 'Ce bouton le rend plus fort jusqu\'à la fin du combat. Au rang 4, il est au maximum.' },
    { at: 'battle', enter: () => { battle().BV.sel = null; }, el: '#top .pill:has(#hh), #wv', title: 'Tes vies et les vagues', text: 'Tu as 5 vies. Un ennemi qui passe t\'en prend, et un boss les prend toutes. Tiens jusqu\'à la dernière vague pour gagner.' },
    { at: 'battle', title: 'À toi de jouer !', text: 'Pose d\'autres héros et défends ton camp. Pour revoir ce tutoriel, ouvre l\'aide, en haut du menu.', yes: 'Terminer' },
  ];
  let box = null, i = -1, S0 = null, picked = false, missing = 0, raf = 0, entered = 0, shown = '';
  const nextStep = () => { S0 = null; i++; if (i >= STEPS.length) { stop(); return gift.give(); } const s = STEPS[i]; if (i === STEPS.findIndex((q) => q.enter === start)) start(); else { if (s.at !== screen()) { if (s.at === 'battle') return stop(); go(s.at); } s.enter?.(); } S0 = s; missing = 0; shown = ''; entered = performance.now(); paint(); };
  function stop() {
    if (!box) return; cancelAnimationFrame(raf); removeEventListener('keydown', keys, true); document.removeEventListener('click', watch, true); box.remove(); box = null; S0 = null; document.body.classList.remove('tuto'); S().seen.tuto = 1; save(); over();
  }
  // le texte de la bulle. Elle n'est réécrite que si l'étape change
  function paint() {
    const s = S0, wait = s.done && !missing, k = `${i} ${!!missing}`; if (k === shown) return; shown = k; const b = box.querySelector('.tu-say'), t = typeof s.title === 'function' ? s.title() : s.title;
    b.innerHTML = `<div class="tu-top">${img(guide(), 2)}<div><h3>${t}</h3><p>${s.text}</p></div></div>${s.prize ? gift.html() : ''}<div class="tu-bar"><i style="width:${(100 * (i + 1)) / STEPS.length}%"></i></div><div class="row"><button data-tu="${s.no ? 'stop' : 'skip'}">${s.no || (i === STEPS.length - 1 ? '' : 'Passer le tutoriel')}</button><span class="grow"></span>${wait ? '' : `<button class="go" data-tu="next">${s.yes || 'Suivant'}</button>`}</div>`;
    if (i === STEPS.length - 1) b.querySelector('[data-tu=skip]').remove(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); (b.querySelector('.go') || b).focus({ preventScroll: true });
  }
  // le rectangle à encadrer : la réunion de tous les éléments, sauf pour les listes où seul le premier compte
  function target() {
    const s = S0; if (!s.el) return null; if (typeof s.el === 'function') return s.el(); let r = null;
    for (const q of s.el.split(', ')) { const e = $(q), a = seen(e); if (!a) continue; if (!e.dataset.tuSeen) { e.dataset.tuSeen = 1; e.scrollIntoView({ block: 'center' }); return target(); } r = r ? { left: Math.min(r.left, a.left), top: Math.min(r.top, a.top), right: Math.max(r.right, a.right), bottom: Math.max(r.bottom, a.bottom) } : { left: a.left, top: a.top, right: a.right, bottom: a.bottom }; }
    return r;
  }
  function follow() {
    raf = requestAnimationFrame(follow); const s = S0; if (!s) return; const hide = modal() || !!$('.evo') || !!$('#patch'); box.classList.toggle('off', hide); if (hide) return;
    if (s.at !== screen() && !(s.done && s.done())) { if (s.at === 'battle' || screen() === 'battle') return stop(); go(s.at); return; }
    if (s.at === 'battle' && (!battle().B || battle().B.done)) return stop();
    if (s.done?.()) { sfx.place(); return nextStep(); }
    const W = innerWidth, H = innerHeight, css = getComputedStyle(document.body), px = (k) => parseFloat(css.getPropertyValue(k)) || 0, t = target(), P = 7;
    if (s.el && !t && !missing && performance.now() - entered > 1500) { missing = 1; paint(); }
    const r = t ? { x: Math.max(0, t.left - P), y: Math.max(0, t.top - P), X: Math.min(W, t.right + P), Y: Math.min(H, t.bottom + P) } : { x: W / 2, y: H / 2, X: W / 2, Y: H / 2 }, put = (e, x, y, X, Y) => { e.style.cssText = `left:${x}px;top:${y}px;width:${Math.max(0, X - x)}px;height:${Math.max(0, Y - y)}px`; };
    const [a, b, c, d, hole, ring, say] = box.children; put(a, 0, 0, W, r.y); put(b, 0, r.Y, W, H); put(c, 0, r.y, r.x, r.Y); put(d, r.X, r.y, W, r.Y); put(hole, r.x, r.y, r.X, r.Y); put(ring, r.x, r.y, r.X, r.Y);
    box.classList.toggle('live', !!s.live); hole.hidden = !!(s.done || s.free) && !!t; ring.hidden = !t; ring.classList.toggle('tap', !!s.done);
    // la bulle va là où il y a de la place : dessous, dessus, à côté, sinon en bas de l'écran
    const w = say.offsetWidth, h = say.offsetHeight, top = px('--sat') + 8, low = H - px('--sab') - 8, left = px('--sal') + 8, right = W - px('--sar') - 8, G = 12, cx = Math.max(left, Math.min(right - w, (r.x + r.X) / 2 - w / 2)), cy = Math.max(top, Math.min(low - h, (r.y + r.Y) / 2 - h / 2)); let x = cx, y;
    if (s.live) { x = (W - w) / 2; y = Math.max(top, ($('#top').getBoundingClientRect().bottom || 0) + 4); } else if (!t) { y = (H - h) / 2; } else if (r.Y + G + h <= low) y = r.Y + G; else if (r.y - G - h >= top) y = r.y - G - h; else if (r.X + G + w <= right) { x = r.X + G; y = cy; } else if (r.x - G - w >= left) { x = r.x - G - w; y = cy; } else y = (r.y + r.Y) / 2 > H / 2 ? top : low - h;
    say.style.left = `${Math.round(x)}px`; say.style.top = `${Math.round(y)}px`;
  }
  // au clavier : on reste entre la bulle et ce qui est encadré
  const keys = (e) => {
    if (!S0 || modal() || S0.live) return; const el = typeof S0.el === 'string' && (S0.done || S0.free) ? S0.el.split(', ').map($).filter(Boolean) : [], L = [...box.querySelectorAll('button'), ...el.map((q) => q.closest('button') || q)];
    if (e.key === 'Tab') { L[(L.indexOf(document.activeElement) + (e.shiftKey ? L.length - 1 : 1) + L.length) % L.length]?.focus({ preventScroll: true }); e.preventDefault(); e.stopPropagation(); } else if (!(['Enter', ' '].includes(e.key) && L.includes(document.activeElement))) { e.preventDefault(); e.stopPropagation(); }
  };
  const watch = (e) => { if (e.target.closest?.('.slots .hc, .grid .hc') && S0?.at === 'team') setTimeout(() => { picked = true; }, 60); };
  function open() {
    if (box) return; i = -1; picked = false; box = document.createElement('div'); box.id = 'tuto'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Tutoriel'); box.innerHTML = '<i class="tu-v"></i><i class="tu-v"></i><i class="tu-v"></i><i class="tu-v"></i><i class="tu-h"></i><i class="tu-r"></i><div class="tu-say panel" tabindex="-1" aria-live="polite"></div>';
    box.addEventListener('click', (e) => { const k = e.target.closest('[data-tu]')?.dataset.tu; if (!k) return; music(); if (k !== 'next') { sfx.back(); return stop(); } sfx.page(); const s = S0; if (missing && s.done) s.next?.(); nextStep(); });
    document.body.classList.add('tuto'); document.body.append(box); addEventListener('keydown', keys, true); document.addEventListener('click', watch, true); sfx.open(); nextStep(); follow();
  }
  return {
    open, get on() { return !!box; }, get step() { return i; }, get count() { return STEPS.length; },
    get todo() { return !!box || !S().seen.tuto; }, // le patchnote et la fenêtre de l'écran d'accueil attendent leur tour
    get freeze() { return !!S0 && S0.at === 'battle' && S0.live !== true; },
  };
}

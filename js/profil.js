// Le profil : le héros en photo, l'équipe préférée, le titre et le fond. Et l'onglet Amis, avec le compte Discord (compte.js).
// Les choix sont dans la sauvegarde, sous S.profil. Un titre ou un fond se gagne en jouant, et on voit toujours comment.
import * as D from './data.js';
import { bannerScene } from './banner.js';
import { vignette } from './vignette.js';
import { createCompte, SAY } from './compte.js';

const final = (S, type) => Object.entries(S.dex).some(([k, n]) => n >= 3 && D.HEROES[k]?.type === type), met = (S) => Object.keys(S.dex).filter((k) => S.dex[k] && D.HEROES[k]).length;
const story = (St, w) => St.progOf(w).story, FULL = Object.keys(D.HEROES).filter((k) => !D.HEROES[k].soon && D.HEROES[k].rar !== 'exclusif');
// [nom, comment l'avoir, la condition]
export const TITLES = {
  debut: ['Nouvelle tête', 'Le titre de départ', () => true],
  lanterne: ['Petite lanterne', 'Atteins le niveau 5 du World Rush', (S) => S.best >= 5],
  compagnie: ['Bonne compagnie', 'Rencontre 10 personnages', (S) => met(S) >= 10],
  mollets: ['Mollets solides', 'Atteins le niveau 10 du World Rush', (S) => S.best >= 10],
  cordee: ['Tête de cordée', 'Atteins le niveau 25 du World Rush', (S) => S.best >= 25],
  toit: ['Sur le toit du monde', 'Arrive au sommet du World Rush', (S) => S.tops >= 1],
  givre: ['Cœur de givre', 'Finis l\'histoire du Col d\'Hivernale', (S, St) => story(St, 0) >= 10],
  orage: ['Tempête apprivoisée', 'Finis les World Stages du Col', (S, St) => St.progOf(0).ws >= D.STAGES],
  ultime: ['Forme ultime', 'Amène un héros à sa dernière forme', (S) => Object.values(S.dex).some((n) => n >= 3)],
  chance: ['Touché par la chance', 'Obtiens un héros Mythique', (S) => Object.keys(S.dex).some((k) => S.dex[k] && D.HEROES[k]?.rar === 'mythique')],
  couronne: ['Tête couronnée', 'Trouve la Couronne des Glaces', (S, St) => St.hasCrown()],
  rotation: ['Disciple de la Rotation', 'Amène Azimut à sa dernière forme', (S) => S.dex.azimut >= 3],
  flamme: ['Flamme bleue', 'Bats la Reine à la dernière Longue Nuit', (S) => S.candles.includes('givre')],
  complet: ['Collection complète', 'Rencontre tous les personnages', (S) => FULL.every((k) => S.dex[k])],
};
const land = (look, seed, hard = false) => (cv, t) => vignette(cv, t, { look, foes: [], boss: null, hard, open: true, seed }), sky = (type) => (cv, t, calm) => bannerScene(cv, t, type, calm);
const typed = (k, n) => [n, `Amène un héros ${D.TYPES[k].name} à sa dernière forme`, (S) => final(S, k), sky(k)];
export const BACKS = {
  depart: ['Premier matin', 'Le fond de départ', () => true, land(1, 6)],
  sapins: ['Premiers sapins', 'Finis une partie de l\'histoire', (S, St) => story(St, 0) >= 1, land(0, 3)],
  blanc: ['Grand blanc', 'Atteins le niveau 10 du World Rush', (S) => S.best >= 10, land(5, 8)],
  glacier: ['Glacier', 'Finis l\'histoire du Col d\'Hivernale', (S, St) => story(St, 0) >= 10, land(9, 5)],
  tempete: ['Nuit de tempête', 'Finis les World Stages du Col', (S, St) => St.progOf(0).ws >= D.STAGES, land(7, 6, true)],
  braise: typed('braise', 'Rayons de braise'), givre: typed('givre', 'Aurore de givre'), sylve: typed('sylve', 'Lueurs de sylve'), foudre: typed('foudre', 'Ciel de foudre'), ombre: typed('ombre', 'Lune d\'ombre'),
};
const has = (L, k) => typeof k === 'string' && Object.hasOwn(L, k), esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), TABS = [['photo', 'Photo'], ['equipe', 'Équipe'], ['titre', 'Titre'], ['fond', 'Fond'], ['amis', 'Amis']];

const LINKED = 'Ton compte Discord est déjà relié.';
export function createProfil({ St, open, toast, no, free, face, still, sfx }) {
  let tab = 'photo', sure = null, seen = 0, adding = false; const S = () => St.S, P = () => (S().profil ||= {}), box = () => document.querySelector('#modal .pfbox');
  // avant la 1.5.3, « Petite lanterne » et « Premiers sapins » étaient donnés au départ : qui les avait choisis les garde
  function old() { const p = P(); if (!p.v) { p.v = 2; p.had = []; if (p.title === 'debut') { p.title = 'lanterne'; p.had.push('lanterne'); } if (p.back === 'sapins') p.had.push('sapins'); } return p; }
  const own = (k) => S().heroes.filter((h) => h.key === k).sort((a, b) => b.form - a.form || b.lvl - a.lvl)[0];
  const keys = () => Object.keys(D.HEROES).filter((k) => S().dex[k]).sort((a, b) => D.RARITY[D.HEROES[a].rar].rate - D.RARITY[D.HEROES[b].rar].rate);
  const got = (L, k) => has(L, k) && (L[k][2](S(), St) || !!old().had?.includes(k)), who = (k, form) => ({ key: k, form: Math.min(form ?? 2, (S().dex[k] || 1) - 1), lvl: own(k)?.lvl || 1 });
  // le profil tel que les autres le voient. Rien de choisi : l'équipe du moment et son premier héros
  function profile() {
    const p = old(), team = (p.team?.length ? p.team.filter((k) => S().dex[k]) : St.team().map((h) => h.key)).slice(0, 5).map((k) => who(k)), f = p.hero && S().dex[p.hero[0]] ? who(...p.hero) : team[0] || who(S().heroes[0].key);
    return { hero: f, team, title: got(TITLES, p.title) ? p.title : 'debut', back: got(BACKS, p.back) ? p.back : 'depart', best: S().best || 0, heroes: met(S()) };
  }
  const C = createCompte({ profile, skip: () => St.testing, change: (what) => { if (what === 'linked') sfx.reveal('legendaire'); else if (what === 'error') sfx.no(); else if (what === 'link') { if (C.twice) toast(LINKED); else if (box() || free()) show('amis'); return; } if (box() && tab === 'amis') draw(); } }); St.onSave(C.soon);

  // un ami peut jouer à une autre version : ce qu'on ne connaît pas est remplacé ou passé
  function card(name, p, { live = false, more = '' } = {}) {
    const ok = (h) => h && has(D.HEROES, h.key), f = ok(p?.hero) ? p.hero : { key: 'tison', form: 0 }, R = D.RARITY[D.HEROES[f.key].rar];
    return `<div class="pf ${live ? 'live' : ''}" style="--c:${R.color}"><canvas data-back="${has(BACKS, p?.back) ? p.back : 'depart'}"></canvas><span class="pface">${face(f.key, f.form, 3)}</span><div class="pname"><b>${esc(name)}</b><em>${TITLES[has(TITLES, p?.title) ? p.title : 'debut'][0]}</em><small>World Rush : niveau ${p?.best || 0}<br>${p?.heroes || 0} personnage${p?.heroes > 1 ? 's' : ''}</small></div><div class="pteam">${(p?.team || []).filter(ok).map((h) => `<span title="${D.HEROES[h.key].names[h.form]}, niveau ${h.lvl}">${face(h.key, h.form, 1.5)}<i>${h.lvl}</i></span>`).join('')}</div>${more}</div>`;
  }
  const cell = (k, form, on, act, extra = '') => `<button class="hc ${on ? 'on' : ''}" style="--c:${D.RARITY[D.HEROES[k].rar].color}" data-a="${act}" data-k="${k}" aria-pressed="${!!on}">${face(k, form, 2)}<span>${D.HEROES[k].names[0]}</span>${extra}</button>`;
  const PAGES = {
    photo: () => { const f = profile().hero; return `<p class="phelp">Choisis le héros en photo sur ton profil.<small>Touche-le encore pour changer sa forme.</small></p><div class="pgrid">${keys().map((k) => cell(k, k === f.key ? f.form : S().dex[k] - 1, k === f.key, 'pfhero')).join('')}</div>`; },
    equipe: () => { const t = profile().team.map((h) => h.key); return `<div class="row"><p class="phelp grow">Choisis les héros à montrer sur ton profil : <b>${t.length} sur 5</b><small>Ton équipe de combat ne change pas.</small></p>${P().team?.length ? '<button data-a="pfauto">Copier mon équipe de combat</button>' : ''}</div><div class="pgrid">${keys().map((k) => cell(k, S().dex[k] - 1, t.includes(k), 'pfteam', t.includes(k) ? `<i class="pnum">${t.indexOf(k) + 1}</i>` : '')).join('')}</div>`; },
    titre: () => { const now = profile().title; return `<div class="ptitles">${Object.entries(TITLES).map(([k, [n, how]]) => { const ok = got(TITLES, k); return `<button class="${k === now ? 'on' : ''}" data-a="pftitle" data-k="${k}" aria-pressed="${k === now}" ${ok ? '' : 'disabled'}><b>${n}</b><small>${k === now ? 'Sur ton profil. ' : ok ? 'Débloqué. ' : ''}${how}</small></button>`; }).join('')}</div>`; },
    fond: () => { const now = profile().back; return `<div class="pbacks">${Object.entries(BACKS).map(([k, [n, how]]) => { const ok = got(BACKS, k); return `<button class="${k === now ? 'on' : ''}" data-a="pfback" data-k="${k}" aria-pressed="${k === now}" ${ok ? '' : 'disabled'}><canvas data-back="${k}"></canvas><span><b>${n}</b><small>${k === now ? 'Sur ton profil. ' : ok ? 'Débloqué. ' : ''}${how}</small></span></button>`; }).join('')}</div>`; },
    amis,
  };
  // les amis d'abord, le compte Discord et le rôle en dessous
  function amis() {
    const err = C.error ? `<p class="bad" role="alert">${SAY[C.error]}</p>` : '', discord = (h) => `<section class="pdisc"><h3>Compte Discord</h3>${h}</section>`, empty = (t) => `<p class="m pempty">${t}</p>`;
    if (!C.on) return empty('Tes amis et leur profil s\'afficheront ici.') + discord('<p class="m">La connexion avec Discord marche seulement sur le site du jeu.</p>');
    if (!C.linked) return empty(C.invite ? 'Un ami t\'a invité. Relie ton compte juste en dessous pour l\'ajouter.' : 'Tes amis s\'afficheront ici dès que ton compte Discord sera relié.') + discord(`${C.pending ? '<p>Accepte sur la page de Discord, puis reviens ici. Si rien ne se passe, entre le code affiché :</p>' : '<p>Relie ton compte pour voir le profil de tes amis et recevoir le rôle « Vérifié ».</p><button class="go" data-a="pflink">Relier Discord</button><p>Tu as déjà un code, reçu depuis le serveur Discord ? Entre-le ici :</p>'}${err}<form class="row" data-f="code"><input class="grow" name="code" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Le code de connexion" placeholder="Code" value="${esc(C.given)}"><button class="${C.pending || C.given ? 'go' : ''}">Valider</button></form>${C.pending ? '<button data-a="pfcancel">Annuler</button>' : '<p class="m s">Le jeu garde ton identifiant, ton pseudo et ton avatar Discord, avec ton profil du jeu. Tu peux tout effacer quand tu veux.</p>'}`);
    if (!C.me) return err ? `${err}<button data-a="pfload">Réessayer</button>` : '<p class="m">Chargement…</p>';
    const role = { ok: '<p class="good">Tu as le rôle « Vérifié » sur le serveur Discord.</p>', absent: '<p>Rejoins le serveur Discord du jeu, puis demande ton rôle « Vérifié ».</p>', error: '<p>Le rôle « Vérifié » n\'a pas pu être donné. Réessaie plus tard.</p>' }[C.role] || '', link = /itch\.zone$|^jeu:/.test(location.origin) ? '' : `${location.origin}${location.pathname}#ami=${C.me.code}`;
    return `${err}<div class="pfriends">${C.friends.map((f) => card(f.name, f.profile, { more: `<button class="pbye" data-a="pfbye" data-k="${f.pid}" aria-label="Retirer ${esc(f.name)}">Retirer</button>` })).join('') || empty('Pas encore d\'amis ici. Envoie ton lien à tes potes.')}</div>
      <form class="row" data-f="ami"><input class="grow" name="code" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Le code d'un ami" placeholder="Code d'un ami" value="${esc(C.invite || '')}"><button class="go">Ajouter</button></form>
      <div class="row"><span class="grow pown">Ton code : <b class="pcode">${C.me.code}</b></span><button data-a="pfrenew">Changer</button><button data-a="pfcopy" data-t="${esc(link || C.me.code)}">${link ? 'Copier mon lien' : 'Copier mon code'}</button></div>
      ${C.salons.some((k) => k !== 'heros') ? `<section class="pdisc"><h3>Partager sur Discord</h3><div class="row">${[['profil', 'Mon profil'], ['record', 'Mon record']].filter(([k]) => C.salons.includes(k)).map(([k, n]) => `<button class="grow" data-a="pfshare" data-k="${k}">${n}</button>`).join('')}</div>${C.salons.includes('heros') ? '<p class="m s">Pour montrer un héros, ouvre sa fiche dans Équipe.</p>' : ''}</section>` : ''}
      ${discord(`<div class="row paccount">${C.me.avatar ? `<img alt="" src="${esc(C.me.avatar)}" width="40" height="40">` : ''}<span class="grow">Relié à <b>${esc(C.me.name)}</b></span>${C.role === 'ok' ? '' : '<button data-a="pfrole">Recevoir mon rôle</button>'}</div>${role}${St.testing ? '<p class="m s">Dans la partie admin, ton profil n\'est pas envoyé à tes amis.</p>' : ''}<div class="row"><button class="grow" data-a="pfout">Se déconnecter</button><button class="grow" data-a="pferase">Supprimer mon compte</button></div>`)}`;
  }

  const inside = () => `${card(C.me?.name || 'Ton profil', profile(), { live: true })}<div class="ptabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" aria-selected="${k === tab}" class="${k === tab ? 'on' : ''}" data-a="pftab" data-k="${k}">${n}${k === 'amis' && C.invite ? '<i></i>' : ''}</button>`).join('')}</div><div class="ppage">${PAGES[tab]()}</div><button data-a="close">Fermer</button>`;
  function paint() {
    const b = box(), mine = ++seen; if (!b) return; for (const cv of b.querySelectorAll('canvas[data-back]')) BACKS[cv.dataset.back][3](cv, 900, true);
    const top = b.querySelector('.live canvas'), loop = (t) => { if (mine !== seen || !top.isConnected) return; BACKS[top.dataset.back][3](top, t, false); requestAnimationFrame(loop); }; if (!still.matches) requestAnimationFrame(loop);
  }
  // redessine sans rouvrir : la liste garde sa place, et le bouton appuyé garde le focus
  function draw() {
    const b = box(); if (!b) return; const y = b.querySelector('.ppage').scrollTop, d = document.activeElement?.dataset, typed = b.querySelector('.ppage input')?.value, name = b.querySelector('.ppage form')?.dataset.f; b.innerHTML = inside(); b.querySelector('.ppage').scrollTop = y;
    const f = b.querySelector('.ppage form'); if (typed && f?.dataset.f === name) f.querySelector('input').value = typed;
    if (d?.a) b.querySelector(`[data-a="${d.a}"]${d.k ? `[data-k="${CSS.escape(d.k)}"]` : ''}`)?.focus({ preventScroll: true }); paint();
  }
  const show = (k = tab) => { tab = k; open(`<div class="pfbox">${inside()}</div>`, 'wide pfp'); paint(); if (tab === 'amis') enter(); };
  async function enter() { await C.prepare(); if (C.linked) { await C.load(); if (tab === 'amis') draw(); } }
  const keep = (f) => { f(P()); St.save(); draw(); }, doing = async (f, done, snd) => { try { const r = await f(); snd?.(r); if (done) toast(typeof done === 'function' ? done(r) : done); } catch (e) { no(SAY[e.message] || SAY.reseau); } draw(); };
  const twice = (k, say) => { if (sure === k) { sure = null; return true; } sure = k; no(say); return false; };
  document.addEventListener('submit', (e) => { const f = e.target.dataset.f; if (!f || !box()) return; e.preventDefault(); const v = e.target.elements.code.value.trim(); if (!v) return; if (f === 'code') C.enter(v); else if (!adding) { adding = true; doing(() => C.add(v).finally(() => { adding = false; }), (r) => (r.already ? `${r.friend.name} est déjà dans ta liste.` : `${r.friend.name} est dans ta liste.`), (r) => { const i = box()?.querySelector('[data-f=ami] input'); if (i) i.value = ''; r.already ? sfx.click() : sfx.reveal('epique'); }); } });
  setTimeout(() => { C.load(); if (C.twice) toast(LINKED); }, 1500); // les boutons de partage ont besoin du compte
  return {
    compte: C, profile, loud: ['pftab', 'pfhero', 'pfteam', 'pfauto', 'pftitle', 'pfback', 'pfcopy'], // ces boutons ont leur propre son, pas le clic ordinaire
    dot: () => !!C.invite || !!C.given, canShare: (k) => !St.testing && C.salons.includes(k),
    invited: () => { if ((!C.invite && !C.given) || document.querySelector('#patch')) return false; show('amis'); return true; },
    actions: {
      profil: () => show(), pftab: (d) => { if (tab !== d.k) sfx.page(); tab = d.k; sure = null; draw(); box().querySelector('.ppage').scrollTop = 0; if (tab === 'amis') enter(); },
      pfhero: (d) => keep((p) => { const f = profile().hero, n = S().dex[d.k], same = f.key === d.k, form = same ? (f.form + 1) % n : n - 1; if (same && n > 1) sfx.morph(form > f.form); else sfx.voice(D.HEROES[d.k].type); p.hero = [d.k, form]; }),
      pfteam: (d) => { const t = profile().team.map((h) => h.key), on = t.includes(d.k); if (on && t.length === 1) return no('Garde au moins un héros.'); if (!on && t.length === 5) return no('Ton équipe préférée est complète. Retire d\'abord un héros.'); on ? sfx.drop() : sfx.place(); keep((p) => { p.team = on ? t.filter((k) => k !== d.k) : [...t, d.k]; }); },
      pfauto: () => { sfx.place(); keep((p) => { delete p.team; }); }, pftitle: (d) => { if (!got(TITLES, d.k)) return; sfx.reveal('rare'); keep((p) => { p.title = d.k; }); }, pfback: (d) => { if (!got(BACKS, d.k)) return; if (D.TYPES[d.k]) sfx.voice(d.k); else sfx.open(); keep((p) => { p.back = d.k; }); },
      pflink: () => { if (!C.open()) no('Autorise le jeu à ouvrir un onglet, puis réessaie.'); draw(); }, pfcancel: () => C.cancel().then(draw), pfload: () => C.load().then(draw),
      pfshare: (d) => { if (St.testing) return no('La partie admin ne se partage pas.'); const h = d.id && St.hero(+d.id); return doing(() => C.share(d.k, h && { key: h.key, form: h.form, lvl: h.lvl }), 'C\'est partagé sur Discord !', () => sfx.reveal('epique')); },
      pfrole: () => doing(C.verify, null, () => (C.role === 'ok' ? sfx.reveal('epique') : sfx.no())), pfcopy: async (d) => { try { await navigator.clipboard.writeText(d.t); sfx.coin(); toast('Copié. Envoie-le à tes potes.'); } catch { toast(`Ton code : ${C.me.code}`); } },
      pfrenew: () => twice('renew', 'Ton ancien code et ton ancien lien ne marcheront plus. Touche encore pour confirmer.') && doing(C.renew, 'Nouveau code prêt.', () => sfx.pickup(true)),
      pfbye: (d) => twice(d.k, 'Vous ne verrez plus vos profils. Touche encore pour confirmer.') && doing(() => C.remove(d.k), 'Retiré de ta liste.', () => sfx.drop()),
      pfout: () => doing(C.logout, 'Compte déconnecté.', () => sfx.back()), pferase: () => twice('erase', 'Ton compte et ta liste d\'amis seront effacés du serveur. Ta partie reste ici. Touche encore pour confirmer.') && doing(C.erase, 'Compte supprimé.', () => sfx.back()),
    },
  };
}

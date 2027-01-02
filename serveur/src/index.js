// Le serveur des comptes : relier son compte Discord, recevoir le rôle « Vérifié », montrer son profil à ses amis.
// On garde l'identifiant Discord, le pseudo, l'avatar et le profil du jeu, rien d'autre. Le jeton de Discord n'est jamais enregistré.
//
// La connexion : le jeu tire une clé au hasard et ouvre /login avec son empreinte. Après Discord, la page donne un code.
// Il faut la clé ET le code pour ouvrir la session. Un lien envoyé par un inconnu ne suffit donc pas à lui donner un compte.
// Depuis le salon de Discord (/verify), il n'y a pas de clé : le code est alors plus long, donc impossible à deviner.
import { DurableObject } from 'cloudflare:workers';
import { cleanHero, cleanProfile } from './profile.js';
import { ICONS } from './jeu.js'; import { KINDS, NAMES, PINGS, SIGNS, STATS, hello, iconFile, pinged, posts, shared } from './salons.js'; import { RELEASES, TEASERS } from './annonces.js';

const DAY = 86400000, SESSION = 180 * DAY, LOGIN = 10 * 60000, MAX_FRIENDS = 100, TRIES = 5, LONG = 12, GAME = 'https://jibanane.github.io/world-defense/';
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, pid TEXT NOT NULL UNIQUE, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, avatar TEXT, profile TEXT, seen INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, player TEXT NOT NULL, until INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS sessions_player ON sessions (player)',
  'CREATE TABLE IF NOT EXISTS logins (state TEXT PRIMARY KEY, challenge TEXT NOT NULL UNIQUE, origin TEXT NOT NULL, code TEXT, player TEXT, role TEXT, tries INTEGER NOT NULL DEFAULT 0, until INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS shares (player TEXT NOT NULL, what TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (player, what))',
  'CREATE TABLE IF NOT EXISTS notes (k TEXT PRIMARY KEY, v TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS friends (a TEXT NOT NULL, b TEXT NOT NULL, PRIMARY KEY (a, b))',
];
// la base vit dans un seul objet durable : Cloudflare la crée avec le serveur, sans droit ni réglage en plus
const open = (ctx) => {
  const { sql } = ctx.storage, run = (q, a) => sql.exec(q, ...a).toArray();
  const ask = (q, a = []) => ({ q, a, bind: (...b) => ask(q, b), first: async () => run(q, a)[0] ?? null, all: async () => ({ results: run(q, a) }), run: async () => { run(q, a); } });
  for (const q of SCHEMA) run(q, []); return { prepare: (q) => ask(q), batch: async (L) => ctx.storage.transactionSync(() => { for (const x of L) run(x.q, x.a); }) };
};

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 signes, sans ceux qui se confondent
const word = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => ABC[b & 31]).join('');
const hex = (u) => [...new Uint8Array(u)].map((b) => b.toString(16).padStart(2, '0')).join('');
const secret = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sha = async (t) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
class Stop extends Error { constructor(status, code) { super(code); this.status = status; } }

const origins = (env) => env.ORIGINS.split(/\s+/).filter(Boolean);
const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

function page(title, body, { status = 200, script = '', headers = {} } = {}) {
  const nonce = secret();
  return new Response(`<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>World Defense</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#15122b;color:#fff6dc;font:20px/1.4 system-ui,sans-serif;text-align:center}main{padding:28px;max-width:440px;background:#2a2550;box-shadow:0 0 0 4px #0d0b1e,0 0 0 8px #6a5fae}h1{margin:0 0 10px;font-size:28px;color:#ffcf40}p{margin:8px 0}b{display:block;margin:16px 0;padding:12px;background:#0d0b1e;font:700 38px/1 monospace;letter-spacing:6px;user-select:all}b.l{font-size:25px;letter-spacing:4px}a{color:#8fdcff}</style><main><h1>${title}</h1>${body}</main>${script ? `<script nonce="${nonce}">${script}</script>` : ''}</html>`, {
    status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', 'content-security-policy': `default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; frame-ancestors 'none'; base-uri 'none'`, ...headers },
  });
}

// ---------- Discord ----------
const api = (env) => env.DISCORD_API || 'https://discord.com/api/v10';
const UA = { 'user-agent': 'DiscordBot (https://jibanane.github.io/world-defense/, 1.0)' };
// 'ok' : il a le rôle. 'absent' : il n'est pas sur le serveur. 'error' : rôle mal réglé, ou Discord ne répond pas
async function role(env, id, method = 'PUT', which = env.ROLE_ID) {
  if (!env.BOT_TOKEN || !env.GUILD_ID || !which) return 'error';
  try {
    const r = await fetch(`${api(env)}/guilds/${env.GUILD_ID}/members/${id}/roles/${which}`, { method, headers: { ...UA, authorization: `Bot ${env.BOT_TOKEN}` } });
    if (r.ok) return 'ok'; const e = await r.json().catch(() => ({})); if (e.code === 10007) return 'absent'; // 10007 : membre inconnu
    console.error('role', r.status, e.code); return 'error';
  } catch (e) { console.error('role', e.message); return 'error'; }
}
async function whoIs(env, code, redirect) {
  const r = await fetch(`${api(env)}/oauth2/token`, { method: 'POST', headers: { ...UA, authorization: `Basic ${btoa(`${env.CLIENT_ID}:${env.DISCORD_SECRET}`)}` }, body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirect }) });
  if (!r.ok) { console.error('token', r.status); return null; } const { access_token: t } = await r.json();
  const u = await fetch(`${api(env)}/users/@me`, { headers: { ...UA, authorization: `Bearer ${t}` } }); if (!u.ok) { console.error('me', u.status); return null; } return u.json();
}

// ---------- la connexion ----------
async function login(url, env, fromGame) {
  const c = fromGame ? url.searchParams.get('c') || '' : `discord:${secret()}`, origin = fromGame ? url.searchParams.get('o') || '' : ''; if (fromGame && (!/^[0-9a-f]{64}$/.test(c) || !origins(env).includes(origin))) return page('Lien incomplet', '<p>Relance la connexion depuis le jeu.</p>', { status: 400 });
  if (!env.CLIENT_ID || !env.DISCORD_SECRET) return page('Pas encore prêt', '<p>La connexion Discord n\'est pas encore ouverte.</p>', { status: 503 });
  const state = secret(), now = Date.now();
  await env.DB.batch([env.DB.prepare('DELETE FROM logins WHERE until < ? OR challenge = ?').bind(now, c), env.DB.prepare('DELETE FROM sessions WHERE until < ?').bind(now), env.DB.prepare('INSERT INTO logins (state, challenge, origin, until) VALUES (?, ?, ?, ?)').bind(await sha(state), c, origin, now + LOGIN)]);
  const to = new URL(env.DISCORD_AUTHORIZE || 'https://discord.com/oauth2/authorize'); to.search = new URLSearchParams({ response_type: 'code', client_id: env.CLIENT_ID, scope: 'identify', redirect_uri: `${url.origin}/callback`, state });
  return new Response(null, { status: 302, headers: { location: to.href, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'set-cookie': `wd=${state}; Path=/callback; Max-Age=600; HttpOnly; SameSite=Lax${url.protocol === 'https:' ? '; Secure' : ''}` } });
}
async function callback(req, url, env) {
  const state = url.searchParams.get('state') || '', code = url.searchParams.get('code'), mine = /(?:^|;\s*)wd=([0-9a-f]{64})/.exec(req.headers.get('cookie') || '')?.[1];
  const again = '<p>Ferme cet onglet et relance la connexion depuis le jeu.</p>'; if (!mine || mine !== state) return page('Connexion expirée', again, { status: 400 });
  const key = await sha(state), L = await env.DB.prepare('SELECT * FROM logins WHERE state = ? AND until > ? AND player IS NULL').bind(key, Date.now()).first(); if (!L) return page('Connexion expirée', again, { status: 400 });
  const long = L.challenge.startsWith('discord:'); if (!code) return long ? page('Cancelled', '<p>Nothing was linked. You can close this tab.</p>') : page('Connexion annulée', '<p>Rien n\'a été relié. Tu peux fermer cet onglet.</p>');
  const u = await whoIs(env, code, `${url.origin}/callback`); if (!u?.id) return page('Discord n\'a pas répondu', again, { status: 502 });
  const name = String(u.global_name || u.username).slice(0, 32), avatar = /^[\w]{1,64}$/.test(u.avatar || '') ? u.avatar : null, now = Date.now();
  await env.DB.prepare('INSERT INTO players (id, pid, code, name, avatar, seen) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET name = excluded.name, avatar = excluded.avatar, seen = excluded.seen').bind(u.id, word(12), word(10), name, avatar, now).run();
  const pass = word(long ? LONG : 6); await env.DB.prepare('UPDATE logins SET code = ?, player = ? WHERE state = ?').bind(long ? await sha(pass) : pass, u.id, key).run();
  if (long) return page(`Hello ${esc(name)}!`, `<p>To link the game, open <strong>Profil</strong>, then <strong>Amis</strong>, and enter this code. You get your Discord role as soon as the game accepts it.</p><b class="l">${pass}</b><p><a href="${GAME}#code=${pass}">Open the game with this code</a></p><p>It works for ten minutes. Never share it with anyone.</p>`, { headers: { 'set-cookie': 'wd=; Path=/callback; Max-Age=0' } });
  // le jeu reçoit le code tout seul s'il est encore là ; sinon on le recopie
  return page(`Bonjour ${esc(name)} !`, `<p>Retourne dans le jeu. S'il te demande un code, recopie celui-ci :</p><b>${pass}</b><p>Ne le donne à personne.</p>`, { script: `try{window.opener&&window.opener.postMessage({wd:'code',code:${JSON.stringify(pass)}},${JSON.stringify(L.origin)})}catch(e){}`, headers: { 'set-cookie': 'wd=; Path=/callback; Max-Age=0' } });
}
async function token(body, env) {
  const key = String(body.key || ''), code = String(body.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length === LONG) { const L = await env.DB.prepare("DELETE FROM logins WHERE code = ? AND until > ? AND challenge LIKE 'discord:%' RETURNING player").bind(await sha(code), Date.now()).first(); if (!L) throw new Stop(403, 'code'); return session(L, env); }
  if (!/^[0-9a-f]{64}$/.test(key)) throw new Stop(403, 'code');
  // l'essai se compte avant de comparer : lancer des essais en même temps ne sert à rien
  const L = await env.DB.prepare('UPDATE logins SET tries = tries + 1 WHERE challenge = ? AND until > ? AND player IS NOT NULL AND tries < ? RETURNING *').bind(await sha(key), Date.now(), TRIES).first();
  if (!L) throw new Stop(410, 'expire'); if (L.code !== code) throw new Stop(403, 'code');
  if (!(await env.DB.prepare('DELETE FROM logins WHERE state = ? RETURNING state').bind(L.state).first())) throw new Stop(410, 'expire');
  return session(L, env);
}
async function session(L, env) {
  const t = secret(); await env.DB.prepare('INSERT INTO sessions (hash, player, until) VALUES (?, ?, ?)').bind(await sha(t), L.player, Date.now() + SESSION).run();
  return { token: t, role: await role(env, L.player) }; // « Vérifié » veut dire que le jeu est relié : pas de rôle avant que le code soit accepté
}

// ---------- le compte ----------
const show = (p) => ({ pid: p.pid, name: p.name, profile: p.profile ? JSON.parse(p.profile) : null, seen: p.seen });
async function me(req, env) {
  const t = /^Bearer ([0-9a-f]{64})$/.exec(req.headers.get('authorization') || '')?.[1]; if (!t) throw new Stop(401, 'session');
  const p = await env.DB.prepare('SELECT players.*, sessions.hash FROM sessions JOIN players ON players.id = sessions.player WHERE sessions.hash = ? AND sessions.until > ?').bind(await sha(t), Date.now()).first(); if (!p) throw new Stop(401, 'session'); return p;
}
const rooms = (env) => Object.keys(KINDS).filter((k) => env[KINDS[k]] && env.BOT_TOKEN);
async function home(p, env) {
  const { results } = await env.DB.prepare('SELECT players.* FROM friends JOIN players ON players.id = friends.b WHERE friends.a = ? ORDER BY players.seen DESC').bind(p.id).all();
  return { me: { ...show(p), code: p.code, avatar: p.avatar ? `https://cdn.discordapp.com/avatars/${p.id}/${p.avatar}.png?size=64` : null }, friends: results.map(show), salons: rooms(env) };
}
async function befriend(p, body, env) {
  const code = String(body.code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), o = code.length === 10 && (await env.DB.prepare('SELECT * FROM players WHERE code = ?').bind(code).first());
  if (!o) throw new Stop(404, 'inconnu'); if (o.id === p.id) throw new Stop(400, 'soi'); if (await env.DB.prepare('SELECT 1 FROM friends WHERE a = ? AND b = ?').bind(p.id, o.id).first()) return { friend: show(o), already: true };
  const { n } = await env.DB.prepare('SELECT MAX((SELECT COUNT(*) FROM friends WHERE a = ?1), (SELECT COUNT(*) FROM friends WHERE a = ?2)) AS n').bind(p.id, o.id).first(); if (n >= MAX_FRIENDS) throw new Stop(409, 'plein');
  const add = env.DB.prepare('INSERT OR IGNORE INTO friends (a, b) VALUES (?, ?)'); await env.DB.batch([add.bind(p.id, o.id), add.bind(o.id, p.id)]); return { friend: show(o) };
}
// ---------- les salons ----------
// Les images partent avec le message : quand il doit les chercher lui-même à leur adresse, Discord les laisse parfois vides. Une image introuvable arrête l'envoi
async function say(env, method, path, body) {
  const to = `${api(env)}/channels/${path}`, headers = { ...UA, authorization: `Bot ${env.BOT_TOKEN}` }; if (!body) return fetch(to, { method, headers });
  const files = []; const t = JSON.stringify(body).replace(/"url":"(https:\/\/(?:[^"]+\/partage|cdn\.discordapp\.com\/[\w/]+)\/([\w-]+\.(?:webp|png))[^"]*)"/g, (_, url, n) => { if (!files.some((f) => f.n === n)) files.push({ n, url }); return `"url":"attachment://${n}"`; });
  const form = new FormData(); await Promise.all(files.map(async (f) => { const r = await fetch(env.ICONS_FROM ? `${env.ICONS_FROM}/${f.n}` : f.url); if (!r.ok) throw new Error(`image ${f.n} ${r.status}`); f.b = await r.arrayBuffer(); }));
  form.set('payload_json', JSON.stringify({ ...JSON.parse(t), attachments: files.map((f, id) => ({ id, filename: f.n })) })); files.forEach((f, id) => form.set(`files[${id}]`, new Blob([f.b], { type: f.n.endsWith('png') ? 'image/png' : 'image/webp' }), f.n));
  return fetch(to, { method, headers, body: form });
}
const PAUSE = 60000, PER_DAY = 8;
async function share(p, b, env) {
  const kind = String(b.kind), q = (s, ...a) => env.DB.prepare(s).bind(...a), now = Date.now(); if (!rooms(env).includes(kind)) throw new Stop(404, 'ferme');
  const prof = cleanProfile(b.profile || {}), m = shared(kind, p.id, prof, cleanHero(b.hero), await note(env, 'icons')); if (!m) throw new Stop(400, 'rien'); const what = kind === 'profil' ? `profil:${await sha(m.key)}` : m.key;
  if (await q('SELECT 1 FROM shares WHERE player = ? AND what = ?', p.id, what).first()) throw new Stop(409, 'deja');
  const last = await q('SELECT MAX(at) AS at, COUNT(*) AS n FROM shares WHERE player IN (?, ?) AND at > ?', p.id, await ghost(p.id), now - DAY).first(); if (last.n >= PER_DAY || last.at > now - PAUSE) throw new Stop(429, last.n >= PER_DAY ? 'assez' : 'attends');
  await q('INSERT INTO shares (player, what, at) VALUES (?, ?, ?)', p.id, what, now).run(); // noté avant l'envoi : deux appuis ne font qu'un message
  const back = (code, s) => q('DELETE FROM shares WHERE player = ? AND what = ?', p.id, what).run().then(() => { throw new Stop(s, code); });
  const r = await role(env, p.id); if (r === 'absent') return back('absent', 403);
  let res; try { res = await say(env, 'POST', `${env[KINDS[kind]]}/messages`, m.body); } catch (e) { console.error('partage', e.message); return back('salon', 502); }
  if (!res.ok) { console.error('partage', res.status, await res.text()); return back('salon', 502); } return { ok: true };
}
// les messages à bouton (verify, règles) : écrits une fois, puis corrigés quand leur texte change
const note = async (env, k) => JSON.parse((await env.DB.prepare('SELECT v FROM notes WHERE k = ?').bind(k).first())?.v ?? 'null'), write = (env, k, v) => env.DB.prepare('INSERT INTO notes (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v').bind(k, JSON.stringify(v)).run();
// les salons et le rôle dont l'identifiant n'est pas rempli : cherchés par leur nom sur le serveur Discord, puis notés. Deux réponses possibles : on n'en choisit aucune
const POWERS = 0x2n | 0x4n | 0x8n | 0x10n | 0x20n | 0x2000n | 0x10000000n | 0x20000000n; // un rôle qui modère ou qui administre n'est jamais donné par un bouton
const SMALL = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘꞯʀꜱᴛᴜᴠᴡxʏᴢ'; // les petites capitales que beaucoup de serveurs mettent dans leurs noms
const plain = (n) => [...n.normalize('NFKD').toLowerCase()].map((c) => (SMALL.includes(c) ? 'abcdefghijklmnopqrstuvwxyz'[SMALL.indexOf(c)] : c)).join('').replace(/[^a-z]/g, '');
const placed = async (env) => ({ ...env, ...Object.fromEntries(Object.entries((await note(env, 'places')) || {}).filter(([k]) => !env[k])) });
async function search(env) {
  const why = {}, out = {}, list = async (what) => { try { const a = await fetch(`${api(env)}/guilds/${env.GUILD_ID}/${what}`, { headers: { ...UA, authorization: `Bot ${env.BOT_TOKEN}` } }); if (a.ok) return await a.json(); why[what] = a.status; } catch (e) { console.error(what, e.message); why[what] = 'réseau'; } return null; };
  const [roles, channels] = await Promise.all([list('roles'), list('channels')]), old = (await note(env, 'places')) || {};
  for (const [k, { re }] of Object.entries(NAMES)) {
    const isRole = k.startsWith('ROLE_'), from = isRole ? roles : channels; if (!from) { if (old[k]) out[k] = old[k]; why[k] = `Discord refuse la liste (${why[isRole ? 'roles' : 'channels']})`; continue; }
    const all = from.filter((x) => (isRole || x.type === 0 || x.type === 5) && re.test(plain(x.name))), good = isRole ? all.filter((x) => !x.managed && !(BigInt(x.permissions) & POWERS)) : all;
    if (good.length === 1) out[k] = good[0].id; else why[k] = good.length ? 'plusieurs possibles' : all.length ? 'ce rôle a des droits de modération' : isRole ? 'pas trouvé' : 'pas trouvé, ou caché au bot';
  }
  await write(env, 'places', out); await write(env, 'why', why);
}
let busy = 0, turn = null;
const greet = (all, base) => (turn ??= greetOnce(all, base).finally(() => { turn = null; })); // jamais deux passages en même temps : un message partirait deux fois
async function greetOnce(all, base) {
  if (!all.BOT_TOKEN || Date.now() < busy) return; busy = Date.now() + +(all.GREET_PAUSE ?? 60000); // au plus une vérification par minute
  try { await search(all); } catch (e) { console.error('recherche', e.message); } const env = await placed(all); let icons = {}; try { icons = await paintIcons(env); } catch (e) { console.error('icônes', e.message); }
  for (const [k, sign] of Object.entries(SIGNS)) try {
    const room = env[sign.room]; if (!room || (sign.needs && ![sign.needs].flat().some((n) => env[n]))) continue; const want = `${room}.${sign.v}.${base}.${Object.values(icons).join()}${sign.key ? `.${sign.key(env)}` : ''}`, old = await note(env, k); if (old?.want === want) continue;
    if (sign.needs && !(await listen(env, base))) continue;
    const body = sign.body(base, icons, env), same = old?.room === room; let r = same ? await say(env, 'PATCH', `${room}/messages/${old.id}`, { content: null, embeds: [], ...body }) : null, fresh = !r?.ok; // un message que Discord ne veut pas modifier est remplacé
    if (fresh) { if (r) console.error(k, r.status, await r.text()); r = await say(env, 'POST', `${room}/messages`, body); if (r.ok && same) await say(env, 'DELETE', `${room}/messages/${old.id}`); }
    if (!r.ok) { console.error(k, r.status, await r.text()); continue; } const t = await r.text(); await write(env, k, { want, room, id: JSON.parse(t).id, pics: new Set(t.match(/https:\/\/cdn\.discordapp\.com\/attachments\/[^"?]+/g)).size });
  } catch (e) { console.error(k, e.message); }
  if (ICONS.every((n) => icons[n])) try { await announce(env, icons); } catch (e) { console.error('annonces', e.message); }
}
// les nouveautés, les notes et les teasers : postés une fois, puis seulement corrigés. Une version attend que le jeu soit vraiment en ligne
const newer = (a, b) => { const [x, y] = [a, b].map((v) => v.split('.').map(Number)); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
async function announce(env, icons) {
  let live;
  for (const p of posts(env.ANNONCES ? JSON.parse(env.ANNONCES) : RELEASES, TEASERS)) try {
    const room = env[p.room]; if (!room) continue; const body = p.body(icons, env), sum = await sha(JSON.stringify(body)), old = await note(env, p.key); if (old?.sum === sum) continue;
    if (!old && p.after) { live ??= (await (await fetch(`${env.ICONS_FROM || GAME.slice(0, -1)}/version.json?${Date.now()}`)).json()).version; if (newer(p.after, live)) continue; }
    const r = old ? await say(env, 'PATCH', `${old.room}/messages/${old.id}`, pinged(body, old.ping)) : await say(env, 'POST', `${room}/messages`, { ...pinged(body, env[p.ping], true), nonce: (await sha(p.key)).slice(0, 24), enforce_nonce: true });
    if (!r.ok && !(old && r.status === 404)) { console.error(p.key, r.status, await r.text()); continue; } await write(env, p.key, old ? { ...old, sum } : { room, id: (await r.json()).id, sum, ping: env[p.ping] }); // supprimé à la main : il n'est pas reposté
  } catch (e) { console.error(p.key, e.message); }
}
// les arrivées : chaque minute, le bot lit la liste des membres (il faut « Server Members Intent » dans le portail Discord). Il ne salue que ceux arrivés après sa première lecture, une seule fois, et jamais un bot. Seule exception : le tout premier membre, Théo, qui l'a demandé
let salute = null, rest = 0;
const welcome = (env) => (salute ??= welcomeOnce(env).catch((e) => console.error('accueil', e.message)).finally(() => { salute = null; }));
async function welcomeOnce(env) {
  const room = env.SALON_ACCUEIL; if (!env.BOT_TOKEN || Date.now() < rest) return; rest = Date.now() + Math.min(20000, +(env.GREET_PAUSE ?? 20000)); const all = [];
  for (let after = '0', i = 0; i < 10; i++) {
    const r = await fetch(`${api(env)}/guilds/${env.GUILD_ID}/members?limit=1000&after=${after}`, { headers: { ...UA, authorization: `Bot ${env.BOT_TOKEN}` } }); if (!r.ok) { await write(env, 'arrivees', { ...(await note(env, 'arrivees')), why: r.status }); return; }
    const l = await r.json(); all.push(...l); if (l.length < 1000) break; after = l.at(-1).user.id;
  }
  const old = await note(env, 'arrivees'), since = old?.since ?? Date.now(); if (!old?.since || old.why) await write(env, 'arrivees', { since }); const people = all.filter((m) => !m.user.bot).map((m) => ({ ...m, at: Date.parse(m.joined_at) })).sort((a, b) => a.at - b.at), icons = await note(env, 'icons'); let left = 5;
  try { await count(env, people); } catch (e) { console.error('compteurs', e.message); } if (!room) return;
  for (const [i, m] of people.entries()) {
    if (i && m.at <= Math.max(since, Date.now() - 30 * 60000)) continue; const k = `salut:${await sha(m.user.id)}`; if (await note(env, k)) continue; if (left-- < 1) return; // cinq par minute au plus. Après une demi-heure, c'est trop tard
    await write(env, k, 1); const r = await say(env, 'POST', `${room}/messages`, hello(m.user, i + 1, icons, env)).catch((e) => ({ ok: false, status: e.message, text: () => '' })); // noté avant l'envoi : jamais deux fois
    if (!r.ok) { console.error('accueil', r.status, await r.text()); await env.DB.prepare('DELETE FROM notes WHERE k = ?').bind(k).run(); }
  }
}
// les compteurs : créés une seule fois, puis renommés toutes les dix minutes au plus, car Discord refuse plus de deux renommages. Un compteur supprimé à la main n'est pas recréé
async function count(env, people) {
  const s = (await note(env, 'stats')) || {}, call = (method, path, body) => fetch(`${api(env)}${path}`, { method, headers: { ...UA, authorization: `Bot ${env.BOT_TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  for (const [k, title] of Object.entries(STATS)) {
    const name = title(people, env), old = s[k]; if (old && (old.gone || old.name === name || Date.now() < old.at + (env.GREET_PAUSE === undefined ? 10 * 60000 : 0))) continue;
    const r = old ? await call('PATCH', `/channels/${old.id}`, { name }) : await call('POST', `/guilds/${env.GUILD_ID}/channels`, { name, type: 2, position: 0, permission_overwrites: [{ id: env.GUILD_ID, type: 0, allow: '1024', deny: '1048576' }] }); // visible par tous, mais personne ne peut s'y connecter
    if (!r.ok) console.error('compteur', k, r.status, await r.text()); if (r.ok || old) s[k] = { id: old?.id ?? (await r.json()).id, name: r.ok ? name : old.name, at: Date.now(), ...(r.status === 404 && { gone: true }) }; await write(env, 'stats', s);
  }
}
// les petites icônes du jeu, rangées dans l'application Discord : seules celles qui manquent sont envoyées
async function paintIcons(env) {
  const old = (await note(env, 'icons')) || {}; if (ICONS.every((n) => old[n])) return old;
  const go = (path, method, body) => fetch(`${api(env)}/applications/${env.CLIENT_ID}/emojis${path}`, { method, headers: { ...UA, authorization: `Bot ${env.BOT_TOKEN}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const a = await go('', 'GET'); if (!a.ok) throw new Error(a.status); const out = Object.fromEntries((await a.json()).items.filter((e) => e.name.startsWith('wd_')).map((e) => [e.name.slice(3), e.id]));
  let left = 12; for (const n of ICONS) if (!out[n] && left-- > 0) { /* le reste au passage suivant : Cloudflare limite le nombre d'appels */ const f = await fetch(env.ICONS_FROM ? `${env.ICONS_FROM}/ico-${n}.png` : iconFile(n)); if (!f.ok) continue; const r = await go('', 'POST', { name: `wd_${n}`, image: `data:image/png;base64,${btoa(String.fromCharCode(...new Uint8Array(await f.arrayBuffer())))}` }); if (r.ok) out[n] = (await r.json()).id; else console.error('icône', n, r.status); }
  await write(env, 'icons', out); return out;
}
// dit à Discord où envoyer les appuis sur un bouton. Discord vérifie l'adresse pendant l'appel : la clé doit être notée avant
async function listen(env, base) {
  const me = (method, body) => fetch(`${api(env)}/applications/@me`, { method, headers: { ...UA, authorization: `Bot ${env.BOT_TOKEN}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }), url = `${base}/interactions`;
  const a = await me('GET'); if (!a.ok) { console.error('application', a.status); return false; } const j = await a.json(); await write(env, 'key', j.verify_key); if (j.interactions_endpoint_url === url) return true;
  const b = await me('PATCH', { interactions_endpoint_url: url }); if (!b.ok) console.error('interactions', b.status, await b.text()); return b.ok;
}
const bytes = (h) => Uint8Array.from(h.match(/../g) || [], (x) => parseInt(x, 16));
async function press(req, env) {
  const t = await req.text(), sig = req.headers.get('x-signature-ed25519') || '', at = req.headers.get('x-signature-timestamp') || '', key = await note(env, 'key'); let ok = false;
  if (key && /^[0-9a-f]{128}$/i.test(sig)) ok = await crypto.subtle.verify('Ed25519', await crypto.subtle.importKey('raw', bytes(key), 'Ed25519', false, ['verify']), bytes(sig), new TextEncoder().encode(at + t));
  if (!ok) throw new Stop(401, 'signature'); const j = JSON.parse(t); if (j.type === 1) return { type: 1 };
  const tell = (content) => ({ type: 4, data: { content, flags: 64, allowed_mentions: { parse: [] } } }); // visible par la personne seule
  const ping = /^role:(\w+)$/.exec(j.data?.custom_id || '')?.[1]; if (j.type === 3 && Object.hasOwn(PINGS, ping) && j.guild_id === env.GUILD_ID && env[ping]) { // un appui donne le rôle, un autre le retire
    const has = j.member.roles?.includes(env[ping]); return tell((await role(env, j.member.user.id, has ? 'DELETE' : 'PUT', env[ping])) === 'ok' ? (has ? `Done, <@&${env[ping]}> is removed. No more pings.` : `You now have <@&${env[ping]}>. We'll ping you when something drops!`) : 'We couldn\'t change your role. Please tell a moderator.');
  }
  if (j.type !== 3 || j.data?.custom_id !== 'regles' || j.guild_id !== env.GUILD_ID) return tell('This button no longer works.');
  return tell((await role(env, j.member.user.id, 'PUT', env.ROLE_MEMBRE)) === 'ok' ? 'Welcome aboard! All channels are now open.' : 'We couldn\'t give you your role. Please tell a moderator.');
}
// après un effacement, on garde un jour la date des partages sous une empreinte, pour qu'effacer puis relier son compte ne remette pas la limite à zéro
const ghost = async (id) => `efface:${await sha(id)}`;
async function forget(p, env) {
  await role(env, p.id, 'DELETE'); const q = (s, ...a) => env.DB.prepare(s).bind(...a);
  await env.DB.batch([q('DELETE FROM friends WHERE a = ?1 OR b = ?1', p.id), q('DELETE FROM sessions WHERE player = ?', p.id), q('DELETE FROM logins WHERE player = ?', p.id), q("DELETE FROM shares WHERE at < ? AND (player = ? OR player LIKE 'efface:%')", Date.now() - DAY, p.id), q('UPDATE OR REPLACE shares SET player = ?, what = at WHERE player = ?', await ghost(p.id), p.id), q('DELETE FROM players WHERE id = ?', p.id)]); return { ok: true };
}

async function body(req) {
  const t = await req.text(); if (t.length > 4000) throw new Stop(413, 'trop long'); try { const j = JSON.parse(t || '{}'); if (j && typeof j === 'object' && !Array.isArray(j)) return j; } catch { /* réponse en dessous */ } throw new Stop(400, 'json');
}
async function route(req, url, env) {
  const r = `${req.method} ${url.pathname}`; if (r === 'POST /token') return token(await body(req), env);
  const p = await me(req, env), friend = /^DELETE \/friends\/([A-Z0-9]{12})$/.exec(r)?.[1];
  if (r === 'GET /me') return home(p, env);
  if (r === 'PUT /me') { const f = cleanProfile(await body(req)); if (!f) throw new Stop(400, 'profil'); await env.DB.prepare('UPDATE players SET profile = ?, seen = ? WHERE id = ?').bind(JSON.stringify(f), Date.now(), p.id).run(); return { ok: true }; }
  if (r === 'DELETE /me') return forget(p, env);
  if (r === 'POST /role') return { role: await role(env, p.id) };
  if (r === 'POST /code') { const code = word(10); await env.DB.prepare('UPDATE players SET code = ? WHERE id = ?').bind(code, p.id).run(); return { code }; } // l'ancien lien ne marche plus
  if (r === 'POST /friends') return befriend(p, await body(req), env);
  if (r === 'POST /share') return share(p, await body(req), env);
  if (friend) { await env.DB.prepare('DELETE FROM friends WHERE (a = ?1 AND b = (SELECT id FROM players WHERE pid = ?2)) OR (b = ?1 AND a = (SELECT id FROM players WHERE pid = ?2))').bind(p.id, friend).run(); return { ok: true }; }
  if (r === 'POST /logout') { await env.DB.prepare('DELETE FROM sessions WHERE hash = ?').bind(p.hash).run(); return { ok: true }; }
  throw new Stop(404, 'adresse');
}

// au plus 120 demandes par minute depuis la même adresse, gardées en mémoire seulement
let hits = new Map(), hitsAt = 0;
const flood = (req, env) => { const ip = req.headers.get('cf-connecting-ip'), now = Date.now(); if (now > hitsAt + 60000) { hits = new Map(); hitsAt = now; } if (!ip) return false; const n = (hits.get(ip) || 0) + 1; hits.set(ip, n); return n > +(env.PER_MINUTE || 120); };
async function answer(req, env) {
  const url = new URL(req.url), origin = req.headers.get('origin'), ok = origin && origins(env).includes(origin);
  const cors = (res) => { if (ok) { res.headers.set('access-control-allow-origin', origin); res.headers.append('vary', 'origin'); } return res; };
  if (req.method === 'OPTIONS') return cors(new Response(null, { status: 204, headers: { 'access-control-allow-methods': 'GET, POST, PUT, DELETE', 'access-control-allow-headers': 'authorization, content-type', 'access-control-max-age': '86400' } }));
  try {
    if (url.pathname !== '/interactions' && flood(req, env)) throw new Stop(429, 'serveur');
    if (req.method === 'GET' && url.pathname === '/login') return await login(url, env, true);
    if (req.method === 'GET' && url.pathname === '/verify') return await login(url, env, false);
    if (req.method === 'GET' && url.pathname === '/callback') return await callback(req, url, env);
    if (req.method === 'GET' && url.pathname === '/') {
      await greet(env, url.origin); const now = await placed(env); await welcome(now); const seen = await note(env, 'arrivees'), why = (await note(env, 'why')) || {}, miss = ['DISCORD_SECRET', 'BOT_TOKEN'].filter((k) => !env[k]).map((k) => `${k} manque dans Cloudflare`); for (const [k, { label }] of Object.entries(NAMES)) if (!now[k]) miss.push(`${label} : ${why[k] || 'pas encore cherché'}`);
      for (const [k, sign] of Object.entries(SIGNS)) { const m = await note(env, k); if (now[sign.room]) miss.push(`${NAMES[sign.room].label} : ${m?.want?.startsWith(`${now[sign.room]}.${sign.v}.`) ? `message à jour, images reçues par Discord : ${m.pics ?? 0}` : 'message pas encore à jour'}`); }
      const nums = await note(env, 'stats'); if (nums) miss.push(`Compteurs : ${Object.values(nums).map((x) => (x.gone ? 'supprimé' : x.name)).join(', ')}`);
      miss.push(`Arrivées : ${seen?.why ? `liste des membres refusée (${seen.why}). Activer « Server Members Intent » dans le portail Discord` : 'suivies'}`);
      for (const p of posts(RELEASES, TEASERS)) { const m = await note(env, p.key); miss.push(`${NAMES[p.room].label}, ${p.key} : ${m ? 'posté' : 'en attente'}`); }
      return page('World Defense', `<p>Le serveur des comptes est en marche.</p>${miss.map((x) => `<p>${x}</p>`).join('')}`);
    }
    if (req.method === 'POST' && url.pathname === '/interactions') return json(await press(req, await placed(env)));
    return cors(json(await route(req, url, await placed(env))));
  } catch (e) { if (!(e instanceof Stop)) console.error(e.stack || e); return cors(json({ error: e instanceof Stop ? e.message : 'serveur' }, e.status || 500)); }
}
export class Comptes extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.all = { ...env, DB: open(ctx) }; }
  fetch(req) { return answer(req, this.all); }
  // appelé chaque minute : les arrivées, et toutes les dix minutes les autres messages
  async tick(minute) { if (minute % 10 === 0) await greet(this.all, this.all.BASE); await welcome(await placed(this.all)); }
}
const toAll = (req, env) => env.COMPTES.get(env.COMPTES.idFromName('tous')).fetch(req);
export default { fetch: toAll, scheduled: (e, env) => env.COMPTES.get(env.COMPTES.idFromName('tous')).tick(Math.floor(e.scheduledTime / 60000)) };

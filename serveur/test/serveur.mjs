import assert from 'node:assert/strict'; import { createHash, randomBytes } from 'node:crypto';
import { fakeDiscord } from './faux-discord.mjs'; import { serve } from './lancer.mjs';
const GAME = 'https://jeu.test', D = fakeDiscord(8791), W = D.world; let S; let n = 0; const ok = (t) => { n++; console.log('✓', t); };
const call = async (method, path, { token, body, origin = GAME } = {}) => { const r = await fetch(S.base + path, { method, headers: { origin, ...(token && { authorization: `Bearer ${token}` }), ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body) }); return { s: r.status, h: r.headers, j: await r.json().catch(() => null) }; };
const newKey = () => { const key = randomBytes(32).toString('hex'); return { key, c: createHash('sha256').update(key).digest('hex') }; };
// va jusqu'au bout de la connexion, comme un navigateur
async function open({ c }, { cookie = true } = {}) {
  const a = await fetch(`${S.base}/login?c=${c}&o=${GAME}`, { redirect: 'manual' }); assert.equal(a.status, 302); const ck = a.headers.get('set-cookie').split(';')[0], b = await fetch(a.headers.get('location'), { redirect: 'manual' }), back = b.headers.get('location');
  const r = await fetch(back, { headers: cookie ? { cookie: ck } : {} }), html = await r.text(); return { s: r.status, html, code: /<b>(\w{6})<\/b>/.exec(html)?.[1], back, ck };
}
const join = async (id, name) => { W.user = { id, username: name, global_name: name, avatar: 'abc' }; const k = newKey(), o = await open(k), t = await call('POST', '/token', { body: { key: k.key, code: o.code } }); assert.equal(t.s, 200); return { ...t.j, html: o.html }; };
try {
  S = await serve(8790, 8791, GAME);
  W.members.add('1'); const A = await join('1', '<b>Théo</b>'); assert.equal(A.role, 'ok'); assert(W.roles.has('1')); assert(!A.html.includes('<b>Théo')); ok('connexion, rôle « Vérifié », pseudo sans danger dans la page');
  const B = await join('2', 'Léa'); assert.equal(B.role, 'absent'); W.members.add('2'); assert.equal((await call('POST', '/role', { token: B.token })).j.role, 'ok'); ok('pas encore sur le serveur : le rôle arrive au deuxième essai');
  { const k = newKey(); W.user = { id: '3', username: 'x' }; const o = await open(k); assert.equal((await call('POST', '/token', { body: { key: newKey().key, code: o.code } })).s, 410); for (let i = 0; i < 5; i++) assert.equal((await call('POST', '/token', { body: { key: k.key, code: 'FAUX22' } })).s, 403); assert.equal((await call('POST', '/token', { body: { key: k.key, code: o.code } })).s, 410); ok('ni le code seul, ni la clé seule, et cinq essais au plus'); }
  { const k = newKey(), o = await open(k); const two = await Promise.all([1, 2].map(() => call('POST', '/token', { body: { key: k.key, code: o.code } }))); assert.deepEqual(two.map((x) => x.s).sort(), [200, 410]); assert.equal((await fetch(o.back, { headers: { cookie: o.ck } })).status, 400); ok('un code et un retour de Discord ne servent qu\'une fois'); }
  { assert.equal((await open(newKey(), { cookie: false })).s, 400); assert.equal((await fetch(`${S.base}/login?c=${'a'.repeat(64)}&o=https://mechant.test`, { redirect: 'manual' })).status, 400); ok('retour depuis un autre navigateur et page inconnue refusés'); }
  { W.deny = true; const o = await open(newKey()); W.deny = false; assert(o.html.includes('annulée')); ok('refus sur Discord'); }
  const a = (await call('GET', '/me', { token: A.token })).j, b = (await call('GET', '/me', { token: B.token })).j; assert(a.me.avatar.includes('/1/abc.png')); assert.equal(a.friends.length, 0);
  const P = { hero: { key: 'azimut', form: 2, lvl: 40 }, team: [{ key: 'neve', form: 9, lvl: -1 }, { key: '<img>' }], title: 'sommet', back: '"><script>', best: 31, heroes: 12, intrus: 'x' };
  assert.equal((await call('PUT', '/me', { token: A.token, body: P })).s, 200); assert.equal((await call('PUT', '/me', { token: A.token, body: {} })).s, 400); assert.equal((await call('PUT', '/me', { token: A.token, body: { x: 'y'.repeat(5000) } })).s, 413);
  assert.deepEqual((await call('GET', '/me', { token: A.token })).j.me.profile, { hero: P.hero, team: [{ key: 'neve', form: 0, lvl: 0 }], title: 'sommet', back: null, best: 31, heroes: 12 }); ok('profil enregistré, nettoyé, et refusé s\'il est vide ou trop long');
  assert.equal((await call('POST', '/friends', { token: B.token, body: { code: a.me.code.toLowerCase() } })).j.friend.pid, a.me.pid); assert.equal((await call('POST', '/friends', { token: B.token, body: { code: a.me.code } })).j.already, true); assert.equal((await call('POST', '/friends', { token: B.token, body: { code: b.me.code } })).s, 400); assert.equal((await call('POST', '/friends', { token: B.token, body: { code: 'AAAAAAAAAA' } })).s, 404);
  const fa = (await call('GET', '/me', { token: A.token })).j.friends, fb = (await call('GET', '/me', { token: B.token })).j.friends; assert.equal(fa[0].name, 'Léa'); assert.equal(fb[0].profile.best, 31); assert.deepEqual(Object.keys(fb[0]).sort(), ['name', 'pid', 'profile', 'seen']); ok('amis dans les deux sens, sans montrer leur identifiant Discord');
  const c2 = (await call('POST', '/code', { token: A.token })).j.code; assert.notEqual(c2, a.me.code); ok('nouveau lien d\'invitation');
  await call('DELETE', `/friends/${a.me.pid}`, { token: B.token }); assert.equal((await call('GET', '/me', { token: A.token })).j.friends.length, 0); ok('ami retiré des deux côtés');
  assert.equal((await call('GET', '/me', { token: 'f'.repeat(64) })).s, 401); assert.equal((await call('GET', '/me')).s, 401); assert.equal((await call('GET', '/me', { token: A.token })).h.get('access-control-allow-origin'), GAME); assert.equal((await call('GET', '/me', { token: A.token, origin: 'https://mechant.test' })).h.get('access-control-allow-origin'), null); ok('sessions et pages autorisées');
  await call('POST', '/logout', { token: B.token }); assert.equal((await call('GET', '/me', { token: B.token })).s, 401); ok('déconnexion');
  assert.equal((await call('DELETE', '/me', { token: A.token })).s, 200); assert(!W.roles.has('1')); assert.equal((await call('GET', '/me', { token: A.token })).s, 401); ok('compte supprimé, rôle retiré');
  console.log(`${n} tests passés`);
} catch (e) { console.error(e); console.error(S?.log().slice(-3000)); process.exitCode = 1; } finally { await S?.close(); D.close(); }

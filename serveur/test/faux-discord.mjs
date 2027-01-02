// Un faux Discord pour les tests : /authorize dit oui tout de suite, et `world` garde les membres et les rôles.
import { createServer } from 'node:http'; import { generateKeyPairSync, sign } from 'node:crypto';
// lit un message et ses images jointes. null si une image citée n'est pas jointe, comme le refuse Discord
function sent(b) {
  const t = /name="payload_json"\r\n\r\n(.*)\r\n/.exec(b)?.[1]; if (!t) return null; const m = JSON.parse(t), got = [...b.matchAll(/name="files\[(\d+)\]"; filename="([^"]+)"\r\nContent-Type: image\/\w+\r\n\r\ndessin/gi)].map((x) => `${x[1]}:${x[2]}`), said = m.attachments.map((a) => `${a.id}:${a.filename}`), used = new Set([...t.matchAll(/attachment:\/\/([^"]+)/g)].map((x) => x[1]));
  return got.sort().join() === said.sort().join() && used.size === got.length && m.attachments.every((a) => used.has(a.filename)) && !/partage\//.test(t) ? m : null;
}
export function fakeDiscord(port) {
  const world = { user: null, members: new Set(), roles: new Set(), deny: false, hits: [], posts: [], shut: false, icons: [{ id: '5', name: 'wd_rush' }], frozen: false, open: new Set(), hook: null, last: 0, live: '1.0.0', picks: new Set(), list: [], intent: false, stats: [], names: 0 };
  const pair = generateKeyPairSync('ed25519'), verify_key = pair.publicKey.export({ format: 'der', type: 'spki' }).subarray(-32).toString('hex');
  // un appui sur un bouton, signé comme le fait Discord
  world.press = (body, bad) => { const t = JSON.stringify(body), at = '1700000000'; return fetch(world.hook, { method: 'POST', headers: { 'x-signature-timestamp': at, 'x-signature-ed25519': sign(null, Buffer.from(at + t + (bad ? 'x' : '')), pair.privateKey).toString('hex') }, body: t }); };
  const srv = createServer(async (q, r) => {
    let b = ''; for await (const c of q) b += c; const u = new URL(q.url, 'http://x'), send = (s, j) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(j ? JSON.stringify(j) : ''); }; world.hits.push([q.method, u.pathname, q.headers, b]);
    if (u.pathname === '/authorize') { const to = new URL(u.searchParams.get('redirect_uri')); to.searchParams.set('state', u.searchParams.get('state')); if (world.deny) to.searchParams.set('error', 'access_denied'); else to.searchParams.set('code', 'bon-code'); r.writeHead(302, { location: to.href }); return r.end(); }
    if (u.pathname === '/api/oauth2/token') return new URLSearchParams(b).get('code') === 'bon-code' && q.headers.authorization === `Basic ${btoa('client:secret')}` ? send(200, { access_token: 'jeton' }) : send(400, {});
    if (u.pathname === '/api/users/@me') return q.headers.authorization === 'Bearer jeton' ? send(200, world.user) : send(401, {});
    const m = /^\/api\/guilds\/guilde\/members\/(\d+)\/roles\/(verifie|membre|r-news|r-teasers|r-patch|r-dev)$/.exec(u.pathname);
    if (m && q.headers.authorization === 'Bot bot') { if (!world.members.has(m[1])) return send(404, { code: 10007 }); if (m[2].startsWith('r-')) world.picks[q.method === 'PUT' ? 'add' : 'delete'](`${m[1]}:${m[2]}`); else (m[2] === 'membre' ? world.open : world.roles)[q.method === 'PUT' ? 'add' : 'delete'](m[1]); return send(204); }
    if (u.pathname === '/api/applications/@me') { if (q.method === 'PATCH') { world.hook = JSON.parse(b).interactions_endpoint_url; const a = await world.press({ type: 1 }), z = await world.press({ type: 1 }, true); if (!a.ok || (await a.json()).type !== 1 || z.status !== 401) { world.hook = null; return send(400, {}); } } return send(200, { verify_key, interactions_endpoint_url: world.hook }); }
    if (u.pathname === '/api/guilds/guilde/roles') return send(200, [{ id: 'membre', name: '⚔️ Adventurer', permissions: '1024' }, { id: 'chef', name: 'Adventurer', permissions: '8' }, { id: 'robot', name: '🤖', permissions: '0', managed: true }, { id: 'r-news', name: 'games news', permissions: '0' }, { id: 'r-teasers', name: 'Sneak peaks', permissions: '0' }, { id: 'r-patch', name: 'Patch Notes', permissions: '0' }, { id: 'r-dev', name: 'dev update', permissions: '0' }]);
    if (u.pathname === '/api/guilds/guilde/members') return world.intent ? send(200, world.list) : send(403, { code: 50001 });
    if (u.pathname === '/api/guilds/guilde/channels' && q.method === 'POST') { const x = { id: `s${world.stats.length}`, ...JSON.parse(b) }; world.stats.push(x); return send(201, x); }
    const st = /^\/api\/channels\/(s\d)$/.exec(u.pathname); if (st && q.method === 'PATCH') { world.names++; const x = world.stats.find((y) => y.id === st[1]); if (!x) return send(404, {}); Object.assign(x, JSON.parse(b)); return send(200, x); }
    if (u.pathname === '/version.json') return send(200, { version: world.live });
    if (u.pathname === '/api/guilds/guilde/channels') return send(200, [['verify', '✅・verify'], ['regles', '📜┃rules'], ['records', '🏆｜ᴡᴏʀʟᴅ-ʀᴜꜱʜ'], ['profils', 'profiles'], ['heros', '𝗵𝗲́𝗿𝗼𝘀'], ['vocal', 'records', 2], ['news', '📰・game news', 5], ['patch', 'patchnote'], ['dev', 'dev-updates'], ['accueil', '👋・welcome'], ['teasers', 'sneak-peaks'], ['liens', '🔗・links'], ['salonroles', '🔔・role']].map(([id, name, type = 0]) => ({ id, name, type })));
    if (/^\/[\w-]+\.(png|webp)$/.test(u.pathname)) { r.writeHead(200); return r.end('dessin'); }
    if (u.pathname === '/api/applications/client/emojis') { if (q.method === 'GET') return send(200, { items: world.icons }); const e = JSON.parse(b); if (world.icons.some((x) => x.name === e.name) || !e.image.startsWith('data:image/png;base64,')) return send(400, {}); const x = { id: String(900 + world.icons.length), name: e.name }; world.icons.push(x); return send(201, x); }
    const c = /^\/api\/channels\/(\w+)\/messages(?:\/(\d+))?$/.exec(u.pathname);
    if (c && q.headers.authorization === 'Bot bot') { if (world.shut) return send(403, { code: 50013 }); if (q.method === 'DELETE') { world.posts = world.posts.filter((m) => m.id !== c[2]); return send(204); } if (q.method === 'PATCH' && world.frozen) return send(400, {}); b = sent(b); if (!b) return send(400, {}); const id = c[2] || String(++world.last); if (q.method === 'POST') world.posts.push({ id, room: c[1], ...b }); else Object.assign(world.posts.find((m) => m.id === id), b, { edited: true }); return send(200, { id }); }
    send(404, {});
  }).listen(port);
  return { world, close: () => srv.close() };
}

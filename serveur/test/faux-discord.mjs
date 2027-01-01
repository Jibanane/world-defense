// Un faux Discord pour les tests : /authorize dit oui tout de suite, et `world` garde les membres et les rôles.
import { createServer } from 'node:http';
export function fakeDiscord(port) {
  const world = { user: null, members: new Set(), roles: new Set(), deny: false, hits: [] };
  const srv = createServer(async (q, r) => {
    let b = ''; for await (const c of q) b += c; const u = new URL(q.url, 'http://x'), send = (s, j) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(j ? JSON.stringify(j) : ''); }; world.hits.push([q.method, u.pathname, q.headers, b]);
    if (u.pathname === '/authorize') { const to = new URL(u.searchParams.get('redirect_uri')); to.searchParams.set('state', u.searchParams.get('state')); if (world.deny) to.searchParams.set('error', 'access_denied'); else to.searchParams.set('code', 'bon-code'); r.writeHead(302, { location: to.href }); return r.end(); }
    if (u.pathname === '/api/oauth2/token') return new URLSearchParams(b).get('code') === 'bon-code' && q.headers.authorization === `Basic ${btoa('client:secret')}` ? send(200, { access_token: 'jeton' }) : send(400, {});
    if (u.pathname === '/api/users/@me') return q.headers.authorization === 'Bearer jeton' ? send(200, world.user) : send(401, {});
    const m = /^\/api\/guilds\/guilde\/members\/(\d+)\/roles\/verifie$/.exec(u.pathname);
    if (m && q.headers.authorization === 'Bot bot') { if (!world.members.has(m[1])) return send(404, { code: 10007 }); world.roles[q.method === 'PUT' ? 'add' : 'delete'](m[1]); return send(204); }
    send(404, {});
  }).listen(port);
  return { world, close: () => srv.close() };
}

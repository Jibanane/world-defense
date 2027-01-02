// Lance le vrai serveur en local, avec une base vide en mémoire de test et le faux Discord.
import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
export async function serve(port, discord, origin) {
  const dir = mkdtempSync(join(tmpdir(), 'wd-')), v = { CLIENT_ID: 'client', DISCORD_SECRET: 'secret', BOT_TOKEN: 'bot', GUILD_ID: 'guilde', ROLE_ID: 'verifie', SALON_VERIFY: 'verify', SALON_REGLES: 'regles', ROLE_MEMBRE: 'membre', SALON_RECORDS: 'records', SALON_PROFILS: 'profils', SALON_HEROS: 'heros', ORIGINS: origin, DISCORD_API: `http://127.0.0.1:${discord}/api`, DISCORD_AUTHORIZE: `http://127.0.0.1:${discord}/authorize` };
  const p = spawn(process.execPath, [new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url).pathname, 'dev', '--port', port, '--ip', '127.0.0.1', '--persist-to', dir, '--show-interactive-dev-session=false', ...Object.entries(v).flatMap(([k, x]) => ['--var', `${k}:${x}`])], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', (d) => (log += d)); p.stderr.on('data', (d) => (log += d));
  const base = `http://127.0.0.1:${port}`; for (let i = 0; ; i++) { try { if ((await fetch(base)).ok) break; } catch { /* pas encore prêt */ } if (i > 80 || p.exitCode != null) { p.kill(); throw new Error(`le serveur ne démarre pas\n${log}`); } await new Promise((r) => setTimeout(r, 250)); }
  return { base, log: () => log, close: () => new Promise((r) => { p.on('exit', () => { rmSync(dir, { recursive: true, force: true }); r(); }); p.kill(); }) };
}

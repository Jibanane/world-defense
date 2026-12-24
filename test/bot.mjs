// Un joueur automatique pour équilibrer : node test/bot.mjs [nombre]
globalThis.localStorage = { getItem: () => null, setItem() {} };
const St = await import('../js/state.js'); const { Battle, rankCost } = await import('../js/battle.js'); const D = await import('../js/data.js');
export function play(o) {
  const b = new Battle(o); let act = 0;
  // meilleures cases : celles qui voient le plus de sentier
  const score = (x, y, R) => b.map.cells.filter(([a, c]) => Math.hypot(a - x, c - y) <= R).length;
  while (!b.done && b.t < 400) {
    b.step(1 / 30); act -= 1 / 30; if (act > 0) continue; act = 0.6; b.fx.length = 0; if (b.foes.length > 2) for (const t of b.towers) t.loads.forEach((q, i) => { if (!(q > 0)) b.useActive(t, i); });
    const next = b.team.filter((h) => b.count(h.id) < h.max && (h.kind !== 'farm' || b.wave < 1)).sort((p, q) => p.cost - q.cost)[0];
    if (next && b.mana >= next.cost) { let best = null; for (let x = 0; x < 26; x++) for (let y = 4; y < 10; y++) if (b.canPlace(x, y)) { const v = score(x, y, next.range || 3) * (next.kind === 'farm' ? -1 : 1) - Math.abs(x - 12) * 0.15; if (!best || v > best[2]) best = [x, y, v]; } b.place(next.id, best[0], best[1]); }
    else if (!next) { const t = [...b.towers].sort((p, q) => q.dealt / q.rank - p.dealt / p.rank).find((t) => t.rank < 4); if (t && b.mana >= rankCost(t)) b.upgrade(t); }
    const m = b.me, br = b.relic || b.spins.find((z) => z.air <= 0) || b.braziers?.find((z) => !z.lit), fr = b.towers.find((t) => t.frozen), orb = b.orbs[0]; const g = br || fr || orb; if (g) { m.tx = g.x; m.ty = g.y; }
  }
  if (!b.done) b.done = 'lose'; return b;
}
if (process.argv[1].endsWith('bot.mjs')) {
  const N = +process.argv[2] || 30; const deaths = [], storyTries = {}, ev = { win: 0, lose: 0 }; const dur = []; const forms = [];
  const spend = () => { const S = St.S; while (S.gems >= 270) { if (S.heroes.length > 80) St.sellHeroes(St.reserve().slice(30).map((h) => h.id)); St.summon(10); } // équipe : les plus forts, types variés
    const byKey = {}; for (const h of S.heroes) if (!byKey[h.key] || St.power(h) + h.lvl * 5 > St.power(byKey[h.key]) + byKey[h.key].lvl * 5) byKey[h.key] = h;
    S.team = Object.values(byKey).sort((a, b) => St.power(b) * (1 + b.lvl * 0.05) - St.power(a) * (1 + a.lvl * 0.05)).slice(0, 5).map((h) => h.id);
    for (const h of St.team()) if (St.canEvolve(h)) St.evolve(h); let go = true; while (go) { go = false; for (const h of St.team().sort((a, b) => a.lvl - b.lvl)) if (S.gold > 60 && St.train(h, false)) { go = true; break; } }
    for (const h of St.team()) for (const s of ['arme', 'armure', 'relique']) if (!h.eq[s] && D.GEAR) { const it = S.items.filter((i) => i.slot === s && !St.wearer(i)).sort((a, b) => Object.values(b.st)[0] - Object.values(a.st)[0])[0]; if (it) St.equip(h, it); } };
  // World Stages : le prochain ouvert, puis on rejoue le dernier réussi tant qu'il manque des noyaux
  const ws = {}; const farm = (max) => { const S = St.S; for (let i = 0; i < 6; i++) { const need = St.team().some((h) => St.atCap(h) && St.evolveCost(h)); if (!need && S.ws >= max) return; const n = St.stageOpen(S.ws + 1) && S.ws < 5 && i % 2 === 0 ? S.ws + 1 : S.ws; if (!n) return; const c = play(St.worldBattle(n)); dur.push(c.t); const l = St.storyResult(c); (ws[n] ||= []).push(l.result === 'win' ? 1 : 0); spend(); } };
  for (let k = 0; k < N; k++) {
    St.fresh(); const S = St.S; S.bannerSkip = k; // une bannière différente à chaque partie
    spend(); let games = 0;
    for (let n = 1; n <= 10 && games < 60;) { const b = play(St.storyBattle(n)); games++; dur.push(b.t); const l = St.storyResult(b); if (l.result === 'win') farm(n >= 3 ? 5 : 0); (storyTries[n] ||= []).push(l.result === 'win' ? 1 : 0); spend(); if (l.result === 'win') n++; else if ((storyTries[n].length + games) % 3 === 0 && S.story) { const c = play(St.storyBattle(S.story)); games++; St.storyResult(c); spend(); } }
    const d = []; for (let run = 0; run < 3; run++) { St.startRush(1); while (S.rush && S.rush.level < 90) { if (S.rush.village) { St.enterVillage(); if (S.rush.offerBoons) St.takeBoon(S.rush.offerBoons[0]); St.leaveVillage(); spend(); } const b = play(St.rushBattle()); dur.push(b.t); const l = St.rushResult(b); if (l.eventWon) ev.win++; if (l.result === 'escaped') ev.lose++; if (l.result === 'over') d.push(l.level); } spend(); } deaths.push([games, ...d]); forms.push(St.team().map((h) => `${h.key}${h.lvl}`).join(' '));
  }
  for (const [n, a] of Object.entries(storyTries)) console.log(`histoire ${n}: ${Math.round(100 * a.reduce((x, y) => x + y, 0) / a.length)} % (${a.length})`);
  for (const [n, a] of Object.entries(ws)) console.log(`world stage ${n}: ${Math.round(100 * a.reduce((x, y) => x + y, 0) / a.length)} % (${a.length})`);
  console.log('parties d\'histoire puis niveau atteint sur 3 runs :', deaths.map((d) => d.join('/')).join('  ')); console.log('World Boss en Rush', ev, 'durée moyenne', Math.round(dur.reduce((a, b) => a + b, 0) / dur.length), 's'); console.log(forms.slice(0, 3).join('\n'));
}

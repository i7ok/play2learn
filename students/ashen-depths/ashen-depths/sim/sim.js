// Симуляция баланса: боты с разным пониманием алгоритмов играют по N забегов.
// Запуск: node sim/sim.js [N] [имена через запятую] [подробно]
// Дорогу герой всегда выбирает сам (js/dp.js). Бот решает, что построить, чем помочь кузнецу и куда потратить оковы.
// На каждом спуске лабиринт создаётся заново и не похож на прошлый (R.seedMaze с prev). Спуск идёт по шагам, как в игре:
// на середине лабиринта один привал: бот тянет две карты и может сделать два хода через уровень от героя или ниже; герой пересчитывает дорогу (dp.from).
// Слепые боты ставят наугад, остальные сравнивают ходы, причём «понимают» Беллмана с той же вероятностью path.
// NOSTOP=1 node sim/sim.js ... — те же правила, но герой идёт без привала (для сравнения).
//   blind     — не понимает ничего: строит, помогает и сковывает наугад
//   sense     — играет «по здравому смыслу»: думает, что герой каждый раз идёт в соседнюю самую выгодную пещеру,
//               строит под такую дорогу, кузнецу даёт души, оковы тратит на самый сильный удар
//   hint      — строит наугад и перед каждым спуском берёт подсказку: если сундук мимо, меняет одну вещь
//   pathOnly  — знает Беллмана, но не симплекс-метод (кузнецу всегда души)
//   forgeOnly — знает симплекс-метод, но не Беллмана (дорогу угадывает, как sense)
//   learner   — ещё учится: верно считает примерно половину решений
//   knows     — знает оба алгоритма, но смотрит не все постройки и иногда ошибается, как живой игрок
//   oracle    — не ошибается никогда
// Пример для одного героя: node sim/sim.js 200 knows 1 paranoid
const R = require('../js/rules.js'), dp = require('../js/dp.js'), D = require('../js/duel.js'), { simplex } = require('../js/simplex.js');
const N = +process.argv[2] || 200, ONLY_WHO = process.argv[5]; // последний аргумент — проверить одного героя
const STOPS = !process.env.NOSTOP; // NOSTOP=1 — спуск без привалов (для сравнения)
function mulberry(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// path: с какой вероятностью бот верно считает дорогу; looks: сколько построек успевает сравнить за ход
const BOTS = {
  blind:     { path: 0, model: 'none', whisper: 0, omen: 0 },
  sense:     { path: 0, model: 'near', looks: 60, whisper: 'souls', omen: 'big' },
  hint:      { path: 0, model: 'none', hint: 1, whisper: 'souls', omen: 'big' },
  pathOnly:  { path: 0.85, model: 'near', looks: 60, whisper: 'souls', omen: 'big' },
  forgeOnly: { path: 0, model: 'near', looks: 60, whisper: 0.85, omen: 'big' },
  learner:   { path: 0.5, model: 'near', looks: 40, whisper: 0.5, omen: 0.4 },
  knows:     { path: 0.85, model: 'near', looks: 60, whisper: 0.85, omen: 0.7 },
  oracle:    { path: 1, model: 'near', looks: 300, whisper: 1, omen: 1 },
};
function toolsOn(grid, res) {
  const t = { anvil: 0, ore: false, vault: 0, hide: false, herbs: false };
  res.path.forEach(s => { const k = grid.cells[s.l][s.c].tool; if (s.hp > 0 && k) { if (k === 'anvil' || k === 'vault') t[k]++; else t[k] = true; } });
  return t;
}
function play(seed, B, probe) {
  const rnd = mulberry(seed), pick = a => a[Math.floor(rnd() * a.length)];
  const who = ONLY_WHO || R.pickWill(rnd), hero = R.newHero(who); // характер выпадает случайно и остаётся на всю игру
  const st = { descents: 0, tier: 0, relics: 0, falls: 0, souls: [0, 0, 0], best: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], boss: [], wills: [] };
  let omens = 0;
  for (let tier = 0; tier < 3; tier++) {
    const boss = R.TIERS[tier].boss, weak = R.pickWeak(tier, rnd); let grid = R.seedMaze(tier, rnd);
    let dread = 0, missed = 0; st.wills.push(who);
    while (dread < 100) {
      st.descents++; if (dread) grid = R.seedMaze(tier, rnd, grid, g => dp.solve(g, (l, c) => R.cellEffect(g.cells[l][c], hero, tier), who).path.map(s => s.l + "," + s.c)); // каждый спуск — новый лабиринт
      const eff = g => (l, c) => R.cellEffect(g.cells[l][c], hero, tier), ACTS = R.ACTIONS[tier];
      let hand = R.drawHand(rnd, tier); const relic = R.rollRelic(dp, grid, hero, tier, who, hand, rnd);
      const truth = g => dp.solve(g, eff(g), who);
      // как дорогу представляет тот, кто не считает наперёд; from — откуда смотреть, если герой уже спускается
      const near = (g, from) => {
        const e = eff(g), path = [], w = dp.GOAL[who].w, live = R.reach(g, true).up; let hp = from ? from.hp : 100, souls = from ? from.souls : 0, kills = from ? from.kills : 0, go = from ? g.links[from.l][from.c] : g.starts.map(c => [0, c]);
        if (go.some(q => q[0] >= g.L)) return { feasible: hp >= 30, path, souls, kills, hp };
        while (go.length && go[0][0] < g.L) {
          const o = go.filter(q => q[0] < g.L && live(...q)); if (!o.length) break; // тупики видно и без расчёта
          o.sort((a, b) => w(e(...b)) - w(e(...a))); const [l, c] = o[0], x = e(l, c); hp = Math.min(100, hp - x.dmg + x.heal); souls += x.gain; kills += x.kills; path.push({ l, c, hp: Math.max(1, hp) });
          go = g.links[l][c]; if (go.some(q => q[0] >= g.L)) break;
        }
        return { feasible: hp >= 30 && path.length > 0, path, souls, kills, hp };
      };
      const knows = rnd() < B.path, model = knows ? truth : near;
      const worth = g => {
        const r = model(g); if (!r.feasible) return -1000 + rnd();
        const t = toolsOn(g, r), gains = R.WHISPERS.map(w => { const P = R.forgeProblem(hero, r.souls, weak, t, tier, w.id); return simplex(P.c, P.A, P.b).value; });
        return Math.max(...gains) + t.vault * 8 + (dp.passes(r, relic[0], relic[1]) ? 90 + 60 * tier : 0) + rnd() * 0.5;
      };
      const step = (g, h) => R.moves(g, relic, h);
      if (B.model === 'none' && !knows) {
        for (let a = 0; a < ACTS; a++) { const cards = step(grid, hand).filter(m => !m.swap), m = pick(cards.length ? cards : step(grid, hand)); grid = R.apply(grid, m); hand = hand.filter(c => c !== m.card); }
        if (B.hint) { dread += R.HINT_DREAD; if (!dp.passes(truth(grid), relic[0], relic[1])) grid = R.apply(grid, pick(step(grid, hand))); }
      } else {
        const all = B.looks > 200, width = all ? 6 : 3;
        let beam = [{ g: grid, h: hand, v: worth(grid) }], top = beam[0];
        for (let a = 0; a < ACTS; a++) {
          const next = [];
          for (const n of beam) { const M = step(n.g, n.h).map(m => [rnd(), m]).sort((x, y) => x[0] - y[0]).slice(0, B.looks).map(q => q[1]); for (const m of M) { const g = R.apply(n.g, m); next.push({ g, h: n.h.filter(c => c !== m.card), v: worth(g) }); } }
          next.sort((x, y) => y.v - x.v); beam = next.slice(0, width); if (beam[0].v > top.v) top = beam[0];
        }
        grid = top.g;
      }
      dread += R.DESCENT_DREAD;
      // спуск по шагам: на середине лабиринта привал, бот тянет две карты и может сделать два хода через уровень от героя или ниже
      let plan = truth(grid), cur = null, passed = false, died = false, halts = 0; const taken = [];
      while (plan.path.length) {
        cur = plan.path[0]; taken.push(cur); const at = [cur.l, cur.c];
        if (cur.hp <= 0) { died = true; break; }
        if (at[0] === relic[0] && at[1] === relic[1]) passed = true;
        if (STOPS && R.isHalt(grid, at, halts)) {
          halts++;
          for (let k = 0; k < R.HALT.cards && hand.length < R.HAND; k++) hand.push(R.drawCard(rnd, tier, hand));
          for (let a = 0; a < R.HALT.acts; a++) {
          const all = R.moves(grid, relic, hand, at);
          if (all.length && B.model === 'none' && rnd() < 0.5) { const m = pick(all); grid = R.apply(grid, m); hand = hand.filter(c => c !== m.card); }
          else if (all.length && B.model !== 'none') { // сравнить «ничего не ставить» со всеми ходами, которые бот успевает посмотреть
            const sees = rnd() < B.path, value = g => { const r = sees ? dp.from(g, eff(g), who, at, cur.hp, dp.totals(cur)) : near(g, cur); if (!r.feasible) return -1000 + rnd(); const p = { path: taken.concat(r.path) }, t = toolsOn(g, p), gains = R.WHISPERS.map(w => { const P = R.forgeProblem(hero, r.souls, weak, t, tier, w.id); return simplex(P.c, P.A, P.b).value; }); return Math.max(...gains) + t.vault * 8 + (passed || dp.passes(r, relic[0], relic[1]) ? 90 + 60 * tier : 0) + rnd() * 0.5; };
            let best = { g: grid, v: value(grid) };
            for (const m of all.map(m => [rnd(), m]).sort((x, y) => x[0] - y[0]).slice(0, B.looks).map(q => q[1])) { const g = R.apply(grid, m), v = value(g); if (v > best.v) best = { g, v, m }; }
            if (best.m) { grid = best.g; hand = hand.filter(c => c !== best.m.card); }
          }
          }
        }
        plan = dp.from(grid, eff(grid), who, at, cur.hp, dp.totals(cur));
      }
      const res = Object.assign({ path: taken, feasible: !died && !!cur && cur.hp >= 30, deathAt: died ? taken.length - 1 : -1, hp: cur ? cur.hp : 100 }, dp.totals(cur));
      if (res.deathAt >= 0) { st.falls++; missed++; continue; }
      if (!res.feasible) res.souls = 0;
      if (passed) { st.relics++; omens = Math.min(R.OMEN_MAX, omens + 1); } else missed++;
      const tools = toolsOn(grid, res); st.souls[tier] += res.souls;
      grid = R.copy(grid); res.path.forEach(s => { const c = grid.cells[s.l][s.c]; if (c.tool === 'vault') { hero.W += 2; grid.cells[s.l][s.c] = Object.assign({}, c, { tool: null }); } });
      const gains = R.whisperGains(simplex, hero, res.souls, weak, tools, tier), top = gains.indexOf(Math.max(...gains)); st.best[tier][top]++;
      const w = typeof B.whisper === 'string' ? B.whisper : rnd() < B.whisper ? R.WHISPERS[top].id : pick(R.WHISPERS).id;
      if (w === 'weight') hero.W += R.WHISPERS[1].add();
      const P = R.forgeProblem(hero, res.souls, weak, tools, tier, w === 'weight' ? null : w), s = simplex(P.c, P.A, P.b);
      hero.blade += s.x[0]; hero.shield += s.x[1]; hero.flask += s.x[2]; hero.wUsed += s.used[1];
    }
    if (probe) probe({ tier, hero: Object.assign({}, hero), omens, weak });
    // бой
    const fs = D.heroStats(hero, boss, weak), moves = D.script(boss, rnd), had = omens, HP = R.bossHp(tier, missed);
    let hp = 100, en = D.STMAX, fl = fs.charges, bhp = HP;
    for (let r = 0; r < D.ROUNDS && hp > 0 && bhp > 0; r++) {
      const t0 = r * D.BEATS;
      let use = Math.min(omens, D.OMENS_A_ROUND);
      while (use-- > 0) {
        const slots = []; for (let i = t0; i < t0 + D.BEATS; i++) if (moves[i] !== 'open') slots.push(i);
        if (!slots.length) break;
        // если герой и так побеждает, оковы стоит оставить на следующий ярус
        if (B.omen !== 0 && D.plan(fs, moves, t0, hp, en, fl).total >= bhp) break;
        const big = slots.slice().sort((a, b) => D.MOVES[moves[b]].mult - D.MOVES[moves[a]].mult)[0]; let t;
        if (B.omen === 'big') t = big; else if (rnd() < B.omen) { const b = D.bestOmen(fs, moves, t0, hp, en, fl); t = b.gains.find(g => g.gain === b.best).t; } else t = B.omen ? big : pick(slots);
        moves[t] = 'open'; omens--;
      }
      for (const s of D.plan(fs, moves, t0, hp, en, fl).steps.slice(0, D.BEATS)) { bhp -= s.dmg; if (bhp <= 0) break; hp = s.hp; en = s.en; fl = s.fl; if (hp <= 0) break; }
    }
    st.boss.push([1 - Math.max(0, bhp) / HP, hero.blade, hero.shield, hero.flask, had, HP - bhp]);
    if (bhp > 0) { st.tier = tier; return st; }
    hero.W += R.TUNE.W_PER_TIER;
  }
  st.tier = 3; return st;
}
if (require.main === module) {
  const only = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split(',') : null;
  for (const name of Object.keys(BOTS)) {
    if (only && !only.includes(name)) continue;
    const win = [0, 0, 0], bs = [[], [], []]; let d = 0, rel = 0, falls = 0; const best = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], by = {};
    for (let s = 1; s <= N; s++) {
      const r = play(s * 7919, BOTS[name]); for (let t = 0; t < r.tier; t++) win[t]++;
      d += r.descents; rel += r.relics; falls += r.falls; r.boss.forEach((b, i) => bs[i].push(b)); r.best.forEach((b, t) => b.forEach((v, i) => { best[t][i] += v; }));
      const k = r.wills[0]; by[k] = by[k] || [0, 0]; by[k][1]++; if (r.tier === 3) by[k][0]++;
    }
    const pc = v => (v / N * 100).toFixed(1).padStart(5) + '%';
    console.log(name.padEnd(9), 'beat I / II / III:', win.map(pc).join(' '), '  chests', (rel / d * 100).toFixed(0) + '%', ' deaths on the way', falls);
    if (process.argv[4]) {
      console.log('   best help souls/weight/time:', best.map(b => { const t = b.reduce((a, c) => a + c, 0) || 1; return b.map(v => (v / t * 100).toFixed(0)).join('/'); }).join('  '));
      console.log('   blade/shield/flask/omens at boss, damage:', bs.map(a => a.length ? [1, 2, 3, 4, 5].map(i => (a.reduce((s, b) => s + b[i], 0) / a.length).toFixed(i === 5 ? 0 : 1)).join('/') : '-').join('   '));
      console.log('   whole game by character:', Object.keys(by).sort().map(k => k + ' ' + (by[k][0] / by[k][1] * 100).toFixed(0) + '%').join(', '));
    }
  }
}
module.exports = { play, BOTS };

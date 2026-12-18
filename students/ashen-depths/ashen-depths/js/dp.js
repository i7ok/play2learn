// ===== Динамическое программирование: герой сам выбирает дорогу (метод Беллмана) =====
// Ярус — лабиринт: граф пещер, где из пещеры i ведут проходы вниз, вбок (под уклон) и шахты через уровень.
// Вверх дороги нет, поэтому циклов не бывает и граф можно считать от низа к входу.
// Состояние — (пещера, здоровье). Характер героя задаёт, что он считает выгодой w(i).
// Уравнение Беллмана для большинства характеров (сумма по дороге):
//   V(i, h) = w(i) + max_j V(j, h'),   h' = min(100, h − урон(i) + лечение(i)),  h' > 0
// Для параноика важен только самый сильный удар на дороге (минимакс):
//   V(i, h) = min( w(i), max_j V(j, h') ),   w = −урон
// У ворот: дорога годится, если h' >= 30, иначе −inf.
// При равенстве трус, храбрец, ленивый, паломник и мастер берут дорогу, где больше душ, алчный — где меньше урона; потом ту, что левее.
(function (root) {
  const HMAX = 100, MIN_HP = 30, BIG = 1e5, RATE = 4; // RATE — во сколько душ торговец оценивает единицу урона
  // w — выгода одной пещеры, main — то число, которое герой сравнивает; less: 1 — чем меньше, тем лучше
  const GOAL = {
    coward:   { w: e => -e.dmg * BIG + e.gain, main: r => r.damage, less: 1 },
    brave:    { w: e => e.kills * BIG + e.gain, main: r => r.kills },
    greedy:   { w: e => e.gain * BIG - e.dmg, main: r => r.souls },
    lazy:     { w: e => -e.room * BIG + e.gain, main: r => r.rooms, less: 1 },
    pilgrim:  { w: e => (e.heal - e.dmg) * BIG + e.gain, main: r => r.heal - r.damage },
    crafter:  { w: e => e.tool * BIG + e.gain, main: r => r.tools },
    merchant: { w: e => e.gain - RATE * e.dmg, main: r => r.souls - RATE * r.damage },
    paranoid: { w: e => -e.dmg, main: r => r.worst, less: 1, worst: 1 },
  };
  const ZERO = { souls: 0, kills: 0, damage: 0, rooms: 0, tools: 0, heal: 0, worst: 0 };
  const add = (s, e) => ({ souls: s.souls + e.gain, kills: s.kills + e.kills, damage: s.damage + e.dmg, rooms: s.rooms + e.room, tools: s.tools + e.tool, heal: s.heal + e.heal, worst: Math.max(s.worst, e.dmg) });

  // M — лабиринт { L, C, cells, links, starts }, проход [L, 0] ведёт к воротам
  // eff(l, c) -> { dmg, gain, kills, heal, room, tool, block };  must — номер пещеры, через которую дорога обязана пройти
  function table(M, eff, who, must = -1) {
    const { L, C } = M, N = L * C, g = GOAL[who], H = HMAX + 1, size = N * H * 2;
    const val = new Float64Array(size).fill(NaN), nxt = new Int16Array(size), E = new Array(N), out = new Array(N), W = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const l = Math.floor(i / C), c = i % C, e = eff(l, c); E[i] = e.block ? null : e;
      if (E[i]) { W[i] = g.w(e); out[i] = M.links[l][c].map(([a, b]) => (a >= L ? N : a * C + b)); }
    }
    // выгода от пещеры i до самого низа, если войти в неё со здоровьем h; f — нужная пещера уже пройдена
    function V(i, h, f) {
      const e = E[i]; if (!e) return -Infinity;
      if (i === must) f = 1;
      const k = (i * H + h) * 2 + f; let best = val[k]; if (best === best) return best;
      best = -Infinity; let go = -1;
      if (h - e.dmg > 0) {
        const hp = Math.min(HMAX, h - e.dmg + e.heal);
        for (const j of out[i]) {
          const t = j === N ? (hp >= MIN_HP && f ? 0 : -Infinity) : V(j, hp, f);
          if (t > best) { best = t; go = j; }
        }
        if (best > -Infinity) best = g.worst ? Math.min(W[i], best) : W[i] + best;
      }
      val[k] = best; nxt[k] = go; return best;
    }
    return { V, E, N, C, next: (i, h, f) => nxt[(i * H + h) * 2 + (i === must ? 1 : f)], f0: must < 0 ? 1 : 0, must };
  }
  // дорога от пещеры i вниз по готовой таблице; s — что уже набрано до неё, f — пройдена ли нужная пещера
  function trace(T, i, h, s = ZERO, f = T.f0) {
    const path = [];
    while (i !== T.N) {
      const e = T.E[i], j = T.next(i, h, f); if (i === T.must) f = 1;
      s = add(s, e); h = Math.min(HMAX, h - e.dmg + e.heal);
      path.push(Object.assign({ l: Math.floor(i / T.C), c: i % T.C, hp: h }, s)); i = j;
    }
    return Object.assign({ feasible: true, path, hp: h, deathAt: -1 }, s);
  }
  function solve(M, eff, who, must) {
    const T = table(M, eff, who, must); let best = -1, bv = -Infinity;
    for (const c of M.starts) { const v = T.V(c, HMAX, T.f0); if (v > bv) { bv = v; best = c; } }
    return best >= 0 ? trace(T, best, HMAX) : fallback(M, T);
  }
  // Герой уже стоит в пещере at: здоровье h (после этой пещеры), набрано base. Лабиринт мог измениться,
  // поэтому оставшаяся дорога считается заново тем же уравнением Беллмана, только старт — выходы из at.
  // must — пещера, через которую дорога обязана пройти (если она ещё впереди)
  function from(M, eff, who, at, h, base, must = -1) {
    const T = table(M, eff, who, must), f = must < 0 ? 1 : 0, out = M.links[at[0]][at[1]];
    let best = -Infinity, go = -1;
    if (h > 0) for (const [a, b] of out) {
      const j = a >= M.L ? T.N : a * M.C + b, t = j === T.N ? (h >= MIN_HP && f ? 0 : -Infinity) : T.V(j, h, f);
      if (t > best) { best = t; go = j; }
    }
    if (go === T.N) return Object.assign({ feasible: true, path: [], hp: h, deathAt: -1 }, base);
    if (go >= 0) return trace(T, go, h, base, f);
    // безопасной дороги нет: туда, где останется больше здоровья
    const seeds = out.filter(([a]) => a < M.L).map(([a, b]) => [a * M.C + b, h]), r = fallback(M, T, seeds, base);
    if (out.some(([a]) => a >= M.L) && h > 0 && (!r.path.length || r.deathAt >= 0 || r.hp < h)) return Object.assign({ feasible: false, path: [], hp: h, deathAt: -1 }, base);
    return r;
  }
  // порядок обхода сверху вниз: пещера идёт после всех, из которых в неё можно попасть
  function order(M, roots) {
    const seen = new Set(), list = [], go = (l, c) => { const k = l * M.C + c; if (l >= M.L || seen.has(k)) return; seen.add(k); M.links[l][c].forEach(([a, b]) => go(a, b)); list.push([l, c]); };
    for (const [l, c] of roots || M.starts.map(c => [0, c])) go(l, c);
    return list.reverse();
  }
  // Безопасной дороги нет: герой идёт там, где останется больше здоровья, и может погибнуть
  // seeds — с каких пещер и с каким здоровьем начинать: [номер, здоровье]
  function fallback(M, T, seeds, base = ZERO) {
    const N = T.N, hp = new Array(N).fill(-Infinity), from = new Array(N).fill(-1); let end = null;
    seeds = seeds || M.starts.map(c => [c, HMAX]);
    for (const [i, h] of seeds) hp[i] = Math.max(hp[i], h);
    for (const [l, c] of order(M, seeds.map(([i]) => [Math.floor(i / M.C), i % M.C]))) {
      const i = l * M.C + c, e = T.E[i]; if (!e || hp[i] === -Infinity) continue;
      const left = hp[i] - e.dmg, h = left <= 0 ? left : Math.min(HMAX, left + e.heal), gate = M.links[l][c].some(q => q[0] >= M.L);
      const key = h > 0 ? (gate ? 1e4 + h : -1e4 + l * 100 + h) : l * 100 + h; // живым до ворот, потом как можно глубже
      if (!end || key > end.key) end = { key, i, dies: h <= 0 };
      if (h > 0) for (const [a, b] of M.links[l][c]) if (a < M.L && h > hp[a * M.C + b]) { hp[a * M.C + b] = h; from[a * M.C + b] = i; }
    }
    if (!end) return Object.assign({ feasible: false, blocked: true, path: [], hp: HMAX, deathAt: -1 }, base);
    const ids = []; for (let i = end.i; i >= 0; i = from[i]) ids.unshift(i);
    let s = base; const path = ids.map(i => { const e = T.E[i], left = hp[i] - e.dmg; s = add(s, e); return Object.assign({ l: Math.floor(i / M.C), c: i % M.C, hp: left <= 0 ? left : Math.min(HMAX, left + e.heal) }, s); });
    return Object.assign({ feasible: false, path, hp: path[path.length - 1].hp, deathAt: end.dies ? path.length - 1 : -1 }, s);
  }
  // Числа «до низа»: итог от каждой пещеры до кузницы, если войти в неё здоровым
  function tails(M, eff, who) {
    const T = table(M, eff, who);
    return Array.from({ length: M.L }, (_, l) => Array.from({ length: M.C }, (_, c) => (T.V(l * M.C + c, HMAX, 1) > -Infinity ? GOAL[who].main(trace(T, l * M.C + c, HMAX)) : null)));
  }
  // Лучшая для героя дорога, которая обязательно проходит через пещеру (l, c)
  const via = (M, eff, who, l, c) => solve(M, eff, who, l * M.C + c);
  const passes = (r, l, c) => r.path.some(s => s.l === l && s.c === c && s.hp > 0);
  // Сколько разных дорог ведёт от входа до ворот: та же рекурсия, только вместо выгоды складываются количества
  function routes(M) {
    const memo = new Map(), go = (l, c) => { if (l >= M.L) return 1; const t = M.cells[l][c].type; if (t === 'rubble' || t === 'rock') return 0; const k = l * M.C + c; if (!memo.has(k)) memo.set(k, M.links[l][c].reduce((s, [a, b]) => s + go(a, b), 0)); return memo.get(k); };
    return M.starts.reduce((s, c) => s + go(0, c), 0);
  }

  // сумма по уже пройденной части дороги: шаги пути хранят накопленные числа
  const totals = step => (step ? { souls: step.souls, kills: step.kills, damage: step.damage, rooms: step.rooms, tools: step.tools, heal: step.heal, worst: step.worst } : ZERO);
  root.heroDP = { solve, from, tails, via, passes, routes, order, totals, ZERO, GOAL, RATE, main: (who, r) => GOAL[who].main(r), MIN_HP, HMAX };
  if (typeof module !== 'undefined') module.exports = root.heroDP;
})(typeof window !== 'undefined' ? window : globalThis);

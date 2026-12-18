// ===== Бой с боссом: то же динамическое программирование, только по времени =====
// Бой — цепочка ударов босса: ROUNDS раундов по BEATS ударов, вся цепочка известна заранее.
// На каждый удар герой отвечает одним действием. Состояние — (удар, здоровье, выносливость, фляги).
//   V(t, h, e, f) = max_a [ урон(a, t) + V(t+1, h', e', f') ],  h' > 0;   V(T, ...) = 0;  смерть = 0
// V(0) — наибольший урон, который герой успеет нанести. Бой выигран, если V >= здоровья босса.
// Игрок не управляет героем: он тратит оковы (omens) и сковывает удар босса,
// после чего герой пересчитывает весь план.
(function (root) {
  const ROUNDS = 5, BEATS = 6, STMAX = 4, HMAX = 100, OMENS_A_ROUND = 2;

  const MOVES = {
    slash: { name: 'Удар', mult: 1.0, guard: 0.25, line: 'обычный удар' },
    slam:  { name: 'Сильный',  mult: 2.0, guard: 0.25, line: 'вдвое сильнее обычного' },
    rot:   { name: 'Гниль',   mult: 1.2, guard: 1.0,  line: 'блок от неё не спасает' },
    doom:  { name: 'Казнь',  mult: 3.0, guard: 0.35, line: 'втрое сильнее обычного' },
    open:  { name: 'Открыт', mult: 0, guard: 1, line: 'босс не бьёт, а урон по нему ×1,6' },
  };
  const ACTS = [
    { id: 'strike', name: 'Атака', cost: 1, dmg: 1.0 },
    { id: 'heavy',  name: 'Мощная атака', cost: 3, dmg: 2.4 },
    { id: 'guard',  name: 'Блок', cost: -2, dmg: 0 },
    { id: 'flask',  name: 'Фляга', cost: -2, dmg: 0 },
  ];
  const OPEN_MULT = 1.6, RAGE = 0.12;

  const HEAL = 25; // столько здоровья лечит одна фляга
  // сборка героя -> числа для боя
  function heroStats(hero, boss, weak) {
    const fire = weak.includes('fire'), brute = weak.includes('brute'), attr = weak.includes('attrition');
    const atk = 8 + 5 * hero.blade * (fire ? 1.5 : 1);
    const block = 1 - 1 / (1 + hero.shield * (brute ? 0.2 : 0.1));
    const pool = hero.flask * (attr ? 40 : HEAL);
    const charges = Math.min(10, Math.ceil(pool / 45 - 1e-6));
    return { atk, block, charges, heal: charges ? pool / charges : 0, hit: boss.atk * (1 - block) };
  }

  // цепочка ударов босса на весь бой
  function script(boss, rnd) {
    const out = [];
    for (let r = 0; r < ROUNDS; r++) {
      const row = [];
      const w = boss.moves, keys = Object.keys(w), tot = keys.reduce((s, k) => s + w[k], 0);
      for (let i = 0; i < BEATS; i++) {
        let x = rnd() * tot, k = keys[0];
        for (const q of keys) { x -= w[q]; if (x <= 0) { k = q; break; } }
        row.push(k);
      }
      // в каждом раунде есть хотя бы один тяжёлый удар и не больше одного просвета
      const heavy = boss.signature;
      if (!row.includes(heavy)) row[1 + Math.floor(rnd() * (BEATS - 1))] = heavy;
      let seen = false;
      for (let i = 0; i < BEATS; i++) if (row[i] === 'open') { if (seen) row[i] = 'slash'; seen = true; }
      out.push(...row);
    }
    return out;
  }

  const blowAt = (st, move, t) => Math.round(st.hit * MOVES[move].mult * (1 + RAGE * Math.floor(t / BEATS)));

  // один удар: что станет с героем и боссом
  function apply(st, move, t, act, hp, en, fl) {
    const A = ACTS[act];
    if (A.cost > 0 && en < A.cost) return null;
    if (A.id === 'flask' && (fl <= 0 || hp >= HMAX)) return null;
    const dmg = Math.round(st.atk * A.dmg * (move === 'open' ? OPEN_MULT : 1));
    let h = hp, f = fl;
    if (A.id === 'flask') { h = Math.min(HMAX, h + Math.round(st.heal)); f--; }
    const healed = h - hp;
    let blow = blowAt(st, move, t);
    if (A.id === 'guard') blow = Math.round(blow * MOVES[move].guard);
    return { dmg, blow, healed, hp: Math.max(0, h - blow), en: Math.max(0, Math.min(STMAX, en - A.cost)), fl: f };
  }

  // обратный ход Беллмана от последнего удара к текущему
  function plan(st, moves, t0, hp0, en0, fl0) {
    const T = moves.length, F = Math.max(fl0, 0) + 1, E = STMAX + 1, H = HMAX + 1;
    const size = H * E * F, idx = (h, e, f) => (h * E + e) * F + f;
    let next = new Float64Array(size);
    const policy = [];
    for (let t = T - 1; t >= t0; t--) {
      const cur = new Float64Array(size), pol = new Int8Array(size).fill(-1);
      for (let h = 1; h < H; h++) for (let e = 0; e < E; e++) for (let f = 0; f < F; f++) {
        let best = -1, ba = -1;
        for (let a = 0; a < ACTS.length; a++) {
          const o = apply(st, moves[t], t, a, h, e, f);
          if (!o) continue;
          // крошечная добавка за здоровье только разрешает равенства
          const v = o.dmg + (o.hp > 0 ? next[idx(o.hp, o.en, o.fl)] + o.hp * 1e-5 : 0);
          if (v > best) { best = v; ba = a; }
        }
        cur[idx(h, e, f)] = best; pol[idx(h, e, f)] = ba;
      }
      policy[t] = pol; next = cur;
    }
    const steps = [];
    let h = hp0, e = en0, f = fl0, total = 0;
    for (let t = t0; t < T && h > 0; t++) {
      const a = policy[t][idx(h, e, f)], o = apply(st, moves[t], t, a, h, e, f);
      total += o.dmg;
      steps.push({ t, act: ACTS[a].id, dmg: o.dmg, blow: o.blow, healed: o.healed, hp: o.hp, en: o.en, fl: o.fl, total });
      h = o.hp; e = o.en; f = o.fl;
    }
    return { total, steps };
  }

  // на какой удар раунда выгоднее всего потратить оковы
  function bestOmen(st, moves, t0, hp, en, fl) {
    const base = plan(st, moves, t0, hp, en, fl).total;
    const end = Math.min(moves.length, (Math.floor(t0 / BEATS) + 1) * BEATS);
    const gains = [];
    for (let t = t0; t < end; t++) {
      if (moves[t] === 'open') { gains.push({ t, gain: 0 }); continue; }
      const m = moves.slice(); m[t] = 'open';
      gains.push({ t, gain: Math.max(0, plan(st, m, t0, hp, en, fl).total - base) });
    }
    const best = Math.max(...gains.map(g => g.gain));
    return { base, gains, best };
  }

  root.DUEL = { HEAL, OMENS_A_ROUND, ROUNDS, BEATS, STMAX, HMAX, MOVES, ACTS, heroStats, script, apply, plan, bestOmen, blowAt };
  if (typeof module !== 'undefined') module.exports = root.DUEL;
})(typeof window !== 'undefined' ? window : globalThis);

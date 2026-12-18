// ===== Правила: карты, характеры, лабиринты, эффекты комнат, задача кузнеца, бой с боссом =====
(function (root) {
  // комнаты стоят в пещерах; знаки меняют числа комнаты; инструменты работают, если герой прошёл через их пещеру; раскопки меняют сами проходы
  // from — с какого яруса карта попадает в колоду: новые виды открываются постепенно
  const CARDS = {
    den:    { name: 'Логово',       kind: 'room', freq: 13, from: 0 },
    nest:   { name: 'Гнездо',       kind: 'room', freq: 12, from: 0 },
    elite:  { name: 'Элитный зал',  kind: 'room', freq: 11, from: 0 },
    hoard:  { name: 'Тайник',       kind: 'room', freq: 12, from: 0 },
    shrine: { name: 'Святилище',    kind: 'room', freq: 8,  from: 0 },
    trap:   { name: 'Ловушка',      kind: 'room', freq: 10, from: 0 },
    spring: { name: 'Родник душ',   kind: 'room', freq: 9,  from: 0 },
    crypt:  { name: 'Склеп',        kind: 'room', freq: 10, from: 1 },
    altar:  { name: 'Жертвенник',   kind: 'room', freq: 9,  from: 1 },
    rubble: { name: 'Завал',        kind: 'dig',  freq: 11, from: 0, line: () => 'закрывает пещеру, прохода нет' },
    pick:   { name: 'Кирка',        kind: 'dig',  freq: 10, from: 0, line: () => 'убирает завал, комнату или скалу' },
    burrow: { name: 'Подкоп',       kind: 'dig',  freq: 9,  from: 1, line: () => 'открывает из пещеры все проходы вниз' },
    shaft:  { name: 'Шахта',        kind: 'dig',  freq: 9,  from: 2, line: () => 'прямой спуск через один уровень' },
    curse:  { name: 'Проклятие',    kind: 'mark', freq: 9,  from: 1, line: () => 'урон комнаты вдвое больше' },
    ward:   { name: 'Оберег',       kind: 'mark', freq: 9,  from: 1, line: () => 'урон комнаты вдвое меньше' },
    plenty: { name: 'Жила душ',     kind: 'mark', freq: 8,  from: 2, line: () => 'душ в комнате вдвое больше' },
    horn:   { name: 'Охотничий рог', kind: 'mark', freq: 8, from: 2, line: () => 'в комнате на 2 врага больше, урон +10' },
    anvil:  { name: 'Наковальня',   kind: 'tool', freq: 11, from: 0, line: () => '+1 ко времени кузнеца' },
    ore:    { name: 'Рудная жила',  kind: 'tool', freq: 8,  from: 0, line: () => 'клинок дешевле на 20%' },
    vault:  { name: 'Кладовая',     kind: 'tool', freq: 9,  from: 0, line: () => '+2 к пределу веса, один раз' },
    hide:   { name: 'Шкуры',        kind: 'tool', freq: 8,  from: 1, line: () => 'щит весит 4 вместо 6' },
    herbs:  { name: 'Травы',        kind: 'tool', freq: 8,  from: 2, line: () => 'фляги не тратят время кузнеца' },
  };
  // Характер решает, что герой считает выгодой. Он выпадает случайно и остаётся на всю игру.
  // goal и tie — целевая функция (js/dp.js), grade — насколько трудно её считать, flasks, price и load (предел веса) — чем герой отличается в бою и у кузнеца
  const WILLS = {
    coward:   { name: 'Трус',       grade: 0, goal: 'ищет дорогу, где меньше всего урона', tie: 'Если урон одинаковый, идёт туда, где больше душ.', flasks: 3, price: 0.6, load: 8 },
    brave:    { name: 'Храбрец',    grade: 0, goal: 'ищет дорогу, где больше всего врагов', tie: 'Если врагов поровну, идёт туда, где больше душ.', flasks: 4, price: 1, load: 0 },
    lazy:     { name: 'Ленивец',    grade: 0, goal: 'ищет дорогу, где меньше всего комнат', tie: 'Если комнат поровну, идёт туда, где больше душ.', flasks: 3, price: 0.8, load: 4 },
    greedy:   { name: 'Алчный',     grade: 1, goal: 'ищет дорогу, где больше всего душ', tie: 'Если душ поровну, идёт туда, где меньше урона.', flasks: 2, price: 1, load: 0 },
    pilgrim:  { name: 'Паломник',   grade: 1, goal: 'ищет дорогу, где больше лечения за вычетом урона', tie: 'Если выходит поровну, идёт туда, где больше душ.', flasks: 4, price: 0.7, load: 2 },
    crafter:  { name: 'Мастер',     grade: 1, goal: 'ищет дорогу, где больше всего инструментов', tie: 'Если инструментов поровну, идёт туда, где больше душ.', flasks: 2, price: 1, load: 4 },
    merchant: { name: 'Торговец',   grade: 2, goal: 'ищет самую прибыльную дорогу: души минус урон, умноженный на 4', tie: 'Если прибыль одинаковая, идёт левее.', flasks: 2, price: 0.8, load: 2 },
    paranoid: { name: 'Параноик',   grade: 2, goal: 'ищет дорогу, где самый сильный удар слабее всего', tie: 'Весь урон он не складывает, смотрит только на худшую комнату. Если поровну, идёт левее.', flasks: 3, price: 0.8, load: 2 },
  };
  const GRADES = ['Простой расчёт', 'Хитрый расчёт', 'Коварный расчёт'];
  const newHero = who => ({ who, blade: 0, shield: 0, flask: WILLS[who].flasks, souls: 0, W: TUNE.BASE_W + WILLS[who].load, wUsed: 0 });
  const HAND = 4, ACTIONS = [2, 2, 3];          // карт на руках и ходов строительства перед спуском (по ярусам); ещё HALT.cards карт на привале
  const DESCENT_DREAD = 25, HINT_DREAD = 10;    // гнев босса: четыре спуска на ярус
  const TUNE = { BASE_W: 26, W_PER_TIER: 24, BASE_JOBS: 2, MISS: 0.35 };
  // каждый сундук, до которого герой не дошёл, делает босса яруса крепче
  const bossHp = (tierIdx, missed) => Math.round(TIERS[tierIdx].boss.hp * (1 + TUNE.MISS * missed) / 10) * 10;

  const WEAK = {
    fire:      { label: 'боится огня', effect: 'клинок ×1,5' },
    brute:     { label: 'бьёт сильно', effect: 'щит ×2' },
    attrition: { label: 'долго держится', effect: 'фляги ×1,6' },
  };
  const TIERS = [
    { name: 'Nameless Catacombs', dmg: 1.0, souls: 1.0, price: 1.0, boss: { name: 'The Ossuary Warden', title: 'Страж яруса I',  hp: 900, atk: 20, nWeak: 1, fixed: ['fire'], signature: 'slam', moves: { slash: 6, slam: 2, open: 1 } } },
    { name: 'Ossuary of Echoes',  dmg: 1.2, souls: 1.2, price: 2.2, boss: { name: 'The Headsman',       title: 'Страж яруса II', hp: 1380, atk: 27, nWeak: 1, signature: 'doom', moves: { slash: 5, slam: 2, doom: 1, open: 1 } } },
    { name: 'Cathedral of Rot',   dmg: 1.4, souls: 1.4, price: 3.6, boss: { name: 'The Rotting Shepherd', title: 'Финальный босс',    hp: 2060, atk: 34, nWeak: 2, signature: 'rot', moves: { slash: 4, slam: 2, rot: 2, doom: 1, open: 1 } } },
  ];
  // Лабиринт растёт от яруса к ярусу: больше уровней и колонок, появляются боковые ходы и шахты, а проходы сдвигаются сами
  // rock — сплошная скала, side — ходы вбок, cross — как часто диагональные ходы идут крест-накрест, shafts — шахты через уровень, dead — сколько тупиков можно оставить, fill — доля пещер, занятых комнатами при создании
  const MAZES = [
    { L: 5, C: 4, rock: 2, side: 3, shafts: 1, dead: 1, cross: 0.25, routes: [60, 160],    fill: 0.38, bag: ['den', 'den', 'nest', 'elite', 'hoard', 'hoard', 'shrine', 'spring', 'trap', 'rubble'] },
    { L: 6, C: 5, rock: 4, side: 6, shafts: 2, dead: 1, cross: 0.45, routes: [350, 1400],  fill: 0.38, bag: ['den', 'den', 'den', 'nest', 'nest', 'elite', 'hoard', 'hoard', 'crypt', 'shrine', 'spring', 'altar', 'trap', 'trap', 'rubble', '+ward', '+curse'] },
    { L: 6, C: 6, rock: 5, side: 9, shafts: 4, dead: 2, cross: 0.55, routes: [1200, 9000], fill: 0.38, bag: ['den', 'den', 'den', 'nest', 'nest', 'elite', 'elite', 'hoard', 'hoard', 'hoard', 'crypt', 'crypt', 'shrine', 'shrine', 'spring', 'altar', 'altar', 'trap', 'trap', 'rubble', 'rubble', '+ward', '+curse', '+plenty', '+horn'] },
  ];

  // Помощь кузнецу: перед ковкой игрок ослабляет ровно одно ограничение.
  // Если оно не узкое, двойственная оценка равна нулю и помощь ничего не даёт — это и есть дополняющая нежёсткость.
  const WHISPERS = [
    { id: 'souls',  name: 'Добавить души', add: t => Math.round(50 * TIERS[t].price) },
    { id: 'weight', name: 'Поднять предел веса', add: () => 3 },
    { id: 'time',   name: 'Дать больше времени', add: () => 1 },
  ];
  // сколько силы дал бы каждый из трёх вариантов помощи
  function whisperGains(simplex, hero, souls, weak, tools, tierIdx) {
    const val = w => { const P = forgeProblem(hero, souls, weak, tools, tierIdx, w); return simplex(P.c, P.A, P.b).value; };
    const base = val(null);
    return WHISPERS.map(w => Math.max(0, val(w.id) - base));
  }
  const OMEN_MAX = 8;

  function pickWeak(tierIdx, rnd) {
    const t = TIERS[tierIdx].boss;
    if (t.fixed) return t.fixed.slice();
    const all = Object.keys(WEAK);
    const out = [];
    while (out.length < t.nWeak) { const k = all[Math.floor(rnd() * all.length)]; if (!out.includes(k)) out.push(k); }
    return out;
  }

  // что пещера сделает с героем при текущей сборке
  const ROOMS = { den: { dmg: 15, gain: 90, kills: 1 }, nest: { dmg: 25, gain: 70, kills: 3 }, elite: { dmg: 40, gain: 260, kills: 1 }, hoard: { dmg: 10, kills: 0 }, trap: { dmg: 30, gain: 0, kills: 0 }, spring: { dmg: 0, gain: 120, kills: 0 }, crypt: { dmg: 30, gain: 150, kills: 2 }, altar: { dmg: 20, gain: 200, kills: 0 }, shrine: { dmg: 0, gain: 0, kills: 0, heal: 35 } };
  function cellEffect(cell, hero, tierIdx) {
    const tool = cell.tool ? 1 : 0, r = ROOMS[cell.type];
    if (!r) return { dmg: 0, gain: 0, kills: 0, heal: 0, room: 0, tool, block: cell.type !== 'empty' };
    const T = TIERS[tierIdx], sh = Math.max(0.3, 1 - 0.05 * hero.shield), bl = r.kills ? Math.max(0.5, 1 - 0.04 * hero.blade) : 1, m = cell.mark, live = r.heal === undefined;
    const dmg = (r.dmg + (m === 'horn' && live ? 10 : 0)) * (m === 'curse' ? 2 : m === 'ward' ? 0.5 : 1), gain = (r.gain === undefined ? cell.value : r.gain) * (m === 'plenty' ? 2 : 1);
    return { dmg: Math.round(dmg * T.dmg * sh * bl), gain: Math.round(gain * T.souls), kills: r.kills + (m === 'horn' && live ? 2 : 0), heal: r.heal || 0, room: 1, tool, block: false };
  }

  // задача кузнеца: max c·x при души, свободный вес, работы кузнеца
  function forgeProblem(hero, souls, weak, tools, tierIdx, whisper) {
    const pm = TIERS[tierIdx].price * WILLS[hero.who].price; // некоторым героям кузнец делает скидку
    const c = [20, 12, 7];
    if (weak.includes('fire')) c[0] *= 1.5;
    if (weak.includes('brute')) c[1] *= 2;
    if (weak.includes('attrition')) c[2] *= 1.6;
    const p1 = Math.round((tools.ore ? 100 : 125) * pm), p2 = Math.round(60 * pm), p3 = Math.round(40 * pm);
    const A = [[p1, p2, p3], [4, tools.hide ? 4 : 6, 1], [1, 1, tools.herbs ? 0 : 1]];
    const freeW = Math.max(0, hero.W - hero.wUsed);
    const jobs = TUNE.BASE_JOBS + tools.anvil;
    const b = [Math.max(0, souls), freeW, jobs];
    if (whisper) { const i = WHISPERS.findIndex(w => w.id === whisper); b[i] += WHISPERS[i].add(tierIdx); }
    return { c, A, b, p1, p2, p3, freeW: b[1], jobs: b[2], labels: ['Души', 'Вес', 'Время'] };
  }

  function makeCard(type, rnd) {
    const card = { type, id: Math.random().toString(36).slice(2) };
    if (type === 'hoard') card.value = 60 + 10 * Math.floor(rnd() * 9);
    return card;
  }
  const deck = tierIdx => Object.keys(CARDS).filter(k => CARDS[k].from <= tierIdx);
  // рука: карты разных видов, чтобы всегда был выбор; только что открытые виды выпадают чаще
  function drawHand(rnd, tierIdx) {
    const out = [];
    while (out.length < HAND) out.push(drawCard(rnd, tierIdx, out));
    return out;
  }
  // одна карта из колоды: такой, какой ещё нет на руках
  function drawCard(rnd, tierIdx, hand = []) {
    const odds = k => CARDS[k].freq * (tierIdx && CARDS[k].from === tierIdx ? 1.5 : 1);
    let keys = deck(tierIdx).filter(k => !hand.some(c => c.type === k)); if (!keys.length) keys = deck(tierIdx);
    const tot = keys.reduce((s, k) => s + odds(k), 0); let r = rnd() * tot, k = keys[0];
    for (const q of keys) { r -= odds(q); if (r <= 0) { k = q; break; } }
    return makeCard(k, rnd);
  }

  // ---------- лабиринт: { L, C, cells[l][c], links[l][c] = [[l2, c2], ...], starts }, проход [L, 0] ведёт к воротам ----------
  const empty = () => ({ type: 'empty', tool: null, mark: null });
  const solid = cell => cell.type === 'rubble' || cell.type === 'rock';
  const tidy = a => a.sort((p, q) => p[1] - q[1] || p[0] - q[0]); // «левее» — это порядок колонок, потом ближе по глубине
  const hasLink = (M, a, b) => M.links[a[0]][a[1]].some(q => q[0] === b[0] && q[1] === b[1]);
  const link = (M, a, b) => { if (!hasLink(M, a, b)) tidy(M.links[a[0]][a[1]].push([b[0], b[1]]) && M.links[a[0]][a[1]]); };
  const unlink = (M, a, b) => { M.links[a[0]][a[1]] = M.links[a[0]][a[1]].filter(q => q[0] !== b[0] || q[1] !== b[1]); };
  const copy = M => ({ L: M.L, C: M.C, cells: M.cells.map(r => r.slice()), links: M.links.map(r => r.map(a => a.slice())), starts: M.starts });
  const each = (M, fn) => { for (let l = 0; l < M.L; l++) for (let c = 0; c < M.C; c++) fn(l, c, M.cells[l][c]); };
  const rock = (M, l, c) => l >= 0 && l < M.L && c >= 0 && c < M.C && M.cells[l][c].type === 'rock';
  // полная решётка без скал и боковых ходов: на ней проходит обучение
  function plainMaze(L, C) {
    const M = { L, C, cells: Array.from({ length: L }, () => Array.from({ length: C }, empty)), links: Array.from({ length: L }, () => Array.from({ length: C }, () => [])), starts: Array.from({ length: C }, (_, c) => c) };
    each(M, (l, c) => { if (l === L - 1) link(M, [l, c], [L, 0]); else for (let q = c - 1; q <= c + 1; q++) if (q >= 0 && q < C) link(M, [l, c], [l + 1, q]); });
    return M;
  }
  const crosses = (M, [l, c], [l2, c2]) => l2 === l + 1 && c2 !== c && c2 >= 0 && c2 < M.C && hasLink(M, [l, c2], [l2, c]); // два диагональных хода крест-накрест
  function reach(M, walls) { // какие пещеры доступны сверху и из каких можно дойти до ворот
    const N = M.L * M.C, down = new Array(N).fill(false), up = new Array(N).fill(null), ok = (l, c) => M.cells[l][c].type !== 'rock' && !(walls && M.cells[l][c].type === 'rubble');
    const go = (l, c) => { if (l >= M.L) return true; if (!ok(l, c)) return false; const i = l * M.C + c; if (up[i] === null) { up[i] = false; for (const [a, b] of M.links[l][c]) if (go(a, b)) up[i] = true; } return up[i]; };
    const fall = (l, c) => { const i = l * M.C + c; if (l >= M.L || down[i] || !ok(l, c)) return; down[i] = true; M.links[l][c].forEach(([a, b]) => fall(a, b)); };
    M.starts.forEach(c => fall(0, c)); each(M, go);
    return { down: (l, c) => down[l * M.C + c], up: (l, c) => !!up[l * M.C + c], open: M.starts.some(c => go(0, c)) };
  }
  const open = M => reach(M, true).open; // есть ли дорога сверху донизу
  function digMaze(tierIdx, rnd) {
    const K = MAZES[tierIdx], { L, C } = K, int = n => Math.floor(rnd() * n);
    for (let turn = 0; ; turn++) {
      const M = plainMaze(L, C); M.links = M.links.map(r => r.map(() => []));
      for (let i = 0, n = 0; n < K.rock && i < 80; i++) { // скалы: не рядом друг с другом и не больше одной в верхнем и нижнем ряду
        const l = int(L), c = int(C), near = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => rock(M, l + a, c + b));
        if (near || rock(M, l, c) || ((l === 0 || l === L - 1) && M.cells[l].some(q => q.type === 'rock'))) continue;
        M.cells[l][c] = { type: 'rock', tool: null, mark: null }; n++;
      }
      const free = (l, c) => l >= 0 && c >= 0 && l < L && c < C && M.cells[l][c].type !== 'rock';
      const pairs = []; each(M, (l, c) => { for (const q of [c - 1, c, c + 1]) if (free(l, c) && free(l + 1, q)) pairs.push([[l, c], [l + 1, q]]); if (l === L - 1 && free(l, c)) link(M, [l, c], [L, 0]); });
      for (let i = pairs.length - 1; i > 0; i--) { const j = int(i + 1); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
      for (const [a, b] of pairs) if (rnd() < (a[1] === b[1] ? 0.9 : 0.85) && (!crosses(M, a, b) || rnd() < K.cross)) link(M, a, b);
      for (let i = 0, n = 0; n < K.side && i < 60; i++) { const l = int(L), c = int(C - 1), d = rnd() < 0.5; if (free(l, c) && free(l, c + 1) && !hasLink(M, [l, c], [l, c + 1]) && !hasLink(M, [l, c + 1], [l, c])) { link(M, [l, d ? c : c + 1], [l, d ? c + 1 : c]); n++; } }
      let shafts = 0; each(M, (l, c) => { if (shafts < K.shafts && rock(M, l, c) && free(l - 1, c) && free(l + 1, c)) { link(M, [l - 1, c], [l + 1, c]); shafts++; } }); // шахта пробивает скалу насквозь
      M.starts = M.cells[0].map((q, c) => c).filter(c => free(0, c)); while (M.starts.length > 3) M.starts.splice(int(M.starts.length), 1);
      const r = reach(M); let lost = 0, dead = 0; each(M, (l, c) => { if (!free(l, c)) return; if (!r.down(l, c)) lost++; else if (!r.up(l, c)) dead++; });
      const n = routes(M); if (lost || dead > K.dead || n < K.routes[0] * (turn < 300 ? 1 : 0.4) || n > K.routes[1]) continue;
      return M;
    }
  }
  const routes = M => (root.heroDP || require('./dp.js')).routes(M);
  // Новый лабиринт на каждый спуск: выкопать и заселить.
  // Комнат мало (MAZES.fill), остальное игрок достраивает сам. Комнаты чаще стоят наверху, нижние уровни почти пустые: их достраивают на привале.
  // cap(l) — сколько комнат может стоять на уровне l
  const DEPTH = 1.7, cap = (M, l) => Math.max(1, Math.round(M.C * 0.6 * (1 - 0.7 * l / (M.L - 1))));
  function fillMaze(M, tierIdx, rnd) {
    const K = MAZES[tierIdx], bag = K.bag.slice(), rooms = () => M.cells.flat().filter(q => q.type !== 'empty' && q.type !== 'rock').length;
    const free = M.cells.flat().filter(q => q.type !== 'rock').length, want = Math.round(free * K.fill);
    const full = l => M.cells[l].filter(q => q.type !== 'empty' && q.type !== 'rock').length >= cap(M, l);
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    bag.sort((x, y) => (x[0] === '+') - (y[0] === '+')); // сначала комнаты, потом знаки на них
    for (const type of bag) {
      if (type[0] !== '+' && rooms() >= want) continue;
      for (let i = 0; i < 80; i++) {
        const l = Math.floor(M.L * rnd() ** DEPTH), c = Math.floor(rnd() * M.C), cell = M.cells[l][c];
        if (type[0] === '+') { const card = { type: type.slice(1) }; if (cell.type === 'empty' || cell.mark || whyNot(M, null, card, l, c)) continue; place(M, card, l, c); break; }
        if (cell.type !== 'empty' || full(l)) continue;
        if (type === 'rubble') { cell.type = 'rubble'; if (routes(M) >= K.routes[0] * 0.6) break; cell.type = 'empty'; continue; }
        const card = makeCard(type, rnd); M.cells[l][c] = { type, tool: null, mark: null, value: card.value }; break;
      }
    }
    return M;
  }
  // Насколько лабиринт B не похож на A, от 0 до 1: ходы, комнаты, скалы и дорога героя (road — пещеры, через которые он пойдёт).
  // Новый лабиринт должен заставить строить заново, поэтому берётся самый непохожий из нескольких.
  const UNLIKE = 0.7, TRIES = 16;
  function unlike(A, B, road) {
    const ls = M => { const s = new Set(); each(M, (l, c) => { for (const q of M.links[l][c]) s.add(l + ',' + c + '>' + q[0] + ',' + q[1]); }); return s; };
    const jac = (a, b) => { let both = 0; for (const k of a) if (b.has(k)) both++; const all = a.size + b.size - both; return all ? 1 - both / all : 0; };
    const kinds = (M, f) => { const s = new Set(); each(M, (l, c, q) => { if (f(q)) s.add(l + ',' + c + (q.type === 'rock' ? '' : q.type)); }); return s; };
    const parts = [jac(ls(A), ls(B)), jac(kinds(A, q => q.type !== 'empty' && q.type !== 'rock'), kinds(B, q => q.type !== 'empty' && q.type !== 'rock')), jac(kinds(A, q => q.type === 'rock'), kinds(B, q => q.type === 'rock'))];
    if (road) parts.push(jac(new Set(road(A)), new Set(road(B))));
    return Math.min(...parts.slice(0, 2)) * 0.5 + parts.slice(2).reduce((x, y) => x + y, 0) / parts.slice(2).length * 0.5;
  }
  // prev — лабиринт прошлого спуска, road(M) — дорога героя по нему
  function seedMaze(tierIdx, rnd, prev, road) {
    let best = null;
    for (let i = 0; i < (prev ? TRIES : 1); i++) {
      const M = fillMaze(digMaze(tierIdx, rnd), tierIdx, rnd), d = prev ? unlike(prev, M, road) : 1;
      if (!best || d > best.d) best = { M, d };
      if (d >= UNLIKE) break;
    }
    return best.M;
  }

  // ---------- строительство: что куда можно поставить ----------
  const same = (a, l, c) => !!a && a[0] === l && a[1] === c;
  const SHUT = 'Так герой не сможет спуститься: должна остаться хотя бы одна дорога.';
  const lower = (M, l, c) => (l + 1 >= M.L ? [] : [c - 1, c, c + 1].filter(q => q >= 0 && q < M.C && M.cells[l + 1][q].type !== 'rock').map(q => [l + 1, q]));
  const HERO0 = { shield: 0, blade: 0 }, differs = (a, b) => { const p = cellEffect(a, HERO0, 0), q = cellEffect(b, HERO0, 0); return p.dmg !== q.dmg || p.gain !== q.gain || p.kills !== q.kills; };
  // на спуске нельзя строить прямо под ногами у героя: только через уровень от него и ниже
  const REACH = 2, canStop = (M, at) => at[0] + REACH < M.L;
  // привал один за спуск: на середине лабиринта (2-й уровень из 5, 3-й из 6). Там приходят две карты и можно сделать два хода.
  // Если шахта перенесла героя через середину, он встаёт в первой пещере ниже неё, откуда ещё есть где строить.
  const HALT = { cards: 2, acts: 2 }, halfway = M => Math.floor(M.L / 2) - 1;
  const isHalt = (M, at, stops) => !stops && at[0] >= halfway(M) && canStop(M, at);
  // null — можно, иначе причина отказа; at — где стоит герой, если он уже спускается
  function whyNot(M, relic, card, l, c, at) {
    const cell = M.cells[l][c], kind = CARDS[card.type].kind;
    if (at && l < at[0] + REACH) return l <= at[0] ? 'Герой уже здесь. Строить можно только ниже, через уровень от него.' : 'Слишком близко к герою: строить можно только через уровень от него.';
    if (card.type === 'pick') return cell.type === 'empty' ? 'Здесь нечего убирать.' : null;
    if (cell.type === 'rock') return 'Здесь сплошная скала. Её берёт только кирка.';
    if (cell.type === 'rubble') return 'Пещера завалена. Сначала расчисти её киркой.';
    if (kind === 'tool') return cell.tool === card.type ? 'Здесь уже лежит такой инструмент.' : null;
    if (kind === 'mark') return cell.type === 'empty' ? 'Знак меняет числа комнаты, а пещера пустая.' : differs(Object.assign({}, cell, { mark: card.type }), cell) ? null : 'Здесь этот знак ничего не изменит.';
    if (card.type === 'burrow') return l === M.L - 1 ? 'Из нижнего ряда и так есть спуск в кузницу.' : lower(M, l, c).every(b => hasLink(M, [l, c], b)) ? 'Отсюда уже открыты все проходы вниз.' : null;
    if (card.type === 'shaft') return l === M.L - 1 ? 'Ниже только кузница, шахта не нужна.' : hasLink(M, [l, c], shaftEnd(M, l, c)) ? 'Здесь уже есть такая шахта.' : l + 2 < M.L && M.cells[l + 2][c].type === 'rock' ? 'Через уровень здесь скала.' : null;
    if (card.type === 'rubble') {
      if (same(relic, l, c)) return 'Здесь стоит сундук, завалить пещеру нельзя.';
      const was = cell.type; cell.type = 'rubble'; const ok = at ? openFrom(M, at) : open(M); cell.type = was;
      return ok ? null : at ? 'Так герой застрянет: от него должна остаться дорога вниз.' : SHUT;
    }
    return null;
  }
  // какие пещеры герой ещё может пройти, если стоит в at (сама at не считается)
  function ahead(M, at) {
    const out = [], seen = new Set(), go = (l, c) => { if (l >= M.L) return; const k = l * M.C + c; if (seen.has(k)) return; seen.add(k); if (solid(M.cells[l][c])) return; out.push([l, c]); M.links[l][c].forEach(([a, b]) => go(a, b)); };
    M.links[at[0]][at[1]].forEach(([a, b]) => go(a, b));
    return out;
  }
  // есть ли от пещеры at дорога до ворот
  function openFrom(M, at) {
    const memo = new Map(), go = (l, c) => { if (l >= M.L) return true; if (solid(M.cells[l][c])) return false; const k = l * M.C + c; if (!memo.has(k)) { memo.set(k, false); memo.set(k, M.links[l][c].some(([a, b]) => go(a, b))); } return memo.get(k); };
    return M.links[at[0]][at[1]].some(([a, b]) => go(a, b));
  }
  const canReach = (M, at, cell) => ahead(M, at).some(q => q[0] === cell[0] && q[1] === cell[1]);

  const shaftEnd = (M, l, c) => (l + 2 >= M.L ? [M.L, 0] : [l + 2, c]);
  function place(M, card, l, c) {
    const old = M.cells[l][c], kind = CARDS[card.type].kind, set = o => { M.cells[l][c] = Object.assign({}, old, o); };
    if (kind === 'tool') set({ tool: card.type });
    else if (kind === 'mark') set({ mark: card.type });
    else if (card.type === 'burrow') lower(M, l, c).forEach(b => link(M, [l, c], b));
    else if (card.type === 'shaft') link(M, [l, c], shaftEnd(M, l, c));
    else if (card.type === 'pick') {
      M.cells[l][c] = { type: 'empty', tool: old.tool, mark: null };
      if (old.type === 'rock') { // вместо скалы новая пещера: к ней ведут проходы сверху, от неё вниз
        if (l > 0 && l + 1 < M.L) unlink(M, [l - 1, c], [l + 1, c]);
        for (const q of [c - 1, c, c + 1]) if (l > 0 && q >= 0 && q < M.C && M.cells[l - 1][q].type !== 'rock') link(M, [l - 1, q], [l, c]);
        if (l === 0) M.starts = M.starts.concat(c).sort((a, b) => a - b);
        if (l === M.L - 1) link(M, [l, c], [M.L, 0]); else lower(M, l, c).forEach(b => link(M, [l, c], b));
      }
    } else if (card.type === 'rubble') M.cells[l][c] = { type: 'rubble', tool: null, mark: null };
    else M.cells[l][c] = { type: card.type, tool: old.tool, mark: old.mark, value: card.value };
  }
  function swapNot(M, relic, l, c, l2, c2) {
    if (l === l2 && c === c2) return 'Выбери другую пещеру.';
    if (same(relic, l, c) || same(relic, l2, c2)) return 'Пещеру с сундуком сдвинуть нельзя.';
    const a = M.cells[l][c], b = M.cells[l2][c2];
    if (a.type === 'rock' || b.type === 'rock') return 'Скалу сдвинуть нельзя.';
    if (a.type === b.type && a.tool === b.tool && a.mark === b.mark && a.value === b.value) return 'Эти пещеры одинаковые.';
    if (a.type !== 'rubble' && b.type !== 'rubble') return null;
    swap(M, l, c, l2, c2); const ok = open(M); swap(M, l, c, l2, c2);
    return ok ? null : SHUT;
  }
  function swap(M, l, c, l2, c2) { const a = M.cells[l][c]; M.cells[l][c] = M.cells[l2][c2]; M.cells[l2][c2] = a; }

  // все ходы, которые можно сделать сейчас; на спуске (at) только карты и только ниже героя
  function moves(M, relic, hand, at) {
    const out = [], all = []; each(M, (l, c) => all.push([l, c]));
    hand.forEach(card => all.forEach(([l, c]) => { if (!whyNot(M, relic, card, l, c, at)) out.push({ card, l, c }); }));
    if (!at) all.forEach(([l, c], i) => all.slice(i + 1).forEach(([l2, c2]) => { if (!swapNot(M, relic, l, c, l2, c2)) out.push({ swap: 1, l, c, l2, c2 }); }));
    return out;
  }
  function apply(M, m) { const g = copy(M); if (m.swap) swap(g, m.l, m.c, m.l2, m.c2); else place(g, m.card, m.l, m.c); return g; }

  // Сундук с оковами встаёт туда, куда герой сейчас НЕ идёт, но куда его можно привести двумя ходами
  function rollRelic(dp, M, hero, tierIdx, who, hand, rnd) {
    const run = g => dp.solve(g, (l, c) => cellEffect(g.cells[l][c], hero, tierIdx), who), now = run(M), cand = [], r = reach(M, true);
    each(M, (l, c) => { if (r.down(l, c) && r.up(l, c) && !dp.passes(now, l, c)) cand.push([l, c]); });
    for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
    for (const r of cand) {
      const good = g => { const p = run(g); return p.feasible && dp.passes(p, r[0], r[1]); };
      const all = moves(M, r, hand); for (let i = 0; i < 90; i++) if (good(apply(M, all[Math.floor(rnd() * all.length)]))) return r;
      for (let i = 0; i < 90; i++) {
        const m = all[Math.floor(rnd() * all.length)], g = apply(M, m), M2 = moves(g, r, hand.filter(c => c !== m.card));
        if (good(apply(g, M2[Math.floor(rnd() * M2.length)]))) return r;
      }
    }
    return cand[0] || [now.path[now.path.length - 1].l, now.path[now.path.length - 1].c];
  }
  // характер выпадает случайно; not — кто выпал в прошлый раз
  function pickWill(rnd, not = []) { const k = Object.keys(WILLS).filter(q => !not.includes(q)); return k[Math.floor(rnd() * k.length)]; }
  // Жребий без повторов: все восемь характеров перемешаны в мешке и выходят по одному.
  // Пока мешок не опустеет, никто не выпадет дважды; новый мешок не начинается с того, кто выпал последним.
  function fillBag(rnd, last) {
    const k = Object.keys(WILLS);
    for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [k[i], k[j]] = [k[j], k[i]]; }
    if (k[0] === last) k.push(k.shift());
    return k;
  }

  root.RULES = { CARDS, WILLS, GRADES, TIERS, MAZES, WEAK, HAND, ACTIONS, DESCENT_DREAD, HINT_DREAD, TUNE, bossHp, newHero, WHISPERS, whisperGains, OMEN_MAX, pickWeak, pickWill, fillBag, REACH, canStop, HALT, halfway, isHalt, cellEffect, forgeProblem, deck, drawHand, drawCard, makeCard, plainMaze, seedMaze, unlike, routes, reach, open, openFrom, ahead, canReach, solid, hasLink, lower, whyNot, place, swapNot, swap, moves, apply, copy, rollRelic };
  if (typeof module !== 'undefined') module.exports = root.RULES;
})(typeof window !== 'undefined' ? window : globalThis);

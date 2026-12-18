// ===== ASHEN DEPTHS: состояние забега, экраны, обучение =====
(() => {
  const R = RULES, PXS = 4;
  const $ = s => document.querySelector(s);
  const stage = $('#stage'), view = $('#view'), fxC = Screen.fxC, fx = Screen.fx;
  const ui = $('#ui'), labels = $('#labels'), floats = $('#floats'), modal = $('#modal');
  const ROMAN = ['I', 'II', 'III'];
  const ITEMS = [{ k: 'blade', name: 'Клинок' }, { k: 'shield', name: 'Щит' }, { k: 'flask', name: 'Фляга' }];
  const fmt = (v, d = 2) => (Math.abs(v - Math.round(v)) < 0.005 ? String(Math.round(v)) : v.toFixed(d).replace('.', ','));
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
  const plural = (n, one, few, many) => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many; };
  const soulsTxt = n => `${n} ${plural(n, 'душа', 'души', 'душ')}`;

  // ---------- хранилище: забег, рекорд, пройденное обучение ----------
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem('ashen-' + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('ashen-' + k, JSON.stringify(v)); } catch (e) { /* хранилище недоступно: играем без сохранения */ } },
    del(k) { try { localStorage.removeItem('ashen-' + k); } catch (e) { /* пусто */ } },
  };
  const SAVE_V = 5;
  function save(patch) {
    const { tier, phase, hero, stats, lastForge, maze, weak, dread, descent, hand, acts, who, relic, missed, notes, hinted, omens, lesson, training, trainHp, time, moves, told } = G;
    store.set('save', Object.assign({ v: SAVE_V, tier, phase, hero, stats, lastForge, maze, weak, dread, descent, hand, acts, who, relic, missed, notes, hinted, omens, lesson, training, trainHp, time, moves, told }, patch));
  }
  const loadSave = () => { const s = store.get('save'); return s && s.v === SAVE_V ? s : null; };

  // ---------- пиксель-арт ----------
  const paint = Screen.paint, showBg = Screen.setBg, cache = {};
  function makeCardArt() { for (const k in R.CARDS) Hand.art[k] = paint(sceneCard(k)).toDataURL(); }
  const getScene = (key, fn) => cache[key] || (cache[key] = paint((r => r.S || r)(fn())));
  const titleBg = (mode = 'menu', who) => showBg(Title.start({ mode, who }));
  const forgeBg = () => showBg(getScene('forge' + G.who, () => sceneForge(G.who)));
  // пропорции окна поменялись: дорисовать текущую сцену под новый размер
  Screen.onChange = () => {
    for (const k in cache) if (/^forge/.test(k)) delete cache[k]; Draft.resize();
    Battle.resize(); Rooms.resize();
    if (Draft.on) return;
    if (!G || G.phase === 'end') { showBg(Title.resize()); return; }
    G.bgCanvas = null;
    if (G.phase === 'forge') forgeBg();
    else if (G.phase !== 'boss') refreshCatacombs();
  };
  const sparks = new FX(); // частицы меню, карты и кузни
  let warm = [], warmT = 0; // спрайты и фоны готовим заранее, по одному

  // ---------- состояние ----------
  let G = null;
  const eff = (l, c) => R.cellEffect(G.maze.cells[l][c], G.hero, G.tier);
  const heroRoad = () => heroDP.solve(G.maze, eff, G.who);
  // на спуске герой останавливается в каждой пещере, и ниже него можно строить
  const stopped = () => !!(G && G.phase === 'walk' && G.walk && G.walk.stop);
  const canBuild = () => !!G && (G.phase === 'build' || stopped());
  const heroAt = () => (stopped() ? G.walk.at : null);
  const whyHere = (card, l, c) => R.whyNot(G.maze, G.relic, card, l, c, heroAt());
  const eachCave = fn => { for (let l = 0; l < G.maze.L; l++) for (let c = 0; c < G.maze.C; c++) fn(l, c, G.maze.cells[l][c]); };
  const emptyNotes = () => Array.from({ length: G.maze.L }, () => Array(G.maze.C).fill(null));
  const bossNow = () => Object.assign({}, R.TIERS[G.tier].boss, { hp: G.trainHp || R.bossHp(G.tier, G.missed) });

  // training — обучение: два спуска, кузница и учебный бой; в обычной игре объяснения не всплывают
  function newRun(training, who) {
    who = training ? 'coward' : who || R.pickWill(Math.random);
    G = {
      tier: 0, phase: 'build', training: !!training, lesson: training ? 1 : 0, omens: 0, time: 0, told: training ? {} : { forge: 1, tight: 1, boss: 1, maze: store.get('maze') ? 1 : 0 }, speed: 1, bspeed: 1, who,
      hero: R.newHero(who),
      stats: { descents: 0, relics: 0, whispers: 0, whisperRight: 0, omens: 0, omensRight: 0, souls: 0, deaths: 0, tightSeen: 0, tightAnswered: 0, notes: 0, notesRight: 0 },
      lastForge: null,
    };
    startTier();
  }
  function resume() {
    const s = loadSave(); if (!s) return;
    G = Object.assign({ speed: 1, bspeed: 1, undo: [] }, s); prepareTier();
    if (s.phase === 'boss') startBoss(true); else if (s.phase === 'gate') showGate(true); else { G.phase = 'build'; showBuild(); coachBuild(); }
  }
  function prepareTier() { Sprites.who = G.who; G.bgCanvas = null; Sound.mood(G.lesson ? 0 : G.tier); warm = Smith.warm().concat(Rooms.warm(G.tier), Sprites.warm(G.tier)); }
  // учебный ярус: сундук стоит на дороге в 25 урона, а трус идёт по дороге в 10
  function lessonGrid() {
    const g = R.plainMaze(5, 3), put = (l, c, type, value) => { g.cells[l][c] = { type, tool: null, mark: null, value }; };
    put(1, 0, 'den'); put(1, 1, 'elite'); put(1, 2, 'hoard', 60); put(2, 0, 'hoard', 120); put(2, 1, 'elite'); put(3, 2, 'den'); put(4, 0, 'den');
    return g;
  }
  function startTier() {
    G.maze = G.lesson ? lessonGrid() : R.seedMaze(G.tier, Math.random);
    G.weak = R.pickWeak(G.tier, Math.random);
    G.dread = 0; G.descent = 0; G.missed = 0; G.door = false; G.intro = 0; prepareTier(); newDescent();
    if (!G.training) tierCard();
  }
  // название яруса проступает из темноты, пока она сходит с лабиринта
  function tierCard() {
    document.querySelectorAll('.tiercard').forEach(e => e.remove());
    const el = document.createElement('div'); el.className = 'tiercard'; el.style.setProperty('--tc', ['#efe3cb', '#b9d4f0', '#e6b0a0'][G.tier]);
    el.innerHTML = `<div class="k">Ярус ${ROMAN[G.tier]}</div><div class="sc">${R.TIERS[G.tier].name}</div>`;
    stage.appendChild(el); setTimeout(() => el.remove(), 4300); if (G.tier) Sound.play('doom');
  }
  function newDescent() {
    G.descent++; G.slide = false;
    if (!G.lesson && G.descent > 1) { // пока герой у кузнеца, подземелье складывается заново: новый лабиринт, не похожий на прошлый
      const road = M => heroDP.solve(M, (l, c) => R.cellEffect(M.cells[l][c], G.hero, G.tier), G.who).path.map(s => s.l + ',' + s.c);
      G.maze = R.seedMaze(G.tier, Math.random, G.maze, road); G.slide = true; G.intro = 0;
    }
    if (G.lesson === 1) { G.hand = ['den', 'elite'].map(t => R.makeCard(t, Math.random)); G.relic = [2, 0]; G.acts = 1; }
    else {
      if (G.lesson === 2) { // после учебной дороги заселяем пустые пещеры
        for (const t of ['nest', 'hoard', 'shrine', 'den']) for (let i = 0; i < 40; i++) { const l = Math.floor(Math.random() * G.maze.L), c = Math.floor(Math.random() * G.maze.C), q = G.maze.cells[l][c]; if (q.type === 'empty') { G.maze.cells[l][c] = { type: t, tool: q.tool, mark: null, value: 90 }; break; } }
        G.hand = ['anvil', 'elite', 'rubble', 'hoard'].map(t => R.makeCard(t, Math.random)); G.bgCanvas = null;
      } else G.hand = R.drawHand(Math.random, G.tier);
      G.relic = R.rollRelic(heroDP, G.maze, G.hero, G.tier, G.who, G.hand, Math.random); G.acts = R.ACTIONS[G.tier]; G.bgCanvas = null;
    }
    G.notes = emptyNotes(); G.writing = false; G.hint = null; G.hinted = false; G.undo = []; G.held = null; G.walk = null; sparks.clear(); Hand.clear();
    G.phase = 'build';
    showBuild(); coachBuild();
    if (G.slide) { Sound.play('quake'); view.classList.remove('shake'); void view.offsetWidth; view.classList.add('shake'); }
  }
  function refreshCatacombs() { G.bgCanvas = paint(sceneCatacombs(G.maze, G.tier, G.door, G.phase === 'gate' ? null : G.relic)); showBg(G.bgCanvas); torches = []; eachCave((l, c) => { const q = torchAt(G.maze, l, c); if (q) torches.push(q); }); }
  let torches = [];

  const glyphs = {};
  const PIX = { dmg: ['...#...', '...#...', '..###..', '.#####.', '.#####.', '.#####.', '..###..'], kill: ['.#####.', '#######', '#..#..#', '#######', '.##.##.', '.#####.', '.#.#.#.'], soul: ['...#...', '..##...', '..###..', '.####..', '.##.##.', '.#####.', '..###..'], heal: ['.......', '..###..', '..###..', '#######', '#######', '..###..', '..###..'], coin: ['..###..', '.#####.', '##.#.##', '##...##', '##.#.##', '.#####.', '..###..'] };
  const PIX_TONE = { dmg: '#f0705a', kill: '#efe4ca', soul: '#ffc46a', heal: '#a8d48f', coin: '#8fe0c8' };
  function glyph(k) { // значок 7×7 (или 5×5 у инструментов) картинкой
    if (glyphs[k]) return glyphs[k]; const m = PIX[k] || GLYPH[k], n = m.length, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = PIX_TONE[k] || `rgb(${TOOL_TONE[k] || MARK_TONE[k]})`;
    m.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') g.fillRect(x, y, 1, 1); })); return (glyphs[k] = c.toDataURL());
  }
  // ---------- что у каждого характера на уме ----------
  // unit — как назвать его число, col — особый столбец таблицы итогов, about — что его манит, even — что сказать при равенстве, gap — чего не хватило до сундука
  const many = (n, a) => `${n} ${plural(n, ...a)}`, FOE3 = ['враг', 'врага', 'врагов'], ROOM3 = ['комната', 'комнаты', 'комнат'], TOOL3 = ['инструмент', 'инструмента', 'инструментов'], signed = n => (n > 0 ? '+' : '') + n;
  const MIND = {
    coward: { unit: n => `урон ${n}`, col: 'враги', of: r => r.kills, hot: 0, even: 'Урон на обеих дорогах одинаковый', gap: d => `Дорога через сундук опаснее на <b>${d}</b>. Чтобы он свернул, его дорога должна подорожать больше чем на ${d} урона. Или сделай безопаснее дорогу к сундуку.`,
      about: 'Опасные комнаты его отгоняют, пустые пещеры и святилища притягивают. Душ приносит мало, зато кузнец делает ему большую скидку.' },
    brave: { unit: n => many(n, FOE3), col: 'враги', of: r => r.kills, hot: 1, even: 'Врагов на обеих дорогах поровну', gap: d => `На дороге через сундук на <b>${d}</b> ${plural(d, ...FOE3)} меньше. Чтобы он свернул, добавь врагов туда или убери с его дороги.`,
      about: 'Его притягивают гнёзда, склепы и логова. Часто приходит вниз раненым, зато в бою лечится лучше многих.' },
    lazy: { unit: n => many(n, ROOM3), col: 'комнаты', of: r => r.rooms, hot: 1, even: 'Комнат на обеих дорогах поровну', gap: d => `На дороге через сундук на <b>${d}</b> ${plural(d, 'комнату', 'комнаты', 'комнат')} больше. Чтобы он свернул, расчисти дорогу к сундуку или заставь комнатами остальные.`,
      about: 'Любая комната для него лишняя, даже святилище. Обходит всё по пустым пещерам и коротким шахтам.' },
    greedy: { unit: n => soulsTxt(n), col: 'враги', of: r => r.kills, hot: 2, even: 'Душ на обеих дорогах поровну', gap: d => `На дороге через сундук на <b>${soulsTxt(d)}</b> меньше. Чтобы он свернул, положи души туда или убери с его дороги.`,
      about: 'Его притягивают элитные залы, жертвенники и тайники. Душ приносит много, зато в бою лечится хуже других.' },
    pilgrim: { unit: n => `итог ${signed(n)}`, col: 'итог', of: r => signed(r.heal - r.damage), hot: 1, even: 'Лечение минус урон на обеих дорогах одинаково', gap: d => `Через сундук лечение за вычетом урона хуже на <b>${d}</b>. Поставь к сундуку святилище, убери оттуда урон или добавь урон на его дорогу.`,
      about: 'Святилище для него стоит того, чтобы пройти через бой: +35 лечения перекрывают 35 урона.' },
    crafter: { unit: n => many(n, TOOL3), col: 'инстр.', of: r => r.tools, hot: 1, even: 'Инструментов на обеих дорогах поровну', gap: d => `На дороге через сундук на <b>${many(d, TOOL3)}</b> меньше. Положи инструмент к сундуку или сдвинь те, что лежат на его дороге.`,
      about: 'Идёт от наковальни к рудной жиле. Инструменты остаются в лабиринте, поэтому помни, куда клал прошлые.' },
    merchant: { unit: n => `прибыль ${n}`, col: 'прибыль', of: r => r.souls - heroDP.RATE * r.damage, hot: 1, even: 'Прибыль на обеих дорогах одинаковая', gap: d => `Дорога через сундук даёт на <b>${d}</b> меньше прибыли. Прибыль — это души минус урон, умноженный на ${heroDP.RATE}: 10 урона стоят ${10 * heroDP.RATE} душ.`,
      about: 'Каждая единица урона стоит ему 4 души. Родник душ его манит, ловушка отпугивает, гнездо идёт в убыток.' },
    paranoid: { unit: n => `худший удар ${n}`, col: 'худший', of: r => r.worst, hot: 1, even: 'Самый сильный удар на обеих дорогах одинаковый', gap: (d, via, res) => `Самый сильный удар через сундук ${via.worst}, а на его дороге ${res.worst}. Остальной урон он не считает. Ослабь худшую комнату у сундука или поставь комнату страшнее на каждую другую дорогу.`,
      about: 'Пять мелких ран его не пугают, пугает одна большая. Складывать урон бесполезно, ищи худшую комнату на каждой дороге.' },
  };

  // ---------- подписи под пещерами ----------
  const TOOL_TEXT = { anvil: 'время кузнеца +1', ore: 'клинок дешевле на 20%', vault: 'предел веса +2, один раз', hide: 'щит весит 4 вместо 6', herbs: 'фляги не тратят время' };
  const MARK_TEXT = { curse: 'урон ×2', ward: 'урон ×½', plenty: 'души ×2', horn: '+2 врага, урон +10' };
  const num = (k, v, main) => `<b class="n ${k}${main ? ' m' : ''}"><img src="${glyph(k)}" alt="">${v}</b>`;
  // под пещерой только числа, которые нужны этому герою; его главное число выделено
  function cellNums(l, c) {
    const cell = G.maze.cells[l][c], e = eff(l, c), w = G.who; if (R.solid(cell)) return '';
    const out = []; if (e.dmg) out.push(num('dmg', e.dmg, ['coward', 'paranoid', 'pilgrim'].includes(w))); if (e.heal) out.push(num('heal', '+' + e.heal, w === 'pilgrim'));
    if (e.kills && w === 'brave') out.push(num('kill', e.kills, 1)); if (e.gain) out.push(num('soul', e.gain, w === 'greedy')); if (w === 'merchant' && e.room) out.push(num('coin', e.gain - heroDP.RATE * e.dmg, 1));
    if (w === 'crafter' && e.tool) out.unshift(num(cell.tool, '', 1));
    return out.join('');
  }
  // after — показать настоящие числа «до низа» и сверить с ними заметки игрока
  function drawLabels(after) {
    const gate = G.phase === 'gate', V = !gate && (after || G.lesson === 1) ? heroDP.tails(G.maze, eff, G.who) : null, wide = G.maze.C < 4, intro = G.intro !== undefined && G.intro < 1.6, live = V && R.reach(G.maze, true).up;
    let h = '';
    if (!gate) eachCave((l, c, cell) => {
      const [cx, cy] = cavePos(l, c), x = cx * PXS, y = (cy + MAP.fl) * PXS, n = G.notes[l][c], real = V && V[l][c], w = Math.min(260, MAP.pitch * PXS + 16);
      let t = after ? '' : cellNums(l, c);
      if (V && !R.solid(cell)) t += `<b class="v">${real !== null ? (wide || after ? 'до низа ' : '') + (G.who === 'pilgrim' ? signed(real) : real) : live(l, c) ? 'мало здоровья' : 'тупик'}</b>`;
      if (t) h += `<div class="chip" style="left:${x - w / 2}px;top:${y - 1}px;width:${w}px${intro ? `;animation:chipin .35s ${0.25 + l * 0.17}s both` : ''}"><span>${t}</span></div>`;
      const ny = (cy - MAP.up) * PXS - 8;
      if (G.writing && !after) { if (!R.solid(cell)) h += `<input class="nt" data-n="${l},${c}" inputmode="numeric" maxlength="5" style="left:${x - 23}px;top:${ny}px" value="${n === null ? '' : n}" aria-label="Заметка: уровень ${l + 1}, пещера ${c + 1}">`; }
      else if (n !== null) h += `<div class="nt ${after ? (n === real ? 'ok' : 'no') : ''}" style="left:${x - 23}px;top:${ny}px">${n}</div>`;
    });
    h += `<div class="chip sc" style="left:${107 * PXS + 84}px;top:676px;width:auto"><span style="background:rgba(8,5,5,.7);border:none;color:${G.door ? '#e0654f' : '#f0b45a'};font-size:17px">${G.door ? 'Дверь босса' : 'Кузница'}</span></div>`;
    const ways = heroDP.routes(G.maze);
    h += `<div class="where"><div class="sc">${R.TIERS[G.tier].name}</div><div>${G.training ? 'Обучение' : `Ярус ${ROMAN[G.tier]}`}, спуск ${G.descent}${gate ? '' : `. Дорог вниз: <b>${ways.toLocaleString('ru-RU')}</b>`}</div></div><div id="tip" class="tip"></div>`;
    labels.innerHTML = h; tipKey = '';
    labels.querySelectorAll('input.nt').forEach(i => {
      i.oninput = () => { const [l, c] = i.dataset.n.split(',').map(Number), v = i.value.replace(/[^\d-]/g, '').replace(/(.)-/g, '$1'); if (v !== i.value) i.value = v; G.notes[l][c] = v === '' || v === '-' ? null : +v; save(); };
      i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') toggleNotes(); };
    });
  }
  // ---------- подсказка у пещеры под курсором: что внутри, а с картой в руке — что станет ----------
  let tipKey = '';
  const effText = e => [e.dmg ? `урон ${e.dmg}` : '', e.heal ? `+${e.heal} здоровья` : '', e.kills ? many(e.kills, FOE3) : '', e.gain ? soulsTxt(e.gain) : '', G.who === 'merchant' && e.room ? `прибыль ${e.gain - heroDP.RATE * e.dmg}` : ''].filter(Boolean).join(', ') || 'ничего опасного';
  function tip(at) {
    const el = $('#tip'); if (!el) return; const card = Hand.card, key = at && canBuild() && !G.writing ? at.join() + (card ? card.id : '') + G.acts : ''; if (key === tipKey) return; tipKey = key;
    if (!key) { el.style.opacity = 0; return; }
    const [l, c] = at, cell = G.maze.cells[l][c], relic = l === G.relic[0] && c === G.relic[1]; let h = '';
    if (card) {
      const no = whyHere(card, l, c); if (no) h = `<i>${no}</i>`;
      else { const g = R.apply(G.maze, { card, l, c }), a = eff(l, c), b = R.cellEffect(g.cells[l][c], G.hero, G.tier), was = heroDP.routes(G.maze), now = heroDP.routes(g); h = `<div class="sc">${R.CARDS[card.type].name}</div>`; if (!R.solid(cell) && !b.block && effText(a) !== effText(b)) h += `<div>${effText(a)} → <b>${effText(b)}</b></div>`; else if (['room', 'mark'].includes(R.CARDS[card.type].kind)) h += `<div>${effText(b)}</div>`; else if (R.CARDS[card.type].kind === 'tool') h += `<div>${TOOL_TEXT[card.type]}</div>`; if (was !== now) h += `<div>дорог вниз: ${was} → <b>${now}</b></div>`; }
    } else {
      h = `<div class="sc">${cell.type === 'rock' ? 'Скала' : caveName(cell)}</div>`;
      if (cell.type === 'rock') h += '<div>Прохода нет. Кирка вырубит здесь пещеру.</div>'; else if (cell.type === 'rubble') h += '<div>Прохода нет. Кирка расчистит завал.</div>';
      else { if (cell.type !== 'empty') h += `<div>${effText(eff(l, c))}</div>`; if (cell.mark) h += `<div class="mk">${R.CARDS[cell.mark].name}: ${MARK_TEXT[cell.mark]}</div>`; if (cell.tool) h += `<div class="tl">${R.CARDS[cell.tool].name}: ${TOOL_TEXT[cell.tool]}</div>`; if (relic) h += '<div class="tl">Здесь сундук с оковами</div>'; const n = liveExits(l, c).length; h += `<div>${l === G.maze.L - 1 ? 'Отсюда есть спуск в кузницу' : n ? `Выходов: ${n}` : 'Тупик: вниз хода нет'}</div>`; }
    }
    el.innerHTML = h; const [x, y] = cavePos(l, c), right = x < 120; el.style.opacity = 1;
    el.style.left = (right ? (x + MAP.hw + 4) * PXS + (card ? 26 : 0) : (x - MAP.hw - 4) * PXS - (card ? 26 : 0)) + 'px'; el.style.top = Math.max(6, Math.min(610, (y - MAP.up) * PXS)) + 'px'; el.style.transform = right ? 'none' : 'translateX(-100%)';
  }
  const liveExits = (l, c) => G.maze.links[l][c].filter(b => b[0] >= G.maze.L || !R.solid(G.maze.cells[b[0]][b[1]]));
  function toggleNotes() { G.writing = !G.writing; G.held = null; Hand.unselect(); showBuild(); coachBuild(); }

  // ---------- экран: построение яруса ----------
  const omenDots = () => `<div class="omens" title="Оковы отменяют удары босса, максимум ${R.OMEN_MAX}">${Array.from({ length: R.OMEN_MAX }, (_, i) => `<i class="${i < G.omens ? 'on' : ''}"></i>`).join('')}</div>`;
  function lastForgeNote() {
    const f = G.lastForge; if (!f) return '';
    const parts = []; f.tight.forEach((t, i) => { if (t) parts.push(['души', 'вес', 'время'][i]); });
    return parts.length ? `<div class="w" style="color:#f0c07a">кузнецу не хватило: ${parts.join(', ')}</div>` : '';
  }
  const willBox = (more = '') => { const w = R.WILLS[G.who]; return `<div class="will g${w.grade}"><canvas id="face" width="30" height="42"></canvas><div><div class="wn">${w.name}</div><div>${w.goal[0].toUpperCase() + w.goal.slice(1)}. ${w.tie}${more}</div></div></div>`; };
  const actsTxt = n => `${n} ${plural(n, 'ход', 'хода', 'ходов')}`;
  function bossBox() {
    const b = bossNow(), base = R.TIERS[G.tier].boss.hp;
    return `<div class="box"><div class="k">Босс яруса</div><div class="v">${b.name}</div><div class="w">${G.weak.map(k => `${R.WEAK[k].label} (${R.WEAK[k].effect})`).join('<br>')}</div><div class="w" style="color:${b.hp > base ? '#f0705a' : '#b9ab92'}">здоровье ${b.hp}${b.hp > base ? ` (+${b.hp - base})` : ''}</div></div>`;
  }
  function showBuild() {
    if (!G.bgCanvas) refreshCatacombs(); else showBg(G.bgCanvas);
    labels.style.visibility = 'visible'; drawLabels(); floats.innerHTML = '';
    const h = G.hero, left = Math.ceil((100 - Math.min(100, G.dread)) / R.DESCENT_DREAD);
    ui.innerHTML = `
      <div class="col"><div class="panel">
        ${willBox(' Внизу должно остаться хотя бы 30 здоровья из 100.')}
        <div class="row" title="Каждый спуск +${R.DESCENT_DREAD}, подсказка +${R.HINT_DREAD}"><span>${G.lesson === 1 ? 'Гнев босса: на первом спуске не растёт' : G.training ? 'Гнев босса: после этого спуска бой' : `Гнев босса: до боя ${left} ${plural(left, 'спуск', 'спуска', 'спусков')}`}</span><span>${Math.min(100, G.dread)} / 100</span></div>
        <div class="bar"><div style="width:${Math.min(100, G.dread)}%"></div></div>
        <div class="boxes">${bossBox()}
          <div class="box"><div class="k">Снаряжение</div><div class="v">клинок ${fmt(h.blade, 1)}, щит ${fmt(h.shield, 1)}<br>фляги ${fmt(h.flask, 1)}</div><div class="w" style="color:#b9ab92">вес ${fmt(h.wUsed, 1)} / ${h.W}</div>${lastForgeNote()}</div>
        </div>
        <div class="row" style="align-items:center"><span>Оковы для боя с боссом</span>${omenDots()}</div>
        ${G.slide ? `<div class="note bad" style="font-size:14.5px">Пока путник был у кузнеца, подземелье обрушилось и сложилось заново. Прошлая застройка не сохранилась.</div>` : ''}
        <div class="btnrow">
          <button class="btn ${G.writing ? 'on' : ''}" id="bNotes" title="Запиши на пещерах свои числа «до низа». После спуска игра покажет настоящие">Заметки</button>
          <button class="btn" id="bUndo" ${G.undo.length ? '' : 'disabled'}>Отменить</button>
          <button class="btn" id="bHint" style="flex:1.5" ${G.hint || G.lesson === 1 ? 'disabled' : ''} title="Показывает, куда герой пойдёт сейчас, и добавляет ${R.HINT_DREAD} гнева. Если потом что-то перестроить, подсказка пропадёт">Подсказка (+${R.HINT_DREAD})</button>
        </div>
        <button class="primary" id="bDescend" title="Несыгранные карты останутся на руках: их можно поставить на привале посреди спуска">${G.acts ? `Начать спуск (ещё ${actsTxt(G.acts)})` : 'Начать спуск'}</button>
      </div></div>
      <div id="hint" class="small" style="position:absolute;left:24px;bottom:calc(12px - var(--oy));width:400px;font-size:15px;color:#c9bca2;text-shadow:0 1px 3px #000"></div>`;
    Draft.portrait($('#face'), G.who);
    $('#bNotes').onclick = () => { Sound.play('mark'); toggleNotes(); };
    $('#bUndo').onclick = undo;
    $('#bHint').onclick = () => { G.hint = heroRoad().path.map(s => [s.l, s.c]); G.hinted = true; G.dread += R.HINT_DREAD; Sound.play('raven'); showBuild(); coachBuild(); };
    $('#bDescend').onclick = () => { Sound.play('click'); startWalk(); };
    if (G.lesson === 1 && !heroDP.passes(heroRoad(), ...G.relic)) $('#bDescend').disabled = true;
    Hand.sync(G.acts ? G.hand : []); setHint(); save();
  }
  let hintMsg = '';
  function setHint(msg) {
    const el = $('#hint'); if (!el) return; if (msg !== undefined) hintMsg = msg;
    el.style.visibility = coachEl && !hintMsg ? 'hidden' : 'visible';
    const card = Hand.card;
    el.textContent = hintMsg || (G.lesson === 1 ? '' : G.writing ? 'Запиши на пещерах, сколько выходит от них до низа. Enter закрывает заметки.'
      : card ? { room: 'Поставь комнату в пещеру. Старая комната заменится.', mark: 'Положи знак на комнату: он меняет её числа.', tool: 'Положи инструмент в пещеру. Он сработает, только если герой через неё пройдёт.', dig: { pick: 'Выбери пещеру или скалу: завал, комната или камень исчезнет.', rubble: 'Выбери пещеру: герой больше не сможет через неё пройти.', burrow: 'Выбери пещеру: из неё откроются все проходы вниз.', shaft: 'Выбери пещеру: из неё появится спуск через уровень.' }[card.type] }[R.CARDS[card.type].kind]
      : G.held ? 'Выбери вторую пещеру, и они поменяются местами.'
      : '');
    if (hintMsg) { clearTimeout(setHint.t); setHint.t = setTimeout(() => { hintMsg = ''; if (canBuild()) setHint(); }, 2600); }
  }
  function cardLine(card) {
    const k = R.CARDS[card.type]; if (k.line) return k.line(); if (card.type === 'shrine') return '+35 здоровья,<br>урона нет';
    const e = G ? R.cellEffect(card, G.hero, G.tier) : R.cellEffect(card, { shield: 0, blade: 0 }, 0); if (!e.gain) return `урон ${e.dmg},<br>душ нет`; if (!e.dmg) return `${soulsTxt(e.gain)},<br>урона нет`;
    return `урон ${e.dmg}, ${soulsTxt(e.gain)}<br>${e.kills ? `${e.kills} ${plural(e.kills, 'враг', 'врага', 'врагов')}` : 'врагов нет'}`;
  }
  function caveAt(px, py) {
    if (!G || !G.maze || MAP.M !== G.maze) return null; let hit = null;
    eachCave((l, c) => { const [cx, cy] = cavePos(l, c); if (Math.abs(px - cx) <= MAP.hw + 1 && py >= cy - MAP.up - 1 && py <= cy + MAP.fl + 5) hit = [l, c]; });
    return hit;
  }
  const built = []; // только что построенные пещеры и ходы: проявляются на карте
  function change(fn, cells, color) { // любой ход строительства
    G.undo.push({ maze: R.copy(G.maze), hand: G.hand.slice(), acts: G.acts });
    const old = G.maze, was = G.bgCanvas; G.maze = R.copy(old); const before = allEdges(old).map(e => e.join('>'));
    fn(); G.acts--; G.hint = null; G.held = null; Sound.play('place'); refreshCatacombs();
    const ways = allEdges(G.maze).filter(e => !before.includes(e.join('>')));
    cells.forEach(([l, c], i) => built.push({ l, c, t: -0.06 * i, color, was, ways: i ? [] : ways }));
    refreshBuildUI();
  }
  // экран строительства или остановка героя на спуске
  function refreshBuildUI() { if (stopped()) { drawLabels(); drawStop(); } else { showBuild(); coachBuild(); } }
  function placeCard(card, [l, c]) {
    if (!canBuild() || !G.hand.includes(card) || !G.acts) return;
    const kind = R.CARDS[card.type].kind;
    change(() => { R.place(G.maze, card, l, c); G.hand = G.hand.filter(x => x !== card); }, [[l, c]], MARK_TONE[card.type] ? MARK_TONE[card.type].join() : kind === 'tool' ? '255,200,120' : kind === 'dig' ? '214,196,168' : card.type === 'spring' ? '130,240,215' : '255,170,96');
  }
  function swapCaves(a, b) {
    const why = !G.acts ? 'Ходы кончились.' : G.lesson === 1 ? 'На первом спуске только карты.' : R.swapNot(G.maze, G.relic, ...a, ...b);
    G.held = null; if (why) { Sound.play('bad'); setHint(why); return; }
    change(() => R.swap(G.maze, ...a, ...b), [a, b], '150,190,255');
  }
  function undo() { const u = G.undo.pop(); if (!u) return; G.maze = u.maze; G.hand = u.hand; built.length = 0; G.acts = u.acts; G.hint = null; G.held = null; Sound.play('card'); refreshCatacombs(); refreshBuildUI(); }
  Hand.init({
    caveAt: (x, y) => caveAt(x / PXS, y / PXS),
    cavePos: (l, c) => cavePos(l, c).map(v => v * PXS),
    line: cardLine, onPlay: placeCard,
    onHover: cave => { hover = cave; tip(cave); },
    onPick: card => { if (!card) hover = null; else G.held = null; setHint(); tip(hover); },
    allowed: (card, [l, c]) => !whyHere(card, l, c),
    refuse: (card, [l, c]) => setHint(whyHere(card, l, c)),
  });

  let hover = null, press = null;
  const pxFromEvent = e => Screen.toStage(e.clientX, e.clientY).map(v => v / PXS);
  fxC.addEventListener('pointermove', e => {
    if (!canBuild()) { hover = null; fxC.style.cursor = onTitle(e) ? 'pointer' : 'default'; return; }
    hover = caveAt(...pxFromEvent(e)); fxC.style.cursor = press ? 'grabbing' : hover ? 'pointer' : 'default'; tip(press ? null : hover);
  });
  fxC.addEventListener('pointerleave', () => { hover = null; if (canBuild()) tip(null); });
  const onTitle = e => (!G || G.phase === 'end') && !Draft.on && Title.over(...pxFromEvent(e)); // нажми на Хозяина глубин, и он ответит
  fxC.addEventListener('pointerdown', e => { if (onTitle(e)) Title.roar(true); });
  fxC.addEventListener('pointerdown', e => { if (G && G.phase === 'build' && !Hand.card && !G.writing && !e.button) { press = caveAt(...pxFromEvent(e)); if (press) fxC.setPointerCapture(e.pointerId); } });
  fxC.addEventListener('pointercancel', () => { press = null; });
  fxC.addEventListener('pointerup', e => {
    const from = press; press = null; if (!canBuild()) return;
    const cave = caveAt(...pxFromEvent(e)); if (!cave) { G.held = null; setHint(); return; }
    if (Hand.card) { Hand.playSelected(cave); return; }
    if (!from || stopped()) return; // на спуске пещеры местами не меняются
    if (from[0] !== cave[0] || from[1] !== cave[1]) swapCaves(from, cave); // перетащили одну пещеру на другую
    else if (G.held && (G.held[0] !== cave[0] || G.held[1] !== cave[1])) swapCaves(G.held, cave);
    else { G.held = G.held || !G.acts || G.lesson === 1 || G.maze.cells[cave[0]][cave[1]].type === 'rock' ? null : cave; Sound.play('mark'); setHint(); }
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && canBuild()) { G.held = null; if (Hand.card) Hand.unselect(); else setHint(); }
    if ((e.key === 'Enter' || e.key === ' ') && stopped() && !Hand.card && !modal.innerHTML && !coachEl) { e.preventDefault(); goOn(); } // герой идёт дальше
  });

  // ---------- оверлей карты ----------
  function outline(cx, cy, color) {
    fx.strokeStyle = color; fx.lineWidth = 1; caveShape(cx, cy, 1.5); fx.stroke();
  }
  function caveShape(cx, cy, pad) {
    fx.beginPath();
    roomShape(cx, cy).forEach(([x, y], i) => { const X = x + (x < cx ? -pad : pad), Y = y + (y < cy ? -pad : pad); i ? fx.lineTo(X, Y) : fx.moveTo(X, Y); });
    fx.closePath();
  }
  const caveFloor = (l, c) => { const [cx, cy] = cavePos(l, c); return [cx, cy + MAP.fl - 2]; };
  function pathPoints(cells, toGate, from) {
    const pts = [from ? caveFloor(...from) : [107, GROUND + 1]], marks = []; let prev = from || 'S';
    for (const [l, c] of cells) {
      const [cx, cy] = cavePos(l, c); pts.push(...segment(prev, [l, c]), [cx, cy + MAP.fl - 2]); marks.push(pts.length - 1); prev = [l, c];
    }
    if (toGate) pts.push(...segment(prev, 'G'), [107, HALL + 8]);
    return { pts, marks };
  }
  function strokePath(pts, upto, color, dash, dx = 0, flow = 0) {
    fx.save(); fx.translate(dx, 0); fx.strokeStyle = color; fx.lineWidth = 1; fx.setLineDash(dash || []); fx.lineDashOffset = -flow; fx.beginPath(); fx.moveTo(pts[0][0] + 0.5, pts[0][1] + 0.5);
    for (let i = 1; i < pts.length && i <= upto; i++) fx.lineTo(pts[i][0] + 0.5, pts[i][1] + 0.5);
    fx.stroke(); fx.restore();
  }
  function strokePart(pts, k, color, w = 1) { // первая доля k ломаной
    const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let left = len.reduce((a, b) => a + b, 0) * k;
    fx.strokeStyle = color; fx.lineWidth = w; fx.beginPath(); fx.moveTo(pts[0][0] + 0.5, pts[0][1] + 0.5);
    for (let i = 0; i < len.length && left > 0; i++) { const u = Math.min(1, left / len[i]); fx.lineTo(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u + 0.5, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u + 0.5); left -= len[i]; }
    fx.stroke(); fx.lineWidth = 1;
  }
  function drawRelic(l, c, t) { // золотое сияние над сундуком: цель видна сразу
    const [cx, cy] = cavePos(l, c), k = 0.5 + 0.5 * Math.sin(t / 320);
    fx.globalCompositeOperation = 'lighter'; glowDisc(fx, cx, cy + 1, MAP.hw + 6, '255,200,90', 0.35 + 0.25 * k); fx.globalCompositeOperation = 'source-over';
    outline(cx, cy, `rgba(255,214,110,${0.65 + 0.35 * k})`);
    if (Math.random() < 0.1) sparks.add({ x: cx - 14 + Math.random() * 28, y: cy + 6, vy: -9 - Math.random() * 9, life: 1.2, color: '#ffd680', add: 1 });
  }
  function drawExits(l, c, t) { // куда можно спуститься из пещеры под курсором: огни бегут по ходам
    if (R.solid(G.maze.cells[l][c])) return;
    for (const b of liveExits(l, c)) {
      const pts = segment([l, c], b); strokePath(pts, pts.length, 'rgba(120,160,230,0.45)'); strokePath(pts, pts.length, 'rgba(214,230,255,0.95)', [2, 4], 0, t / 60);
      if (b[0] < G.maze.L) outline(...cavePos(...b), 'rgba(150,185,245,0.55)');
    }
  }
  // Новая комната проявляется снизу вверх, а её контур обводится с двух сторон
  function drawBuilt(b) {
    const k = Math.max(0, Math.min(1, b.t / 0.62)), e = 1 - (1 - k) ** 2.4, [cx, cy] = cavePos(b.l, b.c), { hw, up, fl } = MAP, x = cx - hw - 2, y = cy - up - 2, w = hw * 2 + 5, h = up + fl + 5, left = Math.round(h * (1 - e)), fade = 1 - Math.max(0, (b.t - 0.62) / 0.5);
    if (left > 0 && b.was) {
      fx.drawImage(b.was, x + VIEW.x, y + VIEW.y, w, left, x, y, w, left);
      fx.fillStyle = `rgba(${b.color},0.85)`; fx.fillRect(cx - hw + 1, y + left, hw * 2 - 1, 1); fx.fillStyle = `rgba(${b.color},0.22)`; fx.fillRect(cx - hw + 1, y + left + 1, hw * 2 - 1, 2);
      if (Math.random() < 0.35) sparks.add({ x: cx - hw + Math.random() * hw * 2, y: y + left, vy: -7 - Math.random() * 8, life: 0.5, color: `rgb(${b.color})`, add: 1 });
    }
    const s = roomShape(cx, cy).map(([a, q]) => [a + (a < cx ? -1 : 0), q + (q < cy ? -1 : 0)]), m = Math.floor(s.length / 2), L2 = [[cx, cy + fl]].concat(s.slice(0, m + 1)), R2 = [[cx, cy + fl]].concat(s.slice(m).reverse());
    strokePart(L2, e, `rgba(${b.color},${0.85 * fade})`); strokePart(R2, e, `rgba(${b.color},${0.85 * fade})`);
    for (const [p, q] of b.ways) strokePart(segment(p, q), Math.max(0, Math.min(1, (b.t - 0.3) / 0.5)), `rgba(${b.color},${0.9 * fade})`, 2);
  }
  function drawIntro() { // в начале яруса темнота уходит сверху вниз
    const k = G.intro / 1.6; if (k >= 1) return; const y = -VIEW.y + (VIEW.h + 30) * k * k * (3 - 2 * k);
    for (let i = 0; i < 24; i++) { fx.fillStyle = `rgba(4,3,5,${0.97 * (i + 1) / 24})`; fx.fillRect(-VIEW.x, Math.round(y - 24 + i), VIEW.w, 1); }
    fx.fillStyle = 'rgba(4,3,5,0.97)'; fx.fillRect(-VIEW.x, Math.round(y), VIEW.w, VIEW.h);
  }
  function drawTorches(t) {
    const tone = [['#fff0b8', '#ffb04a', '#e0602a'], ['#e8f6ff', '#8cc4ff', '#3f78d8'], ['#ffe2b0', '#ff7a4a', '#b82c22']][G.tier], rgb = ['255,150,70', '110,170,255', '255,90,60'][G.tier];
    fx.globalCompositeOperation = 'lighter'; for (const [x, y] of torches) glowDisc(fx, x, y - 1, 9 + Math.round(Math.sin(t / 110 + x * 3) * 1.2), rgb, 0.42); fx.globalCompositeOperation = 'source-over';
    for (const [x, y] of torches) { const f = Math.floor(t / 110 + x * 1.7) % 4, h = [3, 4, 3, 2][f]; fx.fillStyle = tone[2]; fx.fillRect(x - (f === 1 ? 1 : 0), y - h, 2, h); fx.fillStyle = tone[1]; fx.fillRect(x, y - h + 1, 1, h - 1); fx.fillStyle = tone[0]; fx.fillRect(x, y - 1, 1, 1); if (f === 2) { fx.fillStyle = tone[1]; fx.fillRect(x + 1, y - h - 2, 1, 1); } }
  }
  function drawWalker(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    fx.globalCompositeOperation = 'lighter'; glowDisc(fx, x + 4, y - 8, 15 + Math.sin(t / 120), '255,170,80', 0.5); fx.globalCompositeOperation = 'source-over';
    const px = (c, a, b, w, h) => { fx.fillStyle = c; fx.fillRect(x + a, y + b, w, h); }, w = G.who, k = LOOKS[w], c = k.rag;
    const pack = { greedy: ['#8a6436', -6, -6, 4, 5], coward: ['#7a5532', -5, -6, 2, 5], lazy: ['#ece6f2', -5, -6, 3, 5], crafter: ['#5a3c22', -5, -7, 3, 6], merchant: ['#a8563c', -6, -7, 4, 6], paranoid: ['#6f7d62', -6, -8, 3, 8], pilgrim: ['#8f6c42', -4, -11, 1, 10] }[w]; if (pack) px(...pack); if (w === 'greedy') px('#ffcd50', -5, -7, 2, 1);
    px(w === 'pilgrim' ? '#e6dcc0' : c, -2, -6, 5, 7); px(w === 'pilgrim' ? '#b8ad90' : c, -3, -2, 7, 3);
    if (w === 'brave') { px('#b4bac4', -1, -9, 3, 3); px('#e6d9b8', -2, -11, 1, 2); px('#e6d9b8', 2, -11, 1, 2); px('#1a1012', 1, -8, 1, 1); }
    else if (w === 'paranoid') { px('#7c8478', -2, -10, 5, 4); px('#c0c8b8', -2, -10, 5, 1); px('#1a1012', 0, -8, 3, 1); px('#ebffd2', 2, -8, 1, 1); }
    else { px('#1a1012', -1, -9, 3, 3); px(k.mask, 1, -8, 1, 1); if (w === 'greedy') { px('#4a381f', -3, -10, 7, 1); px('#4a381f', -1, -12, 3, 2); } else if (w === 'lazy') { px('#ece6f2', -2, -10, 5, 1); px(c, -2, -12, 4, 2); px(c, -4, -11, 2, 1); px('#f6f2fa', -5, -10, 2, 2); } else if (w === 'merchant') { px('#e6dcc0', -2, -12, 5, 3); px('#ff3c6e', 1, -11, 1, 1); } else if (w === 'pilgrim') { px('#f6eed6', -1, -10, 3, 1); px('#ffd678', -2, -13, 5, 1); } else if (w === 'crafter') { px(k.mask, -1, -10, 3, 3); px('#ffb446', 0, -9, 2, 1); } else px(c, -1, -10, 3, 1); }
    fx.fillStyle = '#5a4632'; fx.fillRect(x + 4, y - 9, 1, 10); fx.fillStyle = '#ffbe5a'; fx.fillRect(x + 4, y - 10, 1, 1);
  }
  function drawMap(t) {
    const d = Math.min(1, G.dread / 100); // чем сильнее гнев, тем краснее под землёй
    fx.globalCompositeOperation = 'lighter';
    if (G.door) glowDisc(fx, 107, 172, 46 + 5 * Math.sin(t / 220), '255,40,20', 0.6);
    else { glowDisc(fx, 115, 172, 24 + 2 * Math.sin(t / 90) + Math.sin(t / 37), '255,150,60', 0.5); glowDisc(fx, 107, 182, 20 + 34 * d, '255,40,20', 0.35 * d); }
    fx.globalCompositeOperation = 'source-over';
    if (!G.door && Math.random() < 0.12) sparks.add({ x: 113 + Math.random() * 6, y: 170, vx: (Math.random() - 0.5) * 6, vy: -10 - Math.random() * 12, life: 1.1, color: '#ff9a45', add: 1 });
    if (Rooms.on && Rooms.state.iris >= 1) return;
    drawTorches(t); drawMood(t);
    if (G.phase === 'gate') { drawWalker(100, HALL + 2, t); return; }
    if (G.phase === 'build') {
      drawRelic(...G.relic, t);
      drawMarks(t);
      if (G.hint) { const { pts } = pathPoints(G.hint, true); strokePath(pts, pts.length, `rgba(255,170,90,${0.7 + 0.25 * Math.sin(t / 200)})`, [3, 2], 0, t / 90); }
      drawWalker(104, GROUND + 2, t); drawIntro();
    } else if (G.walk) {
      const w = G.walk;
      if (!w.passed) drawRelic(...G.relic, t);
      if (w.result && !w.got && w.viaPath) { const { pts } = pathPoints(w.viaPath, w.viaGate); strokePath(pts, pts.length, `rgba(160,225,120,${0.75 + 0.2 * Math.sin(t / 200)})`, [3, 2], 2); }
      if (w.stop) drawMarks(t); else for (const b of built) drawBuilt(b);
      strokePath(w.pts, w.seg, 'rgba(255,170,70,0.95)');
      if (w.seg < w.pts.length - 1) strokePath([w.pts[w.seg], [w.x, w.y]], 1, 'rgba(255,170,70,0.9)');
      if (w.stop && G.hint) { const { pts } = pathPoints(G.hint, true, w.at); strokePath(pts, pts.length, `rgba(255,170,90,${0.7 + 0.25 * Math.sin(t / 200)})`, [3, 2], 0, t / 90); }
      drawWalker(w.x - 3, w.y + 1, t);
    }
  }
  // ---------- настроение яруса: чем глубже, тем мрачнее ----------
  // I — тёплые катакомбы; II — холод, призрачные огни и глаза в скалах; III — пепел, капли, сердцебиение и глаза повсюду
  let eyes = null, eyesFor = null, beatAt = 0, whisperAt = 0;
  function moodEyes() {
    let s = 17 + G.tier * 101; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, out = [];
    let x0 = 1e3, x1 = -1e3; eachCave((l, c, cell) => { const [x, y] = cavePos(l, c); x0 = Math.min(x0, x - MAP.hw); x1 = Math.max(x1, x + MAP.hw); if (cell.type === 'rock') out.push({ x: x - 5 + rnd() * 10, y: y - 3 + rnd() * 5 }); });
    const gaps = [[-VIEW.x + 3, x0 - 7], [x1 + 7, 232]].filter(([a, b]) => b - a > 5);
    for (let i = 0; gaps.length && i < 3 + G.tier * 4; i++) { const [a, b] = gaps[i % gaps.length]; out.push({ x: a + rnd() * (b - a), y: GROUND + 16 + rnd() * (HALL - GROUND - 30) }); }
    out.forEach(e => { e.ph = rnd() * 40; e.rate = 0.25 + rnd() * 0.35; e.gap = rnd() < 0.3 ? 3 : 2; });
    return out;
  }
  function drawMood(t) {
    if (!G.tier) return;
    const k = t / 1000, deep = G.tier === 2, tone = deep ? '220,255,90' : '150,215,255';
    if (eyesFor !== G.maze) { eyes = moodEyes(); eyesFor = G.maze; }
    fx.globalCompositeOperation = 'lighter';
    for (const e of eyes) { // глаза открываются по одному, моргают и снова прячутся
      const u = (k * e.rate + e.ph) % 7, a = u < 4 ? Math.min(1, u * 2, (4 - u) * 2) : 0; if (a <= 0.05 || Math.sin(k * 2.3 + e.ph) > 0.97) continue;
      const x = Math.round(e.x), y = Math.round(e.y + Math.sin(k + e.ph) * 0.5); glowDisc(fx, x + 1, y, 4, tone, 0.18 * a);
      fx.fillStyle = `rgba(${tone},${0.9 * a})`; fx.fillRect(x, y, 1, 1); fx.fillRect(x + e.gap, y, 1, 1);
    }
    fx.globalCompositeOperation = 'source-over';
    const rnd = Math.random, w = G.walk && !G.walk.result;
    if (!deep) { // оссуарий: холодный туман и призрачные огни над пещерами
      for (let i = 0; i < 3; i++) { const y = Math.round(GROUND + 30 + i * 44 + Math.sin(k * 0.4 + i) * 6); fx.fillStyle = `rgba(150,185,235,${0.03 + 0.015 * Math.sin(k * 0.7 + i * 2)})`; fx.fillRect(-VIEW.x, y, VIEW.w, 5); fx.fillRect(-VIEW.x, y + 2, VIEW.w, 2); }
      if (rnd() < 0.06) { const l = Math.floor(rnd() * G.maze.L), c = Math.floor(rnd() * G.maze.C), [x, y] = cavePos(l, c); sparks.add({ x: x - 10 + rnd() * 20, y: y + 3, vx: (rnd() - 0.5) * 3, vy: -3 - rnd() * 4, life: 2.6, color: '#9fc8ff', add: 1 }); }
      if (k > whisperAt) { if (whisperAt) Sound.play('whisper'); whisperAt = k + 9 + rnd() * 9; }
    } else { // собор: пепел сверху, кровь капает со сводов, стены пульсируют в такт сердцу
      if (rnd() < 0.25) sparks.add({ x: -VIEW.x + rnd() * VIEW.w, y: -VIEW.y, vx: 2 + rnd() * 3, vy: 7 + rnd() * 7, life: 7, color: rnd() < 0.5 ? '#5e504c' : '#7a6a64' });
      if (rnd() < 0.025) { const l = Math.floor(rnd() * G.maze.L), c = Math.floor(rnd() * G.maze.C), [x, y] = cavePos(l, c); if (!R.solid(G.maze.cells[l][c])) { sparks.add({ x: x - 12 + rnd() * 24, y: y - MAP.up, vy: 0, g: 140, life: 0.7, color: '#9a1c16' }); if (rnd() < 0.3) Sound.play('drip'); } }
      const p = (k % 1.15) / 1.15, beat = Math.max(0, 1 - p * 5) + Math.max(0, 1 - Math.abs(p - 0.24) * 6) * 0.7;
      if (beat > 0.02) { fx.globalAlpha = Math.min(0.32, beat * 0.28); fx.drawImage(Battle.redEdge(), -VIEW.x, -VIEW.y); fx.globalAlpha = 1; }
      if (k > beatAt) { if (G.phase === 'build' || w) Sound.play('heart'); beatAt = Math.ceil(k / 1.15) * 1.15 + 0.01; }
    }
  }
  // что можно построить: контуры пещер под картой, выходы из пещеры под курсором
  function drawMarks(t) {
    const card = Hand.card, held = G.held || press, at = heroAt();
    for (const b of built) drawBuilt(b);
    if (at && card) { // выше героя строить уже нельзя: эта часть подземелья в тени
      const k = at[0] + R.REACH - 1, y = Math.round((cavePos(k, 0)[1] + cavePos(k + 1, 0)[1]) / 2 + 2);
      fx.fillStyle = 'rgba(6,4,8,0.5)'; fx.fillRect(-VIEW.x, -VIEW.y, VIEW.w, y + VIEW.y);
      fx.fillStyle = 'rgba(170,200,255,0.55)'; for (let x = -VIEW.x; x < VIEW.w - VIEW.x; x += 4) fx.fillRect(x, y, 2, 1);
    }
    eachCave((l, c, cell) => {
      const [cx, cy] = cavePos(l, c), on = hover && hover[0] === l && hover[1] === c, isHeld = held && held[0] === l && held[1] === c;
      if (card) {
        if (whyHere(card, l, c)) { if (on) outline(cx, cy, 'rgba(230,80,60,0.95)'); return; }
        if (on) { caveShape(cx, cy, 0); fx.fillStyle = `rgba(255,170,80,${0.18 + 0.08 * Math.sin(t / 110)})`; fx.fill(); outline(cx, cy, 'rgba(255,200,110,1)'); }
        else outline(cx, cy, `rgba(224,163,90,${0.3 + 0.2 * Math.sin(t / 250 - l * 0.8)})`); // волна по уровням: сюда можно поставить
      } else if (isHeld) { caveShape(cx, cy, 0); fx.fillStyle = `rgba(150,190,255,${0.2 + 0.1 * Math.sin(t / 110)})`; fx.fill(); outline(cx, cy, '#aac8ff'); }
      else if (on && cell.type !== 'rock') { if (!held) drawExits(l, c, t); outline(cx, cy, held && R.swapNot(G.maze, G.relic, ...held, l, c) ? 'rgba(230,80,60,0.95)' : 'rgba(190,212,255,0.95)'); }
    });
    if (press && hover && (press[0] !== hover[0] || press[1] !== hover[1])) { const a = cavePos(...press), b = cavePos(...hover); strokePath([a, b], 1, 'rgba(170,200,255,0.9)', [2, 2]); }
  }
  let lastT = 0;
  function frame(t) {
    const dt = Math.min(0.05, (t - lastT) / 1000 || 0); lastT = t;
    Screen.begin();
    built.forEach(b => { b.t += dt; }); for (let i = built.length - 1; i >= 0; i--) if (built[i].t >= 1.15) built.splice(i, 1); if (G && G.intro !== undefined && G.intro < 2) G.intro += dt;
    const ph = G ? G.phase : 'menu'; $('#gMenu').hidden = ph === 'menu' && !Draft.on;
    if (G && ph !== 'menu' && ph !== 'end') G.time += dt;
    if (Draft.on) { Draft.update(dt); Draft.draw(fx); if (warm.length && (warmT += dt) > 0.12) { warmT = 0; warm.shift()(); } }
    else if (ph === 'boss') { Battle.update(dt); Battle.draw(fx); }
    else {
      if (ph === 'build' || ph === 'walk' || ph === 'gate') drawMap(t);
      if (ph === 'gate') updateGate(dt);
      if (ph === 'walk') { advanceWalk(dt * G.speed); Rooms.update(dt); }
      if (ph === 'menu' || ph === 'end') { Title.update(dt); Title.draw(fx); }
      if (ph === 'forge') { glowLight(84, 138, t, 40); glowLight(223, 140, t + 400, 22); Smith.update(dt); Smith.draw(fx); if (Math.random() < dt * 12) sparks.add({ x: 78 + Math.random() * 12, y: 128, vx: (Math.random() - 0.5) * 8, vy: -18 - Math.random() * 18, life: 1.8, color: '#ff9a45', add: 1 }); }
      sparks.update(dt); sparks.draw(fx); Rooms.draw(fx);
      if (warm.length && !Rooms.on && (warmT += dt) > 0.12) { warmT = 0; warm.shift()(); }
    }
    Screen.end(); requestAnimationFrame(frame);
  }
  function glowLight(x, y, t, r = 20) { fx.globalCompositeOperation = 'lighter'; glowDisc(fx, x, y, r * (0.92 + 0.08 * Math.sin(t / 90) + 0.05 * Math.sin(t / 37)), '255,140,60', 0.22); fx.globalCompositeOperation = 'source-over'; }

  // ---------- спуск ----------
  function caveName(cell) { return cell.type === 'empty' ? (cell.tool ? R.CARDS[cell.tool].name : 'Пустая пещера') : R.CARDS[cell.type].name; }
  function startWalk() {
    // если выйти в меню посреди спуска, перестроить ярус уже нельзя
    save({ acts: 0, hand: [] });
    if (G.descent === 1 && !G.training) store.del('fate'); // жребий сыгран, в следующей игре выпадет новый
    built.length = 0; G.slide = false; G.intro = 2; G.phase = 'walk'; G.writing = false; G.held = null; G.hint = null; G.acts = 0; Hand.clear(); handAway(false); coach(null);
    G.stats.descents++; if (G.lesson !== 1) G.dread += G.training ? 100 : R.DESCENT_DREAD; // в обучении после второго спуска сразу бой
    const s = [107, GROUND + 1];
    G.walk = { pts: [s], marks: [], seg: 0, x: s[0], y: s[1], hp: 100, souls: 0, kills: 0, damage: 0, tools: { anvil: 0, ore: false, hide: false, herbs: false }, vaults: 0, log: [], pause: 0.35, done: false, hpWas: R.bossHp(G.tier, G.missed),
      taken: [], at: null, step: null, passed: false, chance: null, stop: false, hold: false, stops: 0, cards: 0 };
    decide(); drawLabels(); drawWalkPanel();
  }
  // Герой считает дорогу заново: от входа или от пещеры, где стоит, с тем здоровьем, что осталось.
  // Он делает только первый шаг найденной дороги: дальше подземелье может измениться.
  function decide() {
    const w = G.walk, at = w.at, h = at ? w.step.hp : heroDP.HMAX, base = heroDP.totals(w.step), relic = G.relic[0] * G.maze.C + G.relic[1];
    const plan = at ? heroDP.from(G.maze, eff, G.who, at, h, base) : heroRoad();
    if (!w.passed && G.lesson !== 1) { // запомнить последнюю возможность пройти через сундук: она попадёт в разбор после спуска
      const via = at ? heroDP.from(G.maze, eff, G.who, at, h, base, relic) : heroDP.via(G.maze, eff, G.who, ...G.relic);
      if (via.feasible && heroDP.passes(via, ...G.relic)) w.chance = { plan, via, k: w.taken.length, at };
    }
    w.plan = plan; const next = plan.path[0], prev = at || 'S';
    if (next) { w.pts.push(...segment(prev, [next.l, next.c]), caveFloor(next.l, next.c)); w.marks.push(w.pts.length - 1); }
    else { w.pts.push(...segment(prev, 'G'), [107, HALL + 8]); w.toGate = true; }
  }
  const handAway = on => $('#hand').classList.toggle('away', on);
  function advanceWalk(dt) {
    const w = G.walk; if (!w || Rooms.on) return;
    if (w.done) { if (w.after && (w.wait -= dt) <= 0) { const f = w.after; w.after = null; f(); } return; }
    if (w.hold) return;
    if (w.pause > 0) { w.pause -= dt; return; }
    let move = 84 * dt;
    while (move > 0 && w.seg < w.pts.length - 1) {
      const [tx, ty] = w.pts[w.seg + 1], dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy);
      if (d <= move) {
        w.x = tx; w.y = ty; move -= d; w.seg++;
        if (w.marks.includes(w.seg) && w.seg === w.pts.length - 1) { w.hold = true; arrive(); return; }
      } else { w.x += dx / d * move; w.y += dy / d * move; move = 0; }
    }
    if ((w.stepT = (w.stepT || 0) + dt) > 0.26) { w.stepT = 0; Sound.play('step'); }
    if (w.toGate && w.seg >= w.pts.length - 1) { w.done = true; w.wait = 0.4; w.after = reachGate; }
  }
  function scenePop(text, x, y, color, size = 34) { // число над сценой комнаты
    const el = document.createElement('div'); el.className = 'float dmg'; el.textContent = text;
    el.style.cssText = `left:${x * PXS + (Math.random() - 0.5) * 20}px;top:${y * PXS}px;color:${color};font-size:${size}px;animation-duration:${1.3 / Math.min(2, G.speed)}s`;
    floats.appendChild(el); setTimeout(() => el.remove(), 1400);
  }
  function arrive() {
    const w = G.walk, st = w.plan.path[0], cell = G.maze.cells[st.l][st.c], e = eff(st.l, st.c), relic = !w.passed && st.l === G.relic[0] && st.c === G.relic[1], dies = st.hp <= 0;
    const heal = dies ? 0 : st.hp - (w.hp - e.dmg);
    const settle = () => { // итог комнаты; сцену можно промотать, поэтому всё засчитывается здесь
      const tool = cell.tool, lines = [];
      w.hp = st.hp; w.souls = st.souls; w.kills = st.kills; w.damage = st.damage; labels.style.visibility = 'visible';
      if (e.dmg) lines.push(`урон ${e.dmg}`); if (e.kills) lines.push(`${e.kills} ${plural(e.kills, 'враг', 'врага', 'врагов')}`); if (e.gain) lines.push('+' + soulsTxt(e.gain));
      if (cell.type === 'shrine') lines.push(`+${heal} здоровья`);
      if (!dies && tool === 'anvil') { w.tools.anvil++; lines.push('+1 ко времени кузнеца'); }
      if (!dies && tool === 'ore') { w.tools.ore = true; lines.push('клинок дешевле на 20%'); }
      if (!dies && tool === 'hide') { w.tools.hide = true; lines.push('щит легче'); }
      if (!dies && tool === 'herbs') { w.tools.herbs = true; lines.push('фляги не тратят время'); }
      if (!dies && tool === 'vault') { w.vaults++; G.hero.W += 2; G.maze.cells[st.l][st.c] = Object.assign({}, cell, { tool: null }); G.bgDirty = true; lines.push('+2 к пределу веса'); }
      if (!dies && relic) { G.stats.relics++; G.omens = Math.min(R.OMEN_MAX, G.omens + 1); lines.push('<b style="color:#ffe0a0;font-weight:500">сундук: +1 оковы</b>'); }
      w.log.push({ name: caveName(cell) + (tool && cell.type !== 'empty' ? ' + ' + R.CARDS[tool].name.toLowerCase() : ''), line: lines.join(', ') || 'здесь ничего нет' });
      w.taken.push(st); w.at = [st.l, st.c]; w.step = st; if (relic && !dies) w.passed = true;
      if (dies) { w.done = true; w.wait = 0.3; w.after = heroFalls; drawWalkPanel(); return; }
      afterArrive();
    };
    if (cell.type === 'empty' && !cell.tool && !relic) { settle(); return; }
    const bars = () => { const h = $('#wHp'); if (!h) return; h.style.width = Math.max(0, w.hp) + '%'; $('#wHpT').textContent = `Здоровье ${Math.max(0, w.hp)} / 100`; $('#wSo').textContent = `Души: ${w.souls}`; };
    labels.style.visibility = 'hidden';
    Rooms.start({
      type: cell.type, tool: cell.tool, mark: cell.type === 'empty' ? null : cell.mark, relic, tier: G.tier, dmg: e.dmg, gain: e.gain, heal, dies, from: cavePos(st.l, st.c), relicText: G.omens >= R.OMEN_MAX ? 'оков уже максимум' : '+1 оковы',
      speed: () => G.speed, pop: scenePop, onHp: n => { w.hp -= n; bars(); }, onHeal: n => { w.hp += n; bars(); }, onSouls: n => { w.souls += n; bars(); }, onTool() {}, onRelic() {}, onEnd: settle,
    });
    drawWalkPanel();
  }
  // ---------- привал на середине лабиринта: приходят карты, их можно поставить через уровень от героя и ниже ----------
  function afterArrive() {
    const w = G.walk;
    if (G.lesson === 1 || !R.isHalt(G.maze, w.at, w.stops)) { w.hold = false; w.pause = 0.12; decide(); drawWalkPanel(); return; } // привал один: на середине лабиринта
    w.stop = true; w.stops++; G.acts = R.HALT.acts; G.undo = []; G.hint = null; G.held = null; w.drew = [];
    for (let k = 0; k < R.HALT.cards && G.hand.length < R.HAND; k++) { const card = R.drawCard(Math.random, G.tier, G.hand); G.hand.push(card); w.drew.push(card); w.cards++; }
    if (G.bgDirty) { G.bgDirty = false; refreshCatacombs(); }
    handAway(false); drawLabels(); drawStop(); coachStop();
  }
  function drawStop() {
    const w = G.walk, W0 = R.WILLS[G.who], ahead = w.passed ? 'done' : R.canReach(G.maze, w.at, G.relic) ? 'yes' : 'no';
    const relicLine = { done: '<span style="color:#a8d48f">Сундук открыт.</span>', yes: 'Сундук ещё впереди.', no: '<span style="color:#e7a593">К сундуку отсюда уже не пройти.</span>' }[ahead];
    const card = w.drew.length ? `Из колоды ${w.drew.length > 1 ? 'пришли карты' : 'пришла карта'}: ${w.drew.map(d => `<b style="color:#f0c07a;font-weight:500">${R.CARDS[d.type].name}</b>`).join(', ')}.` : 'Рука полна, новых карт нет.';
    ui.innerHTML = `
      <div class="panel" style="left:956px;top:20px;width:300px;gap:7px;padding:14px 17px">
        <div class="ptitle">Привал</div><div class="psub">Середина пути: уровень ${w.at[0] + 1} из ${G.maze.L}. ${W0.name} ${W0.goal}</div>
        <div class="row"><span id="wHpT">Здоровье ${Math.max(0, w.hp)} / 100</span><span id="wSo">Души: ${w.souls}</span></div>
        <div class="bar hp"><div id="wHp" style="width:${Math.max(0, w.hp)}%"></div></div>
        <div class="note">${card} ${G.acts ? `Ещё ${actsTxt(G.acts)}: карты ставятся <b style="font-weight:500">через уровень от героя и ниже</b>, он пересчитает дорогу от этой пещеры.` : 'Ходы сыграны. Герой пересчитает дорогу, когда пойдёт дальше.'}</div>
        <div class="small">${relicLine}</div>
        <div class="btnrow"><button class="btn" id="sUndo" ${G.undo.length ? '' : 'disabled'}>Отменить</button><button class="btn" id="sHint" style="flex:1.5" ${G.hint || G.lesson ? 'disabled' : ''} title="Показывает, куда герой пойдёт отсюда, и добавляет ${R.HINT_DREAD} гнева">Подсказка (+${R.HINT_DREAD})</button></div>
        <button class="primary" id="sGo" style="flex:none">Идти дальше</button>
        <div class="log">${w.log.slice(-3).map(e => `<div class="e"><div><div class="n">${esc(e.name)}</div><div class="l">${e.line}</div></div></div>`).join('')}</div>
      </div>
      <div id="hint" class="small" style="position:absolute;left:24px;bottom:calc(12px - var(--oy));width:400px;font-size:15px;color:#c9bca2;text-shadow:0 1px 3px #000"></div>`;
    $('#sUndo').onclick = undo;
    $('#sHint').onclick = () => { G.hint = heroDP.from(G.maze, eff, G.who, w.at, w.step.hp, heroDP.totals(w.step)).path.map(s => [s.l, s.c]); G.hinted = true; G.dread += R.HINT_DREAD; Sound.play('raven'); drawStop(); };
    $('#sGo').onclick = goOn;
    Hand.sync(G.acts ? G.hand : []); setHint();
  }
  function goOn() {
    const w = G.walk; if (!stopped()) return;
    Sound.play('click'); coach(null); tip(null);
    w.stop = false; w.hold = false; w.pause = 0.15; G.acts = 0; G.hint = null; G.held = null; G.undo = []; hover = null;
    if (Hand.card) Hand.unselect(); handAway(true);
    decide(); drawLabels(); drawWalkPanel();
  }
  function coachStop() {
    if (G.told.stop || (!G.training && store.get('stop'))) return;
    G.told.stop = 1; if (!G.training) store.set('stop', 1);
    coach(`<b>Половина пути позади, герой сделал привал.</b> Из колоды пришли ${R.HALT.cards} карты, и у тебя ${R.HALT.acts} хода. Ставь карты в пещеры <b>через уровень от героя или ниже</b>, и герой пересчитает оставшуюся дорогу тем же методом Беллмана: от этого места и с тем здоровьем, что осталось. Привал один за спуск. Готов — жми <b>«Идти дальше»</b> или Enter.`, { style: 'top:auto;bottom:calc(6px - var(--oy));width:780px', btn: 'Понятно' });
  }
  function drawWalkPanel() {
    if (stopped()) { drawStop(); return; }
    const w = G.walk, W0 = R.WILLS[G.who];
    ui.innerHTML = `
      <div class="panel" style="left:956px;top:20px;width:300px;gap:7px;padding:14px 17px">
        <div class="ptitle">Спуск</div><div class="psub">${W0.name} ${W0.goal}</div>
        <div class="row"><span id="wHpT">Здоровье ${Math.max(0, w.hp)} / 100</span><span id="wSo">Души: ${w.souls}</span></div>
        <div class="bar hp"><div id="wHp" style="width:${Math.max(0, w.hp)}%"></div></div>
        <div class="log">${w.log.slice(-6).map(e => `<div class="e"><div><div class="n">${esc(e.name)}</div><div class="l">${e.line}</div></div></div>`).join('')}</div>
        <div class="btnrow" style="flex:none">${[1, 2, 4].map(v => `<button class="btn ${G.speed === v ? 'on' : ''}" data-v="${v}">×${v}</button>`).join('')}<button class="btn" id="wSkip" style="flex:2" title="Промотать до привала или до кузницы">Пропустить</button></div>
      </div>`;
    ui.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { G.speed = +b.dataset.v; drawWalkPanel(); }; });
    $('#wSkip').onclick = () => { // промотать до привала или до кузницы
      floats.innerHTML = '';
      for (let n = 0; n < 90 && G.walk && G.walk === w && !w.done && !w.stop; n++) { if (Rooms.on) Rooms.skip(); else { w.pause = 0; advanceWalk(0.5); } }
      w.wait = 0;
    };
  }
  // внизу: куда пошёл герой, почему именно туда и сколько не хватило до дороги через сундук
  function whyText(res, via) {
    const d = Math.abs(heroDP.main(G.who, via) - heroDP.main(G.who, res)), m = MIND[G.who];
    if (!via.feasible) return 'Через сундук герой не дошёл бы: внизу осталось бы меньше 30 здоровья. Убери с той дороги опасную комнату или поставь святилище.';
    if (!res.feasible) return 'Ни одна дорога не оставляла 30 здоровья внизу.';
    if (d) return m.gap(d, via, res);
    const plain = G.who === 'merchant' || G.who === 'paranoid', same = G.who === 'greedy' ? res.damage === via.damage : res.souls === via.souls;
    if (plain || same) return `${m.even}, а при полном равенстве герой идёт левее. Хватило бы самой маленькой разницы в пользу сундука.`;
    return `${m.even}, поэтому всё решила мелочь: ${G.who === 'greedy' ? 'где меньше урона' : 'где больше душ'}.`;
  }
  // итог спуска из пройденных шагов: шаги хранят накопленные числа
  function walked(w) {
    const last = w.step;
    return Object.assign({ feasible: !!last && last.hp >= heroDP.MIN_HP, path: w.taken, hp: last ? last.hp : heroDP.HMAX, deathAt: -1 }, heroDP.totals(last));
  }
  // если сундук пропущен, разбирается последняя пещера, из которой к нему ещё была дорога
  function missText(w) {
    const ch = w.chance; if (!ch) return 'Дороги через сундук, после которой внизу осталось бы 30 здоровья, не было. Убери с неё опасную комнату или поставь святилище.';
    const where = ch.k ? `С уровня ${ch.at[0] + 1} к сундуку ещё вела дорога. ` : '';
    return where + whyText(ch.plan, ch.via);
  }
  function showResult() {
    const w = G.walk, { res, got } = w, via = w.chance && w.chance.via, hp = R.bossHp(G.tier, G.missed), W0 = R.WILLS[G.who], m = MIND[G.who], k = m.hot;
    if (!got && via) { w.viaPath = w.taken.slice(0, w.chance.k).map(s => [s.l, s.c]).concat(via.path.map(s => [s.l, s.c])); w.viaGate = via.deathAt < 0; }
    w.result = true; floats.innerHTML = ''; let seen = 0, ok = 0; const V = heroDP.tails(G.maze, eff, G.who);
    G.notes.forEach((r, l) => r.forEach((n, c) => { if (n !== null) { seen++; if (n === V[l][c]) ok++; } })); G.stats.notes += seen; G.stats.notesRight += ok;
    drawLabels(true);
    const row = (name, color, r) => `<tr><td style="color:${color}">${name}</td>${[r.damage, m.of(r), r.souls, Math.max(0, r.hp)].map((v, i) => `<td class="${i === k ? 'm' : ''}">${v}</td>`).join('')}</tr>`;
    Sound.play(got ? 'good' : 'bad');
    ui.innerHTML = `
      <div class="panel" style="left:880px;top:20px;width:376px;gap:10px;padding:14px 18px">
        <div class="ptitle" style="color:${got ? '#a8d48f' : '#e0654f'}">${got ? 'Сундук открыт' : 'Герой прошёл мимо сундука'}</div>
        <div class="psub">${W0.name} ${W0.goal}. Дорог вниз было&nbsp;${heroDP.routes(G.maze).toLocaleString('ru-RU')}</div>
        <table class="rat"><tr><th></th><th>урон</th><th>${m.col}</th><th>души</th><th>здоровье</th></tr>${row('Дорога героя', '#ffb45a', res)}${got || !via ? '' : row('Через сундук', '#a0e178', via)}</table>
        ${res.feasible ? '' : `<div class="note bad">Внизу осталось ${res.hp} здоровья, а нужно хотя бы 30. Все души пропали.</div>`}
        <div class="note ${got ? 'good' : 'bad'}">${got ? 'Дорога прошла через сундук: +1 оковы. В бою они отменят удар босса.' : missText(w)}</div>
        ${w.stops ? `<div class="small">На привале пришло карт: ${w.cards}.</div>` : ''}
        ${!got && G.training ? '<div class="small" style="color:#e7a593">В обычной игре пропущенный сундук прибавляет боссу ${Math.round(R.TUNE.MISS * 100)}% здоровья.</div>' : !got ? `<div class="small" style="color:#e7a593">Пропущенный сундук усилил босса: здоровье ${w.hpWas} → ${hp}.</div>` : ''}
        <div class="small">Синие числа на карте показывают лучший итог от каждой пещеры до низа. Они считаются снизу вверх: ${G.who === 'paranoid' ? 'худшее из двух — сама пещера или лучшее из того, куда из неё есть ход' : 'сама пещера плюс лучшее из того, куда из неё есть ход'}.${seen ? ` <b style="color:${ok === seen ? '#a8d48f' : '#f0c07a'};font-weight:500">Твои заметки: верно ${ok} из ${seen}.</b>` : ''}</div>
        <button class="primary" id="wNext" style="flex:none">К кузнецу</button>
      </div>`;
    $('#wNext').onclick = () => { Sound.play('click'); startForge(w.tools); };
  }
  function afterDescent() { G.walk = null; if (G.dread >= 100) showGate(); else newDescent(); }

  // ---------- гнев дошёл до 100: кузница закрывается, на её месте дверь босса ----------
  let gateT = 0;
  function showGate(again) {
    if (G.training && !again) trainBoss();
    G.phase = 'gate'; G.walk = null; G.door = !!again; gateT = again ? 9 : 0; Hand.clear(); coach(null); sparks.clear(); floats.innerHTML = ''; labels.style.visibility = 'visible';
    refreshCatacombs(); drawLabels(); gatePanel(); save();
    if (G.training) coach('<b>Гнев дошёл до 100, и кузница сменилась дверью босса.</b> В обучении это случилось сразу. В обычной игре до боя пять спусков: каждый добавляет 20 гнева, а подсказка ещё 10.', { btn: 'Понятно' });
  }
  // учебный босс: без оков герою не хватает совсем немного, и любые полезные оковы решают бой
  function trainBoss() {
    const b = R.TIERS[0].boss; G.moves = DUEL.script(b, Math.random); G.omens = Math.max(1, G.omens);
    const st = DUEL.heroStats(G.hero, b, G.weak), fl = st.charges, total = DUEL.plan(st, G.moves, 0, 100, DUEL.STMAX, fl).total, up = DUEL.bestOmen(st, G.moves, 0, 100, DUEL.STMAX, fl).gains.map(g => g.gain).filter(v => v > 1);
    G.trainHp = Math.max(1, Math.round(total + (up.length ? Math.min(...up) * 0.8 : 0)));
  }
  function gatePanel() {
    const b = bossNow(), h = G.hero, extra = G.training ? '<div class="small">Это учебный бой, поэтому здоровья у босса меньше обычного.</div>' : G.missed ? `<div class="small" style="color:#e7a593">Пропущено сундуков: ${G.missed}. Из-за этого у босса ${b.hp} здоровья вместо ${R.TIERS[G.tier].boss.hp}.</div>` : '<div class="small" style="color:#a8d48f">Все сундуки открыты, босс не усилился.</div>';
    ui.innerHTML = `<div class="col"><div class="panel" style="gap:10px">
      <div><div class="ptitle" style="color:#e0654f">${G.door ? b.name : 'Босс в ярости'}</div><div class="psub">Гнев босса: 100 из 100</div></div>
      <div class="bar"><div style="width:100%"></div></div>
      <div class="note bad">${G.door ? 'Кузница закрыта, на её месте дверь босса. Вернуться уже нельзя.' : 'Земля дрожит, кузница рушится…'}</div>
      <div class="boxes">${bossBox()}<div class="box"><div class="k">Снаряжение</div><div class="v">клинок ${fmt(h.blade, 1)}, щит ${fmt(h.shield, 1)}<br>фляги ${fmt(h.flask, 1)}</div></div></div>${extra}
      <div class="row" style="align-items:center"><span>Оковы</span>${omenDots()}</div>
      <button class="primary" id="gGo" ${G.door ? '' : 'disabled'}>Войти к боссу</button></div></div>`;
    $('#gGo').onclick = () => { Sound.play('heavy'); startBoss(); };
  }
  function updateGate(dt) {
    const a = gateT; gateT += dt; const at = x => a < x && gateT >= x;
    const quake = n => { Sound.play('slam'); view.classList.remove('shake'); void view.offsetWidth; view.classList.add('shake'); sparks.burst(107, 166, n, { speed: 45, colors: ['#8a7a68', '#5a4d42', '#3f352e'], life: 1, area: 44 }); };
    if (at(0.35)) quake(30);
    if (at(0.95)) quake(50);
    if (at(1.6)) {
      G.door = true; refreshCatacombs(); drawLabels(); gatePanel(); quake(70); Sound.play('roar');
      sparks.glow(107, 170, 70, '255,60,30', 0.9, 1); sparks.ring(107, 172, 80, { color: '255,70,40', life: 0.7 });
      sparks.burst(107, 170, 60, { speed: 80, colors: ['#ff5a30', '#c0392b', '#ffb45a'], life: 0.9, area: 30, add: 1 });
    }
  }
  function heroFalls() {
    G.stats.deaths++; if (!G.walk.passed && G.lesson !== 1) G.missed++; Hand.clear(); handAway(false); if (G.lesson) G.lesson = G.lesson === 1 ? 2 : 0;
    if (G.bgDirty) { G.bgDirty = false; G.bgCanvas = null; }
    Sound.play('lose');
    modal.innerHTML = `<div class="modal"><div class="panel" style="width:520px">
      <div class="ptitle" style="color:#e0654f">Путник пал</div>
      <div class="small" style="font-size:15px">Безопасной дороги не было, и у героя кончилось здоровье. Путник очнётся у костра, души за спуск потеряны.</div>
      <div class="note">Герой начинает со 100 здоровья, внизу должно остаться хотя бы 30. Значит, хотя бы одна дорога должна отнимать не больше 70. Помогут святилище и кирка.</div>
      <button class="primary" id="mOk">${G.dread >= 100 ? 'Дальше' : 'Вернуться к костру'}</button></div></div>`;
    $('#mOk').onclick = () => { modal.innerHTML = ''; afterDescent(); };
  }
  function reachGate() {
    const w = G.walk; w.res = walked(w); w.got = w.passed; if (!w.got && G.lesson !== 1) G.missed++;
    Hand.clear(); handAway(false); coach(null);
    if (!w.res.feasible) w.souls = 0; // меньше 30 здоровья: души пропали
    G.hero.souls = w.souls; G.stats.souls += w.souls;
    if (G.bgDirty) { G.bgDirty = false; G.bgCanvas = null; }
    if (G.lastForge) { // ответил ли игрок инструментом на прошлое узкое ограничение
      const t = G.lastForge.tight;
      if (t[1]) { G.stats.tightSeen++; if (w.vaults) G.stats.tightAnswered++; }
      if (t[2]) { G.stats.tightSeen++; if (w.tools.anvil) G.stats.tightAnswered++; }
    }
    showResult();
  }

  // ---------- кузня: симплекс ----------
  function forgeShell(inner) {
    const h = G.hero;
    ui.innerHTML = `
      <div class="panel" style="left:36px;top:28px;width:300px;padding:10px 14px;gap:4px">
        <div class="row"><span class="sc" style="font-size:17px;color:#e8dcc4">${R.WILLS[G.who].name}</span><span>ярус ${ROMAN[G.tier]}</span></div>
        <div class="small">клинок ${fmt(h.blade, 1)}, щит ${fmt(h.shield, 1)}, фляги ${fmt(h.flask, 1)}<br>вес ${fmt(h.wUsed, 1)} / ${h.W}, гнев босса ${Math.min(100, G.dread)} / 100</div>
      </div>
      <div class="panel" style="right:28px;top:20px;bottom:20px;width:430px;gap:9px;overflow-y:auto">${inner}</div>`;
  }
  const smithHit = big => {
    Sound.play('anvil'); sparks.burst(140, 134, big ? 60 : 34, { spread: 2.6, speed: big ? 120 : 85, colors: ['#ffe6a8', '#ffb45a', '#ff7a2a'], life: 0.8, floor: 153, add: 1 });
    sparks.glow(140, 134, big ? 46 : 30, '255,190,110', 0.25, 1); sparks.ring(140, 136, big ? 34 : 20, { life: 0.35 }); view.classList.remove('shake'); void view.offsetWidth; view.classList.add('shake');
  };
  Smith.onTap = () => { sparks.burst(140, 134, 9, { spread: 2, speed: 55, colors: ['#ffe6a8', '#ffb45a'], life: 0.5, floor: 153, add: 1 }); sparks.glow(140, 134, 16, '255,190,110', 0.2, 0.7); Sound.play('tap'); };
  function startForge(tools) {
    G.phase = 'forge'; G.walk = null; sparks.clear(); Smith.start();
    forgeBg(); labels.innerHTML = ''; floats.innerHTML = '';
    const souls = G.hero.souls, P = R.forgeProblem(G.hero, souls, G.weak, tools, G.tier);
    const cap = (b, a) => (a ? fmt(b / a, 1) : 'сколько угодно');
    const chip = (t, c = '') => `<span class="note ${c}" style="padding:2px 8px">${t}</span>`;
    forgeShell(`
      <div><div class="ptitle">Кузница</div><div class="psub">Кузнец собирает самое сильное снаряжение, на какое хватит душ, веса и времени</div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${chip(`Души: ${souls}`)}${chip(`Свободный вес: ${fmt(P.freeW, 1)}`)}${chip(`Время: ${P.jobs}${tools.anvil ? ` (наковальня +${tools.anvil})` : ''}`)}${tools.ore ? chip('Руда: клинок дешевле') : ''}${tools.hide ? chip('Шкуры: щит легче') : ''}${tools.herbs ? chip('Травы: фляги не тратят время') : ''}${chip(`Босс ${G.weak.map(k => R.WEAK[k].label).join(', ')}`, 'bad')}</div>
      <table class="rat"><tr><th>за 1 штуку</th><th>сила</th><th>души</th><th>вес</th><th>время</th></tr>
        ${ITEMS.map((it, j) => `<tr><td class="sc" style="font-size:16px;color:#e2d8c3">${it.name}</td><td style="color:#f0c07a">${fmt(P.c[j], 1)}</td><td>${P.A[0][j]}</td><td>${P.A[1][j]}</td><td>${P.A[2][j]}</td></tr>`).join('')}</table>
      <div class="box" style="flex:none"><div class="k">Сколько штук выйдет, если считать только по одному запасу</div><table class="rat"><tr><th></th><th>по душам</th><th>по весу</th><th>по времени</th></tr>
        ${ITEMS.map((it, j) => `<tr><td>${it.name}</td><td>${cap(P.b[0], P.A[0][j])}</td><td>${cap(P.b[1], P.A[1][j])}</td><td>${cap(P.b[2], P.A[2][j])}</td></tr>`).join('')}</table></div>
      <div class="note">Помоги кузнецу один раз: добавь то, чего ему не хватает. Если добавить то, чего и так достаточно, силы не прибавится.</div>
      <div class="whis">${R.WHISPERS.map(w => `<button data-w="${w.id}"><span>${w.name}</span><span>+${w.add(G.tier)}${w.id === 'weight' ? ' навсегда' : ''}</span></button>`).join('')}</div>`);
    ui.querySelectorAll('[data-w]').forEach(b => { b.onclick = () => forge(tools, b.dataset.w); });
    if (!G.told.forge) {
      G.told.forge = 1;
      const s = [P.b[0] / P.A[0][0], P.b[1] / P.A[1][0], P.b[2]], k = s.indexOf(Math.min(...s));
      coach(`<b>Это кузница.</b> Сильнее всего прибавляет клинок. Сколько клинков можно сделать: по душам <b>${fmt(s[0], 1)}</b>, по весу <b>${fmt(s[1], 1)}</b>, по времени <b>${fmt(s[2], 1)}</b>. Самое маленькое число и останавливает кузнеца, сейчас это ${['души', 'вес', 'время'][k]}. Добавь именно это.`, { style: 'left:40px;top:150px;width:470px' });
    }
  }
  function forge(tools, whisper) {
    const h = G.hero, souls = h.souls, gains = R.whisperGains(simplex, h, souls, G.weak, tools, G.tier);
    const wi = R.WHISPERS.findIndex(w => w.id === whisper), top = Math.max(...gains), good = gains[wi] >= top * 0.9;
    if (top > 0.01) { G.stats.whispers++; if (good) G.stats.whisperRight++; }
    if (whisper === 'weight') h.W += R.WHISPERS[1].add(); // вес остаётся навсегда, поэтому меняет самого героя
    const P = R.forgeProblem(h, souls, G.weak, tools, G.tier, whisper === 'weight' ? null : whisper), sol = simplex(P.c, P.A, P.b, ['x₁', 'x₂', 'x₃']);
    const old = { blade: h.blade, shield: h.shield, flask: h.flask };
    coach(null);
    const names = ['Души', 'Вес', 'Время'];
    const usedAt = x => P.A.map(r => r.reduce((s, a, j) => s + a * x[j], 0));
    const body = (x, i, last) => {
      const used = usedAt(x), step = sol.log[i];
      const what = step && ({ 'x₁': 'делает клинок', 'x₂': 'делает щит', 'x₃': 'делает фляги' }[step.enter] || 'освобождает запас'), until = step && ({ s1: 'пока не кончатся души', s2: 'пока не кончится вес', s3: 'пока не кончится время' }[step.leave] || 'за счёт другого предмета');
      return `<div><div class="ptitle">Кузница</div><div class="psub">${last ? 'Ни одна замена больше не прибавит силы: это лучший вариант' : step ? `Шаг ${i + 1}: ${what}, ${until}` : 'Кузнец разжигает горн'}</div></div>
        <div>${ITEMS.map((it, j) => `<div class="frow ${x[j] < 0.005 ? 'dim' : ''}"><div style="flex:1"><div class="fn">${it.name}</div></div><span class="fl">сила за штуку ${fmt(P.c[j], 1)}</span><span class="fv">+${fmt(x[j])}</span></div>`).join('')}</div>
        ${names.map((n, j) => { const tight = last && sol.tight[j]; return `<div class="lim"><div class="row" style="font-size:15px"><span>${n}${tight ? '<span class="tag">не хватило</span>' : ''}</span><span>${fmt(used[j], 1)} / ${fmt(P.b[j], 1)}</span></div><div class="bar gold" style="height:6px;margin-top:3px"><div style="width:${P.b[j] > 0 ? Math.min(100, used[j] / P.b[j] * 100) : 0}%;background:${tight ? '#e0a35a' : '#8f8270'}"></div></div></div>`; }).join('')}`;
    };
    let i = -1;
    forgeShell(body([0, 0, 0], 0, false));
    const next = () => {
      if (!G || G.phase !== 'forge') return;
      i++;
      if (i < sol.log.length) { const k = i; Smith.hit(() => { smithHit(); if (G && G.phase === 'forge') forgeShell(body(sol.log[k].x, k, false)); }); setTimeout(next, 1050); return; }
      const x = sol.x; h.blade = old.blade + x[0]; h.shield = old.shield + x[1]; h.flask = old.flask + x[2]; h.wUsed += sol.used[1]; h.souls = 0;
      G.lastForge = { tight: sol.tight, duals: sol.duals };
      Smith.hit(() => { smithHit(true); if (!G || G.phase !== 'forge') return; if (good || top < 0.01) Smith.nod(() => { Sound.play('bell'); sparks.glow(153, 94, 26, '255,236,200', 0.8, 0.9); }); else Smith.shake(); });
      finishForge(P, sol, gains, wi, good, top, body(x, 0, true), Math.round(P.b[0] - sol.used[0]));
    };
    setTimeout(next, 450);
  }
  function finishForge(P, sol, gains, wi, good, top, html, burned) {
    if (G.lesson) G.lesson = G.lesson === 1 ? 2 : 0;
    const sub = s => s.replace('s1', 's₁').replace('s2', 's₂').replace('s3', 's₃');
    const tableau = `<div class="tableau">max &nbsp;${fmt(P.c[0], 1)}x₁ + ${fmt(P.c[1], 1)}x₂ + ${fmt(P.c[2], 1)}x₃<br>
      ${P.A[0][0]}x₁ + ${P.A[0][1]}x₂ + ${P.A[0][2]}x₃ ≤ ${fmt(P.b[0], 0)} &nbsp;<i>души</i><br>4x₁ + ${P.A[1][1]}x₂ + x₃ ≤ ${fmt(P.b[1], 1)} &nbsp;<i>свободный вес</i><br>x₁ + x₂${P.A[2][2] ? ' + x₃' : ''} ≤ ${P.b[2]} &nbsp;<i>время</i><br>
      <span style="color:#a3957e">${sol.log.length ? sol.log.map((s, i) => `шаг ${i + 1}: в базис входит ${sub(s.enter)}, выходит ${sub(s.leave)} (отношение ${fmt(s.ratio)}), сила ${fmt(s.zAfter, 1)}`).join('<br>') : 'делать нечего: начальный план уже оптимален'}</span><br>
      x* = (${sol.x.map(v => fmt(v)).join('; ')})<br>двойственные оценки: ${sol.duals.map(v => fmt(v)).join('; ')}</div>`;
    const bossNext = G.dread >= 100;
    const why = top < 0.01 ? 'В этот раз кузнецу всего хватало.' : good ? 'Верно: этого не хватало больше всего.' : gains[wi] < 0.01 ? 'Этого и так хватало, поэтому сила не выросла.' : 'Другого не хватало сильнее.';
    forgeShell(`${html}
      <div class="note ${good ? 'good' : 'bad'}"><b style="font-weight:500">Твоя помощь: +${fmt(gains[wi], 1)} силы.</b> ${why}<br>Сколько дал бы каждый вариант: ${gains.map((g, i) => `${['души', 'вес', 'время'][i]} +${fmt(g, 1)}`).join('; ')}.</div>
      <div class="small">${burned > 0 ? `Не потрачено: ${soulsTxt(burned)}. На следующий спуск они не переносятся.` : 'Все души потрачены.'}</div>
      <details style="font-size:14px;color:#a3957e"><summary style="cursor:pointer">Расчёт симплекс-методом</summary>${tableau}</details>
      <div style="display:flex;align-items:baseline;gap:10px;margin-top:auto"><span class="big" style="font-size:40px;color:#e0a35a;line-height:1">+${fmt(sol.value, 0)}</span><span style="font-size:15px;color:#d0c3aa">силы за этот спуск</span></div>
      <button class="primary" id="fNext" style="flex:none">${bossNext ? 'Дальше' : 'Следующий спуск'}</button>`);
    $('#fNext').onclick = () => { Sound.play('click'); coach(null); afterDescent(); };
    if (!G.told.tight) { G.told.tight = 1; coach('Пометка <b>«не хватило»</b> показывает, что остановило кузнеца. Исправь это на следующем спуске: сделай так, чтобы дорога героя прошла через <b>наковальню</b> (даёт время), <b>кладовую</b> (даёт вес) или богатые комнаты (дают души).', { style: 'left:40px;top:150px;width:470px', btn: 'Понятно' }); }
  }

  // ---------- босс ----------
  function startBoss(again) {
    const T = { boss: bossNow() };
    if (!again && !G.training) G.moves = DUEL.script(T.boss, Math.random);
    G.phase = 'boss'; save(); Hand.clear(); coach(null); sparks.clear();
    labels.style.visibility = 'visible'; labels.innerHTML = ''; floats.innerHTML = ''; ui.innerHTML = '<div id="arena" class="layer"></div><div id="bNote" class="bt-note"></div>';
    Battle.start({
      tier: G.tier, hero: G.hero, boss: T.boss, weak: G.weak, moves: G.moves, root: $('#arena'), floats,
      omens: () => G.omens, onOmen: good => { G.omens--; G.stats.omens++; if (good) G.stats.omensRight++; },
      speed: () => G.bspeed, setSpeed: v => { G.bspeed = v; },
      note: h => { const n = $('#bNote'); if (n) { n.innerHTML = h; n.style.display = h ? 'block' : 'none'; } if (!h) coach(null); },
      onPlan: () => {
        if (G.told.boss) return; G.told.boss = 1;
        coach('<b>Герой просчитывает весь бой заранее.</b> В верхнем ряду удары босса, в нижнем ответы героя. Синяя метка на полосе босса показывает, сколько здоровья у него останется. Сейчас герою не хватает совсем немного. <b>Скуй оковами</b> один из ударов в этом раунде, и расчёт изменится.', { style: 'left:28px;top:calc(236px - var(--oy));width:430px', btn: 'Понятно' });
      },
      onEnd: (win, timeout) => finishBoss(win, timeout),
    });
  }
  function finishBoss(win, timeout) {
    const boss = bossNow(), left = Math.max(0, Math.ceil(Battle.state.bhp / boss.hp * 100));
    Sound.intensity(0.05);
    if (G.training) { trainingEnd(win); return; }
    if (win && G.tier < 2) {
      const t = G.tier + 1, K = R.MAZES[t], fresh = Object.keys(R.CARDS).filter(k => R.CARDS[k].from === t);
      modal.innerHTML = `<div class="modal"><div class="panel" style="width:880px;max-height:700px;text-align:center;align-items:center;gap:10px">
        <div class="big" style="font-size:40px;color:#e0a35a;letter-spacing:.04em;line-height:1">Босс повержен</div>
        <div class="small" style="font-size:16px;color:#d0c3aa">Ярус ${ROMAN[t]}: ${R.TIERS[t].name}. Босс: ${R.TIERS[t].boss.name}.</div>
        <div class="small" style="font-size:15.5px;max-width:720px">${t === 1 ? `Лабиринт больше: ${K.L} уровней по ${K.C} пещер. Боковых ходов и шахт больше.` : `Самый большой лабиринт: ${K.L} уровней по ${K.C} пещер. Ещё больше боковых ходов и шахт, а ходов строительства теперь ${R.ACTIONS[t]}.`} Ковка стоит дороже. Предел веса вырос на ${R.TUNE.W_PER_TIER}, снаряжение и оковы остались.</div>
        <div class="sc" style="font-size:19px;color:#e8dcc4;margin-top:4px">Новые карты</div>
        <div class="fresh">${fresh.map((k, i) => `<div style="animation:freshin .5s ${0.15 + i * 0.09}s both">${Hand.face(k, 0.94)}</div>`).join('')}</div>
        <button class="primary" id="mNext" style="width:360px">На ярус ${ROMAN[t]}</button></div></div>`;
      $('#mNext').onclick = () => { modal.innerHTML = ''; Battle.stop(); G.tier++; G.hero.W += R.TUNE.W_PER_TIER; G.lastForge = null; startTier(); };
    } else showEnd(win, left, timeout);
  }

  function trainingEnd(win) {
    store.del('save');
    modal.innerHTML = `<div class="modal"><div class="panel" style="width:560px;text-align:center;align-items:center">
      <div class="big" style="font-size:44px;color:${win ? '#e0a35a' : '#d0503e'};letter-spacing:.04em">${win ? 'Обучение пройдено' : 'Босс победил'}</div>
      <div class="small" style="font-size:16px">${win ? 'Ты умеешь всё, что нужно: вести героя к сундуку, помогать кузнецу и сковывать удары босса. В настоящей игре три яруса, лабиринт растёт, а характер героя решает жребий.' : 'Героя почти хватало на победу. Помогли бы оковы: скуй ими удар, от которого герой не может закрыться.'}</div>
      <button class="primary" id="tGo" style="width:100%">${win ? 'Начать игру' : 'Пройти обучение ещё раз'}</button>
      <button class="btn" id="tMenu" style="width:100%;flex:none">В меню</button></div></div>`;
    $('#tGo').onclick = () => { modal.innerHTML = ''; Battle.stop(); if (win) { showMenu(); drawLot(); } else newRun(true); };
    $('#tMenu').onclick = () => showMenu();
  }

  // ---------- меню и концовки ----------
  const clock = s => `${Math.floor(s / 60)} мин ${String(Math.floor(s % 60)).padStart(2, '0')} с`;
  function showEnd(win, left, timeout) {
    const s = G.stats, tier = G.tier, time = G.time, boss = R.TIERS[tier].boss;
    Battle.stop(); G.phase = 'end'; store.del('save');
    const rec = store.get('record') || { wins: 0, tier: 0, runs: 0 };
    rec.runs++; rec.tier = Math.max(rec.tier, tier + 1); if (win) { rec.wins++; rec.best = Math.min(rec.best || 1e9, time); } store.set('record', rec);
    if (win) for (let i = 0; i < 60; i++) setTimeout(() => sparks.add({ x: 40 + Math.random() * 240, y: 180, vx: (Math.random() - 0.5) * 10, vy: -25 - Math.random() * 30, life: 5, color: Math.random() < 0.5 ? '#b8ccff' : '#fff0dc', add: 1 }), i * 70); // души уходят наверх
    const marks = [['Герой приведён к сундуку', s.relics, s.descents, 'Считай дорогу героя снизу вверх: сама пещера плюс лучшее из того, куда из неё можно спуститься. Так видно, сколько не хватает до дороги через сундук.'], ['Кузнецу добавлено то, что нужно', s.whisperRight, s.whispers, 'В кузнице сравни, на сколько предметов хватит душ, веса и времени. Самое маленькое число и останавливает кузнеца.'], ['Оковы потрачены на лучший удар', s.omensRight, s.omens, 'Сковывай удар, от которого герой не может закрыться, или тот, перед которым у него полная выносливость для мощной атаки.']];
    const worst = marks.filter(m => m[2]).sort((a, b) => a[1] / a[2] - b[1] / b[2])[0];
    sparks.clear(); titleBg(win ? 'win' : 'lose', G.who); labels.innerHTML = ''; floats.innerHTML = ''; modal.innerHTML = '';
    ui.innerHTML = `<div class="center" style="top:84px;left:650px;right:30px">
      <div class="big" style="font-size:74px;letter-spacing:.06em;line-height:1;color:${win ? '#e8dcc4' : '#d0503e'};text-shadow:0 4px 18px #000">${win ? 'ПОБЕДА' : 'ПОРАЖЕНИЕ'}</div>
      <div style="font-size:20px;font-style:italic;color:#c9bca2;margin-top:10px;text-shadow:0 2px 6px #000">${win ? 'Хозяин глубин повержен. Души павших свободны.' : `${timeout ? 'Пять раундов прошли, а босс ещё жив' : 'Путник погиб в бою с боссом'}: ${boss.name}, ярус ${ROMAN[tier]}. У босса осталось ${left}% здоровья.`}</div>

      <div class="panel" style="position:relative;display:inline-flex;margin-top:28px;width:560px;text-align:left;gap:8px">
        ${marks.filter(m => m[2]).map(m => `<div class="row"><span>${m[0]}</span><span>${m[1]} из ${m[2]} (${pct(m[1], m[2])}%)</span></div><div class="bar gold" style="height:5px"><div style="width:${pct(m[1], m[2])}%"></div></div>`).join('')}
        <div class="row"><span>Нехватка у кузнеца исправлена инструментом</span><span>${s.tightAnswered} из ${s.tightSeen}</span></div>
        ${s.notes ? `<div class="row"><span>Верных заметок на пещерах</span><span>${s.notesRight} из ${s.notes}</span></div>` : ''}
        <div class="row"><span>Спусков: ${s.descents}</span><span>Собрано: ${soulsTxt(s.souls)}</span><span>Время: ${clock(time)}</span></div>
        <div class="row"><span>Всего игр: ${rec.runs}</span><span>Побед: ${rec.wins}</span><span>${rec.best ? `Рекорд: ${clock(rec.best)}` : `Лучший ярус: ${ROMAN[rec.tier - 1]}`}</span></div>
        ${worst && worst[1] / worst[2] < 0.8 ? `<div class="note">${worst[3]}</div>` : ''}
        <div class="btnrow"><button class="primary" id="eAgain" style="flex:1">Играть снова</button><button class="btn" id="eMenu" style="height:auto">В меню</button></div></div></div>`;
    $('#eAgain').onclick = () => { showMenu(); drawLot(); };
    $('#eMenu').onclick = () => showMenu();
  }
  function showMenu() {
    Battle.stop(); Rooms.stop(); Smith.stop(); Draft.stop(); Hand.clear(); handAway(false); G = null; coach(null); modal.innerHTML = ''; sparks.clear();
    titleBg('menu', (loadSave() || {}).who); labels.innerHTML = ''; labels.style.visibility = 'visible'; floats.innerHTML = '';
    const has = loadSave(), letters = (w, k) => `<div>${[...w].map((c, i) => `<i style="animation-delay:${0.15 + (i + k) * 0.07}s">${c}</i>`).join('')}</div>`;
    const btn = (id, t) => `<button class="btn" id="${id}" style="flex:none;height:40px;background:rgba(7,5,5,.7)">${t}</button>`;
    ui.innerHTML = `<div class="menu">
      <div class="big logo" aria-label="Ashen Depths">${letters('ASHEN', 0)}${letters('DEPTHS', 5)}</div>
      <div class="late" style="font-size:20px;font-style:italic;color:#c9bca2;margin:14px 0 28px;text-shadow:0 2px 6px #000">Ты — души павших. Проведи путника к Хозяину глубин.</div>
      <div class="late b" style="display:flex;flex-direction:column;gap:11px;width:300px;margin:0 auto">
        ${has ? '<button class="primary" id="mCont">Продолжить</button>' : ''}
        ${has ? btn('mStart', 'Новая игра') : '<button class="primary" id="mStart">Начать игру</button>'}
        ${btn('mLesson', 'Обучение')}${btn('mHow', 'Как играть')}
      </div></div>
      <div class="small" style="position:absolute;right:24px;bottom:14px">v2.4</div>`;
    if (has) $('#mCont').onclick = () => resume();
    $('#mStart').onclick = () => { Sound.play('click'); drawLot(); };
    $('#mLesson').onclick = () => { Sound.play('click'); newRun(true); };
    $('#mHow').onclick = () => showHelp();
    Sound.mood(0);
  }
  // ---------- жребий: героя выбирает случай ----------
  // Выпавший герой запоминается до первого спуска: перезапустить игру ради другого характера не получится
  function drawLot() {
    let who = store.get('fate'), kept = !!R.WILLS[who];
    if (!kept) { // мешок жребия: все восемь по одному разу, потом новый мешок
      let bag = (store.get('bag') || []).filter(k => R.WILLS[k]); if (!bag.length) bag = R.fillBag(Math.random, store.get('last'));
      who = bag.shift(); store.set('bag', bag); store.set('fate', who); store.set('last', who);
    }
    const w = R.WILLS[who]; warm = ['idle0', 'idle1', 'walk0', 'walk1', 'walk2', 'walk3', 'guard', 'hurt', 'drink', 'wind', 'strike', 'heavyWind', 'heavyHit'].map(p => () => Sprites.pilgrim(p, who));
    Draft.start({ who, kept, onGo: () => newRun(false, who), lines: () => ({ about: MIND[who].about, stats: [['Лечение в бою', w.flasks * DUEL.HEAL], ['Цены у кузнеца', w.price < 1 ? `−${Math.round((1 - w.price) * 100)}%` : 'обычные'], ['Предел веса', R.TUNE.BASE_W + w.load]] }) });
  }
  function showHelp() {
    const p = (h, t) => `<div><b style="color:#f0c07a;font-weight:500">${h}</b> ${t}</div>`;
    modal.innerHTML = `<div class="modal"><div class="panel" style="width:800px;gap:10px">
      <div class="ptitle">Как играть</div>
      <div style="font-size:16px;line-height:1.38;color:#d0c3aa;display:flex;flex-direction:column;gap:8px">
      ${p('Цель.', 'Пройти три яруса и победить босса на каждом. Ты строишь подземелье, а дорогу путник выбирает сам.')}
      ${p('Характер.', 'Героя решает жребий, он остаётся на всю игру. Всего характеров восемь, и каждый по-своему понимает, какая дорога лучшая. Внизу должно остаться хотя бы 30 здоровья из 100.')}
      ${p('Как герой считает (метод Беллмана).', 'Снизу вверх: для каждой пещеры он берёт её саму и прибавляет лучшее из того, куда из неё есть ход (лестницей вниз, вбок по стрелке или шахтой через уровень). Параноик не складывает, а берёт худшее из двух. Вверх он не ходит. Посчитай так же, и узнаешь его дорогу. При полном равенстве он идёт левее. Свои числа можно записать кнопкой «Заметки».')}
      ${p('Строительство.', `Перед спуском ${R.ACTIONS[0]} хода, на последнем ярусе ${R.ACTIONS[2]}. Ход — это карта или две пещеры, поменянные местами. Комнаты и знаки меняют числа, завал, кирка, подкоп и шахта меняют сами проходы. Наведи курсор на пещеру, чтобы увидеть выходы из неё. Сделай так, чтобы дорога через сундук стала для героя самой выгодной. Несыгранные карты остаются на руках и пригодятся на привале.`)}
      ${p('Привал.', `Когда позади половина пути, путник делает привал: приходят ${R.HALT.cards} карты и можно сделать ${R.HALT.acts} хода. Ставить можно через уровень от него или ниже, и он пересчитает дорогу. Нижние уровни поначалу почти пустые.`)}
      ${p('Новый лабиринт.', 'Пока путник у кузнеца, подземелье обрушивается и складывается заново: на каждом спуске новый лабиринт, не похожий на прошлый. Комнат в нём мало, дорогу строишь ты.')}
      ${p('Сундук.', `В нём оковы, они отменяют удар босса. Каждый пропущенный сундук добавляет боссу ${Math.round(R.TUNE.MISS * 100)}% здоровья.`)}
      ${p('Кузница (симплекс-метод).', 'Кузнец собирает самое сильное снаряжение, на какое хватит душ, веса и времени. Один раз за спуск добавь ему то, чего не хватает. Инструменты помогают, если герой прошёл через них.')}
      ${p('Гнев босса.', `Растёт на ${R.DESCENT_DREAD} за спуск и на ${R.HINT_DREAD} за подсказку. На 100 вместо кузницы открывается дверь босса.`)}
      ${p('Бой с боссом.', 'Удары известны заранее, герой сам планирует ответы. За раунд можно сковать до двух ударов. На победу есть пять раундов.')}</div>
      <button class="primary" id="hOk">Закрыть</button></div></div>`;
    $('#hOk').onclick = () => { modal.innerHTML = ''; };
  }

  // ---------- обучение: подсказка хранителя ----------
  let coachEl = null;
  function coach(html, o = {}) {
    if (coachEl) { coachEl.remove(); coachEl = null; }
    const hint = $('#hint'); if (hint) hint.style.visibility = html ? 'hidden' : 'visible';
    if (!html) return;
    coachEl = document.createElement('div'); coachEl.className = 'coach'; if (o.style) coachEl.style.cssText = 'bottom:auto;' + o.style;
    coachEl.innerHTML = `<div class="tx">${html}</div>${o.btn ? `<button class="btn">${o.btn}</button>` : ''}`;
    if (o.btn) coachEl.querySelector('button').onclick = () => { Sound.play('click'); coach(null); if (o.next) o.next(); };
    stage.appendChild(coachEl);
  }
  function coachBuild() {
    const told = G.told, say = (k, html, btn = 'Дальше') => coach(html, { btn, next: () => { told[k] = 1; coachBuild(); } });
    if (G.lesson === 1) {
      if (!told.hello) return say('hello', 'Путник идёт сам, а ты меняешь подземелье. Сейчас он трус и ищет дорогу, где меньше всего урона. Построй подземелье так, чтобы эта дорога прошла через золотой сундук: в нём <b>оковы</b> для боя с боссом.');
      if (!told.tails) return say('tails', 'Синее число говорит, <b>сколько урона герой получит от этой пещеры до самого низа</b>. Считай снизу вверх: урон самой пещеры плюс меньшее из чисел под ней. Вниз можно идти прямо или в соседнюю колонку.');
      const res = heroRoad(), V = heroDP.tails(G.maze, eff, G.who), top = Math.min(...V[0].filter(v => v !== null)), chest = heroDP.via(G.maze, eff, G.who, ...G.relic).damage;
      if (heroDP.passes(res, ...G.relic)) return coach(`<b>Верно.</b> Другие дороги теперь не лучше, и герой пойдёт через сундук: ${chest} урона. Нажми <b>«Начать спуск»</b>.`);
      if (G.acts) return coach(`Сейчас лучшая дорога стоит <b>${top}</b> урона, а через сундук выходит <b>${chest}</b>. Сделай правую дорогу дороже, чем ${chest}. Какую карту поставить справа: <b>логово (15)</b> или <b>элитный зал (40)</b>? Перетащи её в пещеру.`);
      return coach(`Не хватило: мимо сундука всё ещё можно пройти за <b>${top}</b>, а через сундук выходит <b>${chest}</b>. Нажми <b>«Отменить»</b> и попробуй по-другому.`);
    }
    if (G.lesson === 2) {
      if (!told.build) return say('build', `<b>Теперь ${R.ACTIONS[0]} хода перед спуском.</b> Ход — это карта или две пещеры, поменянные местами: перетащи одну на другую. Завал закрывает проход, а пещеру с сундуком сдвинуть нельзя. Кузнецу поможет <b>наковальня</b>, если герой через неё пройдёт.`);
      if (!told.notes) return say('notes', 'Синих чисел больше нет, считай сам. Нажми <b>«Заметки»</b> и запиши на пещерах, сколько урона от них до низа. После спуска игра покажет настоящие числа, и станет видно, где ошибка.', 'Понятно');
      return coach(null);
    }
    if (!told.maze) return coach('<b>Это лабиринт, вверх дороги нет.</b> Лестницы ведут на уровень ниже, <b>стрелка</b> показывает ход вбок, <b>цепь</b> — шахту через уровень. Наведи курсор на пещеру, и загорятся все выходы из неё.', { btn: 'Понятно', next: () => { told.maze = 1; store.set('maze', 1); coachBuild(); } });
    coach(null); setHint();
  }

  // ---------- старт ----------
  const bar = document.createElement('div');
  bar.style.cssText = 'position:absolute;left:606px;top:calc(12px - var(--oy));display:flex;gap:6px;z-index:30';
  bar.innerHTML = '<button class="hud-sound" id="gMenu" style="position:static">Меню</button><button class="hud-sound" id="gSnd" style="position:static"></button>';
  stage.appendChild(bar);
  const sndText = () => { $('#gSnd').textContent = Sound.muted ? 'Звук выкл.' : 'Звук вкл.'; };
  $('#gSnd').onclick = () => { Sound.toggle(); sndText(); }; sndText();
  $('#gMenu').onclick = () => { if (Draft.on || (G && G.phase !== 'menu')) showMenu(); }; // забег сохранён на начале спуска или боя
  makeCardArt(); showMenu(); requestAnimationFrame(frame);
  window.__ad = { get G() { return G; }, goOn, newRun, startBoss, startForge, startTier, finishBoss, showBuild, showEnd, drawLot, placeCard, swapCaves, undo, R };
})();

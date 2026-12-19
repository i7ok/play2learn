"use strict";

const SIZE = 5600;
const CENTER = SIZE / 2;
const CORE_ZONE_RADIUS = 1300;
const GATE_NEAR = SIZE * 3 / 14;
const GATE_FAR = SIZE - GATE_NEAR;
const STEP = 1 / 120;
const BULLET_LIMIT = 256;
const thresholds = [0, 40, 95, 170, 270, 400, 560, 750, 970, 1220];
const weapons = [
  { name: "Базовая машина", damage: 18, interval: .42, speed: 552, life: .85, range: 300, barrels: [0] },
  { name: "Каскад", detail: "Две пули за залп", damage: 11, interval: .38, speed: 520, life: .75, range: 240, barrels: [-Math.PI / 30, Math.PI / 30] },
  { name: "Импульс", detail: "Дальний мощный выстрел", damage: 32, interval: .62, speed: 760, life: .9, range: 450, barrels: [0] },
  { name: "Шквал", detail: "Частые одиночные выстрелы", damage: 7, interval: .19, speed: 584, life: .73, range: 330, barrels: [0] },
  { name: "Таран", detail: "Урон корпусом при контакте", damage: 36, interval: .65, range: 0, barrels: [] }
];
const finalForms = [
  { name: "Авангард", damage: 23, armor: 20 },
  { name: "Лавина", damage: 10, armor: 10, barrels: [-Math.PI / 20, 0, Math.PI / 20] },
  { name: "Резонанс", damage: 42, armor: 10, life: 1.03 },
  { name: "Вихрь", damage: 9, armor: 10 },
  { name: "Монолит", damage: 45, armor: 30 }
];
const finalWeapons = finalForms.map((form, index) => ({ ...weapons[index], ...form }));
const isFinal = tank => tank.level === thresholds.length;
const weaponFor = tank => (isFinal(tank) ? finalWeapons : weapons)[tank.type];

const varieties = [
  { count: 84, hp: 27, reward: 12, radius: 11, color: "#ecca72" },
  { count: 44, hp: 54, reward: 28, radius: 17, color: "#8eb7f1" },
  { count: 24, hp: 90, reward: 55, radius: 21, color: "#bd9cf3" }
];
const upgrades = ["Корпус", "Движение", "Урон", "Перезарядка"];
const profiles = [1, 2, 3, 4, 1, 3, 2, 4, 3, 4];
const names = ["Клин", "Искра", "Блик", "Кварц", "Ротор", "Кобальт", "Вольт", "Метеор", "Фаза", "Базальт"];
const gates = [
  { x: GATE_NEAR, y: GATE_NEAR, pair: 3, color: "#75c6ed", symbol: "◇" },
  { x: GATE_FAR, y: GATE_NEAR, pair: 2, color: "#e39cce", symbol: "⊕" },
  { x: GATE_NEAR, y: GATE_FAR, pair: 1, color: "#e39cce", symbol: "⊕" },
  { x: GATE_FAR, y: GATE_FAR, pair: 0, color: "#75c6ed", symbol: "◇" }
];
const spawnPoints = [620, 2070, 3530, 4980].flatMap(n => [
  { x: n, y: 200 }, { x: n, y: SIZE - 200 }, { x: 200, y: n }, { x: SIZE - 200, y: n }
]);
const canvas = document.getElementById("arena");
const ctx = canvas.getContext("2d");
const el = id => document.getElementById(id);
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const overlap = (a, b) => dist(a, b) < a.radius + b.radius;
const unit = (x, y) => {
  const magnitude = Math.hypot(x, y) || 1;
  return { x: x / magnitude, y: y / magnitude };
};
let tanks, player, targets, bullets, replacements, time, tickCount, nextId;
let state = "start";
let record = 0;
try { record = Math.max(0, Number(localStorage.getItem("vector-arena-record")) || 0); } catch {}
const keys = new Set();
const mouse = { x: 0, y: 0, firing: false, positioned: false };
let width, height, scale, pixelRatio;
const camera = { x: CENTER, y: CENTER };

function makeTank(id, skill = 0) {
  return { id, skill, name: skill ? names[id - 1] : "Вы", profile: profiles[id - 1], radius: 20,
    alive: false, respawn: 0, x: CENTER, y: CENTER };
}

function occupied(point, except) {
  return tanks.some(t => t !== except && t.alive && overlap(t, point)) ||
    targets.some(t => t.alive && overlap(t, point));
}

function spawn(tank) {
  let best;
  let bestDistance = -1;
  for (const point of spawnPoints) {
    if (occupied({ ...point, radius: tank.radius }, tank)) continue;
    const nearest = Math.min(...tanks.filter(t => t !== tank && t.alive).map(t => dist(t, point)));
    if (nearest > bestDistance) {
      best = point;
      bestDistance = nearest;
    }
  }
  if (!best) {
    tank.respawn = time + .25;
    return;
  }
  Object.assign(tank, best, {
    alive: true, hp: 100, score: 0, level: 1, points: 0, build: [0, 0, 0, 0],
    type: 0, kills: 0, born: time, bestPlace: tanks.filter(t => t.alive && t !== tank).length + 1,
    lastHit: -Infinity, shield: time + 2, cooldown: time, gateReady: time,
    angle: Math.atan2(CENTER - best.y, CENTER - best.x), vx: 0, vy: 0, react: time,
    command: { x: 0, y: 0, fire: false }, retreat: false, patrol: null
  });
}

function createTarget(type) {
  const spec = varieties[type];
  for (let attempt = 0; attempt < 20; attempt++) {
    const angle = Math.random() * Math.PI * 2;
    const radial = Math.sqrt(Math.random()) * (CORE_ZONE_RADIUS - spec.radius);
    const x = type === 2 ? CENTER + Math.cos(angle) * radial : spec.radius + Math.random() * (SIZE - 2 * spec.radius);
    const y = type === 2 ? CENTER + Math.sin(angle) * radial : spec.radius + Math.random() * (SIZE - 2 * spec.radius);
    const target = { x, y, type, radius: spec.radius };
    if (occupied(target)) continue;
    targets.push({ ...target, id: nextId++, hp: spec.hp, angle, drift: angle, alive: true });
    return true;
  }
  return false;
}

function resetWorld() {
  time = 0;
  tickCount = 0;
  nextId = 12;
  bullets = [];
  replacements = [];
  targets = [];
  player = makeTank(11);
  tanks = [player, ...names.map((_, i) => makeTank(i + 1, 1 + Math.floor(i / 2)))];
  for (const tank of tanks) spawn(tank);
  varieties.forEach(({ count }, type) => {
    for (let i = 0; i < count; i++) {
      if (!createTarget(type)) replacements.push({ type, at: 1 });
    }
  });
}

function sector() {
  const cycle = Math.floor(time / 40);
  const elapsed = time - cycle * 40;
  const active = cycle > 0 && elapsed < 15;
  return { active, index: (cycle + (active ? 3 : 0)) % 4, remaining: (active ? 15 : 40) - elapsed };
}

function quadrant({ x, y }) {
  if (y < CENTER) return x < CENTER ? 0 : 1;
  return x < CENTER ? 3 : 2;
}

function maxHp(tank) { return (tank.type === 4 ? 120 : 100) + 20 * tank.build[0] + (isFinal(tank) ? weaponFor(tank).armor : 0); }

function improve(tank, index) {
  if (!tank.alive || !tank.points || tank.build[index] >= 3) return;
  tank.points--;
  tank.build[index]++;
  if (index === 0) tank.hp += 20;
}

function ranking() {
  return tanks.filter(t => t.alive).sort((a, b) => b.score - a.score || a.id - b.id);
}

function trackPlace() {
  if (!player.alive) return;
  player.bestPlace = Math.min(player.bestPlace, ranking().indexOf(player) + 1);
}

function award(tank, points) {
  tank.score += points;
  while (tank.level < thresholds.length && tank.score >= thresholds[tank.level]) {
    tank.level++;
    tank.points++;
    if (tank.skill) {
      const order = tank.profile === 1 || tank.profile === 3 ? [2, 3, 0] : [1, 2, 0];
      const index = order[(tank.level - 2) % order.length];
      improve(tank, index);
      if (tank.level === 5) tank.type = tank.profile;
    }
  }
  if (tank === player && tank.score > record) {
    record = tank.score;
    try { localStorage.setItem("vector-arena-record", String(record)); } catch {}
  }
}

function hit(target, owner, damage, currentSector) {
  if (!target.alive || !owner.alive || target.shield > time) return;
  target.hp = Math.max(0, target.hp - damage);
  target.lastHit = time;
  if (target.hp > 0) return;
  trackPlace();
  target.alive = false;
  if (target.build) {
    target.respawn = time + 3;
    owner.kills++;
    award(owner, 80 + 20 * target.level);
    if (target === player) show("dead", owner.name);
  } else {
    replacements.push({ type: target.type, at: time + 4 });
    const bonus = currentSector.active && quadrant(target) === currentSector.index ? 1.5 : 1;
    award(owner, Math.ceil(varieties[target.type].reward * bonus));
  }
  trackPlace();
}

function attack(tank, target, phase) {
  const weapon = weaponFor(tank);
  tank.cooldown = time + weapon.interval * (1 - .1 * tank.build[3]);
  tank.shield = time;
  const damage = weapon.damage * (1 + .15 * tank.build[2]);
  if (target) {
    hit(target, tank, damage, phase);
    return;
  }
  for (const offset of weapon.barrels) {
    if (bullets.length >= BULLET_LIMIT) break;
    const angle = tank.angle + offset;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const radius = tank.type === 2 ? 5 : tank.type === 3 ? 2 : 3;
    bullets.push({ x: tank.x, y: tank.y, dx, dy, radius, owner: tank, damage, weapon,
      color: tank === player ? "#a4ffe9" : "#ffbc98", remaining: weapon.life });
  }
}

function entry(x, y, dx, dy, cx, cy, radius) {
  const ox = x - cx, oy = y - cy;
  const c = ox * ox + oy * oy - radius * radius;
  if (c < 0) return 0;
  const a = dx * dx + dy * dy;
  const b = ox * dx + oy * dy;
  if (!a || b >= 0) return Infinity;
  const discriminant = b * b - a * c;
  if (discriminant < 0) return Infinity;
  const root = (-b - Math.sqrt(discriminant)) / a;
  return root >= 0 && root <= 1 ? root : Infinity;
}

function move(tank, command) {
  const speed = (tank.type === 4 ? 318.5 : 210) + 15 * tank.build[1];
  tank.vx = command.x * speed;
  tank.vy = command.y * speed;
  const x = clamp(tank.x + tank.vx * STEP, tank.radius, SIZE - tank.radius);
  const y = clamp(tank.y + tank.vy * STEP, tank.radius, SIZE - tank.radius);
  const gate = tank.gateReady <= time && gates.find(g =>
    dist(g, tank) >= 60 && entry(tank.x, tank.y, x - tank.x, y - tank.y, g.x, g.y, 60) !== Infinity);
  tank.x = x;
  tank.y = y;
  if (!gate) return;
  const exit = gates[gate.pair];
  const distance = 62 + tank.radius;
  const point = { x: exit.x + command.x * distance, y: exit.y + command.y * distance, radius: tank.radius };
  if (occupied(point, tank)) return;
  Object.assign(tank, point, { gateReady: time + 3, react: time });
}

function avoidance(tank) {
  let threat;
  let nearest = Infinity;
  for (const bullet of bullets) {
    if (!bullet.owner.alive || bullet.owner === tank) continue;
    const distance = dist(bullet, tank);
    if (distance >= nearest || distance > bullet.weapon.speed * .35 + 100) continue;
    const horizon = Math.min(.35, bullet.remaining);
    if (entry(bullet.x, bullet.y, (bullet.dx * bullet.weapon.speed - tank.vx) * horizon,
      (bullet.dy * bullet.weapon.speed - tank.vy) * horizon, tank.x, tank.y, tank.radius + bullet.radius + 5) === Infinity) continue;
    threat = bullet;
    nearest = distance;
  }
  if (!threat) return null;
  const x = -threat.dy, y = threat.dx;
  const direction = (tank.x - threat.x) * x + (tank.y - threat.y) * y >= 0 ? 1 : -1;
  for (const sign of [direction, -direction]) {
    const nx = tank.x + x * sign * 75, ny = tank.y + y * sign * 75;
    if (nx > tank.radius && ny > tank.radius && nx < SIZE - tank.radius && ny < SIZE - tank.radius) {
      return { x: x * sign, y: y * sign };
    }
  }
  return null;
}

function botCommand(tank, phase) {
  if (time < tank.react) return tank.command;
  const skill = tank.skill;
  tank.react = time + [.65, .42, .27, .16, .095][skill - 1];
  const weapon = weaponFor(tank);
  const visible = tanks.filter(t => t !== tank && t.alive && dist(t, tank) <= 650);
  const combatRadius = [180, 360, tank.level < 3 ? 220 : 650, 650, 650][skill - 1];
  const attackable = visible.filter(t => t.shield <= time && dist(t, tank) <= combatRadius);
  const effectiveRange = tank.type === 4 ? 75 : weapon.speed * weapon.life;
  function priority(target) {
    const distance = dist(tank, target);
    if (skill === 4) return target.hp / maxHp(target) * 650 + distance * .25;
    if (skill === 5) {
      const shots = Math.ceil(target.hp / (weapon.damage * (1 + .15 * tank.build[2])));
      return (distance > effectiveRange ? 2000 : 0) + shots * 80 + distance * .25;
    }
    return distance;
  }
  attackable.sort((a, b) => priority(a) - priority(b) || a.id - b.id);
  const enemy = attackable[0];
  const health = tank.hp / maxHp(tank);
  const retreatAt = [0, 0, .30, .35, .45][skill - 1];
  tank.retreat = visible.length > 0 && (tank.retreat ? health < .7 : health < retreatAt);
  const danger = visible.reduce((closest, t) => !closest || dist(t, tank) < dist(closest, tank) ? t : closest, null);
  let target = tank.retreat ? danger : enemy;
  if (!target) {
    let bestDistance = Infinity;
    for (const item of targets) {
      if (!item.alive) continue;
      const distance = dist(tank, item);
      if (distance > 550) continue;
      const weighted = phase.active && quadrant(item) === phase.index ? distance * .8 : distance;
      if (weighted < bestDistance) {
        bestDistance = weighted;
        target = item;
      }
    }
  }
  if (!target) {
    if (!tank.patrol || dist(tank, tank.patrol) < 70) {
      tank.patrol = { x: 120 + Math.random() * (SIZE - 240), y: 120 + Math.random() * (SIZE - 240) };
    }
    target = tank.patrol;
  }
  const dx = target.x - tank.x, dy = target.y - tank.y;
  const distance = Math.hypot(dx, dy);
  const direction = unit(dx, dy);
  const lead = target.build && skill >= 4 ? distance / (weapon.speed || 950) * (skill === 4 ? .5 : 1) : 0;
  const error = target.build ? (Math.random() * 2 - 1) * [20, 13, 8, 5, 3][skill - 1] * Math.PI / 180 : 0;
  const angle = Math.atan2(dy + (target.vy || 0) * lead, dx + (target.vx || 0) * lead) + error;
  let forward = 1, side = 0;
  if (tank.retreat) {
    forward = -1;
    side = skill >= 4 ? .45 : 0;
    // Slide along the boundary if retreat would otherwise pin the bot.
    if (tank.x + direction.x * forward * 110 < 40 || tank.x + direction.x * forward * 110 > SIZE - 40 ||
        tank.y + direction.y * forward * 110 < 40 || tank.y + direction.y * forward * 110 > SIZE - 40) side = 1;
  } else if (tank.type !== 4 && target.build && skill > 1) {
    const desired = Math.min(skill === 2 ? 240 : weapon.range, effectiveRange - 70);
    forward = distance > desired + 40 ? 1 : distance < desired - 40 ? -1 : 0;
    side = skill >= 4 ? .85 : skill === 2 ? .4 : 0;
  } else if (tank.type !== 4 && target.alive && !target.build && distance < 145) {
    forward = 0;
  }
  side *= Math.sin(time * .65 + tank.id) >= 0 ? 1 : -1;
  const motion = (skill === 5 && avoidance(tank)) ||
    unit(direction.x * forward - direction.y * side, direction.y * forward + direction.x * side);
  tank.command = { ...motion, angle, fire: target.alive && distance <= effectiveRange };
  return tank.command;
}

function playerCommand() {
  const axis = (...codes) => Number(codes.some(code => keys.has(code)));
  return {
    ...unit(axis("KeyD", "ArrowRight") - axis("KeyA", "ArrowLeft"),
      axis("KeyS", "ArrowDown") - axis("KeyW", "ArrowUp")),
    angle: mouse.positioned ? Math.atan2(camera.y + (mouse.y - height / 2) / scale - player.y,
      camera.x + (mouse.x - width / 2) / scale - player.x) : player.angle,
    fire: mouse.firing
  };
}

function separate(a, b) {
  const distance = dist(a, b);
  const depth = a.radius + b.radius - distance;
  if (depth <= 0) return;
  const direction = distance ? unit(a.x - b.x, a.y - b.y) : { x: -1, y: 0 };
  const share = b.build ? .5 : 1;
  a.x = clamp(a.x + direction.x * depth * share, a.radius, SIZE - a.radius);
  a.y = clamp(a.y + direction.y * depth * share, a.radius, SIZE - a.radius);
  if (b.build) {
    b.x = clamp(b.x - direction.x * depth * .5, b.radius, SIZE - b.radius);
    b.y = clamp(b.y - direction.y * depth * .5, b.radius, SIZE - b.radius);
  }
}

function tick() {
  time = ++tickCount * STEP;
  const phase = sector();
  for (const tank of tanks) {
    if (!tank.alive && tank.respawn <= time) spawn(tank);
    if (!tank.alive) continue;
    if (time - tank.lastHit >= 5) {
      const regeneration = tank.type === 4 ? 14 : 7;
      tank.hp = Math.min(maxHp(tank), tank.hp + regeneration * STEP);
    }
    const command = tank.skill ? botCommand(tank, phase) : playerCommand();
    move(tank, command);
    tank.angle = command.angle;
    if (tank.type !== 4 && command.fire && tank.cooldown <= time) attack(tank);
  }
  for (const target of targets) {
    target.angle += STEP * .13;
    const x = target.x + Math.cos(target.drift) * STEP * 4;
    const y = target.y + Math.sin(target.drift) * STEP * 4;
    if (x < target.radius || y < target.radius || x > SIZE - target.radius || y > SIZE - target.radius ||
        (target.type === 2 && Math.hypot(x - CENTER, y - CENTER) > CORE_ZONE_RADIUS - target.radius)) target.drift += Math.PI;
    else {
      target.x = x;
      target.y = y;
    }
  }
  const bodies = [...tanks, ...targets];
  for (const tank of tanks) {
    if (!tank.alive || tank.type !== 4 || tank.cooldown > time) continue;
    const contacts = bodies.filter(item => item !== tank && item.alive && !(item.shield > time) && overlap(item, tank));
    contacts.sort((a, b) => dist(tank, a) - dist(tank, b) || a.id - b.id);
    if (contacts.length) attack(tank, contacts[0], phase);
    if (state !== "playing") break;
  }
  if (state === "playing") {
    tanks.forEach((tank, i) => {
      if (!tank.alive) return;
      for (let j = i + 1; j < bodies.length; j++) if (bodies[j].alive) separate(tank, bodies[j]);
    });
    for (const bullet of bullets) {
      if (!bullet.owner.alive) continue;
      const travel = Math.min(STEP, bullet.remaining) * bullet.weapon.speed;
      const dx = travel * bullet.dx, dy = travel * bullet.dy;
      let first, at = Math.min(
        dx > 0 ? (SIZE - bullet.x) / dx : dx < 0 ? -bullet.x / dx : Infinity,
        dy > 0 ? (SIZE - bullet.y) / dy : dy < 0 ? -bullet.y / dy : Infinity
      );
      for (const body of bodies) {
        if (!body.alive || body === bullet.owner || body.shield > time) continue;
        const fraction = entry(bullet.x, bullet.y, dx, dy, body.x, body.y, body.radius + bullet.radius);
        if (fraction < at || (fraction === at && first && body.id < first.id)) {
          first = body;
          at = fraction;
        }
      }
      bullet.remaining -= STEP;
      if (first) hit(first, bullet.owner, bullet.damage, phase);
      if (at <= 1) bullet.remaining = 0;
      bullet.x += dx;
      bullet.y += dy;
      if (state !== "playing") break;
    }
  }
  bullets = bullets.filter(b => b.owner.alive && b.remaining > 0);
  targets = targets.filter(t => t.alive);
  if (state !== "playing") return;
  replacements = replacements.filter(item => {
    if (item.at > time) return true;
    if (createTarget(item.type)) return false;
    item.at = time + 1;
    return true;
  });
  trackPlace();
}

function polygon(points) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
}

function circle(x, y, radius) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
}

function drawTarget(target) {
  const spec = varieties[target.type];
  ctx.save();
  ctx.translate(target.x, target.y);
  ctx.rotate(target.angle);
  ctx.strokeStyle = time - target.lastHit < .1 ? "#fff" : spec.color;
  ctx.fillStyle = spec.color + "44";
  ctx.lineWidth = 2;
  if (target.type === 0) polygon([[0, -11], [10, 0], [0, 11], [-10, 0]]);
  else if (target.type === 1) polygon([[-17, 0], [-9, -11], [9, -11], [17, 0], [9, 11], [-9, 11]]);
  else circle(0, 0, 19);
  ctx.fill();
  ctx.stroke();
  if (target.type === 2) {
    circle(0, 0, 9);
    ctx.stroke();
  }
  ctx.restore();
  if (target.hp < spec.hp) drawHealth(target, spec.hp, spec.color);
}

function drawHealth(body, max, color) {
  ctx.fillStyle = "#0b151a";
  ctx.fillRect(body.x - 19, body.y + body.radius + 5, 38, 4);
  ctx.fillStyle = color;
  ctx.fillRect(body.x - 19, body.y + body.radius + 5, 38 * body.hp / max, 4);
}

function drawTank(tank) {
  const color = tank === player ? "#72ebd1" : "#e2a07b";
  ctx.save();
  ctx.translate(tank.x, tank.y);
  if (tank.shield > time) {
    ctx.strokeStyle = color;
    ctx.setLineDash([3, 5]);
    circle(0, 0, 27);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.rotate(tank.angle);
  ctx.strokeStyle = color;
  ctx.fillStyle = tank === player ? "#285e56" : "#674534";
  ctx.lineWidth = 2;
  const weapon = weaponFor(tank);
  const length = (tank.type === 2 ? 39 : tank.type === 3 ? 31 : 32) + (isFinal(tank) ? 5 : 0);
  const half = tank.type === 1 || tank.type === 3 ? 4 : 6;
  for (const [i, offset] of weapon.barrels.entries()) {
    ctx.save();
    ctx.translate(0, tank.type === 1 ? (i - (weapon.barrels.length - 1) / 2) * 10 : 0);
    ctx.rotate(offset);
    ctx.fillRect(6, -half, length - 6, half * 2);
    ctx.strokeRect(6, -half, length - 6, half * 2);
    ctx.restore();
  }
  if (tank.type === 4) polygon([[23, 0], [10, 19], [-13, 16], [-19, 0], [-13, -16], [10, -19]]);
  else if (tank.type === 3) polygon([[19, 0], [12, 19], [-13, 19], [-21, 0], [-13, -19], [12, -19]]);
  else if (tank.type === 2) polygon([[19, 0], [0, 21], [-19, 10], [-19, -10], [0, -21]]);
  else if (tank.type === 1) polygon([[16, -16], [16, 16], [-11, 19], [-20, 7], [-20, -7], [-11, -19]]);
  else circle(0, 0, 20);
  if (time - tank.lastHit < .1) ctx.fillStyle = "#fcf4e4";
  ctx.fill();
  ctx.stroke();
  if (isFinal(tank)) {
    ctx.strokeStyle = "#ffda8a";
    ctx.lineWidth = 2;
    polygon([[0, -25], [11, -23], [17, -15], [12, -13], [0, -19], [-12, -13], [-17, -15], [-11, -23]]);
    ctx.stroke();
    ctx.scale(1, -1);
    ctx.stroke();
  }
  circle(0, 0, 6);
  ctx.stroke();
  ctx.restore();
  if (tank !== player) {
    ctx.font = "650 9px Exo 2, Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd1b6";
    ctx.fillText(tank.name, tank.x, tank.y - 32);
  }
  drawHealth(tank, maxHp(tank), color);
}

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  pixelRatio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  scale = clamp(Math.min(width / 1050, height / 720), .5, 1.15);
  updateCamera();
}

function updateCamera() {
  if (!player.alive) return;
  const halfWidth = Math.min(CENTER, width / scale / 2);
  const halfHeight = Math.min(CENTER, height / scale / 2);
  camera.x = clamp(player.x, halfWidth, SIZE - halfWidth);
  camera.y = clamp(player.y, halfHeight, SIZE - halfHeight);
}

function draw() {
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.fillStyle = "#0a1216";
  ctx.fillRect(0, 0, width, height);
  ctx.translate(width / 2, height / 2);
  ctx.scale(scale, scale);
  ctx.translate(-camera.x, -camera.y);
  ctx.fillStyle = "#10191e";
  ctx.fillRect(0, 0, SIZE, SIZE);
  const phase = sector();
  const x = phase.index === 1 || phase.index === 2 ? CENTER : 0;
  const y = phase.index >= 2 ? CENTER : 0;
  if (phase.active) {
    ctx.fillStyle = "#d1ba5522";
    ctx.fillRect(x, y, CENTER, CENTER);
  }
  ctx.strokeStyle = "#ddc878aa";
  ctx.setLineDash([12, 8]);
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, CENTER, CENTER);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "#48656d66";
  ctx.setLineDash([2, 8]);
  ctx.beginPath();
  for (let n = 100; n < SIZE; n += 100) {
    ctx.moveTo(n, 0); ctx.lineTo(n, SIZE);
    ctx.moveTo(0, n); ctx.lineTo(SIZE, n);
  }
  ctx.stroke();
  ctx.setLineDash([10, 9]);
  ctx.strokeStyle = "#67878d";
  circle(CENTER, CENTER, CORE_ZONE_RADIUS);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#54717b";
  ctx.strokeRect(0, 0, SIZE, SIZE);
  ctx.beginPath();
  ctx.moveTo(CENTER - 30, CENTER); ctx.lineTo(CENTER + 30, CENTER);
  ctx.moveTo(CENTER, CENTER - 30); ctx.lineTo(CENTER, CENTER + 30);
  ctx.stroke();
  for (const gate of gates) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = gate.color;
    ctx.fillStyle = gate.color + "16";
    circle(gate.x, gate.y, 60);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = gate.color;
    ctx.font = "36px Segoe UI Symbol, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(gate.symbol, gate.x, gate.y);
    ctx.textBaseline = "alphabetic";
  }
  for (const target of targets) drawTarget(target);
  for (const bullet of bullets) {
    ctx.lineCap = "round";
    ctx.strokeStyle = bullet.color;
    ctx.lineWidth = bullet.radius * 3;
    const tail = bullet.radius * (bullet.weapon.speed === weapons[2].speed ? 8 : 3.8);
    ctx.beginPath();
    ctx.moveTo(bullet.x - bullet.dx * tail, bullet.y - bullet.dy * tail);
    ctx.lineTo(bullet.x, bullet.y);
    ctx.stroke();
  }
  ctx.lineCap = "butt";
  for (const tank of tanks) if (tank.alive) drawTank(tank);
}

const upgradeButtons = upgrades.map((name, i) => {
  const button = document.createElement("button");
  button.innerHTML = "<kbd>" + (i + 1) + "</kbd> " + name + "<b></b>";
  button.addEventListener("click", () => { if (state === "playing") improve(player, i); });
  el("upgrades").append(button);
  return button;
});
weapons.slice(1).forEach((weapon, i) => {
  const button = document.createElement("button");
  button.innerHTML = weapon.name + "<small>" + weapon.detail + "</small>";
  button.addEventListener("click", () => {
    if (state === "playing" && player.alive && player.level >= 5 && player.type === 0) {
      player.type = i + 1;
      el("classes").hidden = true;
    }
  });
  el("choices").append(button);
});
const leaderRows = Array.from({ length: 5 }, (_, i) => {
  const row = document.createElement("li");
  row.innerHTML = "<span>" + (i + 1) + "</span><span></span><strong></strong>";
  el("leaders").append(row);
  return row;
});

function updateHud() {
  const phase = sector();
  const directions = ["Северо-запад", "Северо-восток", "Юго-восток", "Юго-запад"];
  el("sector").textContent = directions[phase.index] + (phase.active ? " ×1,5 · " : " через ") + Math.ceil(phase.remaining) + " с";
  el("machine").textContent = weaponFor(player)?.name || "Возрождение";
  el("machine").classList.toggle("final", isFinal(player));
  if (!player.build) return;
  el("points").textContent = player.points + " очк.";
  el("classes").hidden = !player.alive || player.level < 5 || player.type !== 0;
  upgradeButtons.forEach((button, i) => {
    button.disabled = !player.alive || !player.points || player.build[i] === 3;
    button.lastElementChild.textContent = "●".repeat(player.build[i]) + "○".repeat(3 - player.build[i]);
  });
  const order = ranking();
  leaderRows.forEach((row, i) => {
    const tank = order[i];
    row.hidden = !tank;
    if (!tank) return;
    row.classList.toggle("you", tank === player);
    row.children[1].textContent = tank.name;
    row.children[2].textContent = tank.score;
  });
  el("place").textContent = player.alive ? "Ваше место " + (order.indexOf(player) + 1) + " из " + order.length : "Вы выбыли";
  el("hp").textContent = Math.ceil(player.hp) + " / " + maxHp(player) + " HP";
  el("hpBar").style.width = 100 * player.hp / maxHp(player) + "%";
  el("level").textContent = "Уровень " + player.level + (isFinal(player) ? " · финальная форма" : "");
  el("score").textContent = player.score + " очк.";
  const base = thresholds[player.level - 1], next = thresholds[player.level];
  el("xpBar").style.width = (next ? 100 * (player.score - base) / (next - base) : 100) + "%";
}

function clearInput() {
  keys.clear();
  mouse.firing = false;
}

function show(next, killer) {
  state = next;
  clearInput();
  el("hud").hidden = next === "start";
  el("hud").inert = next !== "playing";
  el("overlay").hidden = next === "playing";
  el("results").hidden = next !== "dead";
  el("fresh").hidden = next !== "dead";
  el("overlay").dataset.state = next;
  el("subtitle").hidden = next === "start";
  el("controls").hidden = next !== "paused";
  if (next === "playing") {
    canvas.focus();
    updateHud();
    return;
  }
  el("title").textContent = { start: "Vector Arena", paused: "Пауза", dead: "Машина уничтожена" }[next];
  el("subtitle").textContent = next === "dead" ? "Добил " + killer :
    next === "paused" ? "Арена заморожена" : "";
  el("primary").textContent = { start: "В бой", paused: "Продолжить", dead: "Снова в бой" }[next];
  if (next === "dead") {
    const seconds = Math.floor(time - player.born);
    const duration = Math.floor(seconds / 60) + " мин " + seconds % 60 + " с";
    const results = [["Счёт", player.score], ["Уровень", player.level], ["Убийства", player.kills],
      ["Время жизни", duration], ["Лучшее место", player.bestPlace], ["Личный рекорд", record]];
    el("results").innerHTML = results.map(([label, value]) => "<dt>" + label + "</dt><dd>" + value + "</dd>").join("");
    updateHud();
  }
  el("primary").focus({ preventScroll: true });
}

el("primary").addEventListener("click", () => {
  if (state === "dead") {
    spawn(player);
    updateCamera();
  }
  show("playing");
});
el("fresh").addEventListener("click", () => {
  resetWorld();
  updateCamera();
  show("playing");
});
el("pause").addEventListener("click", () => show("paused"));
const movementKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
window.addEventListener("keydown", event => {
  if (event.code === "Escape" && !event.repeat) {
    if (state === "playing") show("paused");
    else if (state === "paused" && !document.hidden && document.hasFocus()) show("playing");
  }
  if (state !== "playing") return;
  if (movementKeys.has(event.code)) {
    event.preventDefault();
    keys.add(event.code);
  }
  if (!event.repeat && /^Digit[1-4]$/.test(event.code)) improve(player, Number(event.code.at(-1)) - 1);
});
window.addEventListener("keyup", event => keys.delete(event.code));
window.addEventListener("pointermove", event => {
  Object.assign(mouse, { x: event.clientX, y: event.clientY, positioned: true });
});
canvas.addEventListener("pointerdown", event => {
  if (state !== "playing" || event.button !== 0 || event.pointerType === "touch") return;
  Object.assign(mouse, { x: event.clientX, y: event.clientY, positioned: true, firing: true });
});
window.addEventListener("pointerup", event => { if (event.button === 0) mouse.firing = false; });
window.addEventListener("pointercancel", () => { mouse.firing = false; });
function pauseOnBlur() {
  clearInput();
  if (state === "playing") show("paused");
}
window.addEventListener("blur", pauseOnBlur);
document.addEventListener("visibilitychange", () => { if (document.hidden) pauseOnBlur(); });
window.addEventListener("resize", resize);

let previous, elapsed = 0, hudTime = 0;
function frame(now) {
  if (state === "playing") {
    elapsed += Math.min(.1, (now - (previous ?? now)) / 1000);
    while (elapsed >= STEP && state === "playing") {
      updateCamera();
      tick();
      elapsed -= STEP;
    }
    updateCamera();
    if (now - hudTime >= 80) {
      updateHud();
      hudTime = now;
    }
  } else elapsed = 0;
  previous = now;
  draw();
  requestAnimationFrame(frame);
}

canvas.tabIndex = -1;
resetWorld();
resize();
camera.x = CENTER;
camera.y = CENTER;
show("start");
requestAnimationFrame(frame);



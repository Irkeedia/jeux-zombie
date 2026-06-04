const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const lc = document.createElement('canvas');
const lctx = lc.getContext('2d');

let W = 0,
  H = 0,
  DPR = 1,
  scale = 1,
  portrait = false;
let selectedMap = 0,
  WORLD,
  OBST,
  BLOOD,
  spawns,
  crate,
  mapFloor,
  startPos,
  mapDark = 0.3,
  mapFauna = false;

const CELL = 30;
let COLS,
  ROWS,
  blocked,
  dist,
  lastPC = -1;

let player,
  zombies,
  shots,
  particles,
  pops,
  bullets,
  rings,
  pickups,
  wave,
  kills,
  ammo,
  pickupTimer = 0;
let state = 'start',
  crateTimer = 0,
  waveSpawnLeft = 0,
  spawnCD = 0,
  intermission = 0;
let camX = 0,
  camY = 0,
  shake = 0,
  flashW = 0;
let BRIGHT = 0.4,
  dashBtn = null,
  bossPending = false;
let gameMode = 'endless',
  exitPt = null,
  score = 0,
  best = 0;

const sticks = { move: null, aim: null };
const touchMap = {};
const keys = {};
let mouse = { x: 0, y: 0, down: false };

function buildWorld() {
  const m = MAPS[selectedMap],
    S = MAP_SCALE;
  WORLD = { w: m.world.w * S, h: m.world.h * S };
  mapFloor = m.floor;
  mapDark = m.dark || 0.3;
  mapFauna = !!m.fauna;
  OBST = m.obst.map((o) => {
    const n = { ...o, x: o.x * S, y: o.y * S, w: o.w * S, h: o.h * S };
    if (o.cr) n.cr = o.cr * S;
    return n;
  });
  spawns = m.spawns.map((s) => ({ x: s.x * S, y: s.y * S }));
  crate = { x: m.crate.x * S, y: m.crate.y * S, s: m.crate.s * S };
  startPos = { x: m.start.x * S, y: m.start.y * S };
  BLOOD = [];
  for (let i = 0; i < 10; i++)
    BLOOD.push([rnd(120, WORLD.w - 120), rnd(120, WORLD.h - 120), rnd(26, 52)]);
}

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  cv.width = W * DPR;
  cv.height = H * DPR;
  cv.style.width = W + 'px';
  cv.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  lc.width = W;
  lc.height = H;
  portrait = H > W;
  document.getElementById('rotate').style.display = portrait && state === 'playing' ? 'flex' : 'none';
  scale = Math.min(Math.max(Math.min(W / 1400, H / 680), 0.45), 1.4);
  dashBtn = { cx: W / 2, cy: H - 58, r: 42 };
}

function buildGrid() {
  COLS = Math.ceil(WORLD.w / CELL);
  ROWS = Math.ceil(WORLD.h / CELL);
  blocked = new Uint8Array(COLS * ROWS);
  dist = new Int32Array(COLS * ROWS);
  const PAD = 26;
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const x = c * CELL,
        y = r * CELL;
      let b = 0;
      for (const o of OBST) {
        if (x < o.x + o.w + PAD && x + CELL > o.x - PAD && y < o.y + o.h + PAD && y + CELL > o.y - PAD) {
          b = 1;
          break;
        }
      }
      blocked[r * COLS + c] = b;
    }
}

function cellIdx(x, y) {
  return clamp((y / CELL) | 0, 0, ROWS - 1) * COLS + clamp((x / CELL) | 0, 0, COLS - 1);
}

function nearestOpen(i) {
  if (!blocked[i]) return i;
  const r0 = (i / COLS) | 0,
    c0 = i % COLS;
  for (let rad = 1; rad < 10; rad++)
    for (let dr = -rad; dr <= rad; dr++)
      for (let dc = -rad; dc <= rad; dc++) {
        if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
        const nc = c0 + dc,
          nr = r0 + dr;
        if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
        const ni = nr * COLS + nc;
        if (!blocked[ni]) return ni;
      }
  return -1;
}

function computeFlow() {
  let start = nearestOpen(cellIdx(player.x, player.y));
  if (start < 0) return;
  if (start === lastPC) return;
  lastPC = start;
  dist.fill(-1);
  dist[start] = 0;
  const q = [start];
  let h = 0;
  while (h < q.length) {
    const i = q[h++],
      r = (i / COLS) | 0,
      c = i % COLS,
      d = dist[i];
    for (const [dc, dr] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nc = c + dc,
        nr = r + dr;
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
      const ni = nr * COLS + nc;
      if (blocked[ni] || dist[ni] >= 0) continue;
      dist[ni] = d + 1;
      q.push(ni);
    }
  }
}

function flowDir(x, y) {
  const c = clamp((x / CELL) | 0, 0, COLS - 1),
    r = clamp((y / CELL) | 0, 0, ROWS - 1);
  let best = 1e9,
    bx = 0,
    by = 0;
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dc && !dr) continue;
      const nc = c + dc,
        nr = r + dr;
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
      const ni = nr * COLS + nc,
        d = dist[ni];
      if (d < 0) continue;
      if (dc && dr && (blocked[r * COLS + nc] || blocked[nr * COLS + c])) continue;
      if (d < best) {
        best = d;
        bx = dc;
        by = dr;
      }
    }
  if (best === 1e9) return null;
  const tx = (c + bx + 0.5) * CELL,
    ty = (r + by + 0.5) * CELL,
    dx = tx - x,
    dy = ty - y,
    m = Math.hypot(dx, dy) || 1;
  return [dx / m, dy / m];
}

function wcap() {
  const c = WEAPONS[player.weapon].cap;
  return c === Infinity ? Infinity : Math.ceil(c * player.ammoMul);
}

function refill() {
  ammo = wcap();
}

function newGame() {
  buildWorld();
  buildGrid();
  lastPC = -1;
  loadBest();
  exitPt = null;
  score = 0;
  bossPending = false;
  player = {
    x: startPos.x,
    y: startPos.y,
    r: 22,
    speed: 218,
    hp: 100,
    maxhp: 100,
    aimAng: -Math.PI / 2,
    muzzle: 0,
    aiming: false,
    weapon: 'laser',
    fireCD: 0,
    dmgMul: 1,
    fireMul: 1,
    ammoMul: 1,
    crateTime: 3,
    dashCDbase: 1.2,
    dashCD: 0,
    dashT: 0,
    invuln: 0,
    dashDX: 0,
    dashDY: 0,
    lifesteal: 0,
  };
  zombies = [];
  shots = [];
  particles = [];
  pops = [];
  bullets = [];
  rings = [];
  pickups = [];
  pickupTimer = 8;
  kills = 0;
  wave = 0;
  crateTimer = 0;
  shake = 0;
  camX = player.x;
  camY = player.y;
  startWave(1);
  state = 'playing';
  document.getElementById('rotate').style.display = portrait ? 'flex' : 'none';
}

function startWave(n) {
  wave = n;
  refill();
  waveSpawnLeft = 6 + (n - 1) * 4;
  spawnCD = 0.6;
  intermission = 1.0;
  flashW = 0.5;
  bossPending = n % 5 === 0;
}

function baseSpeed() {
  return Math.min(66 + wave * 2, 112);
}

function pickType() {
  const r = Math.random();
  if (mapFauna) {
    if (wave >= 8 && r < 0.06) return 'wendigo';
    if (wave >= 4 && r < 0.2) return 'bear';
    if (r < 0.58) return 'wolf';
    return 'ghoul';
  }
  if (wave >= 8 && r < 0.07) return 'titan';
  if (wave >= 5 && r < 0.2) return 'brute';
  if (wave >= 3 && r < 0.2 + Math.min(0.4, (wave - 2) * 0.07)) return 'runner';
  return 'walker';
}

function spawnZombie() {
  const s = spawns[(Math.random() * spawns.length) | 0],
    type = pickType(),
    b = baseSpeed();
  let z;
  if (type === 'titan') z = { r: 54, speed: b * 0.4, hp: 7 + Math.floor(wave / 2), dmg: 50 };
  else if (type === 'wendigo') z = { r: 60, speed: b * 0.44, hp: 9 + Math.floor(wave / 2), dmg: 58 };
  else if (type === 'bear') z = { r: 40, speed: b * 0.6, hp: 5 + Math.floor(wave / 2), dmg: 40 };
  else if (type === 'wolf')
    z = { r: 17, speed: Math.min(b * 1.55, player.speed * 0.9), hp: 1, dmg: 15 };
  else if (type === 'ghoul') z = { r: 20, speed: b, hp: 1 + Math.floor((wave - 1) / 4), dmg: 18 };
  else if (type === 'runner')
    z = { r: 16, speed: Math.min(b * 1.7, player.speed * 0.92), hp: 1, dmg: 12 };
  else if (type === 'brute') z = { r: 34, speed: b * 0.52, hp: 4 + Math.floor(wave / 2), dmg: 34 };
  else z = { r: 20, speed: b, hp: 1 + Math.floor((wave - 1) / 4), dmg: 18 };
  z.x = s.x + rnd(-22, 22);
  z.y = s.y + rnd(-22, 22);
  z.maxhp = z.hp;
  z.type = type;
  z.wob = rnd(0, 6.28);
  z.hit = 0;
  z.ang = 0;
  z.sz = rnd(0.92, 1.1);
  zombies.push(z);
}

function spawnBoss() {
  const fauna = mapFauna,
    type = fauna ? 'wendigo' : 'titan',
    b = baseSpeed(),
    s = spawns[(Math.random() * spawns.length) | 0],
    hp = ((fauna ? 9 : 7) + Math.floor(wave / 2)) * 4 + wave;
  zombies.push({
    x: s.x,
    y: s.y,
    r: 84,
    speed: b * 0.42,
    hp,
    maxhp: hp,
    dmg: 60,
    type,
    boss: true,
    wob: 0,
    hit: 0,
    ang: 0,
    sz: 1.5,
  });
  sfx('boss');
  shake = Math.min(shake + 10, 14);
}

function resolveX(e, dx) {
  for (const o of OBST)
    if (e.x + e.r > o.x && e.x - e.r < o.x + o.w && e.y + e.r > o.y && e.y - e.r < o.y + o.h)
      e.x = dx > 0 ? o.x - e.r : o.x + o.w + e.r;
  e.x = clamp(e.x, e.r, WORLD.w - e.r);
}

function resolveY(e, dy) {
  for (const o of OBST)
    if (e.x + e.r > o.x && e.x - e.r < o.x + o.w && e.y + e.r > o.y && e.y - e.r < o.y + o.h)
      e.y = dy > 0 ? o.y - e.r : o.y + o.h + e.r;
  e.y = clamp(e.y, e.r, WORLD.h - e.r);
}

function moveEnt(e, dx, dy) {
  e.x += dx;
  resolveX(e, dx);
  e.y += dy;
  resolveY(e, dy);
}

function rayObstacleDist(px, py, dx, dy) {
  let best = 1e9;
  for (const o of OBST) {
    let tmin = 0,
      tmax = 1e9,
      ok = true;
    for (const a of [0, 1]) {
      const v = a ? py : px,
        d = a ? dy : dx,
        lo = a ? o.y : o.x,
        hi = a ? o.y + o.h : o.x + o.w;
      if (Math.abs(d) < 1e-6) {
        if (v < lo || v > hi) {
          ok = false;
          break;
        }
      } else {
        let t1 = (lo - v) / d,
          t2 = (hi - v) / d;
        if (t1 > t2) {
          const t = t1;
          t1 = t2;
          t2 = t;
        }
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) {
          ok = false;
          break;
        }
      }
    }
    if (ok && tmin > 0 && tmin < best) best = tmin;
  }
  return best;
}

function setStick(k, id, x, y) {
  sticks[k] = { id, bx: x, by: y, dx: 0, dy: 0, mag: 0 };
  touchMap[id] = k;
}

function updStick(k, x, y) {
  const s = sticks[k];
  if (!s) return;
  let dx = x - s.bx,
    dy = y - s.by;
  const R = 66,
    m = Math.hypot(dx, dy);
  if (m > R) {
    dx = (dx / m) * R;
    dy = (dy / m) * R;
  }
  s.dx = dx / R;
  s.dy = dy / R;
  s.mag = Math.min(m / R, 1);
  if (k === 'aim' && s.mag > 0.2) player.aimAng = Math.atan2(dy, dx);
}

function tStart(e) {
  if (state !== 'playing') return;
  for (const t of e.changedTouches) {
    if (dashBtn && Math.hypot(t.clientX - dashBtn.cx, t.clientY - dashBtn.cy) < dashBtn.r) {
      touchMap[t.identifier] = 'dash';
      doDashTrigger();
      continue;
    }
    const k = t.clientX < W / 2 ? 'aim' : 'move';
    if (!sticks[k]) setStick(k, t.identifier, t.clientX, t.clientY);
  }
}

function tMove(e) {
  for (const t of e.changedTouches) {
    const k = touchMap[t.identifier];
    if (k) updStick(k, t.clientX, t.clientY);
  }
}

function tEnd(e) {
  for (const t of e.changedTouches) {
    const k = touchMap[t.identifier];
    if (!k) continue;
    if (k === 'aim') {
      const s = sticks.aim;
      if (s && s.mag > 0.2 && ammo > 0 && state === 'playing' && WEAPONS[player.weapon].mode === 'release')
        fireWeapon(Math.atan2(s.dy, s.dx));
    }
    sticks[k] = null;
    delete touchMap[t.identifier];
  }
}

function mAng() {
  return Math.atan2((mouse.y - H / 2) / scale + camY - player.y, (mouse.x - W / 2) / scale + camX - player.x);
}

function fireWeapon(ang) {
  if (ammo <= 0) return;
  const px = player.x,
    py = player.y,
    dx = Math.cos(ang),
    dy = Math.sin(ang);
  if (player.weapon === 'laser' || player.weapon === 'sniper') {
    const snipe = player.weapon === 'sniper',
      dmg = (snipe ? 8 : 1) * player.dmgMul,
      L = snipe ? 0.28 : 0.16;
    sfx(snipe ? 'sniper' : 'laser');
    const wall = rayObstacleDist(px, py, dx, dy),
      far = Math.min(wall, Math.max(WORLD.w, WORLD.h) * 1.5);
    shots.push({
      x1: px,
      y1: py,
      x2: px + dx * far,
      y2: py + dy * far,
      life: L,
      max: L,
      w: snipe ? 9 : 5,
      col: snipe ? '140,210,255' : '190,245,255',
    });
    player.muzzle = 0.08;
    shake = Math.min(shake + (snipe ? 7 : 3), 10);
    if (wall < far + 1)
      for (let i = 0; i < 5; i++)
        particles.push({
          x: px + dx * wall,
          y: py + dy * wall,
          vx: rnd(-60, 60),
          vy: rnd(-60, 60),
          life: rnd(0.15, 0.3),
          c: '#cdebff',
        });
    let combo = 0;
    for (const z of zombies) {
      const t = (z.x - px) * dx + (z.y - py) * dy;
      if (t < 0 || t > far) continue;
      const cx = px + dx * t,
        cy = py + dy * t;
      if (Math.hypot(z.x - cx, z.y - cy) < LASER_W + z.r) {
        z.hp -= dmg;
        z.hit = 0.12;
        for (let i = 0; i < 4; i++)
          particles.push({
            x: z.x,
            y: z.y,
            vx: rnd(-90, 90),
            vy: rnd(-90, 90),
            life: rnd(0.18, 0.35),
            c: '#7a1224',
          });
        if (z.hp <= 0) combo++;
      }
    }
    if (combo >= 2) pops.push({ x: px, y: py - 34, t: 0, txt: combo + '×' });
    ammo--;
  } else if (player.weapon === 'smg') {
    const a2 = ang + rnd(-0.07, 0.07),
      s = 980;
    sfx('smg');
    bullets.push({
      x: px + Math.cos(a2) * 28,
      y: py + Math.sin(a2) * 28,
      vx: Math.cos(a2) * s,
      vy: Math.sin(a2) * s,
      life: 0.7,
      dmg: 1 * player.dmgMul,
    });
    player.muzzle = 0.05;
    shake = Math.min(shake + 1, 6);
    ammo--;
  } else if (player.weapon === 'bomb') {
    sfx('bombthrow');
    bullets.push({
      x: px + dx * 28,
      y: py + dy * 28,
      vx: dx * 560,
      vy: dy * 560,
      life: 0.5,
      bomb: true,
    });
    player.muzzle = 0.06;
    ammo--;
  }
}

function flameTick(ang, dt) {
  const px = player.x,
    py = player.y,
    dx = Math.cos(ang),
    dy = Math.sin(ang),
    range = 175,
    dps = 10 * player.dmgMul;
  for (const z of zombies) {
    const rx = z.x - px,
      ry = z.y - py,
      d = Math.hypot(rx, ry) || 1;
    if (d > range + z.r) continue;
    if ((rx * dx + ry * dy) / d < 0.6) continue;
    if (rayObstacleDist(px, py, rx / d, ry / d) < d - z.r) continue;
    z.hp -= dps * dt;
    z.hit = 0.08;
  }
  if (Math.random() < 0.25) nz(0.08, 0.05, 1400);
  for (let i = 0; i < 3; i++) {
    const a2 = ang + rnd(-0.5, 0.5);
    particles.push({
      x: px + Math.cos(a2) * rnd(8, 30),
      y: py + Math.sin(a2) * rnd(8, 30),
      vx: Math.cos(a2) * rnd(220, 380),
      vy: Math.sin(a2) * rnd(220, 380),
      life: rnd(0.18, 0.4),
      c: i % 2 ? '#ff7a1c' : '#ffd24a',
    });
  }
  player.muzzle = 0.05;
}

function explode(x, y) {
  sfx('explode');
  vib(60);
  rings.push({ x, y, r: 14, max: 160, life: 0.35 });
  shake = Math.min(shake + 9, 12);
  flashW = 0.5;
  for (let k = 0; k < 26; k++)
    particles.push({
      x,
      y,
      vx: rnd(-260, 260),
      vy: rnd(-260, 260),
      life: rnd(0.3, 0.6),
      c: k % 2 ? '#ff7a1c' : '#ffd24a',
    });
  let combo = 0;
  for (const z of zombies) {
    if (Math.hypot(z.x - x, z.y - y) < 160 + z.r) {
      z.hp -= 100 * player.dmgMul;
      z.hit = 0.12;
      combo++;
    }
  }
  if (combo >= 2) pops.push({ x, y: y - 30, t: 0, txt: combo + '×' });
}

function spawnPickup() {
  for (let tr = 0; tr < 30; tr++) {
    const x = rnd(150, WORLD.w - 150),
      y = rnd(150, WORLD.h - 150);
    let bad = false;
    for (const o of OBST)
      if (x > o.x - 34 && x < o.x + o.w + 34 && y > o.y - 34 && y < o.y + o.h + 34) {
        bad = true;
        break;
      }
    if (bad || Math.hypot(x - player.x, y - player.y) < 220) continue;
    pickups.push({ x, y, w: PICKUP_TYPES[(Math.random() * PICKUP_TYPES.length) | 0], bob: rnd(0, 6.28) });
    return;
  }
}

function swingAxe(ang) {
  const px = player.x,
    py = player.y,
    range = 84,
    dmg = 4 * player.dmgMul,
    c = Math.cos(ang),
    s = Math.sin(ang);
  sfx('axe');
  player.muzzle = 0.1;
  shake = Math.min(shake + 2, 7);
  shots.push({ arc: true, x: px, y: py, ang, life: 0.16, max: 0.16 });
  let combo = 0;
  for (const z of zombies) {
    const rx = z.x - px,
      ry = z.y - py,
      d = Math.hypot(rx, ry) || 1;
    if (d > range + z.r) continue;
    if ((rx * c + ry * s) / d < 0.3) continue;
    z.hp -= dmg;
    z.hit = 0.12;
    z.x += (rx / d) * 12;
    z.y += (ry / d) * 12;
    for (let i = 0; i < 4; i++)
      particles.push({
        x: z.x,
        y: z.y,
        vx: rnd(-100, 100),
        vy: rnd(-100, 100),
        life: rnd(0.15, 0.3),
        c: '#7a1224',
      });
    if (z.hp <= 0) combo++;
  }
  if (combo >= 2) pops.push({ x: px, y: py - 34, t: 0, txt: combo + '×' });
}

function doDashTrigger() {
  if (!player || player.dashCD > 0 || player.dashT > 0) return;
  let dxx = 0,
    dyy = 0;
  const mv = sticks.move;
  if (mv && mv.mag > 0.1) {
    dxx = mv.dx;
    dyy = mv.dy;
  } else {
    dxx = Math.cos(player.aimAng);
    dyy = Math.sin(player.aimAng);
  }
  const m = Math.hypot(dxx, dyy) || 1;
  player.dashDX = dxx / m;
  player.dashDY = dyy / m;
  player.dashT = 0.16;
  player.invuln = 0.26;
  player.dashCD = player.dashCDbase;
  sfx('dash');
  vib(20);
}

function onWaveClear() {
  if (gameMode === 'extraction' && wave >= EXTRACT_WAVE) {
    const s = spawns[0];
    exitPt = { x: s.x, y: s.y };
    return;
  }
  state = 'upgrade';
  buildDraft();
}

function nextWave() {
  state = 'playing';
  startWave(wave + 1);
  sfx('wave');
}

function buildDraft() {
  const pool = UPGRADES.slice(),
    pick = [];
  for (let i = 0; i < 3 && pool.length; i++)
    pick.push(pool.splice((Math.random() * pool.length) | 0, 1)[0]);
  const el = document.getElementById('upChoices');
  el.innerHTML = '';
  pick.forEach((u) => {
    const d = document.createElement('div');
    d.className = 'upcard';
    d.innerHTML = '<div class="un">' + u.n + '</div><div class="ud">' + u.d + '</div>';
    d.onclick = () => {
      u.f();
      sfx('up');
      document.getElementById('upgrade').classList.add('hidden');
      nextWave();
    };
    el.appendChild(d);
  });
  document.getElementById('upWave').textContent = 'MANCHE ' + wave + ' SURVÉCUE';
  document.getElementById('upgrade').classList.remove('hidden');
}

function gameOver() {
  state = 'over';
  if (score > best) best = score;
  saveBest();
  sfx('over');
  vib(120);
  document.getElementById('overStat').textContent = 'MANCHE ' + wave + ' · ' + score + ' PTS';
  document.getElementById('overKills').textContent = kills + ' ÉLIMINATIONS · RECORD ' + best;
  document.getElementById('over').classList.remove('hidden');
  sticks.move = sticks.aim = null;
}

function winGame() {
  state = 'win';
  if (score > best) best = score;
  saveBest();
  document.getElementById('winWave').textContent = 'ÉVADÉ · ' + score + ' PTS · ' + kills + ' ÉLIMINATIONS';
  document.getElementById('win').classList.remove('hidden');
  sticks.move = sticks.aim = null;
  sfx('win');
}

function w2s(x, y) {
  return [(x - camX) * scale + W / 2, (y - camY) * scale + H / 2];
}

function update(dt) {
  if (state !== 'playing' || portrait) {
    shake *= 0.85;
    return;
  }
  let aiming = false;
  const a = sticks.aim;
  if (a && a.mag > 0.2) {
    player.aimAng = Math.atan2(a.dy, a.dx);
    aiming = true;
  } else if (mouse.down) aiming = true;
  player.aiming = aiming;
  player.muzzle = Math.max(0, player.muzzle - dt);
  const wmode = WEAPONS[player.weapon].mode;
  player.fireCD -= dt;
  if (aiming && ammo > 0) {
    if (wmode === 'flame') {
      flameTick(player.aimAng, dt);
      ammo = Math.max(0, ammo - 30 * dt);
    } else if (wmode === 'melee' && player.fireCD <= 0) {
      swingAxe(player.aimAng);
      player.fireCD = 0.38 * player.fireMul;
    } else if (wmode === 'hold' && player.fireCD <= 0) {
      fireWeapon(player.aimAng);
      player.fireCD = WEAPONS[player.weapon].rate * player.fireMul;
    }
  }
  let mx = 0,
    my = 0;
  const mv = sticks.move;
  if (mv) {
    mx = mv.dx * mv.mag;
    my = mv.dy * mv.mag;
  }
  if (keys['w'] || keys['arrowup']) my -= 1;
  if (keys['s'] || keys['arrowdown']) my += 1;
  if (keys['a'] || keys['arrowleft']) mx -= 1;
  if (keys['d'] || keys['arrowright']) mx += 1;
  let mm = Math.hypot(mx, my);
  if (mm > 1) {
    mx /= mm;
    my /= mm;
  }
  player.dashCD = Math.max(0, player.dashCD - dt);
  player.invuln = Math.max(0, player.invuln - dt);
  if (player.dashT > 0) {
    player.dashT -= dt;
    const ds = player.speed * 3.1;
    moveEnt(player, player.dashDX * ds * dt, player.dashDY * ds * dt);
    if (Math.random() < 0.7) particles.push({ x: player.x, y: player.y, vx: 0, vy: 0, life: 0.2, c: '#9fe3c0' });
  } else moveEnt(player, mx * player.speed * dt, my * player.speed * dt);
  const moving = mm > 0.06;
  if (!aiming && moving) player.aimAng = Math.atan2(my, mx);
  if (exitPt && Math.hypot(player.x - exitPt.x, player.y - exitPt.y) < 72) return winGame();
  const onCrate =
    Math.abs(player.x - crate.x) < crate.s / 2 + player.r &&
    Math.abs(player.y - crate.y) < crate.s / 2 + player.r;
  if (onCrate && !moving) {
    crateTimer += dt;
    if (crateTimer >= player.crateTime) {
      refill();
      crateTimer = 0;
      flashW = 0.4;
      sfx('pickup');
    }
  } else crateTimer = 0;
  const halfX = W / 2 / scale,
    halfY = H / 2 / scale;
  camX = WORLD.w > halfX * 2 ? clamp(player.x, halfX, WORLD.w - halfX) : WORLD.w / 2;
  camY = WORLD.h > halfY * 2 ? clamp(player.y, halfY, WORLD.h - halfY) : WORLD.h / 2;
  if (intermission > 0) intermission -= dt;
  else if (waveSpawnLeft > 0) {
    spawnCD -= dt;
    if (spawnCD <= 0) {
      if (bossPending) {
        spawnBoss();
        bossPending = false;
      } else {
        spawnZombie();
        waveSpawnLeft--;
      }
      spawnCD = rnd(0.28, 0.55);
    }
  } else if (zombies.length === 0) onWaveClear();
  computeFlow();
  for (let i = zombies.length - 1; i >= 0; i--) {
    const z = zombies[i];
    if (z.hp <= 0) {
      zombies.splice(i, 1);
      kills++;
      score += COIN[z.type] || 1;
      if (player.lifesteal) player.hp = Math.min(player.maxhp, player.hp + player.lifesteal);
      const n = z.r > 50 ? 30 : z.r > 30 ? 16 : 9;
      if (z.r > 30) {
        shake = Math.min(shake + 6, 10);
        sfx('kill');
      }
      for (let k = 0; k < n; k++)
        particles.push({
          x: z.x,
          y: z.y,
          vx: rnd(-180, 180),
          vy: rnd(-180, 180),
          life: rnd(0.25, 0.6),
          c: k % 2 ? '#7a1224' : '#3a5a3a',
        });
      continue;
    }
    z.hit = Math.max(0, z.hit - dt);
    z.wob += dt * 6;
    let dpx = player.x - z.x,
      dpy = player.y - z.y,
      pd = Math.hypot(dpx, dpy) || 1,
      dxx,
      dyy;
    if (rayObstacleDist(z.x, z.y, dpx / pd, dpy / pd) >= pd - 3) {
      dxx = dpx / pd;
      dyy = dpy / pd;
    } else {
      const dir = flowDir(z.x, z.y);
      if (dir) {
        dxx = dir[0];
        dyy = dir[1];
      } else {
        dxx = dpx / pd;
        dyy = dpy / pd;
      }
    }
    let sx = 0,
      sy = 0;
    for (const o of zombies) {
      if (o === z) continue;
      const ddx = z.x - o.x,
        ddy = z.y - o.y,
        d2 = ddx * ddx + ddy * ddy;
      if (d2 < 1600 && d2 > 0.01) {
        const d = Math.sqrt(d2);
        sx += (ddx / d) * (1 - d / 40);
        sy += (ddy / d) * (1 - d / 40);
      }
    }
    dxx += sx * 0.5;
    dyy += sy * 0.5;
    const ml = Math.hypot(dxx, dyy) || 1;
    dxx /= ml;
    dyy /= ml;
    const ta = Math.atan2(dyy, dxx);
    let da = ((ta - z.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    z.ang += da * Math.min(1, dt * 12);
    const px0 = z.x,
      py0 = z.y;
    moveEnt(z, dxx * z.speed * dt, dyy * z.speed * dt);
    if (pd > 60 && Math.hypot(z.x - px0, z.y - py0) < z.speed * dt * 0.3) {
      const s = z.speed * dt * 0.95,
        bx = z.x,
        by = z.y;
      moveEnt(z, -dyy * s, dxx * s);
      if (Math.hypot(z.x - bx, z.y - by) < s * 0.3) {
        z.x = bx;
        z.y = by;
        moveEnt(z, dyy * s, -dxx * s);
      }
    }
    if (pd < z.r + player.r && player.invuln <= 0) {
      player.hp -= z.dmg * dt;
      shake = Math.min(shake + 5 * dt, 6);
      if (Math.random() < 0.04) {
        sfx('hurt');
        vib(15);
      }
      if (player.hp <= 0) {
        player.hp = 0;
        return gameOver();
      }
    }
  }
  for (let i = shots.length - 1; i >= 0; i--) {
    shots[i].life -= dt;
    if (shots[i].life <= 0) shots.splice(i, 1);
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.92;
    p.vy *= 0.92;
  }
  for (let i = pops.length - 1; i >= 0; i--) {
    pops[i].t += dt;
    pops[i].y -= 32 * dt;
    if (pops[i].t > 0.9) pops.splice(i, 1);
  }
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.life -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    let inWall = false;
    for (const o of OBST) {
      if (b.x > o.x && b.x < o.x + o.w && b.y > o.y && b.y < o.y + o.h) {
        inWall = true;
        break;
      }
    }
    if (b.bomb) {
      let hz = false;
      for (const z of zombies) if (Math.hypot(z.x - b.x, z.y - b.y) < z.r + 10) {
        hz = true;
        break;
      }
      if (inWall || hz || b.life <= 0) {
        explode(b.x, b.y);
        bullets.splice(i, 1);
      }
      continue;
    }
    if (inWall || b.life <= 0) {
      bullets.splice(i, 1);
      continue;
    }
    for (const z of zombies) {
      if (Math.hypot(z.x - b.x, z.y - b.y) < z.r + 5) {
        z.hp -= b.dmg;
        z.hit = 0.1;
        for (let k = 0; k < 3; k++)
          particles.push({
            x: b.x,
            y: b.y,
            vx: rnd(-80, 80),
            vy: rnd(-80, 80),
            life: 0.2,
            c: '#7a1224',
          });
        bullets.splice(i, 1);
        break;
      }
    }
  }
  for (let i = rings.length - 1; i >= 0; i--) {
    const g = rings[i];
    g.life -= dt;
    g.r += (g.max - g.r) * Math.min(1, dt * 9);
    if (g.life <= 0) rings.splice(i, 1);
  }
  pickupTimer -= dt;
  if (pickupTimer <= 0 && pickups.length < 2) {
    spawnPickup();
    pickupTimer = rnd(10, 16);
  }
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i];
    p.bob += dt * 3;
    if (Math.hypot(p.x - player.x, p.y - player.y) < player.r + 24) {
      player.weapon = p.w;
      ammo = wcap();
      flashW = 0.4;
      sfx('pickup');
      vib(20);
      pickups.splice(i, 1);
    }
  }
  shake *= 0.86;
  flashW = Math.max(0, flashW - dt);
}

function initInput() {
  cv.addEventListener('touchstart', (e) => { e.preventDefault(); tStart(e); }, { passive: false });
  cv.addEventListener('touchmove', (e) => { e.preventDefault(); tMove(e); }, { passive: false });
  cv.addEventListener('touchend', (e) => { e.preventDefault(); tEnd(e); }, { passive: false });
  cv.addEventListener('touchcancel', (e) => { e.preventDefault(); tEnd(e); }, { passive: false });
  addEventListener('keydown', (e) => (keys[e.key.toLowerCase()] = true));
  addEventListener('keyup', (e) => (keys[e.key.toLowerCase()] = false));
  addEventListener('keydown', (e) => {
    if (e.key === ' ' && state === 'playing') doDashTrigger();
  });
  cv.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    if (mouse.down && player) player.aimAng = mAng();
  });
  cv.addEventListener('mousedown', () => {
    mouse.down = true;
    if (player) player.aimAng = mAng();
  });
  addEventListener('mouseup', () => {
    if (mouse.down && state === 'playing' && ammo > 0 && WEAPONS[player.weapon].mode === 'release')
      fireWeapon(player.aimAng);
    mouse.down = false;
  });
  addEventListener('resize', resize);
}

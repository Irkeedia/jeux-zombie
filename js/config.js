const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);

function warehouseObst() {
  const o = [],
    cols = [250, 700, 1150, 1600, 2050],
    rows = [250, 700, 1150];
  for (const x of cols) for (const y of rows) o.push({ x, y, w: 150, h: 150, t: 'crateStack' });
  o.push(
    { x: 430, y: 880, w: 64, h: 64, t: 'barrel' },
    { x: 1820, y: 480, w: 64, h: 64, t: 'barrel' },
    { x: 980, y: 1300, w: 64, h: 64, t: 'barrel' },
    { x: 470, y: 430, w: 64, h: 64, t: 'barrel' },
    { x: 1380, y: 1280, w: 64, h: 64, t: 'barrel' },
    { x: 1900, y: 940, w: 64, h: 64, t: 'barrel' },
    { x: 120, y: 1200, w: 150, h: 90, t: 'crateStack' },
    { x: 2000, y: 120, w: 150, h: 90, t: 'crateStack' }
  );
  return o;
}

function forestObst() {
  const o = [],
    Wd = 2200,
    Hd = 1550;
  for (let i = 0; i < 50; i++) {
    const cx = rnd(110, Wd - 110),
      cy = rnd(110, Hd - 110);
    if (Math.hypot(cx - 1100, cy - 1430) < 270) continue;
    if (Math.hypot(cx - 1100, cy - 780) < 250) continue;
    const st = rnd(34, 52);
    o.push({ x: cx - st / 2, y: cy - st / 2, w: st, h: st, t: 'tree', cr: st * rnd(1.7, 2.3) });
  }
  for (let i = 0; i < 7; i++) {
    const x = rnd(220, Wd - 280),
      y = rnd(220, Hd - 220);
    if (Math.hypot(x - 1100, y - 1430) < 280) continue;
    o.push({ x, y, w: rnd(90, 150), h: rnd(42, 64), t: 'log' });
  }
  return o;
}

const MAPS = [
  {
    name: 'LE MANOIR',
    desc: 'Grande demeure, beaucoup de pièces et de meubles. Verrouille les angles.',
    tag: 'VASTE · ÉQUILIBRÉ',
    floor: 'wood',
    dark: 0.3,
    world: { w: 2100, h: 1450 },
    start: { x: 1050, y: 1360 },
    crate: { x: 1050, y: 1170, s: 44 },
    spawns: [
      { x: 1050, y: 30 },
      { x: 30, y: 725 },
      { x: 2070, y: 725 },
      { x: 60, y: 60 },
      { x: 2040, y: 1390 },
      { x: 1050, y: 1420 },
    ],
    obst: [
      { x: 120, y: 140, w: 170, h: 230, t: 'bed' },
      { x: 1810, y: 140, w: 170, h: 230, t: 'bed' },
      { x: 520, y: 260, w: 230, h: 130, t: 'table' },
      { x: 1350, y: 300, w: 230, h: 130, t: 'table' },
      { x: 140, y: 1100, w: 230, h: 85, t: 'sofa' },
      { x: 1730, y: 1080, w: 230, h: 85, t: 'sofa' },
      { x: 1000, y: 120, w: 80, h: 280, t: 'shelf' },
      { x: 1010, y: 1040, w: 80, h: 300, t: 'shelf' },
      { x: 520, y: 820, w: 270, h: 72, t: 'counter' },
      { x: 1320, y: 820, w: 270, h: 72, t: 'counter' },
      { x: 300, y: 560, w: 380, h: 22, t: 'wall' },
      { x: 1450, y: 560, w: 380, h: 22, t: 'wall' },
      { x: 300, y: 920, w: 22, h: 320, t: 'wall' },
      { x: 1790, y: 920, w: 22, h: 320, t: 'wall' },
      { x: 940, y: 640, w: 240, h: 150, t: 'table' },
      { x: 140, y: 430, w: 80, h: 200, t: 'shelf' },
      { x: 1880, y: 430, w: 80, h: 200, t: 'shelf' },
      { x: 760, y: 1120, w: 220, h: 72, t: 'counter' },
      { x: 1280, y: 150, w: 170, h: 110, t: 'sofa' },
    ],
  },
  {
    name: "L'ENTREPÔT",
    desc: 'Hangar ouvert, piles de caisses en grille. Longues lignes de tir.',
    tag: 'OUVERT · RAPIDE',
    floor: 'concrete',
    dark: 0.3,
    world: { w: 2300, h: 1500 },
    start: { x: 925, y: 1380 },
    crate: { x: 1425, y: 925, s: 44 },
    spawns: [
      { x: 40, y: 40 },
      { x: 2260, y: 40 },
      { x: 1150, y: 1470 },
      { x: 40, y: 1460 },
      { x: 2260, y: 1460 },
      { x: 1150, y: 40 },
    ],
    obst: warehouseObst(),
  },
  {
    name: 'LA CABANE',
    desc: 'Refuge plus petit mais dégagé. Peu de couverture, plus nerveux.',
    tag: 'COMPACT · NERVEUX',
    floor: 'wood',
    dark: 0.3,
    world: { w: 1850, h: 1280 },
    start: { x: 925, y: 1180 },
    crate: { x: 925, y: 660, s: 44 },
    spawns: [
      { x: 925, y: 28 },
      { x: 28, y: 640 },
      { x: 1822, y: 640 },
      { x: 60, y: 60 },
      { x: 1790, y: 1220 },
    ],
    obst: [
      { x: 120, y: 130, w: 180, h: 240, t: 'bed' },
      { x: 880, y: 250, w: 240, h: 140, t: 'table' },
      { x: 1480, y: 200, w: 260, h: 90, t: 'sofa' },
      { x: 120, y: 800, w: 80, h: 320, t: 'shelf' },
      { x: 740, y: 900, w: 300, h: 72, t: 'counter' },
      { x: 1440, y: 850, w: 220, h: 140, t: 'table' },
      { x: 500, y: 520, w: 360, h: 22, t: 'wall' },
      { x: 1150, y: 560, w: 22, h: 320, t: 'wall' },
      { x: 1550, y: 520, w: 80, h: 200, t: 'shelf' },
      { x: 300, y: 1050, w: 200, h: 70, t: 'sofa' },
    ],
  },
  {
    name: 'LA FORÊT',
    desc: 'Bois immense et sombre. Des bêtes affamées rôdent entre les arbres. Sortez vivants.',
    tag: 'HORREUR · ANIMAUX',
    floor: 'forest',
    dark: 0.44,
    world: { w: 2200, h: 1550 },
    start: { x: 1100, y: 1430 },
    crate: { x: 1100, y: 780, s: 46 },
    spawns: [
      { x: 1100, y: 30 },
      { x: 30, y: 775 },
      { x: 2170, y: 775 },
      { x: 1100, y: 1520 },
      { x: 60, y: 240 },
      { x: 2140, y: 1310 },
    ],
    obst: forestObst(),
    fauna: true,
  },
];

const LASER_W = 12;
const MAP_SCALE = 1.4;
const EXTRACT_WAVE = 12;

const WEAPONS = {
  laser: { n: 'LASER', mode: 'release', cap: 10, col: '#9fe3c0' },
  smg: { n: 'MITRAILLETTE', mode: 'hold', cap: 80, rate: 0.06, col: '#ffd36b' },
  sniper: { n: 'SNIPER', mode: 'release', cap: 6, col: '#7ad0ff' },
  flamer: { n: 'LANCE-FLAMME', mode: 'flame', cap: 150, col: '#ff7a3c' },
  bomb: { n: 'BOMBES', mode: 'release', cap: 4, col: '#ff5577' },
  axe: { n: 'HACHE', mode: 'melee', cap: Infinity, col: '#d6d6e0' },
};

const PICKUP_TYPES = ['smg', 'sniper', 'flamer', 'bomb', 'axe'];

const COIN = {
  walker: 1,
  ghoul: 1,
  runner: 1,
  wolf: 1,
  brute: 5,
  bear: 5,
  titan: 15,
  wendigo: 15,
};

const UPGRADES = [
  {
    n: '+25 VIE MAX',
    d: 'soigne aussi 25',
    f: () => {
      player.maxhp += 25;
      player.hp = Math.min(player.maxhp, player.hp + 25);
    },
  },
  { n: 'SOIN COMPLET', d: 'récupère toute la vie', f: () => { player.hp = player.maxhp; } },
  { n: '+12% VITESSE', d: 'déplacement', f: () => { player.speed *= 1.12; } },
  { n: '+25% DÉGÂTS', d: 'toutes les armes', f: () => { player.dmgMul *= 1.25; } },
  { n: 'CADENCE +20%', d: 'tir plus rapide', f: () => { player.fireMul *= 0.8; } },
  {
    n: '+40% MUNITIONS',
    d: 'capacité',
    f: () => {
      player.ammoMul *= 1.4;
      refill();
    },
  },
  {
    n: 'RECHARGE RAPIDE',
    d: 'caisse plus vite',
    f: () => { player.crateTime = Math.max(1, player.crateTime - 0.7); },
  },
  { n: 'ESQUIVE +', d: 'cooldown réduit', f: () => { player.dashCDbase *= 0.72; } },
  { n: 'VOL DE VIE', d: '+4 PV par kill', f: () => { player.lifesteal += 4; } },
];

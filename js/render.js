function draw() {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#040406';
  ctx.fillRect(0, 0, W, H);
  if (state === 'start' || !player) return;
  const sx = shake ? rnd(-shake, shake) : 0,
    sy = shake ? rnd(-shake, shake) : 0;
  ctx.save();
  ctx.translate(W / 2 + sx, H / 2 + sy);
  ctx.scale(scale, scale);
  ctx.translate(-camX, -camY);
  drawFloor();
  for (const b of BLOOD) {
    ctx.fillStyle = 'rgba(70,8,14,.55)';
    ctx.beginPath();
    ctx.ellipse(b[0], b[1], b[2], b[2] * 0.7, b[0], 0, 7);
    ctx.fill();
  }
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#2a2016';
  ctx.strokeRect(8, 8, WORLD.w - 16, WORLD.h - 16);
  for (const o of OBST) drawFurniture(o);
  for (const s of spawns) {
    ctx.fillStyle = 'rgba(255,51,85,.10)';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 28, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,51,85,.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 16, 0, 7);
    ctx.stroke();
  }
  drawCrate();
  if (exitPt) {
    const tt = Date.now() / 300;
    ctx.save();
    ctx.translate(exitPt.x, exitPt.y);
    ctx.strokeStyle = '#9fe3c0';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#9fe3c0';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(0, 0, 42 + Math.sin(tt) * 5, 0, 7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, 7);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#9fe3c0';
    ctx.font = '12px "Share Tech Mono"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SORTIE', 0, 0);
    ctx.restore();
  }
  for (const p of pickups) {
    const c = WEAPONS[p.w].col,
      oy = Math.sin(p.bob) * 4;
    ctx.save();
    ctx.translate(p.x, p.y + oy);
    ctx.shadowColor = c;
    ctx.shadowBlur = 16;
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(-16, -16, 32, 32);
    ctx.strokeStyle = c;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-16, -16, 32, 32);
    ctx.shadowBlur = 0;
    ctx.fillStyle = c;
    ctx.font = '700 17px "Chakra Petch"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText({ smg: 'M', sniper: 'S', flamer: 'F', bomb: 'B', axe: 'H' }[p.w], 0, 1);
    ctx.restore();
  }
  for (const sh of shots) {
    const al = clamp(sh.life / sh.max, 0, 1);
    if (sh.arc) {
      ctx.strokeStyle = `rgba(228,228,242,${al})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, 84, sh.ang - 0.7, sh.ang + 0.7);
      ctx.stroke();
      continue;
    }
    ctx.strokeStyle = `rgba(${sh.col},${al})`;
    ctx.lineWidth = sh.w * (0.5 + al * 0.6);
    ctx.shadowColor = `rgba(${sh.col},.9)`;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(sh.x1, sh.y1);
    ctx.lineTo(sh.x2, sh.y2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  for (const b of bullets) {
    if (b.bomb) {
      ctx.fillStyle = '#ff7a1c';
      ctx.shadowColor = '#ff7a1c';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 6, 0, 7);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      ctx.strokeStyle = '#ffe08a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - b.vx * 0.012, b.y - b.vy * 0.012);
      ctx.stroke();
    }
  }
  for (const g of rings) {
    ctx.globalAlpha = clamp(g.life / 0.35, 0, 1);
    ctx.strokeStyle = '#ffae3c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.r, 0, 7);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (state === 'playing' && player.aiming) {
    const dx = Math.cos(player.aimAng),
      dy = Math.sin(player.aimAng),
      px = player.x,
      py = player.y;
    if (player.weapon === 'flamer') {
      const range = 175,
        gg = ctx.createRadialGradient(px, py, 10, px, py, range);
      gg.addColorStop(0, 'rgba(255,140,40,.3)');
      gg.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.arc(px, py, range, player.aimAng - 0.55, player.aimAng + 0.55);
      ctx.closePath();
      ctx.fill();
    } else if (player.weapon === 'axe') {
      ctx.strokeStyle = 'rgba(228,228,242,.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py, 84, player.aimAng - 0.7, player.aimAng + 0.7);
      ctx.stroke();
    } else {
      const wall = rayObstacleDist(px, py, dx, dy);
      let len = Math.min(wall, Math.max(WORLD.w, WORLD.h));
      if (player.weapon === 'smg' || player.weapon === 'bomb') len = Math.min(len, 360);
      ctx.strokeStyle = ammo > 0 ? 'rgba(255,90,90,.7)' : 'rgba(120,120,120,.4)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 7]);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + dx * len, py + dy * len);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const p of particles) {
    ctx.globalAlpha = clamp(p.life * 3, 0, 1);
    ctx.fillStyle = p.c;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
  for (const z of zombies) drawZombie(z);
  if (state !== 'over') drawPlayer();
  ctx.restore();
  drawLight();
  for (const p of pops) {
    const [px, py] = w2s(p.x, p.y);
    ctx.globalAlpha = clamp(1 - p.t / 0.9, 0, 1);
    ctx.fillStyle = '#ffd36b';
    ctx.font = '700 28px "Chakra Petch"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.txt, px, py);
  }
  ctx.globalAlpha = 1;
  if (flashW > 0) {
    ctx.fillStyle = `rgba(150,220,180,${flashW * 0.1})`;
    ctx.fillRect(0, 0, W, H);
  }
  drawHUD();
  drawSticks();
  if (state === 'playing') drawDashBtn();
}

function drawFloor() {
  if (mapFloor === 'concrete') {
    ctx.fillStyle = '#1a1c1f';
    ctx.fillRect(0, 0, WORLD.w, WORLD.h);
    ctx.strokeStyle = 'rgba(70,74,80,.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= WORLD.w; x += 120) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD.h);
    }
    for (let y = 0; y <= WORLD.h; y += 120) {
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD.w, y);
    }
    ctx.stroke();
  } else if (mapFloor === 'forest') {
    ctx.fillStyle = '#0c140c';
    ctx.fillRect(0, 0, WORLD.w, WORLD.h);
    ctx.fillStyle = 'rgba(22,38,20,.5)';
    for (const b of BLOOD) ctx.fillRect(b[0] - b[2], b[1] - b[2], b[2] * 2.2, b[2] * 1.6);
  } else {
    ctx.fillStyle = '#171009';
    ctx.fillRect(0, 0, WORLD.w, WORLD.h);
    ctx.strokeStyle = 'rgba(60,42,24,.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = 0; y <= WORLD.h; y += 26) {
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD.w, y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(40,28,16,.6)';
    ctx.beginPath();
    for (let x = 0; x <= WORLD.w; x += 140) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD.h);
    }
    ctx.stroke();
  }
}

function drawLight() {
  const [px, py] = w2s(player.x, player.y);
  lctx.clearRect(0, 0, W, H);
  lctx.globalCompositeOperation = 'source-over';
  lctx.fillStyle = `rgba(4,5,9,${Math.max(0, mapDark * (1 - BRIGHT * 0.85))})`;
  lctx.fillRect(0, 0, W, H);
  lctx.globalCompositeOperation = 'destination-out';
  const R = Math.min(W, H) * 0.82;
  let g = lctx.createRadialGradient(px, py, 16, px, py, R);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.72, 'rgba(0,0,0,.82)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  lctx.fillStyle = g;
  lctx.beginPath();
  lctx.arc(px, py, R, 0, 7);
  lctx.fill();
  const ca = player.aimAng,
    sp = 0.6,
    len = Math.min(W, H) * 1.4;
  const g2 = lctx.createRadialGradient(px, py, 10, px, py, len);
  g2.addColorStop(0, 'rgba(0,0,0,1)');
  g2.addColorStop(0.7, 'rgba(0,0,0,.85)');
  g2.addColorStop(1, 'rgba(0,0,0,0)');
  lctx.fillStyle = g2;
  lctx.beginPath();
  lctx.moveTo(px, py);
  lctx.arc(px, py, len, ca - sp, ca + sp);
  lctx.closePath();
  lctx.fill();
  lctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(lc, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g3 = ctx.createRadialGradient(px, py, 10, px, py, R * 0.8);
  g3.addColorStop(0, 'rgba(255,210,140,0.07)');
  g3.addColorStop(1, 'rgba(255,210,140,0)');
  ctx.fillStyle = g3;
  ctx.beginPath();
  ctx.arc(px, py, R * 0.8, 0, 7);
  ctx.fill();
  ctx.restore();
}

function drawFurniture(o) {
  const x = o.x,
    y = o.y,
    w = o.w,
    h = o.h;
  if (o.t === 'tree') {
    const cx = o.x + o.w / 2,
      cy = o.y + o.h / 2,
      cr = o.cr || o.w;
    ctx.fillStyle = '#070b06';
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#11200d';
    ctx.beginPath();
    ctx.arc(cx - cr * 0.18, cy - cr * 0.18, cr * 0.66, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#241a10';
    ctx.beginPath();
    ctx.arc(cx, cy, o.w * 0.35, 0, 7);
    ctx.fill();
    return;
  }
  if (o.t === 'log') {
    ctx.fillStyle = '#2a1c10';
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.strokeStyle = '#3d2a18';
    ctx.lineWidth = 2;
    ctx.strokeRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = '#1a1109';
    for (let xx = o.x + 8; xx < o.x + o.w; xx += 14) ctx.fillRect(xx, o.y, 2, o.h);
    return;
  }
  if (o.t === 'wall') {
    ctx.fillStyle = '#2a2016';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,220,160,.06)';
    ctx.fillRect(x, y, w, 3);
    return;
  }
  if (o.t === 'bed') {
    ctx.fillStyle = '#3a2c20';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#5b4636';
    ctx.fillRect(x + 6, y + 40, w - 12, h - 46);
    ctx.fillStyle = '#7d6450';
    ctx.fillRect(x + 8, y + 6, w - 16, 34);
    return;
  }
  if (o.t === 'table') {
    ctx.fillStyle = '#23160c';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#3d2817';
    ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
    ctx.fillStyle = '#1a0f07';
    for (const [dx, dy] of [
      [8, 8],
      [w - 16, 8],
      [8, h - 16],
      [w - 16, h - 16],
    ])
      ctx.fillRect(x + dx, y + dy, 8, 8);
    return;
  }
  if (o.t === 'sofa') {
    ctx.fillStyle = '#2c2236';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#3e3350';
    ctx.fillRect(x + 6, y + 10, w - 12, h - 14);
    ctx.fillStyle = '#4a3e60';
    ctx.fillRect(x + 10, y + 14, (w - 24) / 2, h - 22);
    ctx.fillRect(x + w / 2 + 2, y + 14, (w - 24) / 2, h - 22);
    return;
  }
  if (o.t === 'shelf') {
    ctx.fillStyle = '#241810';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#3a2818';
    for (let yy = y + 10; yy < y + h - 6; yy += 26) ctx.fillRect(x + 4, yy, w - 8, 4);
    return;
  }
  if (o.t === 'counter') {
    ctx.fillStyle = '#1c2a2a';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#2e4444';
    ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    ctx.strokeStyle = '#15201f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 4);
    ctx.lineTo(x + w / 2, y + h - 4);
    ctx.stroke();
    return;
  }
  if (o.t === 'crateStack') {
    ctx.fillStyle = '#3a2a14';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#5a4222';
    ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
    ctx.strokeStyle = '#2a1e0f';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 5);
    ctx.lineTo(x + w - 5, y + h - 5);
    ctx.moveTo(x + w - 5, y + 5);
    ctx.lineTo(x + 5, y + h - 5);
    ctx.stroke();
    return;
  }
  if (o.t === 'barrel') {
    const cx = x + w / 2,
      cy = y + h / 2,
      r = w / 2;
    ctx.fillStyle = '#3a3e2a';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#6a6e4a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 3, 0, 7);
    ctx.arc(cx, cy, r - 9, 0, 7);
    ctx.stroke();
    return;
  }
  ctx.fillStyle = '#2a2016';
  ctx.fillRect(x, y, w, h);
}

function drawCrate() {
  const c = crate,
    t = clamp(crateTimer / 3, 0, 1);
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.fillStyle = '#3b2c10';
  ctx.fillRect(-c.s / 2, -c.s / 2, c.s, c.s);
  ctx.strokeStyle = '#ffb43d';
  ctx.lineWidth = 2.5;
  ctx.shadowColor = 'rgba(255,180,61,.7)';
  ctx.shadowBlur = 12;
  ctx.strokeRect(-c.s / 2, -c.s / 2, c.s, c.s);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,180,61,.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-c.s / 2, -c.s / 2);
  ctx.lineTo(c.s / 2, c.s / 2);
  ctx.moveTo(c.s / 2, -c.s / 2);
  ctx.lineTo(-c.s / 2, c.s / 2);
  ctx.stroke();
  ctx.fillStyle = '#ffb43d';
  ctx.font = '14px "Share Tech Mono"';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AMMO', 0, 0);
  if (t > 0) {
    ctx.strokeStyle = '#9fe3c0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, c.s * 0.85, -Math.PI / 2, -Math.PI / 2 + t * 6.283);
    ctx.stroke();
  }
  ctx.restore();
}

function drawZombie(z) {
  ctx.save();
  ctx.translate(z.x, z.y);
  ctx.scale(z.sz, z.sz);
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  ctx.beginPath();
  ctx.ellipse(0, z.r * 0.7, z.r, z.r * 0.5, 0, 0, 7);
  ctx.fill();
  ctx.rotate(z.ang + Math.PI / 2);
  const f = z.hit > 0,
    r = z.r;
  if (z.type === 'runner') {
    const skin = f ? '#fff' : '#caa',
      dk = f ? '#caa' : '#7a3a3a';
    ctx.strokeStyle = skin;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-8, r + 5);
    ctx.moveTo(4, 0);
    ctx.lineTo(8, r + 5);
    ctx.stroke();
    ctx.fillStyle = dk;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.6, r * 1.15, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, -r * 0.7, r * 0.45, 0, 7);
    ctx.fill();
    ctx.fillStyle = f ? '#000' : '#ff7a3c';
    ctx.shadowColor = '#ff7a3c';
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(-2, -r * 0.75, 1.6, 0, 7);
    ctx.arc(2, -r * 0.75, 1.6, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (z.type === 'brute') {
    const skin = f ? '#fff' : '#6a5240',
      dk = f ? '#bbb' : '#2e2418';
    ctx.fillStyle = dk;
    ctx.beginPath();
    ctx.ellipse(0, 2, r * 1.0, r * 1.15, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#241c12';
    ctx.beginPath();
    ctx.ellipse(0, 4, r * 0.85, r * 0.7, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = skin;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -2);
    ctx.lineTo(-r * 0.95, -r - 4);
    ctx.moveTo(r * 0.6, -2);
    ctx.lineTo(r * 0.95, -r - 4);
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, -r * 0.5, r * 0.42, 0, 7);
    ctx.fill();
    ctx.fillStyle = f ? '#000' : '#ff3c3c';
    ctx.shadowColor = '#ff3c3c';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(-3, -r * 0.55, 2, 0, 7);
    ctx.arc(3, -r * 0.55, 2, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (z.type === 'titan') {
    const skin = f ? '#fff' : '#7a5a86',
      dk = f ? '#ccc' : '#352445';
    ctx.fillStyle = dk;
    ctx.beginPath();
    ctx.ellipse(0, 3, r * 1.05, r * 1.22, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#241733';
    ctx.beginPath();
    ctx.ellipse(0, 7, r * 0.92, r * 0.78, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = f ? '#fff' : '#ff5a9c';
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.25);
    ctx.lineTo(-r * 0.12, r * 0.35);
    ctx.moveTo(r * 0.35, -r * 0.3);
    ctx.lineTo(r * 0.16, r * 0.45);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = skin;
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -3);
    ctx.lineTo(-r * 1.05, -r - 6);
    ctx.moveTo(r * 0.7, -3);
    ctx.lineTo(r * 1.05, -r - 6);
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, -r * 0.45, r * 0.4, 0, 7);
    ctx.fill();
    ctx.fillStyle = f ? '#000' : '#ff3c6c';
    ctx.shadowColor = '#ff3c6c';
    ctx.shadowBlur = 13;
    ctx.beginPath();
    ctx.arc(-4.5, -r * 0.5, 2.4, 0, 7);
    ctx.arc(4.5, -r * 0.5, 2.4, 0, 7);
    ctx.arc(0, -r * 0.63, 2.1, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (z.type === 'wolf') {
    const fur = f ? '#fff' : '#4a4a52',
      dk = f ? '#bbb' : '#2a2a31';
    ctx.fillStyle = dk;
    ctx.beginPath();
    ctx.ellipse(0, 2, r * 0.55, r * 1.1, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = fur;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, -r * 0.3);
    ctx.lineTo(-r * 0.72, -r * 0.1);
    ctx.moveTo(r * 0.4, -r * 0.3);
    ctx.lineTo(r * 0.72, -r * 0.1);
    ctx.moveTo(-r * 0.4, r * 0.45);
    ctx.lineTo(-r * 0.72, r * 0.65);
    ctx.moveTo(r * 0.4, r * 0.45);
    ctx.lineTo(r * 0.72, r * 0.65);
    ctx.stroke();
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.8, r * 0.42, r * 0.5, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = dk;
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, -r * 1.0);
    ctx.lineTo(-r * 0.16, -r * 1.34);
    ctx.lineTo(-r * 0.02, -r * 1.0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(r * 0.3, -r * 1.0);
    ctx.lineTo(r * 0.16, -r * 1.34);
    ctx.lineTo(r * 0.02, -r * 1.0);
    ctx.fill();
    ctx.fillStyle = f ? '#000' : '#ffd23c';
    ctx.shadowColor = '#ffd23c';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(-r * 0.18, -r * 0.85, 1.8, 0, 7);
    ctx.arc(r * 0.18, -r * 0.85, 1.8, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (z.type === 'bear') {
    const fur = f ? '#fff' : '#3a2c22',
      dk = f ? '#bbb' : '#221910';
    ctx.fillStyle = dk;
    ctx.beginPath();
    ctx.ellipse(0, 2, r * 0.95, r * 1.05, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.75, r * 0.82, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = dk;
    ctx.beginPath();
    ctx.arc(-r * 0.55, -r * 0.6, r * 0.2, 0, 7);
    ctx.arc(r * 0.55, -r * 0.6, r * 0.2, 0, 7);
    ctx.fill();
    ctx.strokeStyle = f ? '#000' : '#e8e8e8';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const sxx of [-0.5, -0.2, 0.2, 0.5]) {
      ctx.beginPath();
      ctx.moveTo(r * sxx, -r * 0.78);
      ctx.lineTo(r * sxx, -r - 6);
      ctx.stroke();
    }
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.arc(0, -r * 0.45, r * 0.4, 0, 7);
    ctx.fill();
    ctx.fillStyle = f ? '#000' : '#ff5a3c';
    ctx.shadowColor = '#ff5a3c';
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(-3, -r * 0.5, 2.2, 0, 7);
    ctx.arc(3, -r * 0.5, 2.2, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (z.type === 'wendigo') {
    const skin = f ? '#fff' : '#b9b2a0',
      dk = f ? '#ccc' : '#5f5848';
    ctx.fillStyle = dk;
    ctx.beginPath();
    ctx.ellipse(0, 4, r * 0.48, r * 1.2, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = skin;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.55;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.32, i * 9);
      ctx.lineTo(r * 0.32, i * 9);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = skin;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, -2);
    ctx.lineTo(-r * 0.92, -r - 12);
    ctx.moveTo(r * 0.4, -2);
    ctx.lineTo(r * 0.92, -r - 12);
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, -r * 0.55, r * 0.32, 0, 7);
    ctx.fill();
    ctx.strokeStyle = dk;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.18, -r * 0.8);
    ctx.lineTo(-r * 0.45, -r * 1.28);
    ctx.lineTo(-r * 0.62, -r * 1.12);
    ctx.moveTo(-r * 0.45, -r * 1.28);
    ctx.lineTo(-r * 0.3, -r * 1.45);
    ctx.moveTo(r * 0.18, -r * 0.8);
    ctx.lineTo(r * 0.45, -r * 1.28);
    ctx.lineTo(r * 0.62, -r * 1.12);
    ctx.moveTo(r * 0.45, -r * 1.28);
    ctx.lineTo(r * 0.3, -r * 1.45);
    ctx.stroke();
    ctx.fillStyle = f ? '#000' : '#d8ff3c';
    ctx.shadowColor = '#d8ff3c';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(-4, -r * 0.6, 2.4, 0, 7);
    ctx.arc(4, -r * 0.6, 2.4, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else {
    const skin = f ? '#fff' : '#5c6b4a',
      dk = f ? '#bbb' : '#3a4630';
    ctx.strokeStyle = skin;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(-9, -r - 6);
    ctx.moveTo(6, -4);
    ctx.lineTo(9, -r - 6);
    ctx.stroke();
    ctx.fillStyle = dk;
    ctx.beginPath();
    ctx.ellipse(0, 2, r * 0.85, r * 1.05, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(0, 1, r * 0.62, r * 0.78, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, -r * 0.55, r * 0.5, 0, 7);
    ctx.fill();
    ctx.fillStyle = f ? '#000' : '#ff5a3c';
    ctx.shadowColor = '#ff5a3c';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(-2.5, -r * 0.6, 1.7, 0, 7);
    ctx.arc(2.5, -r * 0.6, 1.7, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  if (z.maxhp > 1) {
    ctx.rotate(-(z.ang + Math.PI / 2));
    if (z.maxhp <= 5) {
      ctx.fillStyle = '#ff3355';
      for (let i = 0; i < z.hp; i++) ctx.fillRect(-z.maxhp * 2.4 + i * 4.8, -r - 12, 3.4, 3);
    } else {
      const bw = r * 1.5,
        bh = 4,
        bx = -bw / 2,
        by = -r - 15;
      ctx.fillStyle = 'rgba(0,0,0,.6)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = '#ff3355';
      ctx.fillRect(bx, by, bw * (z.hp / z.maxhp), bh);
    }
  }
  ctx.restore();
}

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.scale(1.5, 1.5);
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  ctx.beginPath();
  ctx.ellipse(0, 9, 19, 10, 0, 0, 7);
  ctx.fill();
  ctx.rotate(player.aimAng + Math.PI / 2);
  ctx.fillStyle = '#1d2722';
  ctx.fillRect(-9, 4, 7, 14);
  ctx.fillRect(2, 4, 7, 14);
  ctx.fillStyle = '#11160f';
  ctx.fillRect(-9, 15, 7, 4);
  ctx.fillRect(2, 15, 7, 4);
  ctx.fillStyle = '#15110c';
  ctx.fillRect(-3, -6, 6, 10);
  ctx.fillStyle = '#0e0c08';
  ctx.fillRect(-3.5, -36, 7, 30);
  ctx.fillStyle = '#1c1810';
  ctx.fillRect(-6, -20, 5, 9);
  const tg = ctx.createLinearGradient(-12, 0, 12, 0);
  tg.addColorStop(0, '#243a36');
  tg.addColorStop(0.5, '#33514a');
  tg.addColorStop(1, '#243a36');
  ctx.fillStyle = tg;
  rr(-12, -13, 24, 27, 7);
  ctx.fill();
  ctx.fillStyle = '#1b2a27';
  rr(-9, -9, 18, 7, 2);
  ctx.fill();
  ctx.fillStyle = '#16211f';
  ctx.fillRect(-8, 2, 16, 7);
  ctx.fillStyle = '#0f1a18';
  ctx.fillRect(-7, -1, 5, 4);
  ctx.fillRect(2, -1, 5, 4);
  ctx.fillStyle = '#2a423c';
  rr(-13, -12, 26, 8, 4);
  ctx.fill();
  ctx.strokeStyle = '#33514a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -6);
  ctx.lineTo(-1, -22);
  ctx.moveTo(7, -4);
  ctx.lineTo(1, -14);
  ctx.stroke();
  if (player.muzzle > 0) {
    ctx.fillStyle = 'rgba(255,225,140,' + player.muzzle * 11 + ')';
    ctx.beginPath();
    ctx.arc(0, -37, 8, 0, 7);
    ctx.fill();
  }
  const hg = ctx.createRadialGradient(-2, -9, 1, 0, -7, 9);
  hg.addColorStop(0, '#3a4a44');
  hg.addColorStop(1, '#1d2a26');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(0, -7, 8, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#0a0f0d';
  rr(-6, -9, 12, 5, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120,220,180,.5)';
  ctx.fillRect(-5, -8.5, 10, 1.4);
  ctx.restore();
}

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHUD() {
  ctx.textBaseline = 'top';
  ctx.font = '700 18px "Chakra Petch"';
  ctx.fillStyle = '#cfe';
  ctx.textAlign = 'left';
  ctx.fillText('MANCHE ' + wave, 14, 12);
  const bw = 150,
    bh = 10,
    ratio = clamp(player.hp / player.maxhp, 0, 1);
  ctx.fillStyle = 'rgba(255,255,255,.1)';
  ctx.fillRect(14, 38, bw, bh);
  const hpc = ratio > 0.5 ? '#9fe3c0' : ratio > 0.25 ? '#ffb43d' : '#ff3355';
  ctx.fillStyle = hpc;
  ctx.fillRect(14, 38, bw * ratio, bh);
  ctx.strokeStyle = 'rgba(159,227,192,.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(14, 38, bw, bh);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8fb3a3';
  ctx.font = '14px "Share Tech Mono"';
  ctx.fillText(score + ' PTS · ' + zombies.length + ' ☣', W / 2, 14);
  const wd = WEAPONS[player.weapon];
  ctx.textAlign = 'right';
  ctx.font = '700 15px "Chakra Petch"';
  ctx.fillStyle = wd.col;
  ctx.fillText(wd.n, W - 14, 10);
  ctx.font = '700 16px "Chakra Petch"';
  ctx.fillStyle = ammo > 0 ? '#ffb43d' : '#ff3355';
  ctx.fillText('⦿ ' + (wd.cap === Infinity ? '∞' : Math.ceil(ammo) + '/' + wcap()), W - 14, 30);
  if (crateTimer > 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffb43d';
    ctx.font = '13px "Share Tech Mono"';
    ctx.fillText('RECHARGE ' + (player.crateTime - crateTimer).toFixed(1) + 's', W / 2, 36);
  }
  if (exitPt) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9fe3c0';
    ctx.font = '700 22px "Chakra Petch"';
    ctx.fillText('REJOINS LA SORTIE', W / 2, H * 0.4);
  } else if (intermission > 0 && wave > 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#cfe';
    ctx.font = '700 30px "Chakra Petch"';
    ctx.fillText('MANCHE ' + wave, W / 2, H * 0.42);
  }
  const boss = zombies.find((z) => z.boss);
  if (boss) {
    const bbw = Math.min(W * 0.62, 520),
      bx = W / 2 - bbw / 2,
      by = 60;
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.fillRect(bx - 2, by - 2, bbw + 4, 16);
    ctx.fillStyle = '#b06cff';
    ctx.fillRect(bx, by, bbw * clamp(boss.hp / boss.maxhp, 0, 1), 12);
    ctx.strokeStyle = '#d6b3ff';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bbw, 12);
    ctx.fillStyle = '#d6b3ff';
    ctx.font = '11px "Share Tech Mono"';
    ctx.textAlign = 'center';
    ctx.fillText(boss.type === 'wendigo' ? 'WENDIGO' : 'TITAN', W / 2, by + 1);
  }
}

function drawSticks() {
  pod(sticks.aim, '#ff7a7a');
  pod(sticks.move, '#9fe3c0');
}

function pod(s, c) {
  if (!s) return;
  ctx.beginPath();
  ctx.arc(s.bx, s.by, 66, 0, 7);
  ctx.fillStyle = 'rgba(255,255,255,.04)';
  ctx.fill();
  ctx.strokeStyle = c + '40';
  ctx.lineWidth = 2;
  ctx.stroke();
  let kx = s.bx + s.dx * 66,
    ky = s.by + s.dy * 66;
  ctx.beginPath();
  ctx.arc(kx, ky, 28, 0, 7);
  ctx.fillStyle = c + '30';
  ctx.fill();
  ctx.strokeStyle = c + 'cc';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawDashBtn() {
  const b = dashBtn;
  if (!b) return;
  ctx.beginPath();
  ctx.arc(b.cx, b.cy, b.r, 0, 7);
  ctx.fillStyle = 'rgba(159,227,192,.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(159,227,192,.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (player.dashCD > 0) {
    ctx.strokeStyle = '#9fe3c0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(
      b.cx,
      b.cy,
      b.r - 3,
      -Math.PI / 2,
      -Math.PI / 2 + (1 - player.dashCD / player.dashCDbase) * 6.283
    );
    ctx.stroke();
  }
  ctx.fillStyle = player.dashCD > 0 ? 'rgba(159,227,192,.4)' : '#9fe3c0';
  ctx.font = '700 12px "Chakra Petch"';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DASH', b.cx, b.cy);
}

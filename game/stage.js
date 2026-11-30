// Three canvas-drawn stages for Ember Clash v2 — dojo (sunset), rooftop
// (night city) and shrine (frozen). All share the same structure: sky, sun/
// moon, background silhouettes, floor with a centre mark.

export function drawStage(ctx, frame, stageId) {
  const stage = stageId || 'dojo';
  if (stage === 'rooftop') return drawRooftop(ctx, frame);
  if (stage === 'shrine') return drawShrine(ctx, frame);
  return drawDojo(ctx, frame);
}

function drawDojo(ctx, frame) {
  // Sky: deep purple dusk into ember orange at the horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#241047');
  sky.addColorStop(0.45, '#6b2358');
  sky.addColorStop(0.8, '#e2603a');
  sky.addColorStop(1, '#ffc46b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 470);

  // Sun with a slow breathing glow.
  const pulse = 1 + Math.sin(frame / 45) * 0.03;
  const glow = ctx.createRadialGradient(690, 128, 8, 690, 128, 120 * pulse);
  glow.addColorStop(0, 'rgba(255, 214, 130, 0.9)');
  glow.addColorStop(0.4, 'rgba(255, 150, 80, 0.35)');
  glow.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(540, 0, 300, 280);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(690, 128, 46 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 190, 160, 0.25)';
  const cx = (frame * 0.12) % 1100;
  cloud(ctx, cx - 80, 84, 1.1);
  cloud(ctx, cx - 560, 150, 0.8);
  cloud(ctx, cx - 980, 60, 1.3);

  // Far mountains, then nearer hills.
  ctx.fillStyle = '#3a1c52';
  ridge(ctx, 0, 330, [[0, 330], [120, 240], [260, 320], [420, 230], [560, 330], [720, 250], [860, 330], [960, 270], [960, 470], [0, 470]]);
  ctx.fillStyle = '#2a1238';
  ridge(ctx, 0, 380, [[0, 380], [150, 300], [320, 390], [520, 310], [700, 395], [880, 320], [960, 380], [960, 470], [0, 470]]);

  // Torii gate silhouette, centre-back.
  ctx.fillStyle = '#1c0b28';
  ctx.fillRect(420, 300, 120, 12);
  ctx.fillRect(432, 316, 96, 9);
  ctx.fillRect(436, 312, 10, 158);
  ctx.fillRect(514, 312, 10, 158);
  ctx.fillRect(448, 356, 64, 8);

  drawFloor(ctx, '#7a4a26', '#4a2a14', 'rgba(255, 170, 90, 0.10)');
}

function drawRooftop(ctx, frame) {
  // Night city: dark blue sky, moon, skyline silhouettes, neon floor.
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#060a24');
  sky.addColorStop(0.6, '#101c4a');
  sky.addColorStop(1, '#27407a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 470);

  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 173) % 960;
    const sy = (i * 97) % 220;
    ctx.globalAlpha = 0.3 + ((i * 7) % 10) / 16;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Moon.
  const pulse = 1 + Math.sin(frame / 50) * 0.02;
  ctx.fillStyle = '#e8eefc';
  ctx.beginPath();
  ctx.arc(760, 110, 40 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c4cfe8';
  ctx.beginPath();
  ctx.arc(748, 100, 8, 0, Math.PI * 2);
  ctx.arc(772, 122, 6, 0, Math.PI * 2);
  ctx.fill();

  // Skyline silhouettes with lit windows.
  const buildings = [
    [0, 300, 90, 170], [100, 260, 70, 210], [180, 320, 110, 150],
    [300, 240, 80, 230], [390, 300, 90, 170], [490, 270, 70, 200],
    [570, 330, 100, 140], [680, 250, 80, 220], [770, 310, 90, 160],
    [870, 280, 90, 190],
  ];
  ctx.fillStyle = '#0a0f2a';
  for (const [x, top, w, h] of buildings) ctx.fillRect(x, top, w, h);
  ctx.fillStyle = 'rgba(255, 214, 120, 0.85)';
  for (let i = 0; i < buildings.length; i++) {
    const [x, top, w, h] = buildings[i];
    for (let wy = top + 14; wy < 460; wy += 26) {
      for (let wx = x + 10; wx < x + w - 10; wx += 22) {
        if ((wx + wy + i * 13) % 3 === 0) ctx.fillRect(wx, wy, 8, 10);
      }
    }
  }

  // Neon rooftop floor.
  const floor = ctx.createLinearGradient(0, 470, 0, 540);
  floor.addColorStop(0, '#232946');
  floor.addColorStop(1, '#10142a');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 470, 960, 70);
  ctx.strokeStyle = 'rgba(0,229,255,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 472);
  ctx.lineTo(960, 472);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 0, 110, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(480, 472);
  ctx.lineTo(480, 538);
  ctx.stroke();
  ctx.fillStyle = 'rgba(0, 229, 255, 0.08)';
  ctx.fillRect(0, 470, 960, 10);
}

function drawShrine(ctx, frame) {
  // Frozen shrine: pale blue sky, snowfall, ice pillars and a torii.
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#a8c8e8');
  sky.addColorStop(0.6, '#cfe4f4');
  sky.addColorStop(1, '#e8f2fa');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 470);

  // Pale sun behind thin cloud.
  ctx.fillStyle = 'rgba(255, 250, 220, 0.7)';
  ctx.beginPath();
  ctx.arc(240, 110, 38, 0, Math.PI * 2);
  ctx.fill();

  // Snowfall dots, drifting down.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 60; i++) {
    const sx = (i * 137 + frame * 0.3) % 960;
    const sy = (i * 211 + frame * 0.9) % 470;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.5 + (i % 3) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Snowy hills.
  ctx.fillStyle = '#b8d0e8';
  ridge(ctx, 0, 340, [[0, 340], [140, 260], [300, 340], [480, 250], [660, 340], [820, 270], [960, 340], [960, 470], [0, 470]]);
  ctx.fillStyle = '#d6e6f5';
  ridge(ctx, 0, 400, [[0, 400], [160, 330], [360, 405], [560, 335], [760, 405], [960, 350], [960, 470], [0, 470]]);

  // Ice pillars.
  ctx.fillStyle = 'rgba(140, 200, 240, 0.75)';
  for (const [x, h] of [[120, 150], [220, 110], [740, 130], [840, 170]]) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x + 18, 470 - h);
    ctx.lineTo(x + 36, 470);
    ctx.closePath();
    ctx.fill();
  }

  // Snowy torii, centre-back.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(420, 300, 120, 12);
  ctx.fillRect(432, 316, 96, 9);
  ctx.fillRect(436, 312, 10, 158);
  ctx.fillRect(514, 312, 10, 158);
  ctx.fillRect(448, 356, 64, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(420, 298, 120, 5);
  ctx.fillRect(432, 314, 96, 4);

  drawFloor(ctx, '#8fa8c8', '#5a7290', 'rgba(255,255,255,0.25)');
}

function drawFloor(ctx, top, bottom, sheen) {
  const floor = ctx.createLinearGradient(0, 470, 0, 540);
  floor.addColorStop(0, top);
  floor.addColorStop(1, bottom);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 470, 960, 70);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 486; y < 540; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(960, y);
    ctx.stroke();
  }
  // Centre mark.
  ctx.strokeStyle = 'rgba(255, 207, 63, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(480, 472);
  ctx.lineTo(480, 538);
  ctx.stroke();
  // Horizon light on the floor.
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 470, 960, 10);
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 46 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 30 * s, y + 4 * s, 34 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 32 * s, y + 5 * s, 30 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function ridge(ctx, x0, y0, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

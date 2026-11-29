// Sunset dojo stage for Ember Clash — all canvas-drawn, no assets.

export function drawStage(ctx, frame) {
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

  // Wooden dojo floor.
  const floor = ctx.createLinearGradient(0, 470, 0, 540);
  floor.addColorStop(0, '#7a4a26');
  floor.addColorStop(1, '#4a2a14');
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
  // Warm horizon light on the floor.
  ctx.fillStyle = 'rgba(255, 170, 90, 0.10)';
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

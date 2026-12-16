// Shared drawing helpers for Lantern Twins.
//
// Every scene is hand-drawn vector art on a 560x430 design canvas. Scenes
// receive a `variant` flag (0 = the original picture, 1 = its twin) and branch
// on it only at the exact spots listed as differences, so the two panels are
// guaranteed identical everywhere else. Nothing here loads an image or a font:
// gradients, paths and a tiny seeded random generator do all the work.

export const PW = 560; // panel design width
export const PH = 430; // panel design height

/** Deterministic pseudo-random generator so both panels scatter identically. */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Vertical linear gradient filling the whole panel. */
export function skyGrad(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PH);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PW, PH);
}

/** Radial glow disc, used for moons, lamps and lanterns. */
export function glow(ctx, x, y, r, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function rrect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2, cap = 'round') {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** A soft quadratic stroke, for ropes, tails, steam and tentacles. */
export function curve(ctx, x1, y1, cx, cy, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
}

/** Scatter `n` tiny stars in a band; same seed on both panels. */
export function stars(ctx, seed, n, yMax, color = '#ffffff', alpha = 0.85) {
  const r = rng(seed);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = r() * PW;
    const y = r() * yMax;
    const rad = 0.7 + r() * 1.5;
    ctx.globalAlpha = alpha * (0.35 + r() * 0.65);
    circle(ctx, x, y, rad, color);
  }
  ctx.restore();
}

/** One four-point sparkle star. */
export function sparkle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

/** A paper lantern hanging from (x, yTop) on a short string. */
export function lantern(ctx, x, yTop, r, body, rib = 'rgba(90,20,20,0.35)') {
  line(ctx, x, yTop, x, yTop + 10, 'rgba(20,16,30,0.8)', 2);
  const cy = yTop + 10 + r;
  glow(ctx, x, cy, r * 2.6, body, 0.4);
  ellipse(ctx, x, cy, r * 0.82, r, body);
  ctx.save();
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.4;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, cy, Math.abs(r * 0.82 * Math.cos(k * 1.9)) + 1, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  rect(ctx, x - r * 0.34, cy - r - 3, r * 0.68, 5, '#7a4a21');
  rect(ctx, x - r * 0.34, cy + r - 2, r * 0.68, 5, '#7a4a21');
  line(ctx, x, cy + r + 3, x, cy + r + 13, '#d9a441', 2.5);
  circle(ctx, x, cy + r + 15, 3, '#d9a441');
  ellipse(ctx, x - r * 0.3, cy - r * 0.35, r * 0.22, r * 0.4, 'rgba(255,255,255,0.35)', -0.4);
}

/** Sagging string between two points; returns points along it. */
export function sagPoints(x1, y1, x2, y2, sag, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    pts.push([x, y]);
  }
  return pts;
}

export function drawSag(ctx, x1, y1, x2, y2, sag, color = 'rgba(15,12,26,0.85)', width = 2) {
  const pts = sagPoints(x1, y1, x2, y2, sag, 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) ctx.lineTo(x, y);
  ctx.stroke();
  return pts;
}

/** A sitting cat silhouette with a coloured scarf; tailUp flips the tail. */
export function cat(ctx, x, y, s, fur, scarf, tailUp = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // tail
  if (tailUp) curve(ctx, 16, 0, 34, -6, 30, -34, fur, 8);
  else curve(ctx, 16, 0, 38, 2, 44, -8, fur, 8);
  // haunch + body
  ellipse(ctx, 0, -14, 20, 17, fur);
  ellipse(ctx, -4, -30, 14, 17, fur);
  // front legs
  rect(ctx, -14, -18, 6, 18, fur);
  rect(ctx, -4, -18, 6, 18, fur);
  ellipse(ctx, -11, 0, 6, 3.4, fur);
  ellipse(ctx, -1, 0, 6, 3.4, fur);
  // head + ears
  poly(ctx, [[-18, -52], [-16, -68], [-6, -57]], fur);
  poly(ctx, [[2, -57], [10, -68], [12, -50]], fur);
  circle(ctx, -3, -50, 14, fur);
  poly(ctx, [[-15, -55], [-14, -63], [-9, -56]], '#f2a7b8');
  poly(ctx, [[5, -56], [9, -63], [10, -54]], '#f2a7b8');
  // scarf
  ctx.fillStyle = scarf;
  ctx.beginPath();
  ctx.ellipse(-3, -38, 13, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  rrect(ctx, 4, -38, 7, 16, 3, scarf);
  // face
  circle(ctx, -8, -51, 1.9, '#241a20');
  circle(ctx, 3, -51, 1.9, '#241a20');
  poly(ctx, [[-4.5, -45], [-0.5, -45], [-2.5, -42.5]], '#e2738f');
  ctx.restore();
}

/** A pine tree with layered branches; ornaments optional. */
export function pine(ctx, x, baseY, h, dark, light, snow = false) {
  rect(ctx, x - 4, baseY - 14, 8, 14, '#5a3d24');
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const w = (h * 0.42) * (1 - t * 0.72);
    const yBot = baseY - 8 - t * h * 0.78;
    const yTop = yBot - h * 0.34;
    poly(ctx, [[x - w / 2, yBot], [x + w / 2, yBot], [x, yTop]], i % 2 ? light : dark);
    if (snow) {
      poly(ctx, [[x - w * 0.3, yBot - h * 0.1], [x + w * 0.3, yBot - h * 0.1], [x, yTop + 2]], 'rgba(240,248,255,0.85)');
    }
  }
}

/** A simple gull: two arcs. */
export function gull(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

/** Wavy water sparkle lines in a band. */
export function waterLines(ctx, seed, y0, y1, n, color, alpha = 0.5) {
  const r = rng(seed);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = r() * PW;
    const y = y0 + r() * (y1 - y0);
    const len = 12 + r() * 42;
    ctx.globalAlpha = alpha * (0.4 + r() * 0.6);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 3, x + len, y);
    ctx.stroke();
  }
  ctx.restore();
}

/** A leafy plant in a pot. */
export function pottedPlant(ctx, x, y, s, pot, leaf, leaf2, flower = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const r = rng(77);
  for (let i = 0; i < 9; i++) {
    const ang = -Math.PI / 2 + (i - 4) * 0.34;
    const len = 30 + r() * 22;
    const ex = Math.cos(ang) * len;
    const ey = -18 + Math.sin(ang) * len;
    curve(ctx, 0, -18, ex * 0.5, -18 + (ey + 18) * 0.6, ex, ey, i % 2 ? leaf : leaf2, 4.5);
    ellipse(ctx, ex, ey, 8, 4.5, i % 2 ? leaf2 : leaf, ang);
  }
  if (flower) {
    for (const [fx, fy] of [[-16, -52], [14, -58], [0, -68]]) {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        circle(ctx, fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4.4, flower);
      }
      circle(ctx, fx, fy, 3.4, '#ffd95e');
    }
  }
  poly(ctx, [[-17, -20], [17, -20], [12, 8], [-12, 8]], pot);
  rect(ctx, -19, -26, 38, 8, pot);
  ctx.restore();
}

/** Rounded window with cross frame and warm or dark glass. */
export function windowPane(ctx, x, y, w, h, lit, frame = '#3a2c22') {
  rrect(ctx, x - 3, y - 3, w + 6, h + 6, 5, frame);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (lit) {
    g.addColorStop(0, '#ffe9a8');
    g.addColorStop(1, '#ffb85e');
  } else {
    g.addColorStop(0, '#2c3a55');
    g.addColorStop(1, '#1b2740');
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 3);
  ctx.fill();
  rect(ctx, x + w / 2 - 1.5, y, 3, h, frame);
  rect(ctx, x, y + h / 2 - 1.5, w, 3, frame);
  if (lit) glow(ctx, x + w / 2, y + h / 2, w * 1.5, '#ffca6a', 0.28);
}

/** Soft ground shadow ellipse. */
export function shadow(ctx, x, y, rx, ry = rx * 0.22, alpha = 0.25) {
  ellipse(ctx, x, y, rx, ry, `rgba(10,8,20,${alpha})`);
}

/** Steam curls rising from a bowl or cup. */
export function steam(ctx, x, y, n = 3, color = 'rgba(255,255,255,0.75)') {
  for (let i = 0; i < n; i++) {
    const sx = x + (i - (n - 1) / 2) * 13;
    curve(ctx, sx, y, sx - 7, y - 14, sx + 3, y - 28, color, 3.4);
    curve(ctx, sx + 3, y - 28, sx + 10, y - 40, sx + 1, y - 52, color, 2.6);
  }
}

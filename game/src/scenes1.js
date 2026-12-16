// Scenes 1-3 of Lantern Twins: Night Market Lane, Harbor at Dawn and the
// Greenhouse Café. Each draw function takes (ctx, variant); variant 1 is the
// twin picture and differs from variant 0 only at the listed difference spots.

import {
  PW, PH, rng, skyGrad, glow, circle, ellipse, rect, rrect, poly, line, curve,
  stars, sparkle, lantern, sagPoints, drawSag, cat, gull, waterLines,
  pottedPlant, windowPane, shadow, steam,
} from './art.js';

/* ------------------------------------------------------------------ */
/* 1. Night Market Lane                                                */
/* ------------------------------------------------------------------ */

function drawMarket(ctx, v) {
  skyGrad(ctx, [[0, '#191238'], [0.45, '#2c1e55'], [0.78, '#4a2560'], [1, '#5d2a55']]);
  stars(ctx, 11, 90, 210, '#ffe9c9', 0.8);

  // Moon: full in the original, a crescent in the twin. (difference)
  glow(ctx, 486, 58, 74, '#ffe6b0', 0.5);
  circle(ctx, 486, 58, 27, '#ffeec2');
  circle(ctx, 477, 50, 5, '#f3d894');
  circle(ctx, 494, 66, 4, '#f3d894');
  if (v === 1) circle(ctx, 500, 50, 24, '#241847');

  // Distant rooftops.
  poly(ctx, [[0, 250], [70, 205], [140, 238], [215, 198], [300, 236], [380, 202], [460, 240], [560, 210], [560, 430], [0, 430]], '#241a44');
  poly(ctx, [[0, 300], [90, 262], [190, 292], [290, 258], [400, 294], [490, 264], [560, 292], [560, 430], [0, 430]], '#2e2050');

  // Side buildings.
  rect(ctx, 0, 150, 108, 280, '#3a2450');
  rect(ctx, 452, 140, 108, 290, '#35204c');
  poly(ctx, [[-6, 152], [54, 118], [114, 152]], '#241636');
  poly(ctx, [[446, 142], [506, 108], [566, 142]], '#20122f');
  // Windows; the low left one is lit only in the original. (difference)
  windowPane(ctx, 18, 176, 22, 30, true);
  windowPane(ctx, 62, 176, 22, 30, false);
  windowPane(ctx, 12, 252, 22, 30, v === 0);
  windowPane(ctx, 478, 168, 22, 30, true);
  windowPane(ctx, 516, 226, 22, 30, true);
  windowPane(ctx, 472, 292, 22, 30, false);

  // Hanging sign on the right building; its board changes colour. (difference)
  line(ctx, 470, 196, 446, 196, '#1c1230', 4);
  rrect(ctx, 452, 196, 40, 86, 6, v === 0 ? '#c33b4e' : '#2e6f8e');
  rrect(ctx, 456, 200, 32, 78, 4, 'rgba(255,240,210,0.14)');
  ctx.strokeStyle = '#ffeec2';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (const [sx, sy] of [[472, 216], [472, 244], [472, 268]]) {
    ctx.beginPath();
    ctx.moveTo(sx - 9, sy - 7); ctx.lineTo(sx + 9, sy - 7);
    ctx.moveTo(sx, sy - 11); ctx.lineTo(sx, sy + 9);
    ctx.moveTo(sx - 8, sy + 3); ctx.lineTo(sx + 8, sy + 3);
    ctx.stroke();
  }
  glow(ctx, 472, 238, 58, v === 0 ? '#ff7a6a' : '#5ec8d8', 0.3);

  // Lane floor with cobbles and warm light pools.
  poly(ctx, [[108, 430], [196, 322], [364, 322], [452, 430]], '#4a2c50');
  rect(ctx, 0, 392, PW, 38, '#3c2344');
  const cob = rng(31);
  for (let i = 0; i < 46; i++) {
    const x = 120 + cob() * 320;
    const y = 336 + cob() * 88;
    ellipse(ctx, x, y, 9 + cob() * 13, 3.5 + cob() * 3, 'rgba(255,190,150,0.13)');
  }
  glow(ctx, 280, 392, 190, '#ffb066', 0.22);

  // Lantern strings. The middle lantern of the top string changes colour,
  // and the left lantern of the lower string vanishes in the twin.
  const topPts = drawSag(ctx, 6, 56, 554, 42, 34);
  const topCols = ['#ff9d5c', '#ffd166', v === 0 ? '#ef476f' : '#2ec4b6', '#ffd166', '#ff9d5c'];
  [0.12, 0.3, 0.5, 0.7, 0.88].forEach((t, i) => {
    const [x, y] = sagPoints(6, 56, 554, 42, 34, 100)[Math.round(t * 100)];
    lantern(ctx, x, y, 17, topCols[i]);
  });
  void topPts;
  drawSag(ctx, 0, 150, 560, 136, 26);
  const lowCols = ['#ffd166', '#ff8fa3', '#ffd166', '#ffb703'];
  [0.18, 0.38, 0.58, 0.78].forEach((t, i) => {
    if (v === 1 && i === 0) return; // missing lantern (difference)
    const [x, y] = sagPoints(0, 150, 560, 136, 26, 100)[Math.round(t * 100)];
    lantern(ctx, x, y, 14, lowCols[i]);
  });

  // Left stall: striped awning whose stripes change colour. (difference)
  shadow(ctx, 128, 398, 105);
  rect(ctx, 44, 316, 168, 78, '#5d3a2e');
  rect(ctx, 44, 316, 168, 12, '#7a4a33');
  for (let i = 0; i < 6; i++) rect(ctx, 52 + i * 27, 332, 20, 56, i % 2 ? '#4e2f24' : '#65402f');
  line(ctx, 52, 316, 52, 244, '#3a2418', 6);
  line(ctx, 204, 316, 204, 244, '#3a2418', 6);
  const stripeA = v === 0 ? '#d64550' : '#2a9d8f';
  for (let i = 0; i < 8; i++) {
    const x = 34 + i * 24.5;
    poly(ctx, [[x, 252], [x + 24.5, 252], [x + 18, 222], [x + 6, 222]], i % 2 ? '#f6e3c5' : stripeA);
    ellipse(ctx, x + 12, 252, 12, 6, i % 2 ? '#e8d2ac' : stripeA);
  }
  // Goods on the left counter: jars and oranges.
  for (const [jx, jc] of [[70, '#ffb703'], [96, '#ef476f'], [122, '#8ac926']]) {
    rrect(ctx, jx, 288, 20, 28, 5, jc);
    rect(ctx, jx + 2, 283, 16, 6, '#7a4a21');
    ellipse(ctx, jx + 6, 296, 4, 8, 'rgba(255,255,255,0.35)', -0.3);
  }
  for (const [ox, oy] of [[158, 306], [176, 306], [167, 293]]) {
    circle(ctx, ox, oy, 10, '#ff9f1c');
    ellipse(ctx, ox + 3, oy - 9, 5, 2.6, '#5a9367', 0.6);
  }

  // Right stall: steamer baskets, three tiers vs two. (difference)
  shadow(ctx, 432, 398, 105);
  rect(ctx, 348, 316, 168, 78, '#54342a');
  rect(ctx, 348, 316, 168, 12, '#71452f');
  for (let i = 0; i < 6; i++) rect(ctx, 356 + i * 27, 332, 20, 56, i % 2 ? '#452a20' : '#5d3a2a');
  line(ctx, 356, 316, 356, 244, '#3a2418', 6);
  line(ctx, 508, 316, 508, 244, '#3a2418', 6);
  for (let i = 0; i < 8; i++) {
    const x = 338 + i * 24.5;
    poly(ctx, [[x, 252], [x + 24.5, 252], [x + 18, 222], [x + 6, 222]], i % 2 ? '#f6e3c5' : '#7b5ea7');
    ellipse(ctx, x + 12, 252, 12, 6, i % 2 ? '#e8d2ac' : '#7b5ea7');
  }
  const tiers = v === 0 ? 3 : 2;
  for (let i = 0; i < tiers; i++) {
    const ty = 300 - i * 17;
    rrect(ctx, 382, ty, 52, 16, 6, '#d9a05b');
    rect(ctx, 382, ty + 6, 52, 3, '#b97f3e');
    for (let s = 0; s < 5; s++) line(ctx, 390 + s * 10, ty + 2, 390 + s * 10, ty + 14, 'rgba(122,74,33,0.5)', 2);
  }
  ellipse(ctx, 408, 300 - tiers * 17 + 4, 27, 7, '#e8b877');
  steam(ctx, 408, 292 - tiers * 17, 3);
  // Bowls with noodles on the right counter.
  for (const bx of [462, 494]) {
    poly(ctx, [[bx - 15, 302], [bx + 15, 302], [bx + 9, 316], [bx - 9, 316]], '#e9f2f7');
    ellipse(ctx, bx, 302, 15, 4.5, '#f4c95d');
    steam(ctx, bx, 296, 2, 'rgba(255,255,255,0.6)');
  }

  // Crates and the market cat, whose scarf changes colour. (difference)
  shadow(ctx, 92, 420, 62);
  rrect(ctx, 48, 392, 88, 34, 4, '#7a4a2e');
  line(ctx, 48, 403, 136, 403, '#5d3720', 3);
  line(ctx, 48, 415, 136, 415, '#5d3720', 3);
  rrect(ctx, 140, 402, 54, 26, 4, '#8a5a36');
  cat(ctx, 92, 394, 1.05, '#2e2438', v === 0 ? '#ef476f' : '#ffd166', true);
  // Paper umbrella leaning on the right stall.
  curve(ctx, 528, 396, 512, 340, 500, 300, '#8a5a36', 4);
  poly(ctx, [[458, 302], [542, 302], [500, 262]], '#c94f6d');
  for (let i = -2; i <= 2; i++) line(ctx, 500, 264, 500 + i * 20, 302, 'rgba(90,20,40,0.45)', 2);
  sparkle(ctx, 240, 120, 7, 'rgba(255,233,201,0.8)');
  sparkle(ctx, 330, 180, 5, 'rgba(255,233,201,0.7)');
}

/* ------------------------------------------------------------------ */
/* 2. Harbor at Dawn                                                   */
/* ------------------------------------------------------------------ */

function drawHarbor(ctx, v) {
  skyGrad(ctx, [[0, '#7fb2d9'], [0.35, '#c9d9e8'], [0.58, '#f7d9b0'], [0.72, '#ffc98f'], [1, '#ffb27d']]);
  // Sun: grand in the original, modest in the twin. (difference)
  const sunR = v === 0 ? 34 : 22;
  glow(ctx, 150, 118, 120, '#ffe3a3', 0.65);
  circle(ctx, 150, 118, sunR, '#fff3c4');
  circle(ctx, 150, 118, sunR * 0.82, '#ffe9a3');

  // Clouds.
  for (const [cx, cy, s, col] of [[70, 70, 1, 'rgba(255,244,230,0.9)'], [330, 56, 1.3, 'rgba(255,238,222,0.85)'], [470, 96, 0.9, 'rgba(255,244,230,0.8)'], [240, 130, 0.8, 'rgba(255,232,214,0.75)']]) {
    ellipse(ctx, cx, cy, 44 * s, 15 * s, col);
    ellipse(ctx, cx - 26 * s, cy + 5 * s, 30 * s, 12 * s, col);
    ellipse(ctx, cx + 28 * s, cy + 5 * s, 32 * s, 12 * s, col);
    ellipse(ctx, cx + 2 * s, cy - 10 * s, 28 * s, 14 * s, col);
  }

  // Gulls; one of the flock is missing in the twin. (difference)
  gull(ctx, 252, 66, 1, '#4a5a72');
  gull(ctx, 300, 84, 0.85, '#4a5a72');
  if (v === 0) gull(ctx, 342, 60, 0.7, '#4a5a72');
  gull(ctx, 196, 44, 0.65, '#5a6a82');

  // Far headland and sea.
  poly(ctx, [[0, 286], [120, 246], [250, 278], [380, 252], [560, 284], [560, 320], [0, 320]], '#7d93a8');
  poly(ctx, [[0, 300], [160, 272], [340, 296], [560, 276], [560, 330], [0, 330]], '#5f7f97');
  const sea = ctx.createLinearGradient(0, 296, 0, PH);
  sea.addColorStop(0, '#f2b183');
  sea.addColorStop(0.25, '#7fa8c4');
  sea.addColorStop(1, '#3e6e94');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 296, PW, PH - 296);
  // Sun path on the water.
  const rp = rng(7);
  for (let i = 0; i < 26; i++) {
    const y = 304 + i * 4.8;
    const w = 16 + i * 2.6 + rp() * 22;
    ellipse(ctx, 150 + (rp() - 0.5) * 30, y, w, 2.2, 'rgba(255,220,160,0.5)');
  }
  waterLines(ctx, 19, 310, 424, 34, '#dff0fa', 0.45);

  // Cottage on the left shore; its window goes dark in the twin. (difference)
  poly(ctx, [[0, 330], [150, 330], [120, 300], [0, 300]], '#6d8a6a');
  rect(ctx, 34, 252, 84, 52, '#f3e5cf');
  poly(ctx, [[26, 254], [76, 218], [126, 254]], '#b5543c');
  rect(ctx, 96, 226, 12, 24, '#9a8a7a');
  windowPane(ctx, 48, 266, 20, 24, v === 0, '#6b4a33');
  rrect(ctx, 84, 272, 20, 32, 3, '#7a4a33');
  circle(ctx, 99, 289, 2.4, '#ffd166');
  for (const [fx, fy] of [[20, 316], [132, 320], [146, 310]]) {
    circle(ctx, fx, fy, 5, '#e2738f');
    circle(ctx, fx + 9, fy + 3, 4, '#ffd166');
    ellipse(ctx, fx + 4, fy + 7, 9, 4, '#4e7a52');
  }

  // Lighthouse on rocks; its stripes change colour. (difference)
  poly(ctx, [[428, 330], [470, 292], [522, 300], [552, 330]], '#5d6a78');
  poly(ctx, [[446, 330], [486, 306], [530, 330]], '#4a5766');
  const stripe = v === 0 ? '#d64550' : '#2a9d8f';
  for (let i = 0; i < 5; i++) {
    const y0 = 196 + i * 21;
    const w0 = 21 - i * -1.6;
    poly(ctx, [[486 - w0, y0 + 21], [486 + w0, y0 + 21], [486 + w0 - 1.6, y0], [486 - w0 + 1.6, y0]], i % 2 ? stripe : '#f7f2e7');
  }
  rect(ctx, 462, 186, 48, 10, '#3c4654');
  rrect(ctx, 472, 164, 28, 24, 3, '#ffe9a3');
  glow(ctx, 486, 176, 52, '#ffe9a3', 0.55);
  poly(ctx, [[468, 166], [486, 146], [504, 166]], '#3c4654');
  windowPane(ctx, 479, 232, 14, 18, true, '#3c4654');

  // Sailboat, left of centre; its mainsail changes colour. (difference)
  shadow(ctx, 196, 356, 62, 10, 0.18);
  line(ctx, 196, 352, 196, 238, '#6b4a33', 5);
  poly(ctx, [[200, 244], [200, 338], [252, 338]], v === 0 ? '#f7f0dd' : '#ff8c69');
  poly(ctx, [[192, 256], [192, 338], [150, 338]], '#e8dcc2');
  line(ctx, 196, 240, 252, 340, 'rgba(60,50,40,0.55)', 1.6);
  line(ctx, 196, 240, 148, 340, 'rgba(60,50,40,0.55)', 1.6);
  poly(ctx, [[146, 340], [258, 340], [240, 362], [162, 362]], '#8a4b38');
  rect(ctx, 146, 340, 112, 7, '#a85f45');
  circle(ctx, 182, 352, 5, '#f7f2e7');
  circle(ctx, 206, 352, 5, '#f7f2e7');
  circle(ctx, 230, 352, 5, '#f7f2e7');

  // Fishing boat right; its mast flag changes colour. (difference)
  shadow(ctx, 392, 384, 70, 10, 0.18);
  line(ctx, 392, 372, 392, 292, '#5d4028', 5);
  poly(ctx, [[392, 292], [392, 306], [416, 299]], v === 0 ? '#ef476f' : '#ffd166');
  line(ctx, 392, 296, 448, 368, 'rgba(60,50,40,0.5)', 1.6);
  poly(ctx, [[330, 368], [456, 368], [436, 392], [350, 392]], '#2e6f8e');
  rect(ctx, 330, 368, 126, 8, '#3d8ab0');
  rrect(ctx, 398, 338, 40, 30, 4, '#f3e5cf');
  windowPane(ctx, 406, 345, 16, 14, true, '#6b4a33');
  for (const bx of [348, 366]) {
    rrect(ctx, bx, 350, 16, 18, 3, '#c98d54');
    line(ctx, bx, 359, bx + 16, 359, '#a06a38', 2.4);
  }
  circle(ctx, 430, 380, 7, '#f7f2e7');
  circle(ctx, 430, 380, 3.6, '#d64550');

  // Buoy that vanishes in the twin. (difference)
  if (v === 0) {
    ellipse(ctx, 300, 392, 20, 5, 'rgba(230,245,255,0.55)');
    poly(ctx, [[288, 392], [312, 392], [306, 368], [294, 368]], '#e4572e');
    rect(ctx, 291, 378, 18, 6, '#f7f2e7');
    circle(ctx, 300, 364, 5, '#ffd166');
    glow(ctx, 300, 364, 20, '#ffd166', 0.5);
  }

  // Leaping fish, only in the original. (difference)
  if (v === 0) {
    ctx.save();
    ctx.translate(262, 398);
    ctx.rotate(-0.5);
    ellipse(ctx, 0, 0, 17, 7.5, '#9fd8e8');
    poly(ctx, [[14, 0], [26, -9], [26, 9]], '#6fb8d4');
    circle(ctx, -10, -2, 2.4, '#23404f');
    curve(ctx, -4, -6, 2, 0, -4, 6, '#6fb8d4', 2.4);
    ctx.restore();
    for (const [dx, dy] of [[-16, 12], [0, 16], [16, 12]]) circle(ctx, 262 + dx, 398 + dy, 2.6, 'rgba(230,245,255,0.85)');
  }

  // Dock planks and crates, foreground left.
  for (let i = 0; i < 5; i++) poly(ctx, [[0, 398 + i * 7], [128 - i * 8, 398 + i * 7], [120 - i * 8, 405 + i * 7], [0, 405 + i * 7]], i % 2 ? '#7a5638' : '#8a6544');
  rrect(ctx, 18, 362, 36, 36, 3, '#a8743f');
  line(ctx, 18, 362, 54, 398, '#7f5527', 3);
  line(ctx, 54, 362, 18, 398, '#7f5527', 3);
  rrect(ctx, 58, 374, 28, 26, 3, '#96683a');
  curve(ctx, 96, 398, 116, 386, 134, 396, '#c9b18a', 4);
  curve(ctx, 100, 404, 118, 394, 136, 402, '#b89a6e', 4);
}

/* ------------------------------------------------------------------ */
/* 3. Greenhouse Café                                                  */
/* ------------------------------------------------------------------ */

function drawGreenhouse(ctx, v) {
  skyGrad(ctx, [[0, '#f6ead2'], [0.6, '#f2dfc0'], [1, '#e8cfa8']]);
  // Floor boards and rug.
  rect(ctx, 0, 348, PW, 82, '#b07a4a');
  for (let i = 0; i < 7; i++) line(ctx, 0, 356 + i * 12, PW, 356 + i * 12, 'rgba(90,55,25,0.35)', 2);
  ellipse(ctx, 280, 398, 215, 30, '#a34a52');
  ellipse(ctx, 280, 398, 188, 24, '#b85a5e');
  ellipse(ctx, 280, 398, 150, 17, '#a34a52');

  // Big arched window with a garden beyond.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(120, 320);
  ctx.lineTo(120, 150);
  ctx.arc(245, 150, 125, Math.PI, 0);
  ctx.lineTo(370, 320);
  ctx.closePath();
  ctx.clip();
  const wg = ctx.createLinearGradient(0, 20, 0, 320);
  wg.addColorStop(0, '#bfe3f2');
  wg.addColorStop(0.55, '#e8f3d8');
  wg.addColorStop(1, '#a8cf8e');
  ctx.fillStyle = wg;
  ctx.fillRect(110, 10, 270, 320);
  circle(ctx, 176, 96, 26, '#fff3c4');
  glow(ctx, 176, 96, 70, '#ffe9a3', 0.6);
  poly(ctx, [[110, 300], [200, 238], [290, 292], [380, 244], [380, 330], [110, 330]], '#7fb069');
  poly(ctx, [[110, 330], [230, 282], [380, 322], [380, 330]], '#67995a');
  for (const [tx, ty, s] of [[150, 262, 1], [330, 250, 1.25], [262, 276, 0.8]]) {
    rect(ctx, tx - 4 * s, ty, 8 * s, 34 * s, '#6b4a33');
    circle(ctx, tx, ty - 16 * s, 26 * s, '#4e8a52');
    circle(ctx, tx - 18 * s, ty - 4 * s, 18 * s, '#5d9c60');
    circle(ctx, tx + 18 * s, ty - 4 * s, 18 * s, '#437a48');
    for (const [ax, ay] of [[-12, -22], [10, -30], [16, -8], [-18, -6]]) circle(ctx, tx + ax * s, ty + ay * s, 3.6 * s, '#e4572e');
  }
  const fl = rng(23);
  for (let i = 0; i < 30; i++) {
    const x = 126 + fl() * 238;
    const y = 292 + fl() * 30;
    circle(ctx, x, y, 2.6, ['#ef476f', '#ffd166', '#ffffff', '#c77dff'][i % 4]);
  }
  gull(ctx, 300, 84, 0.8, '#5a7a8a');
  gull(ctx, 336, 104, 0.6, '#5a7a8a');
  ctx.restore();
  // Window frame and mullions.
  ctx.strokeStyle = '#5d7a5a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(120, 320);
  ctx.lineTo(120, 150);
  ctx.arc(245, 150, 125, Math.PI, 0);
  ctx.lineTo(370, 320);
  ctx.stroke();
  line(ctx, 245, 28, 245, 320, '#5d7a5a', 6);
  line(ctx, 122, 196, 368, 196, '#5d7a5a', 6);
  line(ctx, 122, 262, 368, 262, '#5d7a5a', 5);
  rect(ctx, 108, 318, 274, 10, '#4e6a4c');

  // Butterfly by the window, only in the original. (difference)
  if (v === 0) {
    ellipse(ctx, 322, 158, 13, 8, '#c77dff', -0.6);
    ellipse(ctx, 344, 158, 13, 8, '#c77dff', 0.6);
    ellipse(ctx, 324, 172, 10, 6.5, '#e0aaff', 0.5);
    ellipse(ctx, 342, 172, 10, 6.5, '#e0aaff', -0.5);
    ellipse(ctx, 333, 166, 3.4, 11, '#4a3060');
    curve(ctx, 333, 156, 326, 146, 320, 144, '#4a3060', 1.8);
    curve(ctx, 333, 156, 340, 146, 346, 144, '#4a3060', 1.8);
  }

  // String lights across the top; one bulb is out in the twin. (difference)
  drawSag(ctx, 8, 34, 552, 26, 30, 'rgba(90,60,30,0.7)', 2);
  const bulbCols = ['#ffd166', '#ff8fa3', '#8ac926', '#ffd166', '#ff8fa3', '#ffd166', '#8ac926', '#ffd166'];
  for (let i = 0; i < 8; i++) {
    const t = 0.07 + i * 0.123;
    const [x, y] = sagPoints(8, 34, 552, 26, 30, 100)[Math.round(t * 100)];
    line(ctx, x, y, x, y + 9, 'rgba(90,60,30,0.8)', 2);
    const out = v === 1 && i === 5;
    if (!out) glow(ctx, x, y + 17, 24, bulbCols[i], 0.55);
    circle(ctx, x, y + 17, 7, out ? '#9a8f7d' : bulbCols[i]);
    if (!out) circle(ctx, x - 2.4, y + 14.4, 2.2, 'rgba(255,255,255,0.85)');
  }

  // Hanging plants; the left one flowers only in the original. (difference)
  for (const [hx, flower] of [[62, v === 0 ? '#ef476f' : null], [498, '#c77dff']]) {
    line(ctx, hx, 0, hx, 66, 'rgba(90,60,30,0.75)', 2.4);
    line(ctx, hx, 66, hx - 22, 92, 'rgba(90,60,30,0.6)', 1.8);
    line(ctx, hx, 66, hx + 22, 92, 'rgba(90,60,30,0.6)', 1.8);
    pottedPlant(ctx, hx, 128, 0.95, '#c1663e', '#3e7a44', '#57a05e', flower);
  }

  // Left shelf with books; one spine changes colour. (difference)
  rect(ctx, 24, 268, 118, 9, '#8a5a36');
  line(ctx, 36, 277, 36, 292, '#6b4226', 5);
  line(ctx, 130, 277, 130, 292, '#6b4226', 5);
  const bookCols = ['#b5543c', '#2e6f8e', v === 0 ? '#e9c46a' : '#7b5ea7', '#4e7a52', '#c94f6d', '#3d8ab0'];
  let bx = 32;
  bookCols.forEach((col, i) => {
    const bw = 13 + (i % 3) * 3;
    const bh = 40 + ((i * 7) % 12);
    rrect(ctx, bx, 268 - bh, bw, bh, 2, col);
    rect(ctx, bx + 2, 268 - bh + 6, bw - 4, 3, 'rgba(255,246,220,0.75)');
    bx += bw + 3;
  });
  pottedPlant(ctx, 96, 342, 0.9, '#2e6f8e', '#3e7a44', '#6ab06e', null);
  pottedPlant(ctx, 44, 356, 0.7, '#c1663e', '#57a05e', '#3e7a44', '#ffd166');

  // Wall clock on the right; it tells a different time. (difference)
  circle(ctx, 486, 178, 30, '#8a5a36');
  circle(ctx, 486, 178, 25, '#fdf6e3');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 486 + Math.sin(a) * 20, 178 - Math.cos(a) * 20, i % 3 === 0 ? 2.6 : 1.5, '#6b4a33');
  }
  const hourA = (v === 0 ? 4 : 7.2) / 12 * Math.PI * 2;
  line(ctx, 486, 178, 486 + Math.sin(hourA) * 13, 178 - Math.cos(hourA) * 13, '#4a3220', 4);
  line(ctx, 486, 178, 486 + Math.sin(0.9) * 19, 178 - Math.cos(0.9) * 19, '#4a3220', 2.8);
  circle(ctx, 486, 178, 3.4, '#c94f6d');

  // Right shelf with jars and a plant.
  rect(ctx, 420, 268, 122, 9, '#8a5a36');
  line(ctx, 432, 277, 432, 292, '#6b4226', 5);
  line(ctx, 530, 277, 530, 292, '#6b4226', 5);
  for (const [jx, jc] of [[438, '#e9c46a'], [464, '#ef8fa3'], [490, '#8ac926']]) {
    rrect(ctx, jx, 238, 20, 30, 5, jc);
    rect(ctx, jx + 2, 233, 16, 6, '#7a4a21');
    ellipse(ctx, jx + 6, 248, 4, 9, 'rgba(255,255,255,0.4)', -0.3);
  }
  pottedPlant(ctx, 524, 262, 0.62, '#c94f6d', '#3e7a44', '#57a05e', null);
  pottedPlant(ctx, 476, 352, 1.0, '#7b5ea7', '#3e7a44', '#6ab06e', '#ff8fa3');

  // Café table with teapot, cups and cake.
  shadow(ctx, 280, 404, 150, 18, 0.22);
  ellipse(ctx, 280, 344, 148, 26, '#8a5a36');
  ellipse(ctx, 280, 338, 148, 26, '#a8743f');
  ellipse(ctx, 280, 338, 128, 20, '#f6ead2');
  rect(ctx, 268, 356, 24, 40, '#6b4226');
  ellipse(ctx, 280, 400, 52, 9, '#5d3720');
  // Chairs.
  for (const cx of [118, 442]) {
    rrect(ctx, cx - 26, 300, 52, 62, 12, '#7a9e7e');
    rrect(ctx, cx - 19, 308, 38, 46, 9, '#8fb596');
    rect(ctx, cx - 28, 356, 56, 12, '#6b8a6e');
    line(ctx, cx - 22, 368, cx - 24, 402, '#5d3720', 6);
    line(ctx, cx + 22, 368, cx + 24, 402, '#5d3720', 6);
  }
  // Teapot; its glaze changes colour. (difference)
  const potCol = v === 0 ? '#e4572e' : '#2a9d8f';
  ellipse(ctx, 282, 320, 34, 24, potCol);
  ellipse(ctx, 282, 302, 15, 7, potCol);
  circle(ctx, 282, 296, 5.5, '#7a4a21');
  poly(ctx, [[252, 314], [228, 300], [250, 330]], potCol);
  ctx.strokeStyle = potCol;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(318, 318, 14, -1.2, 1.2);
  ctx.stroke();
  ellipse(ctx, 268, 310, 9, 14, 'rgba(255,255,255,0.35)', -0.4);
  steam(ctx, 238, 296, 1, 'rgba(160,140,120,0.7)');
  // Cups; the left cup changes colour. (difference)
  for (const [cx, col] of [[196, v === 0 ? '#e9c46a' : '#ef8fa3'], [356, '#7fb2d9']]) {
    ellipse(ctx, cx, 342, 22, 5.5, '#e8dcc2');
    poly(ctx, [[cx - 15, 322], [cx + 15, 322], [cx + 11, 340], [cx - 11, 340]], col);
    ellipse(ctx, cx, 322, 15, 4.4, '#6b4226');
    ctx.strokeStyle = col;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(cx + 17, 331, 7, -1.1, 1.1);
    ctx.stroke();
    steam(ctx, cx, 316, 2, 'rgba(160,140,120,0.65)');
  }
  // Cake stand; cherries go from three to one. (difference)
  line(ctx, 424, 344, 424, 322, '#b8a88e', 5);
  ellipse(ctx, 424, 346, 26, 6, '#cfc0a4');
  ellipse(ctx, 424, 322, 38, 8, '#e8dcc2');
  rrect(ctx, 394, 296, 60, 24, 6, '#f7d9e0');
  rrect(ctx, 394, 296, 60, 10, 5, '#ef8fa3');
  for (let i = 0; i < 6; i++) ellipse(ctx, 402 + i * 10, 308, 4.4, 6, '#ef8fa3');
  const cherries = v === 0 ? [406, 424, 442] : [424];
  for (const chx of cherries) {
    circle(ctx, chx, 292, 6.4, '#c9184a');
    circle(ctx, chx - 2, 289.6, 2, 'rgba(255,255,255,0.8)');
    curve(ctx, chx, 287, chx + 5, 280, chx + 9, 281, '#4e7a52', 1.8);
  }
}

export const SCENES_A = [
  {
    id: 'night-market',
    title: 'Night Market Lane',
    blurb: 'Lanterns, steam and one very smug cat.',
    draw: drawMarket,
    diffs: [
      { id: 'moon', name: 'The moon turned crescent', x: 486, y: 58, r: 34 },
      { id: 'lantern-colour', name: 'Middle lantern changed colour', x: 280, y: 112, r: 30 },
      { id: 'lantern-gone', name: 'A lantern went missing', x: 101, y: 186, r: 30 },
      { id: 'awning', name: 'Awning stripes changed colour', x: 128, y: 240, r: 40 },
      { id: 'window', name: 'A window went dark', x: 23, y: 267, r: 30 },
      { id: 'sign', name: 'The hanging sign changed colour', x: 472, y: 238, r: 42 },
      { id: 'steamers', name: 'One steamer basket fewer', x: 408, y: 282, r: 36 },
      { id: 'scarf', name: "The cat's scarf changed colour", x: 92, y: 352, r: 32 },
    ],
  },
  {
    id: 'harbor-dawn',
    title: 'Harbor at Dawn',
    blurb: 'First light, gulls, and boats waking up.',
    draw: drawHarbor,
    diffs: [
      { id: 'sun', name: 'The sun shrank', x: 150, y: 118, r: 42 },
      { id: 'gull', name: 'A gull flew away', x: 342, y: 60, r: 30 },
      { id: 'lighthouse', name: 'Lighthouse stripes changed colour', x: 486, y: 248, r: 40 },
      { id: 'cottage-window', name: 'The cottage window went dark', x: 58, y: 278, r: 30 },
      { id: 'sail', name: 'The mainsail changed colour', x: 222, y: 292, r: 42 },
      { id: 'flag', name: 'The mast flag changed colour', x: 404, y: 299, r: 28 },
      { id: 'buoy', name: 'The buoy vanished', x: 300, y: 378, r: 30 },
      { id: 'fish', name: 'The leaping fish is gone', x: 262, y: 398, r: 32 },
    ],
  },
  {
    id: 'greenhouse-cafe',
    title: 'Greenhouse Café',
    blurb: 'Tea, cake and far too many houseplants.',
    draw: drawGreenhouse,
    diffs: [
      { id: 'bulb', name: 'A string-light bulb went out', x: 381, y: 71, r: 28 },
      { id: 'flowers', name: 'The hanging plant lost its flowers', x: 62, y: 76, r: 40 },
      { id: 'butterfly', name: 'The butterfly fluttered off', x: 333, y: 164, r: 30 },
      { id: 'clock', name: 'The clock tells a different time', x: 486, y: 178, r: 34 },
      { id: 'book', name: 'A book spine changed colour', x: 84, y: 244, r: 32 },
      { id: 'teapot', name: 'The teapot changed colour', x: 282, y: 316, r: 42 },
      { id: 'cup', name: 'A cup changed colour', x: 196, y: 330, r: 30 },
      { id: 'cherries', name: 'Cherries went from three to one', x: 424, y: 296, r: 36 },
    ],
  },
];

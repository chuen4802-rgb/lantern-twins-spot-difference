// Scenes 4-6 of Lantern Twins: Snowy Village, Desert Oasis at Dusk and the
// Coral Reef. Same contract as scenes1.js: variant 1 differs from variant 0
// only at the listed difference spots.

import {
  PW, PH, rng, skyGrad, glow, circle, ellipse, rect, rrect, poly, line, curve,
  stars, sparkle, lantern, pine, windowPane, shadow,
} from './art.js';

/* ------------------------------------------------------------------ */
/* 4. Snowy Village                                                    */
/* ------------------------------------------------------------------ */

function drawSnow(ctx, v) {
  skyGrad(ctx, [[0, '#1d2a52'], [0.5, '#33507e'], [0.8, '#5d7fa8'], [1, '#8fb0cc']]);
  stars(ctx, 41, 110, 200, '#ffffff', 0.9);
  glow(ctx, 78, 64, 70, '#e8f0ff', 0.5);
  circle(ctx, 78, 64, 25, '#f4f8ff');
  circle(ctx, 70, 56, 5, '#d8e4f2');
  circle(ctx, 86, 72, 4, '#d8e4f2');

  // Hills and snowy ground.
  poly(ctx, [[0, 300], [130, 248], [270, 292], [410, 244], [560, 290], [560, 430], [0, 430]], '#cfe0f2');
  poly(ctx, [[0, 344], [170, 312], [360, 340], [560, 316], [560, 430], [0, 430]], '#eef5fc');
  const sp = rng(53);
  for (let i = 0; i < 60; i++) {
    const x = sp() * PW;
    const y = 330 + sp() * 94;
    sparkle(ctx, x, y, 2.6 + sp() * 2.4, 'rgba(255,255,255,0.85)');
  }

  // Background pines.
  pine(ctx, 24, 330, 120, '#24443e', '#2e574c', true);
  pine(ctx, 536, 336, 132, '#24443e', '#2e574c', true);
  pine(ctx, 300, 322, 92, '#2a4f45', '#356354', true);

  // Cottage left with chimney smoke; smoke puffs differ in count.
  shadow(ctx, 128, 372, 92, 14, 0.16);
  rect(ctx, 62, 272, 132, 92, '#8a5a44');
  for (let i = 0; i < 5; i++) line(ctx, 62, 290 + i * 18, 194, 290 + i * 18, 'rgba(70,40,24,0.4)', 2.4);
  poly(ctx, [[48, 276], [128, 216], [208, 276]], '#6e3b34');
  poly(ctx, [[48, 276], [128, 216], [208, 276], [192, 276], [128, 230], [64, 276]], '#f4f8ff');
  rect(ctx, 158, 222, 20, 34, '#7a6a62');
  rect(ctx, 154, 216, 28, 9, '#f4f8ff');
  const puffs = v === 0 ? 3 : 1;
  for (let i = 0; i < puffs; i++) {
    const px = 168 + i * 15;
    const py = 202 - i * 24;
    circle(ctx, px, py, 11 + i * 4.5, 'rgba(238,244,252,0.88)');
    circle(ctx, px + 11, py + 4, 8 + i * 3, 'rgba(238,244,252,0.75)');
  }
  windowPane(ctx, 78, 296, 26, 30, true, '#5d3a26');
  // Second cottage window goes dark in the twin. (difference)
  windowPane(ctx, 150, 296, 26, 30, v === 0, '#5d3a26');
  rrect(ctx, 114, 314, 28, 50, 4, '#5d7a4a');
  circle(ctx, 128, 330, 11, '#3e6e44');
  circle(ctx, 128, 330, 7.5, '#8a5a44');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    circle(ctx, 128 + Math.cos(a) * 9.4, 330 + Math.sin(a) * 9.4, 2.6, '#e4572e');
  }
  circle(ctx, 136, 340, 2.6, '#ffd166');

  // House right with a wreath; the bow changes colour. (difference)
  shadow(ctx, 438, 378, 96, 14, 0.16);
  rect(ctx, 368, 282, 140, 88, '#7a6a8a');
  for (let i = 0; i < 4; i++) line(ctx, 368, 302 + i * 18, 508, 302 + i * 18, 'rgba(50,38,66,0.4)', 2.4);
  poly(ctx, [[352, 286], [438, 224], [524, 286]], '#4a3a5e');
  poly(ctx, [[352, 286], [438, 224], [524, 286], [506, 286], [438, 238], [370, 286]], '#f4f8ff');
  windowPane(ctx, 384, 306, 24, 28, true, '#453257');
  windowPane(ctx, 468, 306, 24, 28, true, '#453257');
  rrect(ctx, 424, 316, 30, 54, 4, '#8a3b4a');
  circle(ctx, 439, 332, 13, '#2e6e44');
  circle(ctx, 439, 332, 8.5, '#8a3b4a');
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    circle(ctx, 439 + Math.cos(a) * 10.8, 332 + Math.sin(a) * 10.8, 2.8, '#ffd166');
  }
  const bow = v === 0 ? '#e4572e' : '#ffd166';
  poly(ctx, [[439, 346], [426, 338], [427, 354]], bow);
  poly(ctx, [[439, 346], [452, 338], [451, 354]], bow);
  circle(ctx, 439, 346, 4, bow);
  circle(ctx, 448, 344, 2.6, '#ffd166');

  // Decorated pine centre-left; its star topper vanishes in the twin.
  pine(ctx, 262, 386, 168, '#1f4a3a', '#2a5f4a', true);
  const orn = rng(67);
  const ornCols = ['#e4572e', '#ffd166', '#ef8fa3', '#7fb2d9'];
  for (let i = 0; i < 16; i++) {
    const t = orn();
    const y = 386 - 26 - t * 118;
    const spread = 34 * (1 - t * 0.75);
    const x = 262 + (orn() - 0.5) * 2 * spread;
    circle(ctx, x, y, 4.2, ornCols[i % 4]);
    circle(ctx, x - 1.4, y - 1.4, 1.4, 'rgba(255,255,255,0.85)');
  }
  if (v === 0) {
    glow(ctx, 262, 212, 34, '#ffd166', 0.7);
    sparkle(ctx, 262, 212, 15, '#ffd166');
    sparkle(ctx, 262, 212, 8, '#fff3c4');
  }

  // Snowman; scarf colour and carrot direction are two differences.
  shadow(ctx, 352, 404, 46, 10, 0.18);
  circle(ctx, 352, 380, 30, '#fbfdff');
  circle(ctx, 352, 336, 22, '#fbfdff');
  circle(ctx, 352, 304, 16, '#fbfdff');
  ellipse(ctx, 340, 368, 12, 18, 'rgba(190,214,238,0.5)', 0.4);
  circle(ctx, 352, 332, 3.4, '#33404f');
  circle(ctx, 352, 348, 3.4, '#33404f');
  circle(ctx, 352, 364, 3.4, '#33404f');
  // twig arms
  curve(ctx, 330, 338, 306, 326, 292, 306, '#6b4a33', 4.4);
  line(ctx, 292, 306, 284, 298, '#6b4a33', 3);
  line(ctx, 296, 314, 286, 310, '#6b4a33', 3);
  curve(ctx, 374, 338, 398, 330, 410, 312, '#6b4a33', 4.4);
  line(ctx, 410, 312, 418, 304, '#6b4a33', 3);
  // face
  circle(ctx, 346, 300, 2.6, '#26313f');
  circle(ctx, 358, 300, 2.6, '#26313f');
  if (v === 0) poly(ctx, [[352, 304], [376, 308], [352, 311]], '#e4572e');
  else poly(ctx, [[352, 304], [328, 308], [352, 311]], '#e4572e');
  for (const [mx, my] of [[344, 314], [352, 317], [360, 314]]) circle(ctx, mx, my, 1.9, '#26313f');
  ellipse(ctx, 340, 310, 4.6, 3, 'rgba(244,160,180,0.65)');
  ellipse(ctx, 364, 310, 4.6, 3, 'rgba(244,160,180,0.65)');
  // hat
  rect(ctx, 330, 288, 44, 7, '#33404f');
  rrect(ctx, 338, 262, 28, 28, 3, '#3e4f63');
  rect(ctx, 338, 282, 28, 7, '#c94f6d');
  // scarf (difference)
  const scarf = v === 0 ? '#c94f6d' : '#2a9d8f';
  ctx.fillStyle = scarf;
  ctx.beginPath();
  ctx.ellipse(352, 322, 18, 6.4, 0, 0, Math.PI * 2);
  ctx.fill();
  rrect(ctx, 362, 322, 11, 30, 4, scarf);
  line(ctx, 362, 346, 373, 346, 'rgba(255,255,255,0.6)', 2.6);
  line(ctx, 362, 338, 373, 338, 'rgba(255,255,255,0.6)', 2.6);

  // Lamp post; its glow is warm in one, cool in the other. (difference)
  line(ctx, 66, 404, 66, 322, '#33404f', 6);
  curve(ctx, 66, 322, 66, 306, 84, 304, '#33404f', 5);
  const lampCol = v === 0 ? '#ffd166' : '#a8e6ff';
  glow(ctx, 88, 312, 52, lampCol, 0.65);
  poly(ctx, [[76, 304], [100, 304], [94, 326], [82, 326]], '#33404f');
  circle(ctx, 88, 315, 8, lampCol);
  ellipse(ctx, 88, 408, 34, 7, v === 0 ? 'rgba(255,209,102,0.35)' : 'rgba(168,230,255,0.35)');

  // Sled with presents; the sled changes colour. (difference)
  shadow(ctx, 470, 414, 58, 9, 0.18);
  const sled = v === 0 ? '#c94f6d' : '#2e6f8e';
  curve(ctx, 420, 406, 512, 406, 526, 392, sled, 6);
  line(ctx, 430, 406, 430, 392, sled, 5);
  line(ctx, 500, 404, 500, 392, sled, 5);
  rrect(ctx, 422, 384, 92, 10, 4, sled);
  rrect(ctx, 436, 356, 34, 28, 3, '#2a9d8f');
  rect(ctx, 450, 356, 6, 28, '#ffd166');
  rect(ctx, 436, 368, 34, 6, '#ffd166');
  rrect(ctx, 474, 362, 28, 22, 3, '#e9c46a');
  rect(ctx, 485, 362, 6, 22, '#c94f6d');
  rect(ctx, 474, 370, 28, 5, '#c94f6d');

  // Falling snow.
  const fs = rng(71);
  ctx.save();
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.35 + fs() * 0.6;
    circle(ctx, fs() * PW, fs() * PH, 1.4 + fs() * 2.2, '#ffffff');
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* 5. Desert Oasis at Dusk                                             */
/* ------------------------------------------------------------------ */

function palm(ctx, x, baseY, h, lean, leaf, leaf2, coconuts) {
  curve(ctx, x, baseY, x + lean * 0.4, baseY - h * 0.6, x + lean, baseY - h, '#7a5638', 11);
  curve(ctx, x, baseY, x + lean * 0.4, baseY - h * 0.6, x + lean, baseY - h, '#96683a', 6);
  const tx = x + lean;
  const ty = baseY - h;
  for (let i = 0; i < 8; i++) {
    const a = Math.PI * (0.08 + i * 0.12);
    const len = 74 + (i % 3) * 13;
    const ex = tx + Math.cos(a) * len * (i < 4 ? -1 : 1) * 0.92;
    const ey = ty - Math.sin(a) * 38 + 34;
    curve(ctx, tx, ty, tx + (ex - tx) * 0.55, ty - 34, ex, ey, i % 2 ? leaf : leaf2, 7.5);
  }
  for (let i = 0; i < coconuts; i++) {
    circle(ctx, tx - 10 + i * 11, ty + 10 + (i % 2) * 5, 6.4, '#6b4a2a');
  }
}

function drawDesert(ctx, v) {
  skyGrad(ctx, [[0, '#2b2350'], [0.42, '#6d3a63'], [0.68, '#c65d4e'], [0.85, '#f2a65a'], [1, '#f7c873']]);
  stars(ctx, 83, 80, 150, '#ffe9c9', 0.85);
  // Low sun disc half behind the dunes.
  glow(ctx, 420, 252, 110, '#ffb066', 0.6);
  circle(ctx, 420, 252, 40, '#ffd9a0');
  circle(ctx, 420, 252, 33, '#ffe9bd');

  // Dunes in three bands.
  poly(ctx, [[0, 300], [150, 252], [330, 292], [560, 258], [560, 430], [0, 430]], '#d98e5f');
  poly(ctx, [[0, 348], [180, 306], [380, 344], [560, 314], [560, 430], [0, 430]], '#c97a4e');
  poly(ctx, [[0, 430], [0, 388], [220, 362], [440, 392], [560, 376], [560, 430]], '#e8a868');
  curve(ctx, 20, 330, 180, 300, 340, 332, 'rgba(255,220,180,0.5)', 3);
  curve(ctx, 240, 386, 380, 362, 540, 388, 'rgba(255,220,180,0.45)', 3);

  // Oasis pond with reflection and a lily that comes and goes.
  ellipse(ctx, 150, 392, 118, 30, '#3d8ab0');
  ellipse(ctx, 150, 388, 104, 24, '#57a8c8');
  ellipse(ctx, 150, 384, 70, 14, '#8fd0e8');
  for (const [rx, ry, rw] of [[96, 390, 26], [150, 398, 34], [206, 390, 22]]) {
    ellipse(ctx, rx, ry, rw, 3, 'rgba(255,230,190,0.55)');
  }
  if (v === 0) {
    ellipse(ctx, 196, 380, 15, 6, '#4e9a5e');
    poly(ctx, [[196, 380], [210, 374], [210, 386]], '#57a8c8');
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
      ellipse(ctx, 196 + Math.cos(a) * 5, 372 + Math.sin(a) * 4, 5, 3.4, '#ff8fa3', a);
    }
    circle(ctx, 196, 372, 3.2, '#ffd166');
  }
  // Reeds at the pond edge.
  for (const rx of [44, 58, 248, 262]) {
    curve(ctx, rx, 398, rx - 4, 366, rx - 9, 344, '#4e7a52', 4);
    curve(ctx, rx + 6, 398, rx + 10, 370, rx + 16, 350, '#5d8a5e', 4);
    ellipse(ctx, rx - 9, 342, 4, 9, '#8a5a36');
  }

  // Palms; the left palm's coconuts differ in number. (difference)
  palm(ctx, 84, 386, 168, 34, '#2e6e4a', '#3e8a5a', v === 0 ? 3 : 1);
  palm(ctx, 508, 372, 140, -30, '#2e6e4a', '#3e8a5a', 2);
  palm(ctx, 452, 356, 96, -18, '#357a50', '#478f62', 2);

  // Tents; the big tent's flag changes colour. (difference)
  shadow(ctx, 330, 392, 92, 13, 0.2);
  poly(ctx, [[252, 388], [330, 288], [408, 388]], '#a34a52');
  poly(ctx, [[330, 288], [408, 388], [362, 388]], '#8a3b46');
  poly(ctx, [[252, 388], [330, 288], [362, 388]], '#b85a5e');
  poly(ctx, [[312, 388], [330, 336], [348, 388]], '#4a2430');
  poly(ctx, [[312, 388], [330, 336], [322, 388]], '#5d2f3a');
  for (let i = 0; i < 4; i++) {
    const t = 0.24 + i * 0.19;
    const y = 288 + t * 100;
    const half = t * 78;
    line(ctx, 330 - half, y, 330 + half, y, 'rgba(255,220,180,0.4)', 3);
  }
  line(ctx, 330, 288, 330, 262, '#6b4a33', 4);
  poly(ctx, [[330, 262], [330, 278], [356, 270]], v === 0 ? '#ffd166' : '#2ec4b6');
  // Small tent.
  poly(ctx, [[404, 392], [452, 322], [500, 392]], '#2e6f8e');
  poly(ctx, [[452, 322], [500, 392], [470, 392]], '#265d78');
  poly(ctx, [[440, 392], [452, 356], [464, 392]], '#17303e');
  line(ctx, 452, 322, 452, 304, '#6b4a33', 3.4);
  poly(ctx, [[452, 304], [452, 316], [470, 310]], '#ef8fa3');

  // Camel resting by the tents; its saddle blanket changes colour.
  shadow(ctx, 196, 352, 62, 10, 0.2);
  ellipse(ctx, 196, 322, 46, 24, '#c98d54');
  ellipse(ctx, 182, 300, 20, 16, '#d9a05b');
  curve(ctx, 232, 312, 252, 288, 254, 262, '#c98d54', 17);
  ellipse(ctx, 262, 256, 17, 10, '#d9a05b', 0.35);
  poly(ctx, [[248, 248], [244, 236], [254, 244]], '#c98d54');
  circle(ctx, 266, 252, 2.8, '#3a2a1a');
  ellipse(ctx, 276, 262, 6, 4, '#b97f3e', 0.4);
  curve(ctx, 152, 314, 140, 332, 144, 350, '#b97f3e', 6);
  circle(ctx, 145, 352, 5, '#8a5a2e');
  // folded legs
  ellipse(ctx, 168, 344, 22, 9, '#b97f3e');
  ellipse(ctx, 222, 344, 22, 9, '#b97f3e');
  // saddle blanket (difference)
  const blanket = v === 0 ? '#7b5ea7' : '#c94f6d';
  rrect(ctx, 168, 290, 44, 32, 6, blanket);
  rect(ctx, 168, 301, 44, 6, '#ffd166');
  for (let i = 0; i < 5; i++) line(ctx, 174 + i * 9, 322, 174 + i * 9, 332, blanket, 3.4);
  sparkle(ctx, 183, 306, 6, '#ffd166');

  // Lanterns on poles; one is missing in the twin. (difference)
  for (const [lx, ly] of [[276, 352], [420, 404]]) {
    line(ctx, lx, ly + 34, lx, ly - 26, '#5d4028', 5);
    lantern(ctx, lx, ly - 34, 13, '#ffb703');
  }
  if (v === 0) {
    line(ctx, 96, 330, 96, 272, '#5d4028', 5);
    lantern(ctx, 96, 264, 13, '#ff8fa3');
  }

  // Cactus with a flower that changes colour. (difference)
  shadow(ctx, 530, 420, 30, 7, 0.2);
  rrect(ctx, 520, 340, 20, 78, 10, '#3e7a52');
  rrect(ctx, 498, 362, 13, 34, 6, '#3e7a52');
  rect(ctx, 498, 388, 26, 11, '#3e7a52');
  rrect(ctx, 544, 352, 12, 30, 6, '#478f62');
  rect(ctx, 530, 374, 26, 11, '#478f62');
  for (let i = 0; i < 6; i++) line(ctx, 526 + (i % 2) * 8, 352 + i * 11, 526 + (i % 2) * 8, 358 + i * 11, 'rgba(220,255,225,0.55)', 2);
  const cactusFlower = v === 0 ? '#ef476f' : '#ffd166';
  for (let p = 0; p < 6; p++) {
    const a = (p / 6) * Math.PI * 2;
    circle(ctx, 530 + Math.cos(a) * 7, 334 + Math.sin(a) * 6, 5.4, cactusFlower);
  }
  circle(ctx, 530, 334, 4, '#fff3c4');

  // Clay jars by the big tent; one jar fewer in the twin. (difference)
  const jars = v === 0 ? [238, 262, 286] : [238, 286];
  for (const jx of jars) {
    ellipse(ctx, jx, 402, 13, 16, '#b56545');
    rect(ctx, jx - 6, 380, 12, 9, '#a35438');
    ellipse(ctx, jx, 380, 7, 3, '#7a3c26');
    curve(ctx, jx - 12, 396, jx, 402, jx + 12, 396, '#ffd9a0', 2.6);
  }

  // Extra star cluster, only in the original. (difference)
  if (v === 0) {
    sparkle(ctx, 150, 70, 9, '#ffe9c9');
    sparkle(ctx, 178, 92, 6, '#ffe9c9');
    sparkle(ctx, 128, 98, 5, '#ffe9c9');
  }
  sparkle(ctx, 330, 60, 7, 'rgba(255,233,201,0.85)');
  sparkle(ctx, 70, 130, 6, 'rgba(255,233,201,0.8)');
}

/* ------------------------------------------------------------------ */
/* 6. Coral Reef                                                       */
/* ------------------------------------------------------------------ */

function fish(ctx, x, y, s, body, fin, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * flip, s);
  poly(ctx, [[14, 0], [28, -11], [28, 11]], fin);
  ellipse(ctx, 0, 0, 19, 11, body);
  poly(ctx, [[-4, -10], [6, -19], [10, -8]], fin);
  ellipse(ctx, 2, 6, 8, 4.6, fin, 0.5);
  circle(ctx, -11, -2.6, 2.8, '#12303e');
  circle(ctx, -12, -3.6, 1.1, '#ffffff');
  curve(ctx, -5, -8, -1, 0, -5, 8, 'rgba(18,48,62,0.35)', 2.4);
  ctx.restore();
}

function drawReef(ctx, v) {
  skyGrad(ctx, [[0, '#7fd4e8'], [0.35, '#3d9ec4'], [0.7, '#1f6f9e'], [1, '#175a86']]);
  // Light rays from the surface.
  ctx.save();
  ctx.globalAlpha = 0.16;
  for (const [rx, rw] of [[70, 46], [210, 64], [380, 52], [500, 40]]) {
    poly(ctx, [[rx, 0], [rx + rw, 0], [rx + rw + 70, 430], [rx + 40, 430]], '#eafcff');
  }
  ctx.restore();
  // Sandy floor.
  poly(ctx, [[0, 430], [0, 386], [160, 368], [340, 384], [560, 366], [560, 430]], '#e8d29a');
  poly(ctx, [[0, 430], [0, 404], [220, 390], [560, 398], [560, 430]], '#dfc084');
  const peb = rng(97);
  for (let i = 0; i < 34; i++) {
    ellipse(ctx, peb() * PW, 392 + peb() * 34, 4 + peb() * 8, 2.4 + peb() * 2.6, 'rgba(160,125,70,0.4)');
  }

  // Distant rock arch and silhouettes.
  poly(ctx, [[0, 430], [0, 300], [60, 262], [110, 316], [96, 430]], '#1c5a7e');
  poly(ctx, [[560, 430], [560, 286], [500, 250], [458, 322], [472, 430]], '#1c5a7e');
  fish(ctx, 90, 120, 0.7, 'rgba(23,90,134,0.65)', 'rgba(23,90,134,0.65)');
  fish(ctx, 140, 96, 0.55, 'rgba(23,90,134,0.55)', 'rgba(23,90,134,0.55)');
  fish(ctx, 470, 84, 0.6, 'rgba(23,90,134,0.6)', 'rgba(23,90,134,0.6)', -1);

  // Seaweed forests.
  for (const [sx, sh, col] of [[36, 120, '#2e8a5e'], [58, 92, '#3aa06e'], [500, 128, '#2e8a5e'], [526, 96, '#3aa06e'], [300, 66, '#357a62']]) {
    for (let b = 0; b < 4; b++) {
      const bx = sx + b * 9 - 13;
      curve(ctx, bx, 404, bx + (b % 2 ? 14 : -14), 404 - sh * 0.55, bx + (b % 2 ? -6 : 8), 404 - sh, col, 6.5);
    }
  }

  // Corals: branching staghorn left, brain coral right, fans.
  ctx.strokeStyle = '#ff8c69';
  ctx.lineCap = 'round';
  const branch = (x, y, ang, len, w, depth) => {
    if (depth === 0 || len < 7) {
      circle(ctx, x, y, w * 0.75, '#ffb59a');
      return;
    }
    const ex = x + Math.cos(ang) * len;
    const ey = y + Math.sin(ang) * len;
    line(ctx, x, y, ex, ey, depth % 2 ? '#ff8c69' : '#f2795c', w);
    branch(ex, ey, ang - 0.42, len * 0.74, w * 0.72, depth - 1);
    branch(ex, ey, ang + 0.38, len * 0.74, w * 0.72, depth - 1);
  };
  branch(120, 398, -Math.PI / 2, 42, 11, 4);
  branch(168, 402, -Math.PI / 2 + 0.2, 32, 9, 3);
  // Brain coral.
  ellipse(ctx, 448, 398, 52, 30, '#c77dff');
  ellipse(ctx, 448, 392, 44, 24, '#d8a6ff');
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = 'rgba(110,60,160,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(448, 394, 38 - i * 7, 19 - i * 3.4, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }
  // Tube sponges.
  // Tube sponges; the pink one turns teal in the twin. (difference)
  for (const [tx, th, col] of [[216, 52, '#ffd166'], [240, 38, '#f2a65a'], [392, 44, v === 0 ? '#ef8fa3' : '#2ec4b6']]) {
    poly(ctx, [[tx - 11, 404], [tx + 11, 404], [tx + 8, 404 - th], [tx - 8, 404 - th]], col);
    ellipse(ctx, tx, 404 - th, 8, 3.6, 'rgba(90,50,20,0.55)');
  }
  // Anemone with a clownfish; the clownfish stripe vanishes in the twin.
  for (let i = 0; i < 14; i++) {
    const a = Math.PI + (i / 13) * Math.PI;
    const ex = 330 + Math.cos(a) * 30;
    const ey = 402 + Math.sin(a) * 26;
    curve(ctx, 330, 402, 330 + Math.cos(a) * 18, 402 + Math.sin(a) * 16, ex, ey, i % 2 ? '#ff8fa3' : '#ffb3c6', 5.5);
    circle(ctx, ex, ey, 3.6, '#ffd6e0');
  }
  fish(ctx, 330, 362, 0.85, '#ff8c42', '#f2792e');
  if (v === 0) {
    ctx.save();
    ctx.translate(330, 362);
    ctx.scale(0.85, 0.85);
    poly(ctx, [[-2, -10.6], [5, -10.2], [5, 10.2], [-2, 10.6]], '#ffffff');
    poly(ctx, [[-14, -8], [-9, -9.4], [-9, 9.4], [-14, 8]], '#ffffff');
    ctx.restore();
  }

  // Turtle centre; one shell spot changes colour. (difference)
  shadow(ctx, 238, 300, 66, 12, 0.14);
  ellipse(ctx, 196, 252, 26, 11, '#5d9c6e', -0.7);
  ellipse(ctx, 282, 254, 26, 11, '#5d9c6e', 0.7);
  ellipse(ctx, 206, 292, 22, 10, '#4e8a5e', 0.6);
  ellipse(ctx, 272, 292, 22, 10, '#4e8a5e', -0.6);
  ellipse(ctx, 238, 268, 56, 38, '#3e7a52');
  ellipse(ctx, 238, 264, 48, 31, '#57a06e');
  const spots = [[214, 248], [240, 242], [264, 252], [222, 272], [252, 276], [238, 262]];
  spots.forEach(([sx, sy], i) => {
    const col = i === 4 && v === 1 ? '#ffd166' : '#2e5f40';
    poly(ctx, [[sx - 11, sy], [sx - 5, sy - 9], [sx + 6, sy - 9], [sx + 11, sy], [sx + 5, sy + 9], [sx - 6, sy + 9]], col);
  });
  circle(ctx, 302, 262, 15, '#6ab07e');
  circle(ctx, 307, 258, 3, '#12303e');
  curve(ctx, 308, 268, 313, 270, 316, 266, '#2e5f40', 2.2);
  ellipse(ctx, 296, 270, 4.6, 3, 'rgba(255,160,170,0.6)');

  // Fish school; one fish changes colour. (difference)
  fish(ctx, 120, 180, 1, '#ffd166', '#f2a65a');
  fish(ctx, 176, 150, 0.85, '#7fd4e8', '#4aa8c8');
  fish(ctx, 150, 222, 0.8, v === 0 ? '#ef8fa3' : '#8ac926', v === 0 ? '#d96a88' : '#6a9a1e');
  fish(ctx, 428, 168, 0.95, '#c77dff', '#a65ee8', -1);
  fish(ctx, 478, 210, 0.8, '#ffd166', '#f2a65a', -1);
  fish(ctx, 388, 118, 0.7, '#ff8c69', '#e86a4a', -1);

  // Jellyfish; its bell changes colour. (difference)
  const jelly = v === 0 ? 'rgba(255,170,205,0.85)' : 'rgba(150,220,255,0.85)';
  glow(ctx, 84, 292, 52, jelly, 0.5);
  ctx.fillStyle = jelly;
  ctx.beginPath();
  ctx.arc(84, 292, 27, Math.PI, 0);
  ctx.quadraticCurveTo(84, 306, 57, 292);
  ctx.fill();
  ellipse(ctx, 74, 278, 9, 6, 'rgba(255,255,255,0.55)', -0.5);
  for (let i = 0; i < 6; i++) {
    const tx = 64 + i * 8;
    curve(ctx, tx, 296, tx - 7, 322, tx + 3, 348, jelly, 4);
  }
  circle(ctx, 77, 288, 2.6, '#5a3060');
  circle(ctx, 91, 288, 2.6, '#5a3060');
  curve(ctx, 79, 294, 84, 297, 89, 294, '#5a3060', 2);

  // Treasure chest; open with coins vs shut. (difference)
  shadow(ctx, 150, 420, 56, 9, 0.2);
  rrect(ctx, 108, 384, 84, 36, 6, '#7a4a2e');
  for (let i = 0; i < 3; i++) line(ctx, 108, 396 + i * 11, 192, 396 + i * 11, 'rgba(60,34,16,0.55)', 2.6);
  rect(ctx, 108, 384, 84, 8, '#96683a');
  if (v === 0) {
    ctx.save();
    ctx.translate(108, 384);
    ctx.rotate(-0.62);
    rrect(ctx, 0, -26, 84, 26, 12, '#8a5a36');
    rect(ctx, 36, -26, 12, 26, '#c9a227');
    ctx.restore();
    for (const [cx, cy] of [[126, 382], [146, 376], [166, 382], [136, 388], [158, 388]]) {
      circle(ctx, cx, cy, 8, '#ffd166');
      circle(ctx, cx, cy, 5, '#f2b93c');
    }
    sparkle(ctx, 150, 362, 9, '#fff3c4');
    sparkle(ctx, 124, 372, 6, '#fff3c4');
  } else {
    ctx.beginPath();
    ctx.arc(150, 384, 42, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#8a5a36';
    ctx.fill();
    rect(ctx, 144, 344, 12, 40, '#c9a227');
  }
  rrect(ctx, 141, 392, 18, 20, 4, '#c9a227');
  circle(ctx, 150, 400, 4, '#7a5a10');
  rect(ctx, 148.6, 400, 2.8, 7, '#7a5a10');

  // Starfish on the sand; it changes colour. (difference)
  const starCol = v === 0 ? '#ff9f1c' : '#c77dff';
  ctx.save();
  ctx.translate(486, 404);
  ctx.rotate(0.4);
  ctx.fillStyle = starCol;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? 24 : 10.5;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  for (const [dx, dy] of [[0, 0], [0, -13], [11, 6], [-11, 6], [7, -4], [-7, -4]]) {
    circle(ctx, dx, dy, 2.6, 'rgba(255,255,255,0.75)');
  }
  ctx.restore();

  // Bubbles; the tall column loses bubbles in the twin. (difference)
  const bubbleCols = [
    { x: 352, n: v === 0 ? 6 : 3, y0: 330 },
    { x: 96, n: 4, y0: 240 },
    { x: 512, n: 5, y0: 300 },
  ];
  for (const col of bubbleCols) {
    for (let i = 0; i < col.n; i++) {
      const bx = col.x + Math.sin(i * 1.7) * 9;
      const by = col.y0 - i * 34;
      const br = 4 + (i % 3) * 2.2;
      ctx.strokeStyle = 'rgba(230,250,255,0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.stroke();
      circle(ctx, bx - br * 0.35, by - br * 0.35, br * 0.28, 'rgba(255,255,255,0.9)');
    }
  }
  // Drifting motes.
  const mo = rng(103);
  ctx.save();
  for (let i = 0; i < 42; i++) {
    ctx.globalAlpha = 0.25 + mo() * 0.5;
    circle(ctx, mo() * PW, mo() * 360, 1.3 + mo() * 1.8, '#eafcff');
  }
  ctx.restore();
}

export const SCENES_B = [
  {
    id: 'snowy-village',
    title: 'Snowy Village',
    blurb: 'Cocoa weather, one proud snowman.',
    draw: drawSnow,
    diffs: [
      { id: 'smoke', name: 'Chimney smoke thinned out', x: 186, y: 168, r: 38 },
      { id: 'star', name: 'The tree-top star vanished', x: 262, y: 212, r: 30 },
      { id: 'window', name: 'A cottage window went dark', x: 163, y: 311, r: 30 },
      { id: 'bow', name: 'The wreath bow changed colour', x: 439, y: 346, r: 30 },
      { id: 'carrot', name: "The snowman's carrot flipped sides", x: 352, y: 307, r: 34 },
      { id: 'scarf', name: "The snowman's scarf changed colour", x: 358, y: 334, r: 34 },
      { id: 'lamp', name: 'The lamp glow changed colour', x: 88, y: 315, r: 32 },
      { id: 'sled', name: 'The sled changed colour', x: 468, y: 394, r: 42 },
    ],
  },
  {
    id: 'desert-oasis',
    title: 'Desert Oasis at Dusk',
    blurb: 'Palms, tents and a resting camel.',
    draw: drawDesert,
    diffs: [
      { id: 'stars', name: 'A star cluster faded', x: 152, y: 84, r: 36 },
      { id: 'coconuts', name: 'Coconuts went from three to one', x: 118, y: 228, r: 34 },
      { id: 'flag', name: "The big tent's flag changed colour", x: 343, y: 270, r: 30 },
      { id: 'lantern', name: 'A lantern went missing', x: 96, y: 290, r: 32 },
      { id: 'blanket', name: "The camel's blanket changed colour", x: 183, y: 305, r: 38 },
      { id: 'cactus-flower', name: 'The cactus flower changed colour', x: 530, y: 334, r: 30 },
      { id: 'lily', name: 'The pond lily vanished', x: 196, y: 378, r: 32 },
      { id: 'jars', name: 'One clay jar fewer', x: 262, y: 396, r: 32 },
    ],
  },
  {
    id: 'coral-reef',
    title: 'Coral Reef',
    blurb: 'A turtle, a chest, and bubbles everywhere.',
    draw: drawReef,
    diffs: [
      { id: 'fish-colour', name: 'A fish changed colour', x: 150, y: 222, r: 34 },
      { id: 'shell-spot', name: 'A turtle shell spot turned gold', x: 252, y: 276, r: 30 },
      { id: 'jellyfish', name: 'The jellyfish changed colour', x: 84, y: 300, r: 40 },
      { id: 'clownfish', name: 'The clownfish lost its stripes', x: 330, y: 362, r: 34 },
      { id: 'bubbles', name: 'Bubbles went missing', x: 352, y: 212, r: 40 },
      { id: 'sponge', name: 'A tube sponge changed colour', x: 392, y: 382, r: 30 },
      { id: 'chest', name: 'The treasure chest slammed shut', x: 150, y: 378, r: 48 },
      { id: 'starfish', name: 'The starfish changed colour', x: 486, y: 404, r: 34 },
    ],
  },
];

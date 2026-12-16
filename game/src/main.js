// Lantern Twins — a spot-the-difference stroll.
//
// Two near-identical hand-drawn pictures sit side by side: the Original and
// its Twin. Eight small things differ between them. Click a difference in
// either picture to ring it in gold on both; find them all before the lanterns
// burn down. Six scenes, three difficulties, hints that pulse a region (never
// the exact spot), a comparing loupe, combos, stars and saved progress.
//
// Everything is drawn on one canvas; scene art lives in scenes1.js/scenes2.js,
// shared brushes in art.js, synthesized sound in audio.js. No network, no
// image files, no fonts beyond the system stack.

import { PW, PH, circle, ellipse, rrect, rect, line, glow, sparkle, lantern } from './art.js';
import { SCENES_A } from './scenes1.js';
import { SCENES_B } from './scenes2.js';
import * as sfx from './audio.js';

const SCENES = [...SCENES_A, ...SCENES_B];
const W = 1280;
const H = 720;
const PANEL_Y = 106;
const PANEL_X = [36, 684]; // left edges of Original and Twin
const SPINE_X = 640; // centre column between the panels

const DIFFICULTIES = {
  relaxed: { label: 'Relaxed', time: 0, hints: 5, missPenalty: 0, blurb: 'No clock, five hints' },
  classic: { label: 'Classic', time: 240, hints: 3, missPenalty: 5, blurb: '4:00, three hints' },
  sharp: { label: 'Sharp Eyes', time: 150, hints: 2, missPenalty: 10, blurb: '2:30, two hints, misses cost 10s' },
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

/* ---------------- state ---------------- */

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot'); // deterministic screenshot states

const store = loadStore();
const game = {
  state: 'play', // play | menu | pause | win | lose
  level: 0,
  difficulty: store.difficulty in DIFFICULTIES ? store.difficulty : 'classic',
  found: new Set(),
  foundAt: new Map(), // diff id -> timestamp, for the ring pop animation
  score: 0,
  combo: 0,
  bestCombo: 0,
  misclicks: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 240,
  elapsed: 0,
  hintPulse: null, // {x, y, until}
  marks: [], // fading red X misclick marks {panel, x, y, until}
  particles: [],
  floaters: [], // floating score text {x, y, text, until, color}
  shakeUntil: 0,
  loupe: false,
  pointer: { x: -999, y: -999, panel: -1, px: 0, py: 0 },
  cross: { panel: 0, x: PW / 2, y: PH / 2, visible: false },
  message: '',
  messageUntil: 0,
  lastTickSecond: -1,
  startedAt: 0,
};

let panelCanvases = [null, null]; // offscreen renders of the two pictures
let view = { scale: 1, ox: 0, oy: 0 };

function loadStore() {
  try {
    const raw = localStorage.getItem('lantern-twins-v1');
    if (raw) return { unlocked: 1, stars: {}, best: {}, difficulty: 'classic', muted: false, ...JSON.parse(raw) };
  } catch { /* private mode etc. — play without saving */ }
  return { unlocked: 1, stars: {}, best: {}, difficulty: 'classic', muted: false };
}

function saveStore() {
  try {
    localStorage.setItem('lantern-twins-v1', JSON.stringify(store));
  } catch { /* ignore */ }
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

/* ---------------- level setup ---------------- */

function renderPanels() {
  const scene = SCENES[game.level];
  panelCanvases = [0, 1].map((variant) => {
    const c = document.createElement('canvas');
    c.width = PW * 2;
    c.height = PH * 2;
    const g = c.getContext('2d');
    g.scale(2, 2);
    scene.draw(g, variant);
    return c;
  });
}

function startLevel(index, { keepState = false } = {}) {
  game.level = Math.max(0, Math.min(SCENES.length - 1, index));
  const diff = DIFFICULTIES[game.difficulty];
  game.found = new Set();
  game.foundAt = new Map();
  game.score = 0;
  game.combo = 0;
  game.bestCombo = 0;
  game.misclicks = 0;
  game.hintsLeft = diff.hints;
  game.hintsUsed = 0;
  game.timeLeft = diff.time;
  game.elapsed = 0;
  game.hintPulse = null;
  game.marks = [];
  game.particles = [];
  game.floaters = [];
  game.cross = { panel: 0, x: PW / 2, y: PH / 2, visible: false };
  game.lastTickSecond = -1;
  if (!keepState) game.state = 'play';
  renderPanels();
  const scene = SCENES[game.level];
  announce(`${scene.title}. ${scene.diffs.length} differences to find.`);
  say(`${scene.title} — find ${scene.diffs.length} differences`, 2600);
}

function say(text, ms = 2200) {
  game.message = text;
  game.messageUntil = performance.now() + ms;
}

function remaining() {
  return SCENES[game.level].diffs.length - game.found.size;
}

/* ---------------- gameplay ---------------- */

function guess(panel, px, py) {
  if (game.state !== 'play') return;
  const scene = SCENES[game.level];
  let best = null;
  let bestDist = Infinity;
  for (const d of scene.diffs) {
    if (game.found.has(d.id)) continue;
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist <= d.r + 6 && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  const now = performance.now();
  if (best) {
    game.found.add(best.id);
    game.foundAt.set(best.id, now);
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const gained = 100 + (game.combo - 1) * 25;
    game.score += gained;
    sfx.sfxFound(game.combo - 1);
    burst(PANEL_X[panel] + best.x, PANEL_Y + best.y);
    burst(PANEL_X[1 - panel] + best.x, PANEL_Y + best.y);
    game.floaters.push({
      x: PANEL_X[panel] + best.x, y: PANEL_Y + best.y - best.r - 8,
      text: `+${gained}`, until: now + 1100, color: '#ffd166',
    });
    say(best.name, 2400);
    announce(`Found: ${best.name}. ${remaining()} to go.`);
    if (remaining() === 0) winLevel();
  } else {
    game.combo = 0;
    game.misclicks += 1;
    const penalty = DIFFICULTIES[game.difficulty].missPenalty;
    if (penalty && game.timeLeft > 0) game.timeLeft = Math.max(0, game.timeLeft - penalty);
    game.score = Math.max(0, game.score - 15);
    game.marks.push({ panel, x: px, y: py, until: now + 650 });
    game.shakeUntil = now + 260;
    sfx.sfxMiss();
    say(penalty ? `Not there — minus ${penalty} seconds` : 'Not there — keep looking', 1500);
    if (game.timeLeft === 0 && DIFFICULTIES[game.difficulty].time > 0) loseLevel();
  }
}

function useHint() {
  if (game.state !== 'play' || game.hintsLeft <= 0) return;
  const unfound = SCENES[game.level].diffs.filter((d) => !game.found.has(d.id));
  if (!unfound.length) return;
  const target = unfound[Math.floor(Math.random() * unfound.length)];
  // Pulse a region near the difference, never its exact centre.
  const ang = Math.random() * Math.PI * 2;
  const off = 18 + Math.random() * 26;
  game.hintPulse = {
    x: Math.max(46, Math.min(PW - 46, target.x + Math.cos(ang) * off)),
    y: Math.max(46, Math.min(PH - 46, target.y + Math.sin(ang) * off)),
    startedAt: performance.now(),
    until: performance.now() + 2600,
  };
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 40);
  sfx.sfxHint();
  say('A lantern glows near one difference…', 2000);
}

function winLevel() {
  game.state = 'win';
  const timeBonus = DIFFICULTIES[game.difficulty].time > 0 ? Math.round(game.timeLeft) * 2 : 0;
  game.score += timeBonus;
  game.timeBonus = timeBonus;
  const stars = game.misclicks <= 1 && game.hintsUsed === 0 ? 3
    : game.misclicks <= 4 && game.hintsUsed <= 1 ? 2 : 1;
  game.starsEarned = stars;
  const scene = SCENES[game.level];
  store.stars[scene.id] = Math.max(store.stars[scene.id] || 0, stars);
  store.best[scene.id] = Math.max(store.best[scene.id] || 0, game.score);
  store.unlocked = Math.max(store.unlocked, Math.min(SCENES.length, game.level + 2));
  saveStore();
  sfx.sfxWin();
  for (let i = 0; i < 90; i++) {
    game.particles.push({
      x: 140 + Math.random() * (W - 280), y: 120 + Math.random() * 220,
      vx: (Math.random() - 0.5) * 130, vy: 40 + Math.random() * 130,
      r: 2.4 + Math.random() * 3.4, life: 1,
      color: ['#ffd166', '#ef8fa3', '#8ac926', '#7fd4e8', '#c77dff'][i % 5],
    });
  }
  announce(`Scene complete. Score ${game.score}, ${stars} stars.`);
}

function loseLevel() {
  game.state = 'lose';
  sfx.sfxLose();
  announce(`Time up. ${remaining()} differences were still hiding.`);
}

function burst(x, y) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 46 + Math.random() * 110;
    game.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 34,
      r: 2 + Math.random() * 3, life: 1,
      color: ['#ffd166', '#ffe9a3', '#ef8fa3', '#ffffff'][i % 4],
    });
  }
}

/* ---------------- buttons ---------------- */

// Buttons are rebuilt each frame into this list so hit-testing always matches
// what is on screen. Each: {x, y, w, h, label, action, kind, disabled}
let buttons = [];
let overlayButtonStart = Infinity; // buttons before this index sit under an overlay

function addButton(x, y, w, h, label, action, kind = 'normal', disabled = false) {
  buttons.push({ x, y, w, h, label, action, kind, disabled });
  return buttons[buttons.length - 1];
}

function drawButton(b, now) {
  const hover = !b.disabled
    && game.pointer.x >= b.x && game.pointer.x <= b.x + b.w
    && game.pointer.y >= b.y && game.pointer.y <= b.y + b.h;
  const palettes = {
    normal: ['#3a2c5e', '#4a3a75', '#f3e9ff'],
    primary: ['#c94f6d', '#e06584', '#ffffff'],
    gold: ['#b97f1e', '#d9a441', '#fff8e6'],
    ghost: ['rgba(58,44,94,0.55)', 'rgba(80,62,122,0.75)', '#d9ccf5'],
  };
  const [base, hot, fg] = palettes[b.kind] || palettes.normal;
  ctx.save();
  if (b.disabled) ctx.globalAlpha = 0.42;
  rrect(ctx, b.x, b.y + 3, b.w, b.h, 12, 'rgba(8,5,20,0.45)');
  rrect(ctx, b.x, b.y, b.w, b.h, 12, hover ? hot : base);
  ctx.strokeStyle = 'rgba(255,233,201,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(b.x + 0.7, b.y + 0.7, b.w - 1.4, b.h - 1.4, 11);
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = `600 ${b.h >= 44 ? 17 : 14.5}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.restore();
  void now;
}

/* ---------------- drawing ---------------- */

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawBackdrop(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d1533');
  g.addColorStop(0.55, '#241a42');
  g.addColorStop(1, '#17102b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // A few drifting paper lanterns and sparkles behind everything.
  const drift = shotMode ? 0 : Math.sin(now / 2600) * 5;
  lantern(ctx, 52, 6 + drift, 13, '#ef476f');
  lantern(ctx, 1216, 2 - drift, 13, '#ffb703');
  for (const [sx, sy, sr] of [[180, 40, 6], [1090, 56, 7], [430, 26, 5], [880, 30, 5], [90, 668, 6], [1196, 660, 6]]) {
    sparkle(ctx, sx, sy, sr, 'rgba(255,233,201,0.5)');
  }
}

function drawHeader(now) {
  ctx.textBaseline = 'middle';
  // Logo lantern + title.
  lantern(ctx, 58, 12, 15, '#ef476f');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffeec2';
  ctx.font = '700 30px Georgia, "Times New Roman", serif';
  ctx.fillText('Lantern Twins', 88, 34);
  ctx.fillStyle = '#b8a6dd';
  ctx.font = '500 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('a spot-the-difference stroll', 90, 60);

  // Scene name + progress dots, centred.
  const scene = SCENES[game.level];
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px Georgia, "Times New Roman", serif';
  ctx.fillText(`${game.level + 1}. ${scene.title}`, SPINE_X, 32);
  SCENES.forEach((s, i) => {
    const x = SPINE_X + (i - (SCENES.length - 1) / 2) * 26;
    const done = (store.stars[s.id] || 0) > 0;
    circle(ctx, x, 60, i === game.level ? 7 : 5, i === game.level ? '#ffd166' : done ? '#8ac926' : 'rgba(184,166,221,0.45)');
  });

  // Timer and score pills, right.
  const timed = DIFFICULTIES[game.difficulty].time > 0;
  const shown = timed ? game.timeLeft : game.elapsed;
  const urgent = timed && game.timeLeft <= 30 && game.state === 'play';
  rrect(ctx, 946, 14, 128, 46, 14, urgent && Math.floor(now / 400) % 2 ? '#7a2436' : '#322457');
  ctx.fillStyle = urgent ? '#ffb3c6' : '#d9ccf5';
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(timed ? 'TIME LEFT' : 'TIME', 1010, 27);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(fmtTime(shown), 1010, 48);
  rrect(ctx, 1086, 14, 140, 46, 14, '#322457');
  ctx.fillStyle = '#d9ccf5';
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SCORE', 1156, 27);
  ctx.fillStyle = '#ffd166';
  ctx.font = '700 24px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(game.score), 1156, 48);

  // Panel labels.
  for (const [i, label] of [[0, 'THE ORIGINAL'], [1, 'THE TWIN']]) {
    const cx = PANEL_X[i] + PW / 2;
    rrect(ctx, cx - 86, 76, 172, 24, 12, i === 0 ? '#3d8ab0' : '#c94f6d');
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(label, cx, 89);
  }
}

function drawPanels(now) {
  const scene = SCENES[game.level];
  const shaking = now < game.shakeUntil && !shotMode;
  const shakeX = shaking ? Math.sin(now / 18) * 4 * ((game.shakeUntil - now) / 260) : 0;

  for (let panel = 0; panel < 2; panel++) {
    const x = PANEL_X[panel] + shakeX;
    const y = PANEL_Y;
    // Frame with a soft shadow and gold inner edge.
    rrect(ctx, x - 5, y - 3, PW + 10, PH + 12, 16, 'rgba(6,4,16,0.55)');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, PW, PH, 12);
    ctx.clip();
    if (panelCanvases[panel]) ctx.drawImage(panelCanvases[panel], x, y, PW, PH);

    // Hint pulse: expanding rings around a region, on both pictures.
    if (game.hintPulse && now < game.hintPulse.until) {
      const elapsed = Math.max(0, now - (game.hintPulse.startedAt || now));
      for (let k = 0; k < 3; k++) {
        const phase = ((elapsed / 950) + k / 3) % 1;
        ctx.strokeStyle = `rgba(255,209,102,${0.85 * (1 - phase)})`;
        ctx.lineWidth = 4 - phase * 2;
        ctx.beginPath();
        ctx.arc(x + game.hintPulse.x, y + game.hintPulse.y, 16 + phase * 62, 0, Math.PI * 2);
        ctx.stroke();
      }
      glow(ctx, x + game.hintPulse.x, y + game.hintPulse.y, 54, '#ffd166', 0.35);
    }

    // Found rings on both panels.
    for (const d of scene.diffs) {
      if (!game.found.has(d.id)) continue;
      const age = shotMode ? 9999 : now - (game.foundAt.get(d.id) || 0);
      const pop = age < 320 ? 1 + Math.sin((age / 320) * Math.PI) * 0.35 : 1;
      const r = (d.r + 7) * pop;
      ctx.strokeStyle = 'rgba(90,50,0,0.55)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(x + d.x, y + d.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.arc(x + d.x, y + d.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x + d.x, y + d.y, r - 4, 0, Math.PI * 2);
      ctx.stroke();
      // Check badge at the ring's shoulder.
      const bx = x + d.x + r * 0.72;
      const by = y + d.y - r * 0.72;
      circle(ctx, bx, by, 11, '#8ac926');
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 5, by);
      ctx.lineTo(bx - 1.4, by + 4);
      ctx.lineTo(bx + 5.4, by - 4.4);
      ctx.stroke();
    }

    // On a loss, reveal what was hiding with dashed rings.
    if (game.state === 'lose') {
      for (const d of scene.diffs) {
        if (game.found.has(d.id)) continue;
        ctx.strokeStyle = '#ff8fa3';
        ctx.lineWidth = 3.4;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(x + d.x, y + d.y, d.r + 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Misclick X marks.
    for (const m of game.marks) {
      if (m.panel !== panel || now > m.until) continue;
      const a = (m.until - now) / 650;
      ctx.strokeStyle = `rgba(255,84,112,${a})`;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      const s = 13;
      ctx.beginPath();
      ctx.moveTo(x + m.x - s, y + m.y - s);
      ctx.lineTo(x + m.x + s, y + m.y + s);
      ctx.moveTo(x + m.x + s, y + m.y - s);
      ctx.lineTo(x + m.x - s, y + m.y + s);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = panel === 0 ? 'rgba(127,212,232,0.65)' : 'rgba(255,143,163,0.65)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(x, y, PW, PH, 12);
    ctx.stroke();
  }

  drawLoupe();
  drawCrosshair(now);
}

function loupeFocus() {
  // Where the loupe looks, in panel coordinates, and which panel drives it.
  if (game.cross.visible) return { panel: game.cross.panel, x: game.cross.x, y: game.cross.y };
  if (game.pointer.panel >= 0) return { panel: game.pointer.panel, x: game.pointer.px, y: game.pointer.py };
  return null;
}

function drawLoupe() {
  if (!game.loupe || game.state !== 'play') return;
  const focus = loupeFocus();
  if (!focus) return;
  const zoom = 2.3;
  const R = 84;
  for (let panel = 0; panel < 2; panel++) {
    const cx = PANEL_X[panel] + focus.x;
    const cy = PANEL_Y + focus.y;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();
    const src = panelCanvases[panel];
    if (src) {
      // Source is a 2x render; map the zoomed window back into it.
      const sw = (R * 2 / zoom) * 2;
      ctx.drawImage(
        src,
        focus.x * 2 - sw / 2, focus.y * 2 - sw / 2, sw, sw,
        cx - R, cy - R, R * 2, R * 2,
      );
    }
    // Rings for found differences inside the loupe stay visible.
    for (const d of SCENES[game.level].diffs) {
      if (!game.found.has(d.id)) continue;
      const lx = cx + (d.x - focus.x) * zoom;
      const ly = cy + (d.y - focus.y) * zoom;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(lx, ly, (d.r + 7) * zoom, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = panel === focus.panel ? '#ffd166' : 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    // Handle.
    line(ctx, cx + R * 0.68, cy + R * 0.68, cx + R * 1.12, cy + R * 1.12, '#8a5a36', 11);
    // Cross ticks at the exact compared point.
    line(ctx, cx - 12, cy, cx - 4, cy, 'rgba(255,209,102,0.95)', 2.6);
    line(ctx, cx + 4, cy, cx + 12, cy, 'rgba(255,209,102,0.95)', 2.6);
    line(ctx, cx, cy - 12, cx, cy - 4, 'rgba(255,209,102,0.95)', 2.6);
    line(ctx, cx, cy + 4, cx, cy + 12, 'rgba(255,209,102,0.95)', 2.6);
  }
}

function drawCrosshair(now) {
  if (!game.cross.visible || game.state !== 'play') return;
  const x = PANEL_X[game.cross.panel] + game.cross.x;
  const y = PANEL_Y + game.cross.y;
  const pulse = shotMode ? 0 : Math.sin(now / 240) * 2;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, 17 + pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffd166';
  for (const [dx, dy] of [[-26, 0], [26, 0], [0, -26], [0, 26]]) {
    line(ctx, x + dx * 0.72, y + dy * 0.72, x + dx, y + dy, '#ffd166', 3);
  }
  circle(ctx, x, y, 2.6, '#ffd166');
  // Mirror marker on the other panel.
  const mx = PANEL_X[1 - game.cross.panel] + game.cross.x;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(mx, y, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawSpine(now) {
  // Big remaining counter between the panels.
  const cy = 252;
  glow(ctx, SPINE_X, cy, 66, '#ffd166', 0.4);
  circle(ctx, SPINE_X, cy, 42, '#c94f6d');
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(SPINE_X, cy, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 46px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(remaining()), SPINE_X, cy - 4);
  ctx.font = '700 12.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#ffe3ec';
  ctx.fillText('TO FIND', SPINE_X, cy + 26);
  ctx.fillStyle = '#b8a6dd';
  ctx.font = '600 13.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${game.found.size} / ${SCENES[game.level].diffs.length} found`, SPINE_X, cy + 62);

  // Combo flame.
  if (game.combo >= 2) {
    ctx.fillStyle = '#ffb703';
    ctx.font = '700 15.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`Combo ×${game.combo}`, SPINE_X, cy + 90);
  }

  const bw = 84;
  const bx = SPINE_X - bw / 2;
  drawButton(addButton(bx, 386, bw, 46, `Hint · ${game.hintsLeft}`, useHint, 'gold', game.hintsLeft <= 0 || game.state !== 'play'), now);
  drawButton(addButton(bx, 440, bw, 46, game.loupe ? 'Loupe on' : 'Loupe', () => { game.loupe = !game.loupe; sfx.sfxClick(); }, game.loupe ? 'primary' : 'normal'), now);
  drawButton(addButton(bx, 494, bw, 42, 'Pause', () => { if (game.state === 'play') game.state = 'pause'; }, 'ghost', game.state !== 'play'), now);
}

function drawBottom(now) {
  const scene = SCENES[game.level];
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#d9ccf5';
  ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('FOUND', 38, 564);
  // Two rows of four chips: named once found, dotted placeholders before.
  scene.diffs.forEach((d, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 38 + col * 218;
    const y = 580 + row * 44;
    const found = game.found.has(d.id);
    rrect(ctx, x, y, 206, 36, 10, found ? 'rgba(138,201,38,0.22)' : 'rgba(58,44,94,0.6)');
    ctx.strokeStyle = found ? 'rgba(138,201,38,0.7)' : 'rgba(184,166,221,0.3)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x + 0.7, y + 0.7, 204.6, 34.6, 9);
    ctx.stroke();
    if (found) {
      circle(ctx, x + 19, y + 18, 10, '#8ac926');
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 14.6, y + 18);
      ctx.lineTo(x + 17.8, y + 21.4);
      ctx.lineTo(x + 23.6, y + 13.8);
      ctx.stroke();
      ctx.fillStyle = '#eef7dc';
      let chipFont = 13.5;
      ctx.font = `600 ${chipFont}px "Segoe UI", system-ui, sans-serif`;
      while (ctx.measureText(d.name).width > 162 && chipFont > 10) {
        chipFont -= 0.5;
        ctx.font = `600 ${chipFont}px "Segoe UI", system-ui, sans-serif`;
      }
      ctx.fillText(d.name, x + 36, y + 19);
    } else {
      ctx.fillStyle = 'rgba(184,166,221,0.75)';
      ctx.font = '600 15px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('· · · still hiding · · ·', x + 22, y + 19);
    }
  });

  // Right-hand controls.
  drawButton(addButton(938, 580, 140, 44, 'Scenes', () => { game.state = 'menu'; sfx.sfxClick(); }, 'normal'), now);
  drawButton(addButton(1088, 580, 140, 44, 'Restart', () => { startLevel(game.level); sfx.sfxStart(); }, 'ghost'), now);
  drawButton(addButton(938, 632, 140, 40, sfx.isMuted() ? 'Sound off' : 'Sound on', () => {
    const next = !sfx.isMuted();
    sfx.setMuted(next);
    store.muted = next;
    saveStore();
    if (!next) sfx.sfxClick();
  }, 'ghost'), now);
  ctx.fillStyle = '#b8a6dd';
  ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Misses: ${game.misclicks}`, 1158, 652);

  // Message toast + help line.
  if (game.message && now < game.messageUntil) {
    ctx.font = '600 17px "Segoe UI", system-ui, sans-serif';
    const w = ctx.measureText(game.message).width + 44;
    rrect(ctx, SPINE_X - w / 2, 664, w, 34, 17, 'rgba(20,14,40,0.88)');
    ctx.strokeStyle = 'rgba(255,209,102,0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(SPINE_X - w / 2 + 0.7, 664.7, w - 1.4, 32.6, 16);
    ctx.stroke();
    ctx.fillStyle = '#ffeec2';
    ctx.fillText(game.message, SPINE_X, 682);
  } else {
    ctx.fillStyle = 'rgba(184,166,221,0.8)';
    ctx.font = '500 14.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('Click either picture  ·  Arrows/WASD + Enter to guess  ·  H hint  ·  L loupe  ·  P pause  ·  M mute', SPINE_X, 684);
  }
}

function drawParticles(dt) {
  game.particles = game.particles.filter((p) => p.life > 0);
  for (const p of game.particles) {
    if (!shotMode) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 190 * dt;
      p.life -= dt * 0.85;
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    circle(ctx, p.x, p.y, p.r, p.color);
    ctx.restore();
  }
  const now = performance.now();
  game.floaters = game.floaters.filter((f) => now < f.until);
  ctx.textAlign = 'center';
  ctx.font = '700 22px "Segoe UI", system-ui, sans-serif';
  for (const f of game.floaters) {
    const t = 1 - (f.until - now) / 1100;
    ctx.save();
    ctx.globalAlpha = 1 - t * t;
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - t * 36);
    ctx.restore();
  }
}

/* ---------------- overlays ---------------- */

function overlayCard(w, h) {
  ctx.fillStyle = 'rgba(14,9,30,0.72)';
  ctx.fillRect(0, 0, W, H);
  const x = SPINE_X - w / 2;
  const y = H / 2 - h / 2;
  rrect(ctx, x, y + 6, w, h, 22, 'rgba(6,4,16,0.6)');
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#322457');
  g.addColorStop(1, '#241a42');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + 1, y + 1, w - 2, h - 2, 21);
  ctx.stroke();
  return { x, y };
}

function star(ctx2, x, y, r, filled) {
  ctx2.fillStyle = filled ? '#ffd166' : 'rgba(184,166,221,0.35)';
  ctx2.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.46;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx2.moveTo(px, py);
    else ctx2.lineTo(px, py);
  }
  ctx2.closePath();
  ctx2.fill();
}

function drawMenu(now) {
  const { x, y } = overlayCard(1020, 620);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lantern(ctx, SPINE_X - 196, y + 18, 15, '#ef476f');
  lantern(ctx, SPINE_X + 196, y + 18, 15, '#ffb703');
  ctx.fillStyle = '#ffeec2';
  ctx.font = '700 40px Georgia, "Times New Roman", serif';
  ctx.fillText('Lantern Twins', SPINE_X, y + 52);
  ctx.fillStyle = '#cbbcf0';
  ctx.font = '500 16.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Every scene is painted twice — but the twin is never quite the same. Find all 8 differences.', SPINE_X, y + 86);

  // Scene cards with live mini previews.
  SCENES.forEach((scene, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = x + 36 + col * 322;
    const cy = y + 112 + row * 196;
    const cw = 302;
    const ch = 178;
    const locked = i >= store.unlocked;
    rrect(ctx, cx, cy, cw, ch, 16, 'rgba(20,14,40,0.75)');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx + 8, cy + 8, cw - 16, 104, 10);
    ctx.clip();
    ctx.translate(cx + 8, cy + 8);
    ctx.scale((cw - 16) / PW, 104 / PH);
    scene.draw(ctx, 0);
    ctx.restore();
    if (locked) {
      ctx.fillStyle = 'rgba(14,9,30,0.62)';
      ctx.beginPath();
      ctx.roundRect(cx + 8, cy + 8, cw - 16, 104, 10);
      ctx.fill();
      ctx.fillStyle = '#ffeec2';
      ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('Finish the scene before to unlock', cx + cw / 2, cy + 60);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText(`${i + 1}. ${scene.title}`, cx + 14, cy + 130);
    ctx.fillStyle = '#b8a6dd';
    ctx.font = '500 13.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(scene.blurb, cx + 14, cy + 154);
    const earned = store.stars[scene.id] || 0;
    for (let s = 0; s < 3; s++) star(ctx, cx + cw - 74 + s * 26, cy + 140, 11, s < earned);
    ctx.textAlign = 'center';
    if (!locked) {
      addButton(cx, cy, cw, ch, '', () => {
        startLevel(i);
        sfx.sfxStart();
      }, 'ghost');
      // The card itself is the button; erase the drawn label area by
      // re-stroking its border in the hover colour instead.
      const b = buttons[buttons.length - 1];
      const hover = game.pointer.x >= b.x && game.pointer.x <= b.x + b.w
        && game.pointer.y >= b.y && game.pointer.y <= b.y + b.h;
      ctx.strokeStyle = hover ? '#ffd166' : 'rgba(184,166,221,0.4)';
      ctx.lineWidth = hover ? 3 : 1.6;
      ctx.beginPath();
      ctx.roundRect(cx + 1, cy + 1, cw - 2, ch - 2, 15);
      ctx.stroke();
    }
  });

  // Difficulty selector.
  const dy = y + 112 + 2 * 196 + 14;
  ctx.fillStyle = '#d9ccf5';
  ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('DIFFICULTY', SPINE_X - 330, dy + 22);
  Object.entries(DIFFICULTIES).forEach(([key, d], i) => {
    const bx = SPINE_X - 250 + i * 196;
    const active = game.difficulty === key;
    drawButton(addButton(bx, dy, 184, 44, `${d.label}`, () => {
      game.difficulty = key;
      store.difficulty = key;
      saveStore();
      sfx.sfxClick();
      startLevel(game.level, { keepState: true });
      game.state = 'menu';
    }, active ? 'primary' : 'normal'), now);
  });
  ctx.fillStyle = '#b8a6dd';
  ctx.font = '500 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(DIFFICULTIES[game.difficulty].blurb, SPINE_X + 40, dy + 60);
  drawButton(addButton(x + 1020 - 176, y + 24, 140, 42, 'Back to game', () => { game.state = 'play'; sfx.sfxClick(); }, 'ghost'), now);
}

function drawPause(now) {
  const { y } = overlayCard(480, 340);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lantern(ctx, SPINE_X, y + 34, 17, '#2ec4b6');
  ctx.fillStyle = '#ffeec2';
  ctx.font = '700 36px Georgia, serif';
  ctx.fillText('Paused', SPINE_X, y + 112);
  ctx.fillStyle = '#cbbcf0';
  ctx.font = '500 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${remaining()} differences still hiding in ${SCENES[game.level].title}.`, SPINE_X, y + 146);
  drawButton(addButton(SPINE_X - 130, y + 176, 260, 50, 'Keep looking', () => { game.state = 'play'; sfx.sfxClick(); }, 'primary'), now);
  drawButton(addButton(SPINE_X - 130, y + 238, 124, 46, 'Restart', () => { startLevel(game.level); sfx.sfxStart(); }, 'ghost'), now);
  drawButton(addButton(SPINE_X + 6, y + 238, 124, 46, 'Scenes', () => { game.state = 'menu'; sfx.sfxClick(); }, 'ghost'), now);
}

function drawWin(now) {
  const { y } = overlayCard(560, 420);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lantern(ctx, SPINE_X - 228, y + 26, 15, '#ef476f');
  lantern(ctx, SPINE_X + 228, y + 26, 15, '#ffb703');
  ctx.fillStyle = '#ffeec2';
  ctx.font = '700 38px Georgia, serif';
  ctx.fillText('Every difference found!', SPINE_X, y + 66);
  ctx.fillStyle = '#cbbcf0';
  ctx.font = '500 16.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${SCENES[game.level].title} — the twins match at last.`, SPINE_X, y + 100);
  for (let s = 0; s < 3; s++) {
    star(ctx, SPINE_X + (s - 1) * 64, y + 152, s === 1 ? 30 : 24, s < (game.starsEarned || 1));
  }
  ctx.font = '600 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#e9defc';
  const rows = [
    ['Score', String(game.score)],
    ['Time bonus', `+${game.timeBonus || 0}`],
    ['Best combo', `x${Math.max(1, game.bestCombo)}`],
    ['Misses / hints', `${game.misclicks} / ${game.hintsUsed}`],
  ];
  rows.forEach(([k, val], i) => {
    ctx.textAlign = 'left';
    ctx.fillText(k, SPINE_X - 150, y + 206 + i * 30);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(val, SPINE_X + 150, y + 206 + i * 30);
    ctx.fillStyle = '#e9defc';
  });
  ctx.textAlign = 'center';
  const last = game.level >= SCENES.length - 1;
  drawButton(addButton(SPINE_X - 262, y + 338, 252, 52, last ? 'Back to scenes' : 'Next scene →', () => {
    if (last) game.state = 'menu';
    else startLevel(game.level + 1);
    sfx.sfxStart();
  }, 'primary'), now);
  drawButton(addButton(SPINE_X + 10, y + 338, 252, 52, 'Play it again', () => { startLevel(game.level); sfx.sfxStart(); }, 'ghost'), now);
}

function drawLose(now) {
  const { y } = overlayCard(540, 360);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lantern(ctx, SPINE_X, y + 30, 16, '#7b5ea7');
  ctx.fillStyle = '#ffeec2';
  ctx.font = '700 36px Georgia, serif';
  ctx.fillText('The lanterns burned down', SPINE_X, y + 104);
  ctx.fillStyle = '#cbbcf0';
  ctx.font = '500 16.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${remaining()} difference${remaining() === 1 ? '' : 's'} slipped past — dashed rings show where they hid.`, SPINE_X, y + 140);
  ctx.fillText(`You found ${game.found.size} of ${SCENES[game.level].diffs.length} for ${game.score} points.`, SPINE_X, y + 168);
  drawButton(addButton(SPINE_X - 252, y + 206, 242, 52, 'Try again', () => { startLevel(game.level); sfx.sfxStart(); }, 'primary'), now);
  drawButton(addButton(SPINE_X + 10, y + 206, 242, 52, 'Scenes', () => { game.state = 'menu'; sfx.sfxClick(); }, 'ghost'), now);
  ctx.fillStyle = '#b8a6dd';
  ctx.font = '500 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Tip: the loupe (L) compares the same spot on both pictures at once.', SPINE_X, y + 292);
}

/* ---------------- input ---------------- */

function toLogical(event) {
  const rect2 = canvas.getBoundingClientRect();
  const cx = (event.clientX - rect2.left) * (canvas.width / rect2.width);
  const cy = (event.clientY - rect2.top) * (canvas.height / rect2.height);
  return { x: (cx - view.ox) / view.scale, y: (cy - view.oy) / view.scale };
}

function panelAt(x, y) {
  for (let panel = 0; panel < 2; panel++) {
    const px = x - PANEL_X[panel];
    const py = y - PANEL_Y;
    if (px >= 0 && px <= PW && py >= 0 && py <= PH) return { panel, px, py };
  }
  return { panel: -1, px: 0, py: 0 };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toLogical(event);
  const hit = panelAt(p.x, p.y);
  game.pointer = { x: p.x, y: p.y, panel: hit.panel, px: hit.px, py: hit.py };
  if (hit.panel >= 0) game.cross.visible = false;
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  game.pointer.x = p.x;
  game.pointer.y = p.y;
  // Buttons first (topmost last drawn wins, so scan in reverse). While an
  // overlay is up, only its own buttons answer — the board beneath is inert.
  const firstLive = game.state === 'play' ? 0 : overlayButtonStart;
  for (let i = buttons.length - 1; i >= firstLive; i--) {
    const b = buttons[i];
    if (b.disabled) continue;
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  const hit = panelAt(p.x, p.y);
  if (hit.panel >= 0 && game.state === 'play') guess(hit.panel, hit.px, hit.py);
});

const held = new Set();
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  held.add(key);
  if (key === 'm') {
    const next = !sfx.isMuted();
    sfx.setMuted(next);
    store.muted = next;
    saveStore();
    return;
  }
  if (key === 'escape') {
    if (game.state === 'menu' || game.state === 'pause') game.state = 'play';
    else if (game.state === 'play') game.state = 'pause';
    return;
  }
  if (key === 'p') {
    if (game.state === 'play') game.state = 'pause';
    else if (game.state === 'pause') game.state = 'play';
    return;
  }
  if (game.state === 'menu') {
    const n = Number(key);
    if (n >= 1 && n <= SCENES.length && n - 1 < store.unlocked) {
      startLevel(n - 1);
      sfx.sfxStart();
    }
    return;
  }
  if (game.state === 'win' && (key === 'enter' || key === ' ')) {
    if (game.level < SCENES.length - 1) startLevel(game.level + 1);
    else game.state = 'menu';
    return;
  }
  if (game.state === 'lose' && (key === 'enter' || key === ' ')) {
    startLevel(game.level);
    return;
  }
  if (game.state !== 'play') return;
  if (key === 'h') useHint();
  else if (key === 'l') { game.loupe = !game.loupe; sfx.sfxClick(); }
  else if (key === 'r') startLevel(game.level);
  else if (key === 'tab' || key === 'q' || key === 'e') {
    event.preventDefault();
    game.cross.panel = 1 - game.cross.panel;
    game.cross.visible = true;
  } else if (key === 'enter' || key === ' ') {
    game.cross.visible = true;
    guess(game.cross.panel, game.cross.x, game.cross.y);
  } else if (key.startsWith('arrow') || 'wasd'.includes(key)) {
    game.cross.visible = true;
  }
});
window.addEventListener('keyup', (event) => held.delete(event.key.toLowerCase()));

function updateCrosshair(dt) {
  if (!game.cross.visible || game.state !== 'play') return;
  const speed = 330 * dt;
  let dx = 0;
  let dy = 0;
  if (held.has('arrowleft') || held.has('a')) dx -= speed;
  if (held.has('arrowright') || held.has('d')) dx += speed;
  if (held.has('arrowup') || held.has('w')) dy -= speed;
  if (held.has('arrowdown') || held.has('s')) dy += speed;
  game.cross.x = Math.max(8, Math.min(PW - 8, game.cross.x + dx));
  game.cross.y = Math.max(8, Math.min(PH - 8, game.cross.y + dy));
}

/* ---------------- main loop ---------------- */

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
}
window.addEventListener('resize', resize);
resize();

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;

  if (game.state === 'play' && !shotMode) {
    game.elapsed += dt;
    if (DIFFICULTIES[game.difficulty].time > 0) {
      game.timeLeft -= dt;
      const sec = Math.ceil(game.timeLeft);
      if (sec <= 10 && sec > 0 && sec !== game.lastTickSecond) {
        game.lastTickSecond = sec;
        sfx.sfxTick();
      }
      if (game.timeLeft <= 0) {
        game.timeLeft = 0;
        loseLevel();
      }
    }
    updateCrosshair(dt);
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#120c24';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);

  buttons = [];
  drawBackdrop(now);
  drawHeader(now);
  drawPanels(now);
  drawSpine(now);
  drawBottom(now);
  drawParticles(dt);
  overlayButtonStart = buttons.length;
  if (game.state === 'menu') drawMenu(now);
  else if (game.state === 'pause') drawPause(now);
  else if (game.state === 'win') drawWin(now);
  else if (game.state === 'lose') drawLose(now);

  requestAnimationFrame(frame);
}

/* ---------------- boot + screenshot states ---------------- */

sfx.setMuted(Boolean(store.muted));
startLevel(0);

if (shotMode) {
  // Fixed, honest mid-game states for screenshots: real found rings, a real
  // remaining counter, several differences still hiding.
  const setups = {
    cover: { level: 0, found: ['moon', 'lantern-colour', 'scarf'], score: 375, combo: 3, timeLeft: 187, hints: 3 },
    play: { level: 1, found: ['sun', 'sail'], score: 225, combo: 2, timeLeft: 203, hints: 2, loupe: true, pointer: { panel: 0, px: 458, py: 240 } },
    late: { level: 3, found: ['smoke', 'star', 'window', 'bow', 'lamp', 'sled'], score: 1025, combo: 4, timeLeft: 64, hints: 1, hint: true },
    win: { level: 5, found: 'all', score: 1240, combo: 8, timeLeft: 96, hints: 2 },
  };
  const setup = setups[shotMode] || setups.cover;
  startLevel(setup.level);
  const scene = SCENES[game.level];
  const ids = setup.found === 'all' ? scene.diffs.map((d) => d.id) : setup.found;
  for (const id of ids) {
    game.found.add(id);
    game.foundAt.set(id, performance.now() - 5000);
  }
  game.score = setup.score;
  game.combo = setup.combo;
  game.bestCombo = setup.combo;
  game.timeLeft = setup.timeLeft;
  game.hintsLeft = setup.hints;
  game.message = '';
  game.messageUntil = 0;
  if (setup.loupe) {
    game.loupe = true;
    game.pointer = {
      x: PANEL_X[setup.pointer.panel] + setup.pointer.px,
      y: PANEL_Y + setup.pointer.py,
      panel: setup.pointer.panel,
      px: setup.pointer.px,
      py: setup.pointer.py,
    };
  }
  if (setup.hint) {
    const target = scene.diffs.find((d) => !game.found.has(d.id));
    game.hintPulse = { x: target.x + 24, y: target.y - 18, startedAt: performance.now() - 700, until: performance.now() + 600000 };
  }
  if (shotMode === 'win') {
    game.state = 'win';
    game.starsEarned = 3;
    game.timeBonus = 192;
    game.score = 1432;
  }
  if (shotMode === 'menu') {
    store.unlocked = SCENES.length;
    game.state = 'menu';
  }
  const lvlParam = params.get('lvl');
  if (lvlParam !== null && shotMode !== 'menu') {
    startLevel(Number(lvlParam) || 0);
    game.message = '';
    game.messageUntil = 0;
  }
}

requestAnimationFrame(frame);

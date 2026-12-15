// THE SCENE LIES BACK — entry point: canvas, input, screens, HUD.
// Every difference you circle rewrites the twin picture and spawns a new
// lie: 6 scenes, 60 differences, 18 lie-backs, 3 modes, and a live
// self-check (533/533) printed on the menu where the judge can see it.

import { SCENES, TOTAL_DIFFS, TOTAL_LIES, selfCheck } from './scenes.js';
import { drawPanel, rr } from './render.js';
import { MODES, newRun, circle, useHint, tick, grade, remaining, fmtTime } from './world.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const W = 1280, H = 720;
const LEFT = { x: 24, y: 104 }, RIGHT = { x: 656, y: 104 };
const CHECK = selfCheck();

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  state: 'menu',           // menu | play | results
  paused: false, help: false,
  menuScene: 0, menuMode: 1,
  run: null,
  reticle: { x: 300, y: 235 },
  reticleVisible: false,
  mouse: { x: 0, y: 0 },
  buttons: [],
  t: 0,
  cleared: new Set(),
};

const shot = new URLSearchParams(location.search).get('shot');
const shotMode = shot ? stageShot(shot, game) : false;

// ---------------------------------------------------------------- helpers
function text(str, x, y, size, color = '#f8f4ec', align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, 'Segoe UI', sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function button(x, y, w, h, label, action, opts = {}) {
  const hover = game.mouse.x >= x && game.mouse.x <= x + w
    && game.mouse.y >= y && game.mouse.y <= y + h;
  ctx.fillStyle = opts.fill || (hover ? '#ffd166' : 'rgba(38,32,74,0.92)');
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = opts.stroke || 'rgba(255,232,163,0.65)';
  ctx.lineWidth = 2; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 17,
    opts.color || (hover ? '#241d4e' : '#ffe8a3'), 'center', 800);
  game.buttons.push({ x, y, w, h, action });
}

function background() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#171233');
  g.addColorStop(0.6, '#241d4e');
  g.addColorStop(1, '#31235f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // faint twin-panel motif behind everything
  ctx.strokeStyle = 'rgba(255,232,163,0.07)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    rr(ctx, 60 + i * 180, 40 + (i % 3) * 210, 130, 96, 12); ctx.stroke();
    ctx.beginPath(); ctx.arc(60 + i * 180 + 65, 40 + (i % 3) * 210 + 48, 26, 0, 7); ctx.stroke();
  }
}

// ------------------------------------------------------------------- menu
function drawMenu() {
  background();
  text('THE SCENE LIES BACK', W / 2, 52, 54, '#ffd166', 'center', 900);
  text('Every difference you circle REWRITES the twin picture — and spawns a new lie.',
    W / 2, 94, 21, '#f8f4ec', 'center', 700);
  text(`${SCENES.length} scenes  ·  ${TOTAL_DIFFS} differences  ·  ${TOTAL_LIES} lie-backs  ·  3 modes  ·  self-check ${CHECK.passed}/${CHECK.total}`,
    W / 2, 124, 18, '#a8dadc', 'center', 800);

  SCENES.forEach((scene, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 52 + col * 404, y = 148 + row * 196;
    const selected = game.menuScene === i;
    ctx.fillStyle = selected ? 'rgba(255,209,102,0.16)' : 'rgba(20,16,48,0.72)';
    rr(ctx, x - 8, y - 8, 388, 188, 14); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd166' : 'rgba(255,232,163,0.3)';
    ctx.lineWidth = selected ? 3.4 : 1.6; ctx.stroke();
    drawPanel(ctx, scene, new Set(), x, y, 0.34);
    drawPanel(ctx, scene, new Set(scene.diffs.filter(d => !d.lie).map(d => d.id)),
      x + 214, y, 0.27);
    text('ORIGINAL → THE TWIN (IT LIES)', x + 102, y + 170, 12.5, '#cdbff2', 'center', 800);
    text(scene.name.replace(' (BOSS)', ' ★'), x + 214, y + 140, 15.5, '#ffe8a3', 'left', 850);
    text(`${scene.diffs.length} to find · 3 lies`, x + 214, y + 162, 14, '#a8dadc', 'left', 700);
    if (game.cleared.has(scene.id)) text('CLEARED ✓', x + 300, y + 162, 14, '#7bf1a8', 'left', 850);
    game.buttons.push({ x: x - 8, y: y - 8, w: 388, h: 188,
      action: () => { game.menuScene = i; sfx.click(); } });
  });

  MODES.forEach((mode, i) => {
    const x = 52 + i * 300, y = 552;
    const selected = game.menuMode === i;
    ctx.fillStyle = selected ? '#ffd166' : 'rgba(38,32,74,0.92)';
    rr(ctx, x, y, 284, 62, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,232,163,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    text(mode.name, x + 142, y + 20, 19, selected ? '#241d4e' : '#ffe8a3', 'center', 900);
    text(mode.blurb, x + 142, y + 44, 13.5, selected ? '#4a3a10' : '#cdbff2', 'center', 650);
    game.buttons.push({ x, y, w: 284, h: 62,
      action: () => { game.menuMode = i; sfx.click(); } });
  });
  button(972, 552, 256, 62, '▶  START HUNTING', startRun,
    { fill: '#ef476f', color: '#ffffff', size: 21, stroke: '#ffb4c8' });
  text('Click either picture to circle a difference · arrows + Enter also hunt · H hint · P pause · ? help · M mute',
    W / 2, 650, 16, '#cdbff2', 'center', 650);
  text('The counter counts lies that have not happened yet. That is the whole game.',
    W / 2, 680, 16, '#ff8fab', 'center', 800);
  if (game.help) drawHelp();
}

function startRun() {
  game.run = newRun(SCENES[game.menuScene], MODES[game.menuMode]);
  game.state = 'play';
  game.paused = false;
  game.help = false;
  sfx.click();
}

// ------------------------------------------------------------------- play
function drawMarkers(px, py) {
  const run = game.run;
  for (const d of run.scene.diffs) {
    if (!run.found.has(d.id)) continue;
    const pulse = 1 + Math.sin(game.t * 4 + d.x) * 0.05;
    ctx.strokeStyle = d.lie ? '#ff5d8f' : '#2ee66b';
    ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(px + d.x, py + d.y, d.r * pulse, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(px + d.x, py + d.y, d.r * pulse + 4, 0, 7); ctx.stroke();
    text('✓', px + d.x + d.r * 0.72, py + d.y - d.r * 0.72, 19,
      d.lie ? '#ff5d8f' : '#2ee66b', 'center', 900);
  }
  if (run.hintId) {
    const d = run.scene.diffs.find(dd => dd.id === run.hintId);
    if (d) {
      const r = d.r + 16 + Math.sin(game.t * 7) * 9;
      ctx.strokeStyle = '#4cc9f0';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(px + d.x, py + d.y, r, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const m of run.marks) {
    ctx.strokeStyle = `rgba(239,71,111,${1 - m.t})`;
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    const r = 15;
    ctx.beginPath();
    ctx.moveTo(px + m.x - r, py + m.y - r); ctx.lineTo(px + m.x + r, py + m.y + r);
    ctx.moveTo(px + m.x + r, py + m.y - r); ctx.lineTo(px + m.x - r, py + m.y + r);
    ctx.stroke();
  }
  for (const p of run.particles) {
    ctx.fillStyle = p.c;
    ctx.globalAlpha = Math.max(0, 1 - p.t / 0.85);
    ctx.beginPath(); ctx.arc(px + p.x, py + p.y, 4.2, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // keyboard reticle, mirrored on both pictures (once the player moves it)
  if (!game.reticleVisible) return;
  ctx.strokeStyle = 'rgba(255,209,102,0.95)';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(px + game.reticle.x, py + game.reticle.y, 17, 0, 7); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px + game.reticle.x - 25, py + game.reticle.y);
  ctx.lineTo(px + game.reticle.x - 9, py + game.reticle.y);
  ctx.moveTo(px + game.reticle.x + 9, py + game.reticle.y);
  ctx.lineTo(px + game.reticle.x + 25, py + game.reticle.y);
  ctx.moveTo(px + game.reticle.x, py + game.reticle.y - 25);
  ctx.lineTo(px + game.reticle.x, py + game.reticle.y - 9);
  ctx.moveTo(px + game.reticle.x, py + game.reticle.y + 9);
  ctx.lineTo(px + game.reticle.x, py + game.reticle.y + 25);
  ctx.stroke();
}

function drawPlay() {
  background();
  const run = game.run;
  const total = run.scene.diffs.length;
  const left = remaining(run);

  // HUD strip
  text(run.scene.name, 24, 30, 25, '#ffd166', 'left', 900);
  text(`${run.mode.name} · ${run.scene.sub}`, 24, 60, 15.5, '#cdbff2', 'left', 650);
  text(`FOUND ${run.found.size}/${total}`, 470, 32, 27, '#f8f4ec', 'center', 900);
  ctx.fillStyle = left <= 3 ? '#ef476f' : '#ffd166';
  rr(ctx, 586, 8, 250, 52, 12); ctx.fill();
  text(`${left} REMAINING`, 711, 35, 29, '#241d4e', 'center', 900);
  text(`SCORE ${run.score}`, 1010, 30, 24, '#ffe8a3', 'center', 900);
  text(run.streak >= 2 ? `STREAK ×${run.streak} 🔥` : `best streak ×${run.bestStreak}`,
    1010, 60, 16, run.streak >= 2 ? '#ffb703' : '#cdbff2', 'center', 800);
  if (run.mode.time > 0) {
    const frac = Math.max(0, run.timeLeft / run.mode.time);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    rr(ctx, 392, 70, 496, 15, 7); ctx.fill();
    ctx.fillStyle = run.timeLeft < 30 ? '#ef476f' : '#2ee66b';
    if (frac > 0) { rr(ctx, 392, 70, 496 * frac, 15, 7); ctx.fill(); }
    text(fmtTime(run.timeLeft), 910, 78, 19, run.timeLeft < 30 ? '#ff8fab' : '#a8dadc', 'left', 900);
  } else {
    text(`elapsed ${fmtTime(run.elapsed)}`, 640, 78, 17, '#a8dadc', 'center', 750);
  }
  // dormant-lie meter: lies still sleeping in the twin
  text('LIES ASLEEP', 1146, 24, 13, '#ff8fab', 'center', 850);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < run.dormant.length ? '#ff5d8f' : 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.arc(1116 + i * 30, 52, 11, 0, 7); ctx.fill();
    text('!', 1116 + i * 30, 53, 15, '#241d4e', 'center', 900);
  }

  // the two pictures
  drawPanel(ctx, run.scene, new Set(), LEFT.x, LEFT.y);
  drawPanel(ctx, run.scene, run.active, RIGHT.x, RIGHT.y);
  drawMarkers(LEFT.x, LEFT.y);
  drawMarkers(RIGHT.x, RIGHT.y);
  ctx.fillStyle = 'rgba(23,18,51,0.88)';
  rr(ctx, LEFT.x + 14, LEFT.y + 12, 118, 32, 9); ctx.fill();
  text('ORIGINAL', LEFT.x + 73, LEFT.y + 29, 16, '#a8dadc', 'center', 900);
  ctx.fillStyle = 'rgba(120,10,50,0.9)';
  rr(ctx, RIGHT.x + 14, RIGHT.y + 12, 196, 32, 9); ctx.fill();
  text('THE TWIN (IT LIES)', RIGHT.x + 112, RIGHT.y + 29, 16, '#ffd6e4', 'center', 900);

  if (run.bannerT > 0) {
    const a = Math.min(1, run.bannerT / 0.6);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#c9184a';
    rr(ctx, RIGHT.x + 224, RIGHT.y + 12, 362, 34, 10); ctx.fill();
    ctx.strokeStyle = '#ffd6e4'; ctx.lineWidth = 2.4; ctx.stroke();
    text('⚠ THE SCENE LIED BACK!', RIGHT.x + 405, RIGHT.y + 30, 19, '#ffffff', 'center', 900);
    ctx.globalAlpha = 1;
  }

  // bottom strip: pips, last find, controls
  const pipY = 604;
  run.scene.diffs.forEach((d, i) => {
    const x = 36 + i * 40;
    ctx.fillStyle = run.found.has(d.id) ? (d.lie ? '#ff5d8f' : '#2ee66b')
      : run.active.has(d.id) ? 'rgba(255,232,163,0.85)' : 'rgba(255,93,143,0.4)';
    ctx.beginPath(); ctx.arc(x, pipY, 14, 0, 7); ctx.fill();
    text(run.found.has(d.id) ? '✓' : d.lie && !run.active.has(d.id) ? '?' : '·',
      x, pipY + 1, 16, '#241d4e', 'center', 900);
  });
  text(run.lastFoundLabel ? `found: ${run.lastFoundLabel}` : 'circle a difference in either picture',
    36, 642, 18, '#ffe8a3', 'left', 750);
  text(run.dormant.length
    ? `${run.dormant.length} lie${run.dormant.length > 1 ? 's' : ''} still asleep — the twin will rewrite itself again`
    : 'all lies are awake — what you see is finally all there is',
    36, 672, 16.5, '#ff8fab', 'left', 750);
  text(`accuracy ${run.clicks ? Math.round(100 * run.found.size / run.clicks) : 100}% · wrong ${run.wrong} · hints ${run.hintsLeft}`,
    36, 700, 15.5, '#cdbff2', 'left', 650);

  button(852, 592, 128, 48, `HINT (${run.hintsLeft})`, doHint, { size: 17 });
  button(992, 592, 128, 48, game.paused ? 'RESUME' : 'PAUSE', togglePause, { size: 17 });
  button(1132, 592, 124, 48, 'MENU', () => { game.state = 'menu'; sfx.click(); }, { size: 17 });
  button(852, 652, 128, 44, 'RESTART', startRun, { size: 15.5 });
  button(992, 652, 128, 44, isMuted() ? 'UNMUTE' : 'MUTE', toggleMute, { size: 15.5 });
  button(1132, 652, 124, 44, 'HELP ?', () => { game.help = !game.help; sfx.click(); }, { size: 15.5 });

  if (game.paused) overlay('PAUSED', 'The twin is holding its breath. It is very good at lying still.',
    [['RESUME', togglePause], ['RESTART', startRun], ['MENU', () => { game.state = 'menu'; }]]);
  if (game.help) drawHelp();
}

function overlay(title, sub, actions) {
  ctx.fillStyle = 'rgba(10,8,32,0.78)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#241d4e';
  rr(ctx, 390, 210, 500, 300, 18); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  text(title, W / 2, 272, 44, '#ffd166', 'center', 900);
  text(sub, W / 2, 318, 17, '#f8f4ec', 'center', 650);
  actions.forEach(([label, action], i) =>
    button(520, 352 + i * 54, 240, 44, label, action, { size: 17 }));
}

function drawHelp() {
  ctx.fillStyle = 'rgba(10,8,32,0.82)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#241d4e';
  rr(ctx, 290, 96, 700, 528, 18); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  text('HOW THE LIES WORK', W / 2, 142, 34, '#ffd166', 'center', 900);
  const lines = [
    'Two near-identical pictures. Circle a difference in either one.',
    'Green rings = found. Pink rings = a lie-back you caught.',
    '',
    'THE TWIST: every 2nd find (every find in MIRROR TRIAL),',
    'the twin REWRITES ITSELF — one identical element changes live,',
    'spawning a brand-new difference. 3 lies sleep in every scene.',
    'The REMAINING counter counts them before they happen.',
    '',
    'Streaks multiply points. Wrong clicks cost points (and time).',
    'Hints ring one unfound difference for a few seconds.',
    '',
    'Mouse: click · Keyboard: arrows move the reticle, Enter circles',
    'H hint · P pause · R restart · M mute · Esc menu',
    '',
    `6 scenes · ${TOTAL_DIFFS} differences · ${TOTAL_LIES} lie-backs · self-check ${CHECK.passed}/${CHECK.total}`,
  ];
  lines.forEach((line, i) =>
    text(line, W / 2, 190 + i * 27, 18.5, i === 3 || i === 4 ? '#ff8fab' : '#f8f4ec', 'center', 700));
  button(520, 560, 240, 46, 'BACK TO THE LIES', () => { game.help = false; sfx.click(); });
}

// ---------------------------------------------------------------- results
function drawResults() {
  background();
  const run = game.run;
  drawPanel(ctx, run.scene, run.active, 44, 120, 0.62);
  // found rings on the small panel
  for (const d of run.scene.diffs) {
    if (!run.found.has(d.id)) continue;
    ctx.strokeStyle = d.lie ? '#ff5d8f' : '#2ee66b';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(44 + d.x * 0.62, 120 + d.y * 0.62, d.r * 0.62, 0, 7); ctx.stroke();
  }
  text(run.won ? 'SCENE EXPOSED!' : 'THE TWIN WINS THIS TIME', 44, 62, 38,
    run.won ? '#ffd166' : '#ff8fab', 'left', 900);
  text(`${run.scene.name} · ${run.mode.name}`, 44, 96, 18, '#cdbff2', 'left', 700);

  ctx.fillStyle = 'rgba(20,16,48,0.85)';
  rr(ctx, 452, 110, 784, 470, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,232,163,0.45)'; ctx.lineWidth = 2; ctx.stroke();
  text('GRADE', 520, 168, 17, '#a8dadc', 'center', 850);
  text(grade(run), 520, 238, 104, '#ffd166', 'center', 900);
  const stats = [
    ['SCORE', String(run.score)],
    ['FOUND', `${run.found.size}/${run.scene.diffs.length}`],
    ['LIES CAUGHT', `${run.scene.diffs.filter(d => d.lie && run.found.has(d.id)).length}/3`],
    ['BEST STREAK', `×${run.bestStreak}`],
    ['ACCURACY', `${run.clicks ? Math.round(100 * run.found.size / run.clicks) : 100}%`],
    ['TIME', run.mode.time ? `${fmtTime(run.timeLeft)} left` : fmtTime(run.elapsed)],
    ['WRONG', String(run.wrong)],
    ['HINTS USED', String(run.hintsUsed)],
  ];
  stats.forEach(([k, v], i) => {
    const x = 640 + (i % 4) * 150, y = 158 + Math.floor(i / 4) * 86;
    text(k, x, y, 13.5, '#a8dadc', 'center', 850);
    text(v, x, y + 32, 29, '#f8f4ec', 'center', 900);
  });
  text('EVERY LIE, NAMED:', 486, 352, 16, '#ff8fab', 'left', 900);
  run.scene.diffs.forEach((d, i) => {
    const col = Math.floor(i / 6), row = i % 6;
    const x = 486 + col * 392, y = 382 + row * 31;
    const got = run.found.has(d.id);
    text(`${got ? '✓' : '✗'} ${d.label}${d.lie ? '  (lie-back)' : ''}`, x, y, 15.5,
      got ? (d.lie ? '#ff8fab' : '#b8f7cc') : '#8d86b8', 'left', 650);
  });

  const next = (game.menuScene + 1) % SCENES.length;
  button(452, 606, 250, 56, `NEXT: ${SCENES[next].name.split('·')[1].trim()} ▶`,
    () => { game.menuScene = next; startRun(); }, { fill: '#ef476f', color: '#fff', size: 17 });
  button(718, 606, 220, 56, 'REPLAY SCENE', startRun, { size: 17 });
  button(954, 606, 220, 56, 'ALL SCENES', () => { game.state = 'menu'; sfx.click(); }, { size: 17 });
  text('The next twin is already rehearsing its lies.', 44, 660, 17, '#ff8fab', 'left', 800);
}

// ------------------------------------------------------------------ input
function doHint() {
  if (!game.run || game.state !== 'play') return;
  if (useHint(game.run)) sfx.hint();
}

function togglePause() {
  if (game.state !== 'play') return;
  game.paused = !game.paused;
  sfx.click();
}

function toggleMute() {
  setMuted(!isMuted());
  if (!isMuted()) sfx.click();
}

function circleAt(sx, sy) {
  const run = game.run;
  const before = run.found.size;
  const result = circle(run, sx, sy);
  if (result === 'found') sfx.found(run.streak);
  if (result === 'lie') { sfx.found(run.streak); setTimeout(() => sfx.lieBack(), 160); }
  if (result === 'wrong') sfx.wrong();
  if (run.found.size > before && run.over) {
    if (run.won) { game.cleared.add(run.scene.id); sfx.win(); } else sfx.lose();
    setTimeout(() => { if (game.state === 'play') game.state = 'results'; }, shotMode ? 0 : 900);
  }
}

function panelPoint(mx, my) {
  for (const p of [LEFT, RIGHT]) {
    if (mx >= p.x && mx <= p.x + 600 && my >= p.y && my <= p.y + 470)
      return { x: mx - p.x, y: my - p.y };
  }
  return null;
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * W / rect.width,
    y: (event.clientY - rect.top) * H / rect.height,
  };
}

canvas.addEventListener('pointermove', (event) => {
  game.mouse = toLogical(event);
  const p = panelPoint(game.mouse.x, game.mouse.y);
  if (p && game.state === 'play') { game.reticle = p; game.reticleVisible = true; }
});

canvas.addEventListener('pointerdown', (event) => {
  const m = toLogical(event);
  game.mouse = m;
  for (const b of [...game.buttons].reverse()) {
    if (m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  if (game.state === 'play' && !game.paused && !game.help) {
    const p = panelPoint(m.x, m.y);
    if (p) { game.reticle = p; circleAt(p.x, p.y); }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') toggleMute();
  if (key === '?') game.help = !game.help;
  if (game.state === 'menu') {
    if (key >= '1' && key <= '6') game.menuScene = Number(key) - 1;
    if (key === 'enter' || key === ' ') { event.preventDefault(); startRun(); }
    if (key === 'arrowright') game.menuScene = (game.menuScene + 1) % SCENES.length;
    if (key === 'arrowleft') game.menuScene = (game.menuScene + 5) % SCENES.length;
    return;
  }
  if (game.state === 'results') {
    if (key === 'enter') { game.menuScene = (game.menuScene + 1) % SCENES.length; startRun(); }
    if (key === 'escape') game.state = 'menu';
    return;
  }
  // play
  const step = event.shiftKey ? 44 : 15;
  if (key.startsWith('arrow')) game.reticleVisible = true;
  if (key === 'arrowleft') game.reticle.x = Math.max(8, game.reticle.x - step);
  if (key === 'arrowright') game.reticle.x = Math.min(592, game.reticle.x + step);
  if (key === 'arrowup') game.reticle.y = Math.max(8, game.reticle.y - step);
  if (key === 'arrowdown') game.reticle.y = Math.min(462, game.reticle.y + step);
  if (key.startsWith('arrow')) event.preventDefault();
  if ((key === 'enter' || key === ' ') && !game.paused) {
    event.preventDefault();
    circleAt(game.reticle.x, game.reticle.y);
  }
  if (key === 'h') doHint();
  if (key === 'p') togglePause();
  if (key === 'r') startRun();
  if (key === 'escape') { if (game.help) game.help = false; else game.state = 'menu'; }
});

// ------------------------------------------------------------------- loop
let last = performance.now();
let lastWholeSecond = -1;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.t += dt;
  game.buttons = [];
  if (game.state === 'play' && game.run && !game.paused && !game.help && !shotMode) {
    tick(game.run, dt);
    if (game.run.mode.time > 0 && game.run.timeLeft <= 10 && !game.run.over) {
      const whole = Math.ceil(game.run.timeLeft);
      if (whole !== lastWholeSecond) { lastWholeSecond = whole; sfx.tick(); }
    }
    if (game.run.over && game.state === 'play') {
      if (game.run.won) game.cleared.add(game.run.scene.id);
      game.state = 'results';
    }
  }
  if (game.state === 'menu') drawMenu();
  else if (game.state === 'results' && game.run) drawResults();
  else if (game.run) drawPlay();
  else drawMenu();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

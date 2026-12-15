// Game rules for THE SCENE LIES BACK: modes, the lie-back schedule,
// scoring, streaks, hints and grades. Rendering and input live in
// main.js; everything here is pure state so the screenshot staging in
// shots.js can put the game into exact, honest mid-play states.

export const MODES = [
  { id: 'calm', name: 'CALM AUDIT', time: 0, hints: 5, wrongPenalty: 0,
    blurb: 'no clock, 5 hints, learn the lies' },
  { id: 'timed', name: 'TIMED LIES', time: 210, hints: 3, wrongPenalty: 5,
    blurb: '3:30 on the clock, wrong clicks cost 5s' },
  { id: 'boss', name: 'MIRROR TRIAL', time: 150, hints: 2, wrongPenalty: 10,
    blurb: '2:30, wrong clicks cost 10s, lies every find' },
];

// A lie-back spawns after every Nth find (N=1 in the boss mode). With 3
// dormant lies per scene the twin rewrites itself 3 times per scene.
export function lieEvery(modeId) { return modeId === 'boss' ? 1 : 2; }

export function newRun(scene, mode) {
  const base = scene.diffs.filter(d => !d.lie);
  const lies = scene.diffs.filter(d => d.lie);
  return {
    scene, mode,
    active: new Set(base.map(d => d.id)),   // differences in the twin now
    dormant: lies.map(d => d.id),           // lies not yet spawned
    found: new Set(),
    foundOrder: [],
    score: 0, streak: 0, bestStreak: 0,
    clicks: 0, wrong: 0, hintsLeft: mode.hints, hintsUsed: 0,
    timeLeft: mode.time, elapsed: 0,
    liesSpawned: 0, banner: null, bannerT: 0,
    hintId: null, hintT: 0,
    marks: [],        // wrong-click X marks {x,y,t}
    particles: [],    // found bursts {x,y,vx,vy,t,c}
    lastFoundLabel: '',
    over: false, won: false,
  };
}

export const remaining = (run) => run.scene.diffs.length - run.found.size;
export const activeUnfound = (run) =>
  run.scene.diffs.filter(d => run.active.has(d.id) && !run.found.has(d.id));

// Circle a point in scene coordinates. Returns 'found' | 'wrong' | 'again'.
export function circle(run, x, y) {
  if (run.over) return 'wrong';
  run.clicks++;
  const hit = activeUnfound(run).find(d => Math.hypot(d.x - x, d.y - y) <= d.r + 6);
  if (!hit) {
    const already = run.scene.diffs.find(d =>
      run.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
    if (already) { run.clicks--; return 'again'; }
    run.wrong++;
    run.streak = 0;
    run.score = Math.max(0, run.score - 25);
    if (run.mode.time > 0) run.timeLeft = Math.max(0, run.timeLeft - run.mode.wrongPenalty);
    run.marks.push({ x, y, t: 0 });
    return 'wrong';
  }
  run.found.add(hit.id);
  run.foundOrder.push(hit.id);
  run.streak++;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  const combo = 1 + Math.min(run.streak - 1, 8) * 0.25;
  run.score += Math.round(100 * combo) + (hit.lie ? 50 : 0);
  run.lastFoundLabel = hit.label;
  if (run.hintId === hit.id) { run.hintId = null; run.hintT = 0; }
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    run.particles.push({
      x: hit.x, y: hit.y,
      vx: Math.cos(a) * (40 + (i % 5) * 22), vy: Math.sin(a) * (40 + (i % 5) * 22) - 30,
      t: 0, c: hit.lie ? '#ff5d8f' : '#ffd166',
    });
  }
  // THE LIE-BACK: the twin rewrites itself in front of the player.
  if (run.dormant.length && run.found.size % lieEvery(run.mode.id) === 0
      && remaining(run) > run.dormant.length) {
    const lieId = run.dormant.shift();
    run.active.add(lieId);
    run.liesSpawned++;
    run.banner = 'THE SCENE LIED BACK — something in the twin just changed';
    run.bannerT = 3.2;
    return 'lie';
  }
  if (remaining(run) === 0) finish(run, true);
  return 'found';
}

export function useHint(run) {
  if (run.over || run.hintsLeft <= 0) return null;
  const pool = activeUnfound(run);
  if (!pool.length) return null;
  run.hintsLeft--;
  run.hintsUsed++;
  run.score = Math.max(0, run.score - 50);
  run.hintId = pool[0].id;
  run.hintT = 2.6;
  return pool[0];
}

export function finish(run, won) {
  if (run.over) return;
  run.over = true;
  run.won = won;
  if (won && run.mode.time > 0) run.score += Math.round(run.timeLeft) * 5;
  if (won) run.score += run.hintsLeft * 40;
}

export function tick(run, dt) {
  if (run.over) return;
  run.elapsed += dt;
  if (run.mode.time > 0) {
    run.timeLeft -= dt;
    if (run.timeLeft <= 0) { run.timeLeft = 0; finish(run, false); }
  }
  if (run.bannerT > 0) run.bannerT -= dt;
  if (run.hintT > 0) { run.hintT -= dt; if (run.hintT <= 0) run.hintId = null; }
  for (const m of run.marks) m.t += dt;
  run.marks = run.marks.filter(m => m.t < 0.9);
  for (const p of run.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; }
  run.particles = run.particles.filter(p => p.t < 0.85);
}

export function grade(run) {
  if (!run.won) return '—';
  const accuracy = run.clicks ? run.found.size / run.clicks : 1;
  const points = accuracy * 60 + Math.min(run.bestStreak, 8) * 4
    + (run.mode.time ? Math.min(run.timeLeft / run.mode.time, 1) * 18 : 12)
    - run.hintsUsed * 4;
  if (points >= 92) return 'S';
  if (points >= 80) return 'A';
  if (points >= 64) return 'B';
  return 'C';
}

export const fmtTime = (sec) => {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

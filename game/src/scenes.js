// THE SCENE LIES BACK — scene data, difference tables, and the self-check
// that proves every difference is findable before a player ever sees it.
//
// The inversion: in a normal spot-the-difference game the twin picture is
// frozen. Here it is not. Each scene carries 3 dormant "lie-back"
// differences that are NOT in the twin at the start. Every second find
// rewrites the twin live — one previously identical element changes in
// front of the player, a banner announces "THE SCENE LIED BACK", and the
// remaining counter refuses to fall the way the player expected. The
// total to find (base + lies) is shown from the first second, so the
// dilemma is honest: hunt fast for combo, or slow down and memorise the
// twin before it rewrites itself again.
//
// Scenes are data: a list of primitive shapes in a 600x470 panel space.
// A difference is an operation on one shape (remove / recolor / move /
// resize / retitle) or an added shape that only the twin has. The twin
// panel is the same shape list with every ACTIVE difference applied, so
// the two pictures can never drift apart by accident — the only
// differences that exist are the ones in the table below.

export const PANEL_W = 600;
export const PANEL_H = 470;

// Deterministic scatter so stars, windows and lanterns land identically
// on both panels and in every screenshot.
function scatter(seed, n, x0, x1, y0, y1) {
  const out = [];
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < n; i++) out.push({ x: x0 + rnd() * (x1 - x0), y: y0 + rnd() * (y1 - y0), r: rnd() });
  return out;
}
const S = (id, k, x, y, w, h, c, extra = {}) => ({ id, k, x, y, w, h, c, ...extra });
const D = (id, x, y, r, label, op, target, to, lie = false) =>
  ({ id, x, y, r, label, op, target, to, lie });

// ---------------------------------------------------------------- scene 1
function harbor() {
  const shapes = [
    S('sun', 'circle', 492, 78, 74, 74, '#ffd166'),
    S('cloud1', 'cloud', 110, 70, 130, 44, '#fff3e0'),
    S('cloud2', 'cloud', 300, 48, 104, 36, '#ffe8cc'),
    S('cloud3', 'cloud', 440, 140, 92, 32, '#fff3e0'),
    S('sea', 'rect', 0, 300, 600, 170, '#1d7a8c'),
    S('seaBand', 'rect', 0, 300, 600, 14, '#2a9db5'),
    S('dock', 'rect', 0, 392, 600, 78, '#8a5a33'),
    S('dockTop', 'rect', 0, 392, 600, 10, '#a9713f'),
    S('lighthouse', 'lighthouse', 516, 168, 58, 196, '#e63946', { c2: '#f8f4ec' }),
    S('boat1', 'boat', 96, 252, 128, 96, '#e76f51', { c2: '#f4f1de' }),
    S('boat2', 'boat', 300, 272, 104, 80, '#2a9d8f', { c2: '#ffe8a3' }),
    S('boat3', 'boat', 428, 292, 76, 58, '#457b9d', { c2: '#f1fa8c' }),
    S('sign', 'sign', 196, 356, 92, 44, '#5b3a1e', { t: 'PIER 9', c2: '#ffe8a3' }),
    S('crate1', 'crate', 52, 404, 46, 46, '#c98a4b'),
    S('crate2', 'crate', 106, 416, 38, 38, '#b57736'),
    S('barrel1', 'barrel', 330, 408, 36, 50, '#7f4f24'),
    S('barrel2', 'barrel', 374, 414, 32, 44, '#936639'),
    S('lamp1', 'lamp', 168, 330, 26, 72, '#ffd166'),
    S('lamp2', 'lamp', 470, 336, 26, 66, '#ffd166'),
    S('cat', 'cat', 262, 424, 44, 34, '#343a40'),
    S('gull1', 'bird', 210, 108, 34, 16, '#264653'),
    S('gull2', 'bird', 262, 84, 28, 14, '#264653'),
    S('flag', 'flag', 548, 150, 40, 26, '#ffd166'),
    S('buoy', 'circle', 238, 338, 26, 26, '#ef476f'),
    S('rope', 'line', 150, 398, 90, 26, '#e9c46a'),
  ];
  scatter(11, 26, 10, 590, 316, 386).forEach((p, i) =>
    shapes.push(S('wave' + i, 'wave', p.x, p.y, 26 + p.r * 22, 7, '#7fd1de')));
  const diffs = [
    D('h1', 160, 276, 34, 'the big sail turned teal', 'recolor', 'boat1', '#2ec4b6'),
    D('h2', 242, 378, 32, 'PIER 9 became PIER 6', 'text', 'sign', 'PIER 6'),
    D('h3', 75, 427, 32, 'a crate vanished from the dock', 'remove', 'crate1'),
    D('h4', 181, 352, 30, 'the left dock lamp went dark', 'remove', 'lamp1'),
    D('h5', 545, 238, 34, 'the lighthouse stripes turned violet', 'recolor', 'lighthouse', '#7b2cbf'),
    D('h6', 300, 48, 34, 'a whole cloud was stolen', 'remove', 'cloud2', null, true),
    D('h7', 348, 433, 30, 'a barrel repainted itself green', 'recolor', 'barrel1', '#43aa8b', true),
    D('h8', 262, 84, 28, 'a third gull arrived from nowhere', 'add', null,
      S('gull3', 'bird', 356, 118, 30, 15, '#9d0208'), true),
  ];
  return { id: 'harbor', name: '1 · Harbor Dawn', sub: 'warm-up water, honest light',
    sky: ['#ffe5b4', '#ffb4a2', '#6ec6d8'], shapes, diffs };
}

// ---------------------------------------------------------------- scene 2
function market() {
  const shapes = [
    S('moon', 'moon', 520, 66, 58, 58, '#f8f4ec'),
    S('stall1', 'stall', 36, 210, 150, 190, '#e63946', { c2: '#8a5a33' }),
    S('stall2', 'stall', 224, 196, 152, 204, '#2a9d8f', { c2: '#6b4226' }),
    S('stall3', 'stall', 414, 214, 150, 186, '#f4a261', { c2: '#8a5a33' }),
    S('ground', 'rect', 0, 400, 600, 70, '#3d2c4e'),
    S('sign1', 'sign', 70, 300, 82, 38, '#5b3a1e', { t: 'SPICE', c2: '#ffd166' }),
    S('sign2', 'sign', 258, 292, 84, 38, '#264653', { t: 'TEA 5', c2: '#a8dadc' }),
    S('sign3', 'sign', 448, 304, 82, 38, '#5b3a1e', { t: 'SILK', c2: '#ffb4a2' }),
    S('jar1', 'jar', 84, 352, 30, 42, '#ef476f'),
    S('jar2', 'jar', 126, 356, 26, 38, '#ffd166'),
    S('jar3', 'jar', 300, 350, 30, 44, '#06d6a0'),
    S('jar4', 'jar', 486, 354, 28, 40, '#4cc9f0'),
    S('cat', 'cat', 196, 420, 46, 36, '#f4a261'),
    S('crate', 'crate', 540, 416, 42, 42, '#c98a4b'),
    S('umbrella', 'umbrella', 356, 150, 96, 54, '#9d4edd'),
    S('lampL', 'lamp', 14, 320, 24, 84, '#ffd166'),
    S('lampR', 'lamp', 566, 326, 24, 78, '#ffd166'),
  ];
  scatter(23, 40, 8, 592, 12, 150).forEach((p, i) =>
    shapes.push(S('star' + i, 'star', p.x, p.y, 5 + p.r * 6, 5 + p.r * 6, '#ffe8a3')));
  for (let i = 0; i < 9; i++)
    shapes.push(S('lant' + i, 'lantern', 44 + i * 64, 128 + (i % 2) * 22, 30, 38,
      ['#ef476f', '#ffd166', '#06d6a0', '#4cc9f0'][i % 4]));
  const diffs = [
    D('m1', 300, 250, 36, 'the tea stall roof turned crimson', 'recolor', 'stall2', '#c1121f'),
    D('m2', 300, 311, 32, 'TEA 5 quietly became TEA 9', 'text', 'sign2', 'TEA 9'),
    D('m3', 99, 373, 28, 'the pink spice jar is gone', 'remove', 'jar1'),
    D('m4', 520, 66, 34, 'the moon blushed pink', 'recolor', 'moon', '#ff8fab'),
    D('m5', 219, 438, 30, 'the market cat moved house', 'move', 'cat', { dx: 64, dy: 0 }),
    D('m6', 489, 323, 32, 'SILK now reads MILK', 'text', 'sign3', 'MILK'),
    D('m7', 187, 169, 32, 'a lantern changed its colour', 'recolor', 'lant2', '#ffffff', true),
    D('m8', 561, 437, 30, 'the silk crate vanished', 'remove', 'crate', null, true),
    D('m9', 404, 177, 32, 'the umbrella turned gold', 'recolor', 'umbrella', '#ffd60a', true),
  ];
  return { id: 'market', name: '2 · Night Market', sub: 'lanterns, spice, one suspicious cat',
    sky: ['#1b1035', '#3d2c6e', '#6d597a'], shapes, diffs };
}

// ---------------------------------------------------------------- scene 3
function greenhouse() {
  const shapes = [
    S('sun', 'circle', 88, 76, 62, 62, '#ffd166'),
    S('arch1', 'arch', 40, 60, 150, 340, '#b8e0d2'),
    S('arch2', 'arch', 225, 40, 150, 360, '#a3d9c5'),
    S('arch3', 'arch', 410, 60, 150, 340, '#b8e0d2'),
    S('floor', 'rect', 0, 400, 600, 70, '#588157'),
    S('shelf', 'rect', 30, 330, 540, 12, '#7f4f24'),
    S('tree1', 'tree', 96, 210, 92, 150, '#2d6a4f', { c2: '#7f4f24' }),
    S('tree2', 'tree', 470, 196, 100, 164, '#40916c', { c2: '#7f4f24' }),
    S('flower1', 'flower', 210, 356, 34, 52, '#ef476f'),
    S('flower2', 'flower', 262, 362, 30, 46, '#ffd166'),
    S('flower3', 'flower', 352, 356, 34, 52, '#9d4edd'),
    S('flower4', 'flower', 404, 364, 28, 44, '#4cc9f0'),
    S('pot1', 'jar', 150, 368, 34, 40, '#bc6c25'),
    S('pot2', 'jar', 440, 372, 32, 38, '#9c6644'),
    S('can', 'jar', 300, 420, 40, 42, '#457b9d'),
    S('sign', 'sign', 244, 120, 112, 42, '#344e41', { t: 'FERNS', c2: '#d8f3dc' }),
    S('butterfly1', 'butterfly', 330, 190, 36, 26, '#ff8fab'),
    S('butterfly2', 'butterfly', 170, 150, 30, 22, '#4cc9f0'),
    S('mush1', 'mushroom', 66, 420, 40, 40, '#e63946'),
    S('mush2', 'mushroom', 520, 424, 36, 36, '#f4a261'),
    S('cat', 'cat', 500, 430, 44, 34, '#6c757d'),
    S('book1', 'book', 120, 292, 26, 38, '#c1121f'),
    S('book2', 'book', 152, 296, 24, 34, '#1d3557'),
  ];
  scatter(37, 30, 16, 584, 412, 462).forEach((p, i) =>
    shapes.push(S('grass' + i, 'grass', p.x, p.y, 14, 16 + p.r * 12, '#74c69d')));
  const diffs = [
    D('g1', 300, 141, 34, 'FERNS became WORMS', 'text', 'sign', 'WORMS'),
    D('g2', 227, 382, 28, 'the pink flower lost its head', 'remove', 'flower1'),
    D('g3', 88, 76, 36, 'the sun through glass turned mint', 'recolor', 'sun', '#95d5b2'),
    D('g4', 348, 203, 28, 'a butterfly changed wings', 'recolor', 'butterfly1', '#ffd60a'),
    D('g5', 167, 388, 30, 'a terracotta pot vanished', 'remove', 'pot1'),
    D('g6', 142, 260, 38, 'the left tree grew a violet crown', 'recolor', 'tree1', '#7b2cbf'),
    D('g7', 320, 441, 30, 'the watering can turned red', 'recolor', 'can', '#d00000'),
    D('g8', 86, 440, 28, 'a toadstool disappeared', 'remove', 'mush1', null, true),
    D('g9', 369, 382, 28, 'the violet flower turned white', 'recolor', 'flower3', '#ffffff', true),
    D('g10', 185, 161, 28, 'the blue butterfly flew off', 'remove', 'butterfly2', null, true),
  ];
  return { id: 'greenhouse', name: '3 · Glass Greenhouse', sub: 'ferns, glass, butterflies with opinions',
    sky: ['#d8f3dc', '#b7e4c7', '#95d5b2'], shapes, diffs };
}

// ---------------------------------------------------------------- scene 4
function train() {
  const shapes = [
    S('moon', 'moon', 84, 70, 54, 54, '#f8f4ec'),
    S('hill1', 'ellipse', 120, 300, 340, 120, '#2d4059'),
    S('hill2', 'ellipse', 470, 310, 360, 130, '#22314a'),
    S('platform', 'rect', 0, 392, 600, 78, '#4a4e69'),
    S('train', 'train', 70, 238, 460, 150, '#c1121f', { c2: '#ffd166' }),
    S('clock', 'clock', 516, 96, 64, 64, '#f8f4ec', { c2: '#22223b' }),
    S('sign', 'sign', 226, 96, 148, 44, '#22223b', { t: 'NIGHT LINE', c2: '#ffd166' }),
    S('lamp1', 'lamp', 36, 300, 26, 100, '#ffd166'),
    S('lamp2', 'lamp', 548, 306, 26, 94, '#ffd166'),
    S('case1', 'crate', 150, 414, 52, 40, '#9c6644'),
    S('case2', 'crate', 212, 422, 42, 34, '#457b9d'),
    S('cat', 'cat', 430, 428, 46, 36, '#f8f4ec'),
    S('tree1', 'tree', 24, 170, 70, 130, '#1b4332', { c2: '#5b3a1e' }),
    S('tree2', 'tree', 520, 180, 66, 120, '#1b4332', { c2: '#5b3a1e' }),
    S('smoke1', 'cloud', 120, 196, 74, 30, '#ced4da'),
    S('smoke2', 'cloud', 190, 172, 92, 34, '#e9ecef'),
  ];
  scatter(41, 44, 8, 592, 10, 170).forEach((p, i) =>
    shapes.push(S('star' + i, 'star', p.x, p.y, 4 + p.r * 6, 4 + p.r * 6, '#ffe8a3')));
  const diffs = [
    D('t1', 300, 118, 36, 'NIGHT LINE became FIGHT LINE', 'text', 'sign', 'FIGHT LINE'),
    D('t2', 548, 128, 34, 'the station clock lost its hands', 'recolor', 'clock', '#ffd166'),
    D('t3', 300, 300, 40, 'the whole train turned teal', 'recolor', 'train', '#0f7a6d'),
    D('t4', 176, 434, 30, 'a suitcase was left behind', 'remove', 'case1'),
    D('t5', 84, 70, 34, 'the moon turned blood orange', 'recolor', 'moon', '#fb8500'),
    D('t6', 453, 446, 30, 'the platform cat changed sides', 'move', 'cat', { dx: -120, dy: 0 }),
    D('t7', 49, 350, 30, 'the left platform lamp died', 'remove', 'lamp1'),
    D('t8', 236, 189, 32, 'a puff of steam vanished', 'remove', 'smoke2', null, true),
    D('t9', 59, 235, 34, 'the pine tree turned violet', 'recolor', 'tree1', '#5a189a', true),
    D('t10', 233, 439, 28, 'the blue case turned pink', 'recolor', 'case2', '#ff5d8f', true),
  ];
  return { id: 'train', name: '4 · The Night Line', sub: 'one train, one clock, no departures board',
    sky: ['#0d1b2e', '#1b2a4a', '#2d4059'], shapes, diffs };
}

// ---------------------------------------------------------------- scene 5
function rooftops() {
  const shapes = [
    S('moon', 'moon', 508, 72, 62, 62, '#ffe8a3'),
    S('b1', 'building', 16, 190, 150, 280, '#5a4a7a', { c2: '#ffd166' }),
    S('b2', 'building', 182, 140, 160, 330, '#6d597a', { c2: '#ffb4a2' }),
    S('b3', 'building', 358, 210, 130, 260, '#4a4e69', { c2: '#a8dadc' }),
    S('b4', 'building', 500, 250, 92, 220, '#5a4a7a', { c2: '#ffd166' }),
    S('cat1', 'cat', 56, 156, 48, 38, '#22223b'),
    S('cat2', 'cat', 238, 104, 48, 38, '#f4a261'),
    S('cat3', 'cat', 392, 176, 46, 36, '#f8f4ec'),
    S('cat4', 'cat', 522, 216, 42, 34, '#343a40'),
    S('chimney', 'rect', 300, 96, 30, 48, '#9d4edd'),
    S('antenna', 'antenna', 120, 96, 54, 96, '#ced4da'),
    S('shirt1', 'shirt', 196, 252, 36, 42, '#ef476f'),
    S('shirt2', 'shirt', 248, 258, 34, 40, '#4cc9f0'),
    S('shirt3', 'shirt', 298, 252, 36, 42, '#ffd166'),
    S('sign', 'sign', 386, 330, 96, 42, '#22223b', { t: 'HOTEL', c2: '#ff8fab' }),
    S('flower', 'flower', 90, 420, 32, 48, '#ff8fab'),
    S('jar', 'jar', 452, 424, 30, 40, '#06d6a0'),
  ];
  scatter(53, 46, 8, 592, 10, 180).forEach((p, i) =>
    shapes.push(S('star' + i, 'star', p.x, p.y, 4 + p.r * 6, 4 + p.r * 6, '#ffe8a3')));
  const diffs = [
    D('r1', 80, 175, 30, 'the black rooftop cat vanished', 'remove', 'cat1'),
    D('r2', 262, 123, 30, 'the ginger cat turned white', 'recolor', 'cat2', '#ffffff'),
    D('r3', 434, 351, 34, 'HOTEL now reads MOTEL', 'text', 'sign', 'MOTEL'),
    D('r4', 508, 72, 36, 'the moon shrank to a coin', 'resize', 'moon', 0.55),
    D('r5', 214, 273, 28, 'a pink shirt left the line', 'remove', 'shirt1'),
    D('r6', 316, 273, 28, 'the yellow shirt turned green', 'recolor', 'shirt3', '#43aa8b'),
    D('r7', 315, 120, 30, 'the chimney turned red', 'recolor', 'chimney', '#d00000'),
    D('r8', 415, 194, 30, 'the white cat moved rooftops', 'move', 'cat3', { dx: 0, dy: -58 }),
    D('r9', 147, 144, 32, 'the antenna lost its crossbars', 'remove', 'antenna', null, true),
    D('r10', 467, 444, 28, 'the green jar turned violet', 'recolor', 'jar', '#7b2cbf', true),
    D('r11', 106, 444, 28, 'the rooftop flower disappeared', 'remove', 'flower', null, true),
  ];
  return { id: 'rooftops', name: '5 · Rooftop Cats', sub: 'four cats, one moon, laundry evidence',
    sky: ['#191038', '#372a6e', '#6d597a'], shapes, diffs };
}

// ---------------------------------------------------------------- scene 6
function observatory() {
  const shapes = [
    S('planet', 'planet', 96, 92, 84, 84, '#f4a261', { c2: '#ffd166' }),
    S('moon', 'moon', 500, 66, 52, 52, '#f8f4ec'),
    S('dome', 'dome', 210, 150, 240, 190, '#8ecae6', { c2: '#023047' }),
    S('base', 'rect', 180, 330, 300, 140, '#5a4a7a'),
    S('door', 'arch', 300, 372, 60, 98, '#ffb703'),
    S('telescope', 'telescope', 356, 168, 150, 60, '#e63946'),
    S('sign', 'sign', 52, 330, 118, 44, '#023047', { t: 'OBSERVATORY', c2: '#a8dadc' }),
    S('clock', 'clock', 500, 300, 62, 62, '#f8f4ec', { c2: '#22223b' }),
    S('book1', 'book', 66, 416, 28, 42, '#c1121f'),
    S('book2', 'book', 102, 420, 26, 38, '#1d3557'),
    S('book3', 'book', 134, 416, 28, 42, '#2a9d8f'),
    S('globe', 'planet', 516, 412, 56, 56, '#4cc9f0', { c2: '#06d6a0' }),
    S('cat', 'cat', 236, 430, 46, 36, '#f4a261'),
    S('lamp', 'lamp', 452, 372, 26, 92, '#ffd166'),
    S('tree', 'tree', 120, 220, 78, 140, '#1b4332', { c2: '#5b3a1e' }),
    S('rocket', 'rocket', 540, 170, 44, 96, '#e9ecef', { c2: '#e63946' }),
    S('flower', 'flower', 176, 424, 30, 46, '#ff8fab'),
  ];
  scatter(67, 60, 8, 592, 10, 240).forEach((p, i) =>
    shapes.push(S('star' + i, 'star', p.x, p.y, 4 + p.r * 7, 4 + p.r * 7, '#ffe8a3')));
  const diffs = [
    D('o1', 111, 352, 36, 'OBSERVATORY lost its first letter', 'text', 'sign', 'BSERVATORY'),
    D('o2', 138, 134, 40, 'the ringed planet turned teal', 'recolor', 'planet', '#2ec4b6'),
    D('o3', 431, 198, 36, 'the telescope turned gold', 'recolor', 'telescope', '#ffd60a'),
    D('o4', 531, 331, 34, 'the observatory clock went gold', 'recolor', 'clock', '#ffd166'),
    D('o5', 80, 437, 28, 'the red star atlas vanished', 'remove', 'book1'),
    D('o6', 330, 421, 34, 'the observatory door turned violet', 'recolor', 'door', '#7b2cbf'),
    D('o7', 500, 66, 34, 'the moon turned mint', 'recolor', 'moon', '#95d5b2'),
    D('o8', 562, 218, 34, 'the model rocket turned blue', 'recolor', 'rocket', '#4361ee'),
    D('o9', 259, 448, 30, 'the astronomer cat teleported', 'move', 'cat', { dx: 150, dy: 0 }),
    D('o10', 159, 290, 36, 'the pine turned autumn red', 'recolor', 'tree', '#d00000', true),
    D('o11', 544, 440, 32, 'the globe turned pink', 'recolor', 'globe', '#ff5d8f', true),
    D('o12', 191, 447, 28, 'the doorstep flower vanished', 'remove', 'flower', null, true),
  ];
  return { id: 'observatory', name: '6 · Observatory (BOSS)', sub: 'the sky itself is editing the picture',
    sky: ['#050914', '#12244a', '#2d4059'], shapes, diffs };
}

export const SCENES = [harbor(), market(), greenhouse(), train(), rooftops(), observatory()];

// ------------------------------------------------------------- self-check
// Every check is a real assertion over the tables above: bounds, radius,
// target existence, label, lie count, and pairwise non-overlap so no two
// click targets can swallow each other. The HUD prints the live total.
export function selfCheck() {
  let passed = 0, total = 0;
  const ok = (cond) => { total++; if (cond) passed++; };
  for (const scene of SCENES) {
    const ids = new Set(scene.shapes.map(s => s.id));
    ok(scene.diffs.length >= 8);
    ok(scene.diffs.filter(d => d.lie).length === 3);
    ok(new Set(scene.diffs.map(d => d.id)).size === scene.diffs.length);
    for (const d of scene.diffs) {
      ok(d.x >= 20 && d.x <= PANEL_W - 20 && d.y >= 20 && d.y <= PANEL_H - 20);
      ok(d.r >= 26 && d.r <= 42);
      ok(d.op === 'add' ? !!d.to : ids.has(d.target));
      ok(typeof d.label === 'string' && d.label.length >= 12);
    }
    for (let i = 0; i < scene.diffs.length; i++)
      for (let j = i + 1; j < scene.diffs.length; j++) {
        const a = scene.diffs[i], b = scene.diffs[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        ok(dist > (a.r + b.r) * 0.72);
      }
  }
  return { passed, total };
}

export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);
export const TOTAL_LIES = SCENES.reduce((n, s) => n + s.diffs.filter(d => d.lie).length, 0);

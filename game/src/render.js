// Procedural canvas art for THE SCENE LIES BACK. Every picture is drawn
// from the shape tables in scenes.js — no image files, no fonts, no
// network. The twin panel is the identical shape list with the active
// differences applied, so a difference is exactly one operation and
// nothing else in the picture can accidentally change.

export function applyDiffs(scene, activeIds) {
  let shapes = scene.shapes.map(s => ({ ...s }));
  for (const d of scene.diffs) {
    if (!activeIds.has(d.id)) continue;
    if (d.op === 'add') { shapes.push({ ...d.to }); continue; }
    if (d.op === 'remove') { shapes = shapes.filter(s => s.id !== d.target); continue; }
    const s = shapes.find(sh => sh.id === d.target);
    if (!s) continue;
    if (d.op === 'recolor') s.c = d.to;
    if (d.op === 'text') s.t = d.to;
    if (d.op === 'move') { s.x += d.to.dx; s.y += d.to.dy; }
    if (d.op === 'resize') {
      const cx = s.x, cy = s.y;
      s.w *= d.to; s.h *= d.to; s.x = cx; s.y = cy;
    }
  }
  return shapes;
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function outline(ctx) {
  ctx.strokeStyle = 'rgba(20,16,40,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawShape(ctx, s) {
  const { k, x, y, w, h, c } = s;
  ctx.save();
  ctx.fillStyle = c;
  ctx.strokeStyle = c;
  switch (k) {
    case 'rect': ctx.fillRect(x, y, w, h); break;
    case 'rrect': rr(ctx, x, y, w, h, 8); ctx.fill(); outline(ctx); break;
    case 'circle': {
      ctx.beginPath(); ctx.arc(x, y, w / 2, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(x - w / 6, y - w / 6, w / 5, 0, 7); ctx.fill();
      break;
    }
    case 'ellipse':
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); ctx.fill(); break;
    case 'moon': {
      // crescent via even-odd fill: the bite shows the real sky behind it
      ctx.beginPath();
      ctx.arc(x, y, w / 2, 0, 7);
      ctx.moveTo(x + w / 3.2 + w / 2.4, y - w / 5);
      ctx.arc(x + w / 3.2, y - w / 5, w / 2.4, 0, 7);
      ctx.fill('evenodd');
      break;
    }
    case 'star': {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const rad = i % 2 ? w / 4.4 : w / 2;
        const px = x + w / 2 + Math.cos(a) * rad, py = y + h / 2 + Math.sin(a) * rad;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'cloud': {
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7);
      ctx.ellipse(x + w / 3, y + h / 3, w / 3.4, h / 1.7, 0, 0, 7);
      ctx.ellipse(x + w * 0.68, y + h / 3, w / 3.8, h / 1.9, 0, 0, 7);
      ctx.fill();
      break;
    }
    case 'wave':
      ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y, w / 2, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      break;
    case 'grass':
      ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (const dx of [-5, 0, 5]) {
        ctx.beginPath(); ctx.moveTo(x + dx, y + h);
        ctx.quadraticCurveTo(x + dx * 1.6, y + h / 2, x + dx * 2.2, y); ctx.stroke();
      }
      break;
    case 'bird':
      ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x + w / 4, y + h / 2, w / 4, Math.PI * 1.15, Math.PI * 1.95);
      ctx.arc(x + w * 0.75, y + h / 2, w / 4, Math.PI * 1.05, Math.PI * 1.85);
      ctx.stroke();
      break;
    case 'flag':
      ctx.fillRect(x, y, 4, h + 26);
      ctx.beginPath(); ctx.moveTo(x + 4, y); ctx.lineTo(x + w, y + h / 2);
      ctx.lineTo(x + 4, y + h); ctx.closePath(); ctx.fill();
      break;
    case 'line':
      ctx.lineWidth = 4; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.stroke();
      ctx.setLineDash([]);
      break;
    case 'arch':
      ctx.beginPath();
      ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2);
      ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
      ctx.lineTo(x + w, y + h); ctx.closePath();
      ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(20,60,50,0.45)'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
      break;
    case 'sign': {
      ctx.fillRect(x + w / 2 - 4, y + h, 8, 26);
      rr(ctx, x, y, w, h, 7); ctx.fill(); outline(ctx);
      ctx.fillStyle = s.c2 || '#fff';
      let size = 21;
      ctx.font = `900 ${size}px system-ui, sans-serif`;
      while (size > 9 && ctx.measureText(s.t || '').width > w - 12) {
        size -= 1;
        ctx.font = `900 ${size}px system-ui, sans-serif`;
      }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(s.t || '', x + w / 2, y + h / 2 + 1);
      break;
    }
    case 'crate': {
      rr(ctx, x, y, w, h, 4); ctx.fill(); outline(ctx);
      ctx.strokeStyle = 'rgba(60,35,10,0.55)'; ctx.lineWidth = 3;
      ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
      ctx.beginPath(); ctx.moveTo(x + 5, y + 5); ctx.lineTo(x + w - 5, y + h - 5);
      ctx.moveTo(x + w - 5, y + 5); ctx.lineTo(x + 5, y + h - 5); ctx.stroke();
      break;
    }
    case 'barrel': {
      rr(ctx, x, y, w, h, 9); ctx.fill(); outline(ctx);
      ctx.strokeStyle = 'rgba(40,22,6,0.6)'; ctx.lineWidth = 4;
      for (const fy of [0.24, 0.76]) {
        ctx.beginPath(); ctx.moveTo(x + 2, y + h * fy); ctx.lineTo(x + w - 2, y + h * fy); ctx.stroke();
      }
      break;
    }
    case 'lamp': {
      ctx.fillStyle = '#2b2d42';
      ctx.fillRect(x + w / 2 - 3, y + 22, 6, h - 22);
      ctx.fillRect(x + w / 2 - 11, y + h - 5, 22, 5);
      const glow = ctx.createRadialGradient(x + w / 2, y + 13, 2, x + w / 2, y + 13, 34);
      glow.addColorStop(0, 'rgba(255,209,102,0.85)');
      glow.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x + w / 2, y + 13, 34, 0, 7); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(x + w / 2, y + 13, 11, 0, 7); ctx.fill(); outline(ctx);
      break;
    }
    case 'lantern': {
      ctx.strokeStyle = 'rgba(255,232,163,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + w / 2, y - 26); ctx.lineTo(x + w / 2, y); ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); ctx.fill(); outline(ctx);
      ctx.strokeStyle = 'rgba(90,30,20,0.4)';
      for (const f of [0.3, 0.5, 0.7]) {
        ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w * f / 1.4, h / 2, 0, 0, 7); ctx.stroke();
      }
      break;
    }
    case 'cat': {
      // sitting cat silhouette: body, head, ears, tail, eyes
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * 0.72, w / 2.4, h / 3.1, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.34, w / 3.4, 0, 7); ctx.fill();
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + w / 2 + dir * w / 4.4, y + h * 0.18);
        ctx.lineTo(x + w / 2 + dir * w / 3.1, y - h * 0.12);
        ctx.lineTo(x + w / 2 + dir * w / 9, y + h * 0.1);
        ctx.closePath(); ctx.fill();
      }
      ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + w * 0.82, y + h * 0.92);
      ctx.quadraticCurveTo(x + w * 1.18, y + h * 0.8, x + w * 1.08, y + h * 0.4); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      for (const dir of [-1, 1]) {
        ctx.beginPath(); ctx.arc(x + w / 2 + dir * w / 8, y + h * 0.34, 2.6, 0, 7); ctx.fill();
      }
      break;
    }
    case 'lighthouse': {
      ctx.beginPath();
      ctx.moveTo(x + 8, y + h); ctx.lineTo(x + 16, y + 34); ctx.lineTo(x + w - 16, y + 34);
      ctx.lineTo(x + w - 8, y + h); ctx.closePath();
      ctx.fillStyle = s.c2 || '#fff'; ctx.fill(); outline(ctx);
      ctx.save(); ctx.clip(); ctx.fillStyle = c;
      for (let i = 0; i < 3; i++) ctx.fillRect(x, y + 52 + i * 52, w, 26);
      ctx.restore();
      ctx.fillStyle = '#22223b'; ctx.fillRect(x + 12, y + 20, w - 24, 16);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(x + w / 2, y + 14, 11, 0, 7); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(x + 8, y + 20); ctx.lineTo(x + w / 2, y - 8);
      ctx.lineTo(x + w - 8, y + 20); ctx.closePath(); ctx.fill();
      break;
    }
    case 'boat': {
      ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h * 0.78); ctx.stroke();
      ctx.fillStyle = c; // main sail carries the boat colour
      ctx.beginPath(); ctx.moveTo(x + w / 2 + 4, y + 6);
      ctx.lineTo(x + w / 2 + 4, y + h * 0.72); ctx.lineTo(x + w * 0.96, y + h * 0.72);
      ctx.closePath(); ctx.fill(); outline(ctx);
      ctx.fillStyle = s.c2 || '#fff';
      ctx.beginPath(); ctx.moveTo(x + w / 2 - 4, y + 16);
      ctx.lineTo(x + w / 2 - 4, y + h * 0.72); ctx.lineTo(x + w * 0.1, y + h * 0.72);
      ctx.closePath(); ctx.fill(); outline(ctx);
      ctx.fillStyle = '#7f4f24';
      ctx.beginPath(); ctx.moveTo(x, y + h * 0.76); ctx.lineTo(x + w, y + h * 0.76);
      ctx.lineTo(x + w * 0.86, y + h); ctx.lineTo(x + w * 0.14, y + h);
      ctx.closePath(); ctx.fill(); outline(ctx);
      break;
    }
    case 'stall': {
      ctx.fillStyle = s.c2 || '#8a5a33';
      ctx.fillRect(x + 8, y + 52, 10, h - 52); ctx.fillRect(x + w - 18, y + 52, 10, h - 52);
      ctx.fillRect(x + 4, y + h - 58, w - 8, 14);
      for (let i = 0; i < 5; i++) { // striped awning
        ctx.fillStyle = i % 2 ? '#f8f4ec' : c;
        ctx.beginPath();
        ctx.moveTo(x - 6 + i * (w + 12) / 5, y + 54);
        ctx.lineTo(x + 8 + i * (w + 12) / 5, y);
        ctx.lineTo(x + 8 + (i + 1) * (w + 12) / 5, y);
        ctx.lineTo(x - 6 + (i + 1) * (w + 12) / 5, y + 54);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,209,102,0.9)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(x + 26 + i * (w - 52) / 3, y + h - 72, 11, 0, 7); ctx.fill();
      }
      break;
    }
    case 'jar': {
      ctx.beginPath();
      ctx.moveTo(x + w * 0.28, y); ctx.lineTo(x + w * 0.72, y);
      ctx.lineTo(x + w * 0.92, y + h * 0.3); ctx.lineTo(x + w * 0.88, y + h);
      ctx.lineTo(x + w * 0.12, y + h); ctx.lineTo(x + w * 0.08, y + h * 0.3);
      ctx.closePath(); ctx.fill(); outline(ctx);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(x + w * 0.22, y + h * 0.24, w * 0.16, h * 0.6);
      break;
    }
    case 'umbrella': {
      ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.72, w / 2, Math.PI, 0); ctx.closePath();
      ctx.fill(); outline(ctx);
      ctx.strokeStyle = '#f8f4ec'; ctx.lineWidth = 3;
      for (const f of [0.25, 0.5, 0.75]) {
        ctx.beginPath(); ctx.moveTo(x + w / 2, y + h * 0.72 - w / 2);
        ctx.lineTo(x + w * f, y + h * 0.72); ctx.stroke();
      }
      ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x + w / 2, y + h * 0.72); ctx.lineTo(x + w / 2, y + h + 34); ctx.stroke();
      break;
    }
    case 'tree': {
      ctx.fillStyle = s.c2 || '#7f4f24';
      ctx.fillRect(x + w / 2 - 7, y + h * 0.55, 14, h * 0.45);
      ctx.fillStyle = c;
      for (const [fx, fy, fr] of [[0.5, 0.3, 0.42], [0.26, 0.48, 0.3], [0.74, 0.48, 0.3], [0.5, 0.55, 0.34]]) {
        ctx.beginPath(); ctx.arc(x + w * fx, y + h * fy, w * fr, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.arc(x + w * 0.38, y + h * 0.24, w * 0.16, 0, 7); ctx.fill();
      break;
    }
    case 'flower': {
      ctx.strokeStyle = '#2d6a4f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + w / 2, y + h); ctx.lineTo(x + w / 2, y + h * 0.42); ctx.stroke();
      ctx.fillStyle = '#40916c';
      ctx.beginPath(); ctx.ellipse(x + w * 0.3, y + h * 0.68, 10, 5, -0.6, 0, 7); ctx.fill();
      ctx.fillStyle = c;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        ctx.beginPath();
        ctx.ellipse(x + w / 2 + Math.cos(a) * w / 3.4, y + h * 0.26 + Math.sin(a) * w / 3.4,
          w / 3.6, w / 5.2, a, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd60a';
      ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.26, w / 5, 0, 7); ctx.fill();
      break;
    }
    case 'butterfly': {
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(x + w / 2 + dir * w / 3.4, y + h * 0.36, w / 3.4, h / 2.6, dir * 0.5, 0, 7);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x + w / 2 + dir * w / 3.8, y + h * 0.74, w / 4, h / 3.2, -dir * 0.4, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = '#22223b';
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, 3.4, h / 2, 0, 0, 7); ctx.fill();
      break;
    }
    case 'mushroom': {
      ctx.fillStyle = '#f1fa8c';
      rr(ctx, x + w * 0.36, y + h * 0.44, w * 0.28, h * 0.56, 6); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.48, w / 2, Math.PI, 0); ctx.closePath();
      ctx.fill(); outline(ctx);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (const [fx, fy] of [[0.32, 0.3], [0.58, 0.18], [0.72, 0.36]]) {
        ctx.beginPath(); ctx.arc(x + w * fx, y + h * fy, 4.4, 0, 7); ctx.fill();
      }
      break;
    }
    case 'book': {
      rr(ctx, x, y, w, h, 3); ctx.fill(); outline(ctx);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(x + 4, y + 6, w - 8, 5); ctx.fillRect(x + 4, y + h - 12, w - 8, 4);
      break;
    }
    case 'clock': {
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2, 0, 7); ctx.fill(); outline(ctx);
      ctx.strokeStyle = s.c2 || '#222'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + w / 2, y + h / 2);
      ctx.lineTo(x + w / 2, y + h * 0.22);
      ctx.moveTo(x + w / 2, y + h / 2); ctx.lineTo(x + w * 0.72, y + h * 0.62); ctx.stroke();
      ctx.fillStyle = s.c2 || '#222';
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        ctx.beginPath();
        ctx.arc(x + w / 2 + Math.cos(a) * w * 0.4, y + h / 2 + Math.sin(a) * h * 0.4, 2.2, 0, 7);
        ctx.fill();
      }
      break;
    }
    case 'train': {
      rr(ctx, x, y + 26, w, h - 56, 18); ctx.fill(); outline(ctx);
      ctx.fillStyle = s.c2 || '#ffd166';
      ctx.fillRect(x, y + h - 62, w, 12);
      for (let i = 0; i < 6; i++) {
        rr(ctx, x + 26 + i * (w - 52) / 6, y + 46, (w - 52) / 6 - 14, 44, 8);
        ctx.fillStyle = '#caf0f8'; ctx.fill(); outline(ctx);
        if (i % 2 === 0) { // passenger silhouettes
          ctx.fillStyle = '#343a40';
          ctx.beginPath();
          ctx.arc(x + 26 + i * (w - 52) / 6 + ((w - 52) / 6 - 14) / 2, y + 74, 11, 0, 7);
          ctx.fill();
        }
      }
      ctx.fillStyle = '#22223b';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.arc(x + 52 + i * (w - 104) / 4, y + h - 16, 17, 0, 7); ctx.fill();
        ctx.fillStyle = '#ced4da';
        ctx.beginPath(); ctx.arc(x + 52 + i * (w - 104) / 4, y + h - 16, 6, 0, 7); ctx.fill();
        ctx.fillStyle = '#22223b';
      }
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(x + w - 16, y + 84, 10, 0, 7); ctx.fill();
      break;
    }
    case 'building': {
      ctx.fillRect(x, y, w, h); outline(ctx);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x, y, w, 10);
      const cols = Math.max(2, Math.floor(w / 38)), rows = Math.floor(h / 52);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const lit = ((i * 7 + j * 13 + Math.floor(x)) % 5) !== 0;
        ctx.fillStyle = lit ? (s.c2 || '#ffd166') : 'rgba(20,20,40,0.65)';
        rr(ctx, x + 14 + i * (w - 28) / cols, y + 24 + j * 52, (w - 28) / cols - 12, 30, 4);
        ctx.fill();
      }
      break;
    }
    case 'shirt': {
      ctx.beginPath();
      ctx.moveTo(x + w * 0.32, y); ctx.lineTo(x, y + h * 0.3); ctx.lineTo(x + w * 0.2, y + h * 0.48);
      ctx.lineTo(x + w * 0.2, y + h); ctx.lineTo(x + w * 0.8, y + h);
      ctx.lineTo(x + w * 0.8, y + h * 0.48); ctx.lineTo(x + w, y + h * 0.3);
      ctx.lineTo(x + w * 0.68, y); ctx.quadraticCurveTo(x + w / 2, y + h * 0.18, x + w * 0.32, y);
      ctx.closePath(); ctx.fill(); outline(ctx);
      break;
    }
    case 'antenna': {
      ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + w / 2, y + h); ctx.lineTo(x + w / 2, y); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const yy = y + 8 + i * (h / 4.4), half = w / 2 - i * 5;
        ctx.beginPath(); ctx.moveTo(x + w / 2 - half, yy); ctx.lineTo(x + w / 2 + half, yy); ctx.stroke();
      }
      ctx.fillStyle = '#ef476f';
      ctx.beginPath(); ctx.arc(x + w / 2, y, 5, 0, 7); ctx.fill();
      break;
    }
    case 'planet': {
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2.6, 0, 7); ctx.fill(); outline(ctx);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.arc(x + w * 0.4, y + h * 0.4, w / 9, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + w * 0.6, y + h * 0.58, w / 12, 0, 7); ctx.fill();
      ctx.strokeStyle = s.c2 || '#ffd166'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 1.7, h / 5.2, -0.32, 0, 7); ctx.stroke();
      break;
    }
    case 'dome': {
      ctx.beginPath(); ctx.arc(x + w / 2, y + h, w / 2, Math.PI, 0); ctx.closePath();
      ctx.fill(); outline(ctx);
      ctx.strokeStyle = 'rgba(2,48,71,0.5)'; ctx.lineWidth = 4;
      for (const f of [0.28, 0.5, 0.72]) {
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h, w * f, h * 0.98, 0, Math.PI, 0);
        ctx.stroke();
      }
      ctx.fillStyle = s.c2 || '#023047';
      ctx.save();
      ctx.translate(x + w / 2, y + h); ctx.rotate(-0.5);
      ctx.fillRect(-13, -h - 6, 26, h * 0.72);
      ctx.restore();
      break;
    }
    case 'telescope': {
      ctx.save();
      ctx.translate(x + w * 0.42, y + h / 2); ctx.rotate(-0.42);
      rr(ctx, -w * 0.42, -13, w * 0.84, 26, 12); ctx.fill(); outline(ctx);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(w * 0.34, -16, 12, 32);
      ctx.fillStyle = '#22223b'; ctx.fillRect(-w * 0.46, -8, 14, 16);
      ctx.restore();
      ctx.strokeStyle = '#ced4da'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (const dx of [-34, 0, 34]) {
        ctx.beginPath(); ctx.moveTo(x + w * 0.42, y + h / 2 + 8);
        ctx.lineTo(x + w * 0.42 + dx, y + h + 44); ctx.stroke();
      }
      break;
    }
    case 'rocket': {
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y);
      ctx.quadraticCurveTo(x + w, y + h * 0.34, x + w * 0.82, y + h * 0.78);
      ctx.lineTo(x + w * 0.18, y + h * 0.78);
      ctx.quadraticCurveTo(x, y + h * 0.34, x + w / 2, y);
      ctx.closePath(); ctx.fill(); outline(ctx);
      ctx.fillStyle = s.c2 || '#e63946';
      ctx.beginPath(); ctx.moveTo(x + w * 0.18, y + h * 0.62);
      ctx.lineTo(x - 8, y + h); ctx.lineTo(x + w * 0.3, y + h * 0.86); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + w * 0.82, y + h * 0.62);
      ctx.lineTo(x + w + 8, y + h); ctx.lineTo(x + w * 0.7, y + h * 0.86); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#4cc9f0';
      ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.4, w / 4.6, 0, 7); ctx.fill(); outline(ctx);
      ctx.fillStyle = '#fb8500';
      ctx.beginPath(); ctx.moveTo(x + w * 0.34, y + h * 0.8);
      ctx.lineTo(x + w / 2, y + h * 1.14); ctx.lineTo(x + w * 0.66, y + h * 0.8);
      ctx.closePath(); ctx.fill();
      break;
    }
    default:
      rr(ctx, x, y, w, h, 6); ctx.fill();
  }
  ctx.restore();
}

// Draw one picture panel at (px,py), scene space 600x470, optional scale.
export function drawPanel(ctx, scene, activeIds, px, py, scale = 1) {
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(scale, scale);
  rr(ctx, 0, 0, 600, 470, 14 / scale);
  ctx.clip();
  const grad = ctx.createLinearGradient(0, 0, 0, 470);
  grad.addColorStop(0, scene.sky[0]);
  grad.addColorStop(0.55, scene.sky[1]);
  grad.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 600, 470);
  for (const shape of applyDiffs(scene, activeIds)) drawShape(ctx, shape);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = 'rgba(255,232,163,0.55)';
  ctx.lineWidth = 3;
  rr(ctx, px, py, 600 * scale, 470 * scale, 14);
  ctx.stroke();
  ctx.restore();
}

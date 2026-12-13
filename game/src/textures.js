// LAST LOCOMOTIVE — Offscreen-baked cotton-rag paper, oiled walnut grain, deckle edges, crosshatching & wax seals.

import { hash2d } from './rng.js';

let cachedPaper = null;
let cachedWalnut = null;

export function getPaperPattern(ctx) {
  if (cachedPaper) return cachedPaper;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#F4E9D2';
  g.fillRect(0, 0, 256, 256);

  const img = g.getImageData(0, 0, 256, 256);
  const d = img.data;
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const idx = (y * 256 + x) * 4;
      const n = (hash2d(x, y, 31) - 0.5) * 14;
      d[idx] = Math.min(255, Math.max(0, 244 + n));
      d[idx + 1] = Math.min(255, Math.max(0, 233 + n * 0.95));
      d[idx + 2] = Math.min(255, Math.max(0, 210 + n * 0.85));
      d[idx + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);

  // Subtle cotton micro-fibers
  for (let i = 0; i < 140; i++) {
    const x = hash2d(i, 3, 7) * 256;
    const y = hash2d(i, 9, 13) * 256;
    const len = 5 + hash2d(i, 19, 29) * 10;
    const ang = hash2d(i, 37, 41) * Math.PI * 2;
    g.strokeStyle = i % 2 === 0 ? 'rgba(180,152,110,0.13)' : 'rgba(255,252,244,0.18)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(ang + 0.4) * len * 0.5, y + Math.sin(ang + 0.4) * len * 0.5, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.stroke();
  }

  // Soft warm tea foxing mottles
  for (let i = 0; i < 6; i++) {
    const x = hash2d(i, 51, 3) * 256;
    const y = hash2d(i, 61, 5) * 256;
    const r = 24 + hash2d(i, 71, 11) * 38;
    const rad = g.createRadialGradient(x, y, 2, x, y, r);
    rad.addColorStop(0, 'rgba(176,134,80,0.065)');
    rad.addColorStop(1, 'rgba(176,134,80,0)');
    g.fillStyle = rad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  cachedPaper = ctx.createPattern(c, 'repeat');
  return cachedPaper;
}

export function getWalnutCanvas() {
  if (cachedWalnut) return cachedWalnut;
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 260;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 260);
  grad.addColorStop(0, '#362318');
  grad.addColorStop(0.45, '#2A1A11');
  grad.addColorStop(1, '#1B100A');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1280, 260);

  // Layered horizontal walnut woodgrain ribbons
  for (let i = 0; i < 68; i++) {
    const yBase = (i / 68) * 260;
    const wave = (hash2d(i, 5, 19) - 0.5) * 14;
    g.strokeStyle = i % 3 === 0 ? 'rgba(18,10,6,0.34)' : i % 3 === 1 ? 'rgba(72,46,28,0.22)' : 'rgba(14,8,5,0.22)';
    g.lineWidth = 1.6 + hash2d(i, 11, 23) * 3.2;
    g.beginPath();
    g.moveTo(0, yBase);
    for (let x = 0; x <= 1280; x += 128) {
      const dy = Math.sin(x * 0.0055 + i * 0.65) * 5 + wave * Math.sin(x * 0.002 + i);
      g.lineTo(x, yBase + dy);
    }
    g.stroke();
  }

  // Subtle warm top-edge desk lamp sheen
  const sheen = g.createRadialGradient(640, -40, 60, 640, 40, 720);
  sheen.addColorStop(0, 'rgba(255,214,146,0.12)');
  sheen.addColorStop(1, 'rgba(255,214,146,0)');
  g.fillStyle = sheen;
  g.fillRect(0, 0, 1280, 260);

  cachedWalnut = c;
  return cachedWalnut;
}

export function traceDeckleRect(ctx, x, y, w, h, seed = 7, r = 6) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  const step = 12;
  let idx = 1;
  for (let px = x + r; px < x + w - r; px += step) {
    const dy = (hash2d(idx++, 1, seed) - 0.5) * 1.4;
    ctx.lineTo(px, y + dy);
  }
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  for (let py = y + r; py < y + h - r; py += step) {
    const dx = (hash2d(idx++, 2, seed) - 0.5) * 1.4;
    ctx.lineTo(x + w + dx, py);
  }
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  for (let px = x + w - r; px > x + r; px -= step) {
    const dy = (hash2d(idx++, 3, seed) - 0.5) * 1.4;
    ctx.lineTo(px, y + h + dy);
  }
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  for (let py = y + h - r; py > y + r; py -= step) {
    const dx = (hash2d(idx++, 4, seed) - 0.5) * 1.4;
    ctx.lineTo(x + dx, py);
  }
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawCrosshatch(ctx, x, y, w, h, angle = -0.65, spacing = 5, color = 'rgba(31,23,18,0.18)') {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.85;
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const diag = Math.hypot(w, h) * 0.65;
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.beginPath();
  for (let px = -diag; px <= diag; px += spacing) {
    ctx.moveTo(px, -diag);
    ctx.lineTo(px, diag);
  }
  ctx.stroke();
  ctx.restore();
}

export function makeBrassGradient(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#E8C574');
  g.addColorStop(0.28, '#C89B4B');
  g.addColorStop(0.55, '#F5DC9B');
  g.addColorStop(0.82, '#9B7028');
  g.addColorStop(1, '#6B4A14');
  return g;
}

export function drawRivetedPlate(ctx, x, y, w, h, fill = '#2D1E15', border = '#C89B4B', r = 5) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = border;
  ctx.stroke();

  // Corner brass rivets
  const inset = 5;
  const rivets = [
    [x + inset, y + inset],
    [x + w - inset, y + inset],
    [x + inset, y + h - inset],
    [x + w - inset, y + h - inset],
  ];
  for (const [rx, ry] of rivets) {
    ctx.fillStyle = '#E8C574';
    ctx.beginPath();
    ctx.arc(rx, ry, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawWaxSeal(ctx, cx, cy, r, color = '#B22B1E', glyph = '') {
  ctx.save();
  ctx.beginPath();
  const lobes = 14;
  for (let i = 0; i <= lobes * 3; i++) {
    const a = (i / (lobes * 3)) * Math.PI * 2;
    const rad = r + Math.sin(a * lobes) * (r * 0.08) + (hash2d(i, Math.round(cx), 11) - 0.5) * 1.2;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r * 1.1);
  g.addColorStop(0, '#E25540');
  g.addColorStop(0.55, color);
  g.addColorStop(1, '#5A110A');
  ctx.fillStyle = g;
  ctx.shadowColor = 'rgba(20,10,6,0.48)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Inner stamped rim
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,232,196,0.42)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  if (glyph) {
    ctx.fillStyle = '#F7E7C8';
    ctx.font = `700 ${Math.round(r * 0.85)}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, cx, cy + 1);
  }
  ctx.restore();
}

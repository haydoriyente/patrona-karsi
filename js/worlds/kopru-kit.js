// Köprü bölümünün küçük çizim yardımcıları.
import { rr, hash } from '../gfx.js';

export const TAU = Math.PI * 2;
export const F = (g, p, c) => { g.fillStyle = c; g.fill(p); };
export const S = (g, p, c, w = 1.5) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
export const R = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; if (r) g.fill(rr(x, y, w, h, r)); else g.fillRect(x, y, w, h); };
export const line = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); return p; };
export const L = (g, pts, c, w = 1.5) => S(g, line(pts), c, w);
export const mod = (a, n) => ((a % n) + n) % n;
/** Uzaklık pusu: çizilmiş her şeyi verilen renge doğru soldurur */
export const haze = (g, c, x, y, w, h) => { g.save(); g.globalCompositeOperation = 'source-atop'; R(g, x, y, w, h, c); g.restore(); };
export const stops = (g, x0, y0, x1, y1, list) => { const l = g.createLinearGradient(x0, y0, x1, y1); list.forEach(s => l.addColorStop(...s)); return l; };
/** Değişken genişlikli ögelerden sonsuz dizilim */
export function layout(items) { let x = 0; const list = items.map(it => { const o = { ...it, x }; x += it.w; return o; }); return { list, len: x }; }
export function each(row, off, lo, hi, pad, fn) {
  const o = mod(off, row.len);
  for (const base of [-o - row.len, -o, -o + row.len]) {
    if (base > hi + pad || base + row.len < lo - pad) continue;
    for (const it of row.list) { const x = base + it.x; if (x > hi + pad) break; if (x + it.w > lo - pad) fn(it, x); }
  }
}
export const pick = (list, n) => list[Math.floor(hash(n) * list.length) % list.length];

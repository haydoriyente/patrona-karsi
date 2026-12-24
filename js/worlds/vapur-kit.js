// Vapur bölümü ortak küçük çizim yardımcıları ve renkler.
import { PAL, rr, oval, cel } from '../gfx.js';

export const TAU = Math.PI * 2, INK = PAL.ink;
export const LN = '#2f3d78';                      // uzak/orta nesnelerde yumuşak çizgi
export const CORAL = '#ff6f61', CORALD = '#d8435c', CORALL = '#ffa590', WHITE = '#fffaf2', CREAM = '#ffe9c0';
export const F = (g, p, c) => { g.fillStyle = c; g.fill(p); };
export const S = (g, p, c = INK, w = 3) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
export const R = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; if (r) g.fill(rr(x, y, w, h, r)); else g.fillRect(x, y, w, h); };
export const line = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); return p; };
export const L = (g, pts, c = INK, w = 1.5) => S(g, line(pts), c, w);
export const svg = d => new Path2D(d);
export const C = (g, p, fill, shade, light, lw = 3.5, d = 6, ln = INK) => cel(g, p, { fill, shade, light, lw, d, line: ln });
export const mod = (a, n) => ((a % n) + n) % n;
/** Köpük kümesi: konturlu yuvarlaklar */
export function foam(g, list, lw = 2.2, ln = '#2f6f9f') {
  const p = new Path2D(); list.forEach(([x, y, r]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); });
  if (lw) S(g, p, ln, lw * 2);
  F(g, p, '#f2feff');
  list.forEach(([x, y, r]) => F(g, oval(x - r * .2, y - r * .28, r * .55), '#ffffff'));
  list.forEach(([x, y, r], i) => { if (r > 5 && i % 2) S(g, oval(x + r * .25, y + r * .2, r * .3), '#8fd6e6', 1); });
}
/** Küçük martı: gövde, baş, gaga ve çırpan kanat (f: 0 yukarı, 1 aşağı) */
export function miniGull(g, f) {
  const u = f ? 13 : -15, o = (p, c, w = 2.2) => { S(g, p, INK, w * 2); F(g, p, c); };
  o(svg('M8 -1 L20 -5 L17 1 L21 5 L8 4 Z'), '#fffaf2', 1.6);
  o(svg('M-9 0 C-6 -6 6 -6 11 0 C8 7 -4 8 -9 3 Z'), '#fffaf2');
  o(oval(-9, -4, 6.4), '#fffaf2');
  o(svg('M-14 -5 L-23 -2 L-14 0 Z'), '#ffa030', 1.4);
  F(g, oval(-10.5, -5.4, 1.5), INK); L(g, [[-13, -9], [-8, -8]], INK, 1.6);
  const wing = svg(`M-4 -1 Q0 ${u * .9} 16 ${u} Q11 ${u * .55} 12 ${u * .35} Q7 ${u * .3} 7 2 Q1 5 -4 -1 Z`);
  o(wing, '#e4e8fc', 1.8); F(g, oval(13.5, u * .9, 2.6, 2), '#4a5490');
}

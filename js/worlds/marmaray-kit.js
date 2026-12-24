// Marmaray bölümü ortak küçük araçları ve paleti.
import { PAL, rr, oval, poly, cel, glow, hash } from '../gfx.js';

export const TAU = Math.PI * 2, INK = PAL.ink;
export const DR = '#ff2448', DRD = '#b80f4e', DRL = '#ff7a8c', MG = '#ff2e9a', MGD = '#b3147a', WY = '#fff6c8', YL = '#ffd21e';
export const AMBER = '#ffb640', TURQ = '#3ff2e0';
export const F = (g, p, c) => { g.fillStyle = c; g.fill(p); };
export const S = (g, p, c = INK, w = 3.5) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
export const R = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; if (r) g.fill(rr(x, y, w, h, r)); else g.fillRect(x, y, w, h); };
export const path = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); return p; };
export const L = (g, pts, c, w = 1.5) => S(g, path(pts), c, w);
export const C = (g, p, fill, shade, light, lw = 3, d = 5, line = INK) => cel(g, p, { fill, shade, light, lw, d, line });
export const mod = (a, n) => ((a % n) + n) % n;
/** Uyarı şeritleri */
export function stripes(g, p, a = YL, b = DR, step = 16, lw = 3.5) {
  g.save(); g.clip(p); g.fillStyle = a; g.fillRect(-1200, -700, 2400, 1400);
  g.fillStyle = b; for (let x = -900; x < 1600; x += step * 2) g.fill(poly([[x, -700], [x + step, -700], [x + step - 1400, 700], [x - 1400, 700]]));
  g.restore(); if (lw) S(g, p, INK, lw);
}
export const rivet = (g, x, y, r = 2.4) => { F(g, oval(x, y, r), INK); F(g, oval(x - r * .3, y - r * .3, r * .42), '#dffcff'); };
/** Yerdeki yumuşak temas gölgesi */
export const shade = (g, x, y, rx, a = .34) => { F(g, oval(x, y, rx, 5.5), `rgba(8,12,44,${a})`); F(g, oval(x, y, rx * .66, 3.2), `rgba(8,12,44,${a})`); };
export function spark(g, x, y, s, c = WY, edge = MG) {
  const p = poly([[x - s, y], [x - s * .22, y - s * .22], [x, y - s], [x + s * .22, y - s * .22], [x + s, y], [x + s * .22, y + s * .22], [x, y + s], [x - s * .22, y + s * .22]]);
  F(g, p, c); S(g, p, edge, 1.3);
}
export function bolt(g, x0, y0, x1, y1, jit, seed, w = 2) {
  const pts = [[x0, y0]], nx = -(y1 - y0), ny = x1 - x0, len = Math.hypot(nx, ny) || 1;
  for (let i = 1; i < 6; i++) { const k = i / 6, j = (hash(seed + i * 3.7) - .5) * jit * 2; pts.push([x0 + (x1 - x0) * k + nx / len * j, y0 + (y1 - y0) * k + ny / len * j]); }
  pts.push([x1, y1]);
  const p = path(pts); g.lineCap = g.lineJoin = 'round';
  S(g, p, MG, w * 2.6); S(g, p, TURQ, w * 1.4); S(g, p, '#fff', w * .6);
}
export const aura = (g, x, y, r, t, c = '#ff2e6a') => glow(g, x, y, r, c, .4 + Math.sin(t * 7) * .14);

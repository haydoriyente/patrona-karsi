// Ofis bölümünün ortak küçük yardımcıları.
import { PAL, rr, oval, poly, blob, cel, lin } from '../gfx.js';

export const TAU = Math.PI * 2, INK = PAL.ink;
export const LN = 'rgba(70,34,96,.72)';           // arka plan çizgisi: yumuşak mor
export const AO = 'rgba(60,24,110,.24)', AO2 = 'rgba(60,24,110,.12)';
export const F = (g, p, c) => { g.fillStyle = c; g.fill(p); };
export const S = (g, p, c = LN, w = 1.5) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
export const R = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; if (r) g.fill(rr(x, y, w, h, r)); else g.fillRect(x, y, w, h); };
export const line = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); return p; };
export const L = (g, pts, c = LN, w = 1.5) => S(g, line(pts), c, w);
/** İnce konturlu, üstten ışıklı kutu (arka plan mobilyası) */
export const box = (g, x, y, w, h, c, r = 3, lw = 1.4) => {
  const p = rr(x, y, w, h, r); F(g, p, c); S(g, p, LN, lw);
  if (h > 4 && w > 4) { R(g, x + 1.5, y + 1.2, w - 3, 1.3, 'rgba(255,244,220,.7)'); R(g, x + 1.5, y + h - 2.8, w - 3, 1.8, AO); }
};
export const C = (g, p, fill, shade, light, lw = 2.4, d = 4) => cel(g, p, { fill, shade, light, lw, d, line: LN });
export const grad = (g, x, y, w, h, stops, horiz) => R(g, x, y, w, h, horiz ? lin(g, x, 0, x + w, 0, stops) : lin(g, 0, y, 0, y + h, stops));
export const mod = (a, n) => ((a % n) + n) % n;
/** Camda çapraz parlama */
export function sheen(g, x, y, w, h, a = .16) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  [[.08, 16], [.2, 5], [.62, 26], [.84, 6]].forEach(([k, bw]) => F(g, poly([[x + w * k, y + h], [x + w * k + h * .55, y], [x + w * k + h * .55 + bw, y], [x + w * k + bw, y + h]]), `rgba(255,255,255,${a})`));
  g.restore();
}
/** Saksı bitkisi: (x,y) saksının taban ortası */
export function plant(g, x, y, s = 1, pot = '#ff8b7a', kind = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  F(g, oval(0, 1, 20, 4), AO);
  if (kind === 0) for (let i = 0; i < 9; i++) { // deve tabanı yaprakları
    const a = -Math.PI / 2 + (i - 4) * .34, len = 34 + (i * 17) % 22, ex = Math.cos(a) * len, ey = -26 + Math.sin(a) * len;
    L(g, [[0, -22], [ex * .7, ey * .8 - 4]], '#3f8f70', 2.2);
    g.save(); g.translate(ex, ey); g.rotate(a + Math.PI / 2);
    const p = blob([[0, -14], [10, -5], [8, 8], [0, 12], [-8, 8], [-10, -5]], .8);
    F(g, p, i % 3 ? '#4fb287' : '#76cf9c'); S(g, p, LN, 1.1);
    L(g, [[0, -12], [0, 10]], 'rgba(235,255,230,.55)', 1); [-1, 1].forEach(d => L(g, [[d * 9, -2], [d * 3, 1]], '#2f7a62', 1.6));
    g.restore();
  } else for (let i = 0; i < 7; i++) { // paşa kılıcı
    const dx = (i - 3) * 5.5, h = 40 + (i * 23) % 28;
    const p = blob([[dx - 4, -20], [dx - 4 + (i - 3) * 2, -20 - h * .6], [dx + (i - 3) * 3.5, -22 - h], [dx + 5 + (i - 3) * 2, -20 - h * .55], [dx + 4, -20]], .6);
    F(g, p, i % 2 ? '#4a9e74' : '#6cc08a'); S(g, p, LN, 1.1); L(g, [[dx, -24], [dx + (i - 3) * 2.6, -16 - h]], '#c9f0a8', .9);
  }
  C(g, poly([[-15, -25], [15, -25], [11, 0], [-11, 0]]), pot, 'rgba(120,20,90,.3)', 'rgba(255,255,255,.4)', 1.8);
  box(g, -17, -28, 34, 6, pot, 3, 1.4); R(g, -11, -14, 22, 3, '#ffe9c7');
  g.restore();
}

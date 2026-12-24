// Yüz çizimlerinin ortak kalemi: renk türetme ve eğri yardımcıları
import { PAL, clamp, lerp } from '../gfx.js';

/* ------------------------------------------------ renk ------------------------------------------------ */
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const hex = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => lerp(v, q[i], k))); };
export const lum = h => { const [r, g, b] = rgb(h); return (.3 * r + .59 * g + .11 * b) / 255; };
export const alpha = (h, a) => h + Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0');
/** Bir ten renginden gölge, çizgi, ışık ve allık türetir; ana ton hiç değişmez. */
export function skinTones(c) {
  const l = lum(c);
  return { base: c, shade: mix(c, l > .45 ? '#a02a6c' : '#3a0f4a', .27), deep: mix(c, '#5c1145', .5), line: mix(c, '#3a0c3c', .68), light: mix(c, '#fff2cf', l > .45 ? .5 : .26), blush: mix(c, '#ff2f55', .42) };
}
export function hairTones(c) {
  const l = lum(c);
  return { base: c, shade: mix(c, PAL.ink, l > .5 ? .34 : .42), deep: mix(c, PAL.ink, .62), light: mix(c, l > .5 ? '#fffbe6' : l > .2 ? '#ffc48a' : '#8f86d8', l > .5 ? .6 : .34), shine: mix(c, l > .2 ? '#fff6dc' : '#cdd3ff', l > .5 ? .85 : .5) };
}

/* ------------------------------------------------ eğri yardımcıları ------------------------------------------------ */
/** Catmull-Rom ile noktalardan geçen eğriyi n eşit aralıklı noktaya örnekler. */
export function curve(P, n) {
  const raw = [], m = 14;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; raw.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); }
  }
  raw.push(P[P.length - 1]);
  const S = [0]; for (let i = 1; i < raw.length; i++) S.push(S[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const out = []; let j = 0;
  for (let i = 0; i < n; i++) { const s = S[S.length - 1] * i / (n - 1); while (j < S.length - 2 && S[j + 1] < s) j++; const k = (s - S[j]) / (S[j + 1] - S[j] || 1); out.push([lerp(raw[j][0], raw[j + 1][0], k), lerp(raw[j][1], raw[j + 1][1], k)]); }
  return out;
}
export const line = (pts, close) => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (close) p.closePath(); return p; };
/** Ucu incelen fırça darbesi */
export function brush(pts, w, w0 = .1, w1 = .1) {
  const a = [], b = [], n = pts.length;
  pts.forEach((p, i) => { const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, t = i / (n - 1), k = w / 2 * (t < .5 ? lerp(w0, 1, Math.sin(t * Math.PI)) : lerp(w1, 1, Math.sin(t * Math.PI))); a.push([p[0] - dy / l * k, p[1] + dx / l * k]); b.unshift([p[0] + dy / l * k, p[1] - dx / l * k]); });
  return line([...a, ...b], true);
}
export const stroke = (g, p, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
export const quad = (a, b, c, n = 14) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });

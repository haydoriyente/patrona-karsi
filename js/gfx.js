// Ortak çizim araçları. Tüm oyun aynı ışık (sol üst), aynı kontur ve aynı paletle çizilir.
export const H = 540;            // mantıksal yükseklik sabittir, genişlik ekrana göre değişir
export const PAL = {
  ink: '#2b1240',                // kontur ve en koyu ton (siyah kullanma)
  white: '#fffaf2', cream: '#ffe9c7',
  red: '#ff3d4a', redD: '#c81d45', orange: '#ff8a2a', yellow: '#ffc928', gold: '#ffb000', goldL: '#fff08a',
  teal: '#14c8b8', tealD: '#0b8d95', blue: '#2f7bff', blueD: '#1f49c9', navy: '#2c3478', navyD: '#1d1f57',
  violet: '#7a3cf0', pink: '#ff6fae', green: '#3ed67a', greenD: '#1c9d63',
  skin: '#ffc196', skinD: '#ee9468', hair: '#5a2b1c'
};
let RES = 2;                     // bir mantıksal birim başına gerçek piksel
export const setRes = r => { RES = Math.max(1, Math.min(3, r)); };
export const getRes = () => RES;
/** Büyütülerek çizilecek şeyler için: içerideki sprite'lar o kadar keskin hazırlanır */
export function zoomed(k, fn) { const r = RES; RES = Math.min(6, r * k); try { fn(); } finally { RES = r; } }

/** Hareketsiz ayrıntılı çizimi bir kez belleğe alır. draw(g) içinde 0,0 = (ox,oy) noktasıdır. */
const cache = new Map();
export function sprite(key, w, h, ox, oy, draw, scale = 1) {
  const k = key + '@' + RES * scale;
  let s = cache.get(k);
  if (!s) {
    const c = document.createElement('canvas'), r = RES * scale;
    c.width = Math.ceil(w * r); c.height = Math.ceil(h * r);
    const g = c.getContext('2d'); g.scale(r, r); g.translate(ox, oy); g.lineJoin = g.lineCap = 'round';
    draw(g); s = { img: c, w, h, ox, oy }; cache.set(k, s);
  }
  return s;
}
/** Belleği boşaltır. keep: bölüm geçişinde silinmeyecekler. Tuval sıfırlanır, çünkü Safari silinen tuvalin belleğini geç bırakır. */
export const dropSprites = (prefix, keep) => { for (const [k, s] of [...cache]) if ((!prefix || k.startsWith(prefix)) && !(keep && keep.test(k))) { cache.delete(k); s.img.width = s.img.height = 0; } };
export function put(g, s, x, y, rot = 0, sx = 1, sy = sx, alpha = 1) {
  if (alpha <= 0) return;
  const plain = !rot && sx === 1 && sy === 1;
  if (plain && alpha === 1) { g.drawImage(s.img, x - s.ox, y - s.oy, s.w, s.h); return; }
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); if (rot) g.rotate(rot); g.scale(sx, sy);
  g.drawImage(s.img, -s.ox, -s.oy, s.w, s.h); g.restore();
}

/* ---- Path2D kurucuları ---- */
export const rr = (x, y, w, h, r = 8) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const oval = (x, y, a, b = a, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, rot, 0, Math.PI * 2); return p; };
export const poly = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };
/** Noktalardan geçen kapalı yumuşak eğri */
export const blob = (pts, k = .5) => {
  const p = new Path2D(), n = pts.length; p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n], f = k / 3;
    p.bezierCurveTo(b[0] + (c[0] - a[0]) * f, b[1] + (c[1] - a[1]) * f, c[0] - (d[0] - b[0]) * f, c[1] - (d[1] - b[1]) * f, c[0], c[1]);
  }
  p.closePath(); return p;
};
export const lin = (g, x0, y0, x1, y1, stops) => { const l = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => l.addColorStop(i / (stops.length - 1), c)); return l; };

/**
 * İmza stil: düz dolgu + alt sağda tek gölge bandı + üst solda ince ışık + koyu mor kontur.
 * o: {fill, shade, light, line=PAL.ink, lw=3.5, d=6 (gölge kalınlığı)}
 */
export function cel(g, path, o) {
  const { fill, shade, light, line = PAL.ink, lw = 3.5, d = 6 } = o;
  g.save();
  g.fillStyle = fill; g.fill(path);
  if (shade || light) {
    g.save(); g.clip(path);
    const cut = (dx, dy, c) => { const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000); q.addPath(path, new DOMMatrix([1, 0, 0, 1, dx, dy])); g.fillStyle = c; g.fill(q, 'evenodd'); };
    if (shade) cut(-d, -d * .9, shade);
    if (light) cut(d * .55, d * .55, light);
    g.restore();
  }
  if (lw) { g.lineJoin = g.lineCap = 'round'; g.lineWidth = lw; g.strokeStyle = line; g.stroke(path); }
  g.restore();
}
/** Konturlu kalın çizgi (kol, bacak, kablo) */
export function limb(g, pts, w, fill, line = PAL.ink, lw = 3.5, smooth = true) {
  const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]);
  if (smooth && pts.length === 3) p.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else pts.slice(1).forEach(q => p.lineTo(q[0], q[1]));
  g.save(); g.lineCap = g.lineJoin = 'round';
  if (lw) { g.lineWidth = w + lw * 2; g.strokeStyle = line; g.stroke(p); }
  g.lineWidth = w; g.strokeStyle = fill; g.stroke(p); g.restore();
}
/** Yumuşak parıltı (önbellekli), toplanan ve tehlikeli şeylerin arkasına */
export function glow(g, x, y, r, color, alpha = 1) {
  const s = sprite('glow' + color, 128, 128, 64, 64, q => { const k = q.createRadialGradient(0, 0, 0, 0, 0, 64); k.addColorStop(0, color); k.addColorStop(.35, color + '99'); k.addColorStop(1, color + '00'); q.fillStyle = k; q.fillRect(-64, -64, 128, 128); }, .5);
  g.save(); g.globalAlpha *= alpha; g.drawImage(s.img, x - r, y - r, r * 2, r * 2); g.restore();
}
export const FONT = "'Paytone One', 'Arial Black', system-ui, sans-serif";
export function label(g, t, x, y, size, fill = PAL.white, align = 'center', line = PAL.ink, lw = size * .22) {
  g.save(); g.font = `${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (lw) { g.lineWidth = lw; g.strokeStyle = line; g.strokeText(t, x, y + size * .05); }
  g.fillStyle = fill; g.fillText(t, x, y); g.restore();
}
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, k) => a + (b - a) * k;
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const ease = k => 1 - (1 - k) ** 3;
export const back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
/** Tekrarlanabilir rastgelelik: arka plan ögeleri her karede aynı kalsın */
export const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// Bölüm yönetmeni: engel ve jeton kalıpları. Her kalıp en az 170 birimlik geçiş bırakır.
import { rnd, clamp } from './gfx.js';
import { wireBox } from './street-props.js';
export const FLOOR = 470, TOP = 20;

/* 5x5 jeton harfleri */
const F = {
  Z: ['#####', '...#.', '..#..', '.#...', '#####'], A: ['.###.', '#...#', '#####', '#...#', '#...#'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  'Ç': ['.####', '#....', '#....', '.####', '..#..'], Y: ['#...#', '.#.#.', '..#..', '..#..', '..#..'], K: ['#..#.', '#.#..', '##...', '#.#..', '#..#.'],
  V: ['#...#', '#...#', '#...#', '.#.#.', '..#..'], L: ['#...', '#...', '#...', '#...', '####'],
  O: ['.###.', '#...#', '#...#', '#...#', '.###.'], 'İ': ['.#.', '...', '.#.', '.#.', '.#.'], N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'], P: ['####.', '#...#', '####.', '#....', '#....'], R: ['####.', '#...#', '####.', '#.#..', '#..#.']
};
const C = 34;                               // jeton aralığı
const coin = (x, y) => ({ k: 'coin', x, y });
const shapes = {
  line: (x, y, n = 8) => Array.from({ length: n }, (_, i) => coin(x + i * C, y)),
  double: (x, y, n = 7) => [...shapes.line(x, y - 18, n), ...shapes.line(x, y + 18, n)],
  arc: (x, y, n = 9, h = 90) => Array.from({ length: n }, (_, i) => coin(x + i * C, y - Math.sin(i / (n - 1) * Math.PI) * h)),
  dip: (x, y, n = 9, h = 90) => Array.from({ length: n }, (_, i) => coin(x + i * C, y + Math.sin(i / (n - 1) * Math.PI) * h)),
  wave: (x, y, n = 14, h = 70) => Array.from({ length: n }, (_, i) => coin(x + i * C, y + Math.sin(i / 13 * Math.PI * 2) * h)),
  diamond: (x, y) => [[0, 0], [1, -1], [1, 0], [1, 1], [2, -2], [2, -1], [2, 0], [2, 1], [2, 2], [3, -1], [3, 0], [3, 1], [4, 0]].map(q => coin(x + q[0] * C, y + q[1] * C)),
  text: (x, y, s) => { const o = []; let cx = x; for (const ch of s) { const f = F[ch]; f.forEach((r, j) => [...r].forEach((c, i) => c === '#' && o.push(coin(cx + i * 31, y + (j - 2) * 31)))); cx += (f[0].length + 1.2) * 31; } return o; }
};
const width = cs => cs.length ? Math.max(...cs.map(c => c.x)) - Math.min(...cs.map(c => c.x)) + C : 0;

/* ===== KALIP KURUCULARI =====
   Her kurucu (x, d, H) -> {h: engeller, p: toplananlar, f: platformlar, w: genişlik}; d = zorluk 0..1, H = bölümün engel tablosu */
const flo = (t, x, H, o) => ({ t, x, y: FLOOR - H[t].h, ...o });
const hang = (t, x, o) => ({ t, x, y: 0, ...o });
const wire = (cx, cy, len, ang, t = 'wires') => { const b = wireBox({ len, ang }); return { t, x: cx - b.w / 2, y: clamp(cy - b.h / 2, 34, FLOOR - 26 - b.h), len, ang }; };
const B = {
  over: t => (x, d, H) => ({ h: [flo(t, x + 170 - H[t].w / 2, H)], p: shapes.arc(x + 10, 330, 9, clamp(H[t].h * .85, 100, 180)), w: 330 }),
  tall: t => (x, d, H) => ({ h: [flo(t, x + 60, H)], p: shapes.line(x - 20, clamp(FLOOR - H[t].h - 100, 85, 140), 7), w: 240 }),
  under: t => (x, d, H) => ({ h: [hang(t, x + 170 - H[t].w / 2)], p: shapes.dip(x + 10, 275, 9, 115), w: 330 }),
  low: t => (x, d, H) => ({ h: [hang(t, x + 60)], p: shapes.line(x - 20, 395, 7), w: 240 }),
  both: (a, b) => (x, d, H) => ({ h: [hang(a, x + 20), flo(b, x + 310, H)], p: shapes.line(x + 160, 250, 5), w: 450 }),
  /* kapı: tam boy sütun, açıklığı zorlukla birlikte gezinir */
  gate: (t, n = 1) => (x, d) => { const g = Array.from({ length: n }, (_, i) => { const gy = rnd(150, 340); return { t, x: x + 60 + i * 420, y: 0, gy, gy0: gy, gh: 232 - d * 42, amp: d > .3 ? rnd(30, 40 + d * 60) : 0 }; }); return { h: g, p: g.flatMap(q => shapes.line(q.x - 60, q.gy, 6)), w: 200 + (n - 1) * 420 }; },
  wire: t => (x, d) => { const y = rnd(150, 340); return { h: [wire(x + 90, y, rnd(150, 210), rnd(-.9, .9), t)], p: shapes.line(x, y > 245 ? 95 : 400, 8), w: 260 }; },
  post: t => x => { const up = Math.random() < .5; return { h: [wire(x + 60, up ? 130 : 350, 190, Math.PI / 2, t)], p: shapes.double(x - 40, up ? 360 : 120, 6), w: 200 }; },
  steps: t => x => ({ h: [wire(x + 60, 140, 170, 0, t), wire(x + 330, 340, 170, 0, t)], p: [...shapes.line(x, 300, 5), ...shapes.line(x + 270, 190, 5)], w: 470 }),
  jaw: t => x => ({ h: [wire(x + 50, 110, 170, .7, t), wire(x + 50, 400, 150, -.7, t)], p: shapes.line(x + 20, 255, 7), w: 270 }),
  slalom: t => x => ({ h: [wire(x + 40, 130, 190, Math.PI / 2, t), wire(x + 350, 360, 190, Math.PI / 2, t)], p: [...shapes.line(x - 20, 330, 5), ...shapes.line(x + 290, 150, 5)], w: 480 }),
  spin: t => (x, d) => { const y = rnd(175, 330); return { h: [{ ...wire(x + 100, y, 175, rnd(0, 3), t), spin: (Math.random() < .5 ? 1 : -1) * rnd(1.3, 1.9 + d * .6) }], p: shapes.line(x + 20, y > 250 ? 85 : 420, 6), w: 260 }; },
  /* üstünde koşulan araç: çatıda jeton, bazen üstten sarkan engel */
  roof: (t, top, w, h) => (x, d) => { const n = Math.min(12, Math.floor((w - 120) / 34)); return { h: top && d > .35 ? [hang(top, x + w * .62)] : [], f: [{ t, x: x + 40, y: FLOOR - h, w, h }], p: [...shapes.arc(x - 90, FLOOR - h - 40, 5, 60), ...shapes.line(x + 110, FLOOR - h - 34, n)], w: w + 90, keep: true }; },
  roofs: (a, b) => x => ({ h: [], f: [{ t: a.t, x, y: FLOOR - a.h, w: a.w, h: a.h }, { t: b.t, x: x + a.w + 210, y: FLOOR - b.h, w: b.w, h: b.h }], p: [...shapes.line(x + 60, FLOOR - a.h - 34, Math.floor((a.w - 100) / 34)), ...shapes.arc(x + a.w + 20, FLOOR - Math.min(a.h, b.h) - 60, 6, 80), ...shapes.line(x + a.w + 260, FLOOR - b.h - 34, Math.floor((b.w - 100) / 34))], w: a.w + b.w + 280, keep: true }),
  coins: () => x => { const p = shapes[['wave', 'diamond', 'double'][rnd(3) | 0]](x, rnd(190, 330)); return { h: [], p, w: width(p) }; },
  blocks: () => x => { const up = Math.random() < .5, p = []; for (let b = 0; b < 3; b++) for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) p.push(coin(x + b * 250 + i * C + j * 9, (up ? 330 - b * 95 : 140 + b * 95) + j * C)); return { h: [], p, w: 760, keep: true }; },
  words: list => x => { const p = shapes.text(x, rnd(170, 330), list[rnd(list.length) | 0]); return { h: [], p, w: width(p), keep: true }; }
};
export const build = B;
/* satır: [en az zorluk, ağırlık, kurucu, bölge?] */
let last = null;
export function nextPattern(list, zone, x, d, HAZ, stretch = 1) {
  const ok = list.filter(q => q[0] <= d && q !== last && (!q[3] || q[3] === zone));
  let r = rnd(ok.reduce((s, q) => s + q[1], 0)), pick = ok[0];
  for (const q of ok) if ((r -= q[1]) <= 0) { pick = q; break; }
  last = pick; const o = pick[2](x, d, HAZ); o.f = o.f || [];
  /* hız arttıkça kalıp uzar: iki engel arasındaki süre sabit kalır */
  if (!o.keep) { const far = v => x + (v - x) * stretch; o.h.forEach(q => { q.x = far(q.x); }); o.p.forEach(q => { q.x = far(q.x); }); o.w *= stretch; }
  return o;
}
/** Kalıplar arası nefes payı: saniye cinsinden, zorlukla daralır */
export const restTime = d => clamp(1.45 - d * .65, .8, 1.45) + rnd(.25);
export const coinRain = (x, w) => Array.from({ length: 26 }, () => coin(x + rnd(w), rnd(-300, 0)));

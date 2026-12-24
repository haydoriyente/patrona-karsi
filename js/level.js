// Bölüm yönetmeni: engel ve jeton kalıpları. Her kalıp en az 170 birimlik geçiş bırakır.
import { rnd, clamp } from './gfx.js';
import { wireBox } from './street.js';
export const FLOOR = 470, TOP = 20;

/* 5x5 jeton harfleri */
const F = {
  Z: ['#####', '...#.', '..#..', '.#...', '#####'], A: ['.###.', '#...#', '#####', '#...#', '#...#'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  'Ç': ['.####', '#....', '#....', '.####', '..#..'], Y: ['#...#', '.#.#.', '..#..', '..#..', '..#..'], K: ['#..#.', '#.#..', '##...', '#.#..', '#..#.'],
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

/* Kalıp: (x, d) -> {h: engeller, p: toplananlar, w: genişlik}; d = zorluk 0..1 */
const floor = (t, x, H) => ({ t, x, y: FLOOR - H[t].h });
const hang = (t, x) => ({ t, x, y: 0 });
const wire = (cx, cy, len, ang) => { const b = wireBox({ len, ang }); return { t: 'wires', x: cx - b.w / 2, y: clamp(cy - b.h / 2, 34, FLOOR - 26 - b.h), len, ang }; };
const PATTERNS = [
  { min: 0, w: 3, f: (x, d, H) => ({ h: [floor('barrier', x + 110, H)], p: shapes.arc(x, 330, 9, 130), w: 330 }) },
  { min: 0, w: 2, f: (x, d, H) => ({ h: [floor('kiosk', x + 100, H)], p: shapes.arc(x, 330, 9, 120), w: 330 }) },
  { min: 0, w: 3, f: (x, d, H) => ({ h: [hang('laundry', x + 90)], p: shapes.dip(x, 270, 9, 110), w: 330 }) },
  { min: .08, w: 3, f: (x, d) => { const y = rnd(150, 340); return { h: [wire(x + 90, y, rnd(150, 210), rnd(-.9, .9))], p: shapes.line(x, y > 245 ? 95 : 400, 8), w: 260 }; } },
  { min: .12, w: 2, f: (x, d) => { const up = Math.random() < .5; return { h: [wire(x + 60, up ? 130 : 350, 190, Math.PI / 2)], p: shapes.double(x - 40, up ? 360 : 120, 6), w: 200 }; } },
  { min: .18, w: 2, f: (x, d, H) => ({ h: [floor('scaffold', x + 60, H)], p: shapes.line(x - 20, 120, 7), w: 240 }) },
  { min: .22, w: 2, f: (x, d, H) => ({ h: [hang('sign', x + 60)], p: shapes.line(x - 20, 380, 7), w: 240 }) },
  { min: .3, w: 2, f: (x, d) => ({ h: [wire(x + 60, 140, 170, 0), wire(x + 330, 340, 170, 0)], p: [...shapes.line(x, 300, 5), ...shapes.line(x + 270, 190, 5)], w: 470 }) },
  { min: .35, w: 2, f: (x, d, H) => ({ h: [hang('laundry', x + 20), floor('barrier', x + 290, H)], p: shapes.line(x + 150, 250, 5), w: 430 }) },
  { min: .4, w: 2, f: (x, d, H) => ({ h: [{ t: 'crane', x: x + 90, y: 0 }], p: shapes.dip(x, 330, 8, 70), w: 320 }) },
  { min: .5, w: 2, f: (x, d) => ({ h: [wire(x + 50, 110, 170, .7), wire(x + 50, 400, 150, -.7)], p: shapes.line(x + 20, 255, 7), w: 270 }) },
  { min: .6, w: 2, f: (x, d) => ({ h: [wire(x + 40, 130, 190, Math.PI / 2), wire(x + 350, 360, 190, Math.PI / 2)], p: [...shapes.line(x - 20, 330, 5), ...shapes.line(x + 290, 150, 5)], w: 480 }) },
  { min: .25, w: 2.2, f: (x, d) => { const y = rnd(175, 330); return { h: [{ ...wire(x + 100, y, 175, rnd(0, 3)), spin: (Math.random() < .5 ? 1 : -1) * rnd(1.3, 1.9 + d * .6) }], p: shapes.line(x + 20, y > 250 ? 85 : 420, 6), w: 260 }; } },
  { min: .1, w: 1.6, f: x => { const p = shapes[['wave', 'diamond', 'double'][rnd(3) | 0]](x, rnd(190, 330)); return { h: [], p, w: width(p) }; } },
  { min: 0, w: .9, text: true, f: x => { const up = Math.random() < .5, p = []; for (let b = 0; b < 3; b++) for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) p.push(coin(x + b * 250 + i * C + j * 9, (up ? 330 - b * 95 : 140 + b * 95) + j * C)); return { h: [], p, w: 760 }; } },
  { min: .15, w: .8, text: true, f: x => { const p = shapes.text(x, rnd(170, 330), ['ZAM', 'ÇAY', 'İZİN', 'PRİM'][rnd(4) | 0]); return { h: [], p, w: width(p) }; } }
];
let last = -1;
export function nextPattern(x, d, HAZ, stretch = 1) {
  const ok = PATTERNS.map((p, i) => [p, i]).filter(([p, i]) => p.min <= d && i !== last);
  let r = rnd(ok.reduce((s, [p]) => s + p.w, 0)), pick = ok[0];
  for (const q of ok) if ((r -= q[0].w) <= 0) { pick = q; break; }
  last = pick[1]; const o = pick[0].f(x, d, HAZ), far = v => x + (v - x) * stretch;
  o.h.forEach(q => { q.x = far(q.x); }); if (!pick[0].text) o.p.forEach(q => { q.x = far(q.x); }); o.w *= pick[0].text ? 1 : stretch;
  return o;
}
/** Kalıplar arası nefes payı: saniye cinsinden, zorlukla daralır */
export const restTime = d => clamp(1.45 - d * .65, .8, 1.45) + rnd(.25);
export const coinRain = (x, w) => Array.from({ length: 26 }, () => coin(x + rnd(w), rnd(-300, 0)));

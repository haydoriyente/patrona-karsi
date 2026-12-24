// Bölüm 4: Boğaz vapur geçişi. Arka plan, engeller, deniz insanları, platformlar tek çatı altında.
import { sprite, put, oval, poly, blob, cel, glow, label, clamp, hash } from '../gfx.js';
import { bakeBack, drawBack, drawFront } from './vapur-back.js';
import { HAZARDS, drawDebris, bakeHaz, jellyBox, jellyHits } from './vapur-haz.js';
import { PEOPLE, drawPerson, PLATFORMS, bakeLife } from './vapur-life.js';
import { INK, WHITE, F, S, svg, C, foam } from './vapur-kit.js';

/* ---------- Uyarı rozeti ---------- */
const ICON = {
  marti: g => { C(g, blob([[-20, -11], [-7, -7], [0, 1], [8, -9], [20, -13], [13, 2], [4, 11], [-6, 10], [-11, 1]], .5), WHITE, '#cdbbe8', null, 3, 3); F(g, poly([[-9, 4], [-21, 8], [-8, 11]]), '#ff8a2a'); F(g, oval(-4, 5, 1.9), INK); },
  dalga: g => { C(g, svg('M-19 16 C-6 10 -4 -2 -12 -1 C-22 0 -20 -16 -4 -18 C14 -20 16 0 21 16 Z'), '#2458c4', '#1a3290', '#4f9ae8', 3, 4); foam(g, [[-10, -13, 4.5], [-2, -16, 5.5], [7, -13, 4.5]], 1.4, INK); F(g, oval(-2, -4, 2.4), WHITE); F(g, oval(6, -5, 2.4), WHITE); F(g, oval(-2.6, -3.6, 1.2), INK); F(g, oval(5.4, -4.6, 1.2), INK); },
  yunus: g => { C(g, svg('M-20 8 C-16 -6 -2 -16 12 -8 L20 -13 L17 -3 L22 2 L13 2 C6 -2 -4 1 -10 9 C-13 12 -18 12 -20 8 Z'), '#6c7ce0', '#4650ac', '#a8bcff', 3, 3); C(g, poly([[-4, -10], [1, -19], [7, -10]]), '#6c7ce0', null, null, 2.6); F(g, oval(-12, 1, 2), INK); foam(g, [[-12, 17, 3.6], [-4, 18, 4.4], [5, 17, 3]], 1.2, INK); }
};
const warnS = kind => sprite('vapur-warn' + kind, 100, 80, 50, 40, g => {
  cel(g, poly([[-26, -13], [-46, 0], [-26, 13]]), { fill: '#ff2448', lw: 4 });
  cel(g, oval(0, 0, 29), { fill: '#ff2448', shade: '#b80f4e', light: '#ff7a8c', lw: 4, d: 7 });
  const inner = oval(0, 0, 23);
  F(g, inner, '#ffd21e'); g.save(); g.clip(inner); for (let x = -50; x < 50; x += 14) F(g, poly([[x, -30], [x + 7, -30], [x - 23, 30], [x - 30, 30]]), '#fff6c8'); g.restore(); S(g, inner, INK, 3);
  ICON[kind](g);
});
function drawWarn(g, x, y, k, t, kind = 'marti') {
  k = clamp(k, 0, 1);
  const rate = 7 + k * 20, p = Math.abs(Math.sin(t * rate)), s = 1 + p * (.1 + k * .14);
  glow(g, x, y, 56 + p * 16, '#ff1f4f', .55 + k * .35);
  put(g, warnS(ICON[kind] ? kind : 'marti'), x, y, Math.sin(t * rate * 2) * .06 * k, s);
  cel(g, oval(x + 21 * s, y - 21 * s, 10 * s), { fill: p > .5 ? '#fff27a' : '#fff', lw: 3, d: 3 });
  label(g, '!', x + 21 * s, y - 21 * s, 17 * s, '#ff2448', 'center', INK, 0);
}

/* ---------- Su sıçraması: taç ---------- */
const WL = '#1f6f9f'; // su için yumuşak kontur
const crownS = f => sprite('vapur-crown' + f, 200, 130, 100, 100, g => {
  // f 0..5: dar -> geniş, kalın yapraklı taç
  const u = f / 5, w = 26 + u * 42, h = 20 + Math.sin(Math.min(1, u * 1.3) * Math.PI * .6) * 40;
  const petals = (back, fill, shade) => {
    const n = back ? 4 : 5;
    for (let i = 0; i < n; i++) {
      // uçları dışa kıvrılan yaprak
      const a = i / (n - 1) * 2 - 1, d = a < -.1 ? -1 : 1, tall = h * (back ? 1.15 : .8) * (.75 + .25 * Math.cos(a * 1.4)) * (.82 + hash(i + back * 9) * .3), x = a * w * (back ? .64 : .82);
      const tx = x + d * (8 + Math.abs(a) * tall * .7), ty = -tall * (1 - Math.abs(a) * .25), hw = 12 + u * 4;
      C(g, svg(`M${x - hw} 6 C${x - hw * .5} ${ty * .7} ${x + d * 2} ${ty * 1.25} ${tx} ${ty} C${tx + d * 6} ${ty + 2} ${tx + d * 5} ${ty + 10} ${tx + d * 1} ${ty + 9} C${x + d * 8} ${ty * .7} ${x + hw * .5} ${ty * .35} ${x + hw} 6 Z`), fill, shade, '#ffffff', 2.2, 4, WL);
      C(g, oval(tx + d * (6 + hash(i) * 8), ty - 6 - hash(i + 4) * 14 * u, 2.6 + hash(i + 2) * 3), '#f2feff', '#8fd8ee', null, 1.8, 2, WL);
    }
  };
  petals(1, '#8fe4f0', '#45b4d8'); petals(0, '#effdff', '#9fdcf0');
  foam(g, [[-w * .9, 5, 6], [-w * .55, 7, 10], [-w * .1, 9, 12], [w * .35, 8, 11], [w * .75, 6, 8]], 1.6, WL);
});
/** (x,y) = su yüzeyi, k 0..1 ömür, size = ölçek (1 ≈ 130 birim genişlik) */
export function drawSplash(g, x, y, k, size = 1) {
  if (k < 0 || k >= 1) return;
  const f = Math.min(5, Math.floor(k * 9)), sink = clamp((k - .55) / .45, 0, 1), alpha = 1 - sink;
  S(g, oval(x, y + 5, (26 + k * 80) * size, (6 + k * 14) * size), `rgba(245,255,255,${(.9 * (1 - k)).toFixed(2)})`, 3 * (1 - k) + 1);
  put(g, crownS(f), x, y + sink * 8 * size, 0, size, size * (1 - sink * .75), alpha);
  if (k > .25) for (let i = 0; i < 9; i++) { const q = (k - .25) / .75, a = (i / 8) * 2 - 1; F(g, oval(x + a * (40 + q * 60) * size, y - (Math.sin(q * Math.PI) * (40 + hash(i) * 45) - q * q * 8) * size, (3.4 * (1 - q) + .6) * size), '#f2feff'); }
}

export const world = {
  id: 'vapur',
  bake(W) { bakeBack(W); bakeHaz(); bakeLife(); for (let f = 0; f < 6; f++) crownS(f); Object.keys(ICON).forEach(warnS); },
  drawBack, drawFront, HAZARDS, drawWarn, PEOPLE, drawPerson, drawDebris, PLATFORMS, drawSplash, jellyBox, jellyHits
};

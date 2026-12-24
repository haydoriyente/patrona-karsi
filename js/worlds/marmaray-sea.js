// Panoramik cam kesiti: Boğaz'ın dibi (ışık huzmeleri, batık, dalgıç, denizanaları, balıklar).
import { sprite, put, rr, oval, poly, blob, lin, glow, label, hash, limb } from '../gfx.js';
import { TAU, F, S, R, L, mod, TURQ } from './marmaray-kit.js';

export const SEA_TOP = 120, SEA_BOT = 404;
const grads = new WeakMap();
function seaGrad(g) {
  let v = grads.get(g);
  if (!v) grads.set(g, v = lin(g, 0, SEA_TOP, 0, SEA_BOT, ['#2fc4c6', '#1579a8', '#104a84', '#0c2a5c', '#0a1c46']));
  return v;
}
const rays = () => sprite('mm-rays', 420, 290, 40, 0, g => {
  [[20, 26, .17], [96, 46, .11], [190, 18, .2], [268, 38, .13]].forEach(([x, w, a]) =>
    F(g, poly([[x, 0], [x + w, 0], [x + w * 1.7 - 40, 284], [x - 40, 284]]), lin(g, 0, 0, 0, 280, [`rgba(190,255,236,${a * 1.8})`, `rgba(140,240,230,${a})`, 'rgba(90,200,220,0)'])));
}, .4);
const reef = v => sprite('mm-reef' + v, 520, 120, 0, 110, g => {
  const c = v ? '#0b2450' : '#135282', hi = v ? '#1a4272' : '#2376a0';
  const pts = [[0, 8]];
  for (let i = 0; i <= 8; i++) pts.push([i * 65, -20 - hash(i + v * 20) * (v ? 34 : 70) * (i % 8 ? 1 : .5)]);
  pts.push([520, 8]);
  F(g, blob(pts, .8), c);
  for (let i = 1; i < 8; i++) F(g, oval(i * 65 - 8, -14 - hash(i + v * 20) * (v ? 26 : 56), 14, 4, -.4), hi);
  if (v) for (let i = 0; i < 14; i++) { // mercan ve yosun
    const x = 16 + i * 36 + hash(i) * 14, col = ['#1f8f86', '#a84a8c', '#2a9c70', '#c7704a'][i % 4];
    if (i % 2) for (let k = -1; k <= 1; k++) limb(g, [[x, -4], [x + k * 9, -18], [x + k * 12, -30 - hash(i + k) * 16]], 3.6, col, col, 0);
    else { for (let k = 0; k < 7; k++) F(g, oval(x + Math.cos(k) * 9, -12 + Math.sin(k) * 7, 6), col); F(g, oval(x - 3, -16, 3), 'rgba(255,230,220,.35)'); }
  }
});
const wreck = () => sprite('mm-wreck', 380, 190, 190, 172, g => {
  const wood = '#8c5c6c', dk = '#43294e', hi = '#d0a088';
  F(g, blob([[-184, 6], [-110, -18], [40, -6], [130, -22], [186, 6], [186, 18], [-184, 18]], .7), '#a88a74');
  limb(g, [[-30, -40], [-52, -160]], 9, dk, dk, 0); L(g, [[-52, -150], [22, -132]], dk, 5);
  F(g, blob([[-48, -146], [14, -132], [2, -96], [-14, -108], [-24, -86], [-42, -98]], .3), 'rgba(160,190,200,.4)');
  for (let i = 0; i < 8; i++) limb(g, [[-120 + i * 34, -18], [-132 + i * 36, -52 - (i % 3) * 8], [-126 + i * 36, -76 - hash(i) * 14 + (i > 5 ? 22 : 0)]], 7, wood, wood, 0);
  const hull = blob([[-166, -62], [-128, -40], [-60, -46], [-30, -26], [20, -44], [88, -42], [158, -74], [128, -10], [60, 8], [-80, 8], [-140, -12]], .5);
  F(g, hull, wood); g.save(); g.clip(hull); for (let y = -50; y < 12; y += 10) R(g, -180, y, 360, 2.4, dk); R(g, -180, -6, 360, 30, 'rgba(12,20,60,.45)'); g.restore();
  L(g, [[-164, -62], [-128, -41], [-60, -47]], hi, 3); L(g, [[22, -45], [88, -43], [156, -73]], hi, 3);
  [-90, -52, 66].forEach(x => { F(g, oval(x, -22, 8), dk); S(g, oval(x, -22, 8), hi, 2); });
  const amph = (x, y, rot, s) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    S(g, oval(-9, -24, 6, 9), '#c97f5c', 3.5); S(g, oval(9, -24, 6, 9), '#c97f5c', 3.5);
    const p = blob([[-6, -34], [6, -34], [6, -24], [14, -12], [8, 8], [0, 16], [-8, 8], [-14, -12], [-6, -24]], .6);
    F(g, p, '#c97f5c'); g.save(); g.clip(p); R(g, 2, -40, 20, 60, 'rgba(70,30,90,.4)'); R(g, -16, -10, 32, 4, '#8c4c56'); R(g, -10, -26, 3, 30, 'rgba(255,220,180,.4)'); g.restore();
    R(g, -8, -38, 16, 5, '#e09a70', 2); g.restore();
  };
  amph(-156, -2, -.9, .9); amph(-112, 0, .25, .7); amph(132, 2, 1.25, 1); amph(176, -6, -.2, .72);
});
const fishS = v => sprite('mm-school' + v, 230, 100, 115, 50, g => {
  const c = ['#8ff0e0', '#ffc860', '#c9b4ff'][v], d = ['#2f9a9c', '#d8783a', '#7a66c8'][v];
  for (let i = 0; i < 17; i++) {
    const x = -88 + (i % 6) * 32 + hash(i + v) * 18, y = -28 + Math.floor(i / 6) * 25 + hash(i * 3 + v) * 14, s = .7 + hash(i * 7 + v) * .6;
    F(g, poly([[x + 8 * s, y], [x + 17 * s, y - 6 * s], [x + 15 * s, y], [x + 17 * s, y + 6 * s]]), d);
    F(g, oval(x, y, 11 * s, 5 * s), c); F(g, oval(x + 1, y + 2 * s, 8 * s, 2 * s), d); F(g, oval(x - 6 * s, y - 1, 1.5 * s), '#0a1c46');
  }
});
const bellS = v => sprite('mm-jelly' + v, 80, 80, 40, 44, g => {
  const c = ['#7dfff0', '#ff8ae0', '#c6a2ff'][v];
  const bell = blob([[-28, 6], [-24, -22], [0, -34], [24, -22], [28, 6], [14, 1], [0, 8], [-14, 1]], .55);
  F(g, bell, c + 'a8'); S(g, bell, c, 2.6);
  F(g, blob([[-16, -6], [-12, -22], [2, -27], [-4, -18], [-8, -6]], .8), 'rgba(255,255,255,.75)');
  [-9, 4, 14].forEach((x, i) => F(g, oval(x, -10 + (i % 2) * 4, 4, 6), 'rgba(255,255,255,.45)'));
  [-7, 8].forEach(x => F(g, oval(x, -5, 2.4, 3), '#10214c')); S(g, new Path2D('M-3 1 Q1 4 5 1'), '#10214c', 1.6);
});
function jelly(g, x, y, v, t, s) {
  const pu = Math.sin(t * 2.4 + v * 2 + x * .01), c = ['#7dfff0', '#ff8ae0', '#c6a2ff'][v], col = c + '90';
  glow(g, x, y - 6 * s, 52 * s, c, .42 + pu * .12);
  g.strokeStyle = col; g.lineWidth = 2 * s; g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const tx = x + (i - 2) * 10 * s * (1 - pu * .1); g.beginPath(); g.moveTo(tx, y + 2 * s);
    g.quadraticCurveTo(tx + Math.sin(t * 3 + i) * 9 * s, y + 20 * s, tx + Math.sin(t * 2.2 + i * 2) * 6 * s, y + (36 + (i % 2) * 12) * s); g.stroke();
  }
  put(g, bellS(v), x, y, Math.sin(t + v) * .12, s * (1 - pu * .08), s * (1 + pu * .08), .82);
}
const diverS = () => sprite('mm-diver', 170, 110, 85, 60, g => {
  const suit = '#27306e', hi = '#4b5cae';
  // paletli bacaklar
  [[-30, 8, -62, 22], [-30, 2, -60, -6]].forEach(([a, b, c, d], i) => { limb(g, [[a, b], [c, d]], 11, i ? hi : suit, '#0b1440', 2); F(g, poly([[c + 2, d - 5], [c - 22, d - 14 + i * 4], [c - 20, d + 12], [c + 2, d + 5]]), '#ffb640'); });
  F(g, rr(-32, -26, 42, 16, 8), '#ffd21e'); R(g, -28, -24, 30, 3, '#fff6c8', 1); R(g, -16, -27, 5, 18, '#b06a20');
  limb(g, [[-30, 4], [8, -4]], 22, suit, '#0b1440', 2.4); R(g, -22, -6, 26, 4, '#3ff2e0', 2);
  F(g, oval(24, -12, 17, 17), suit); F(g, rr(24, -23, 18, 17, 7), '#bff8ff'); S(g, rr(24, -23, 18, 17, 7), '#ffb640', 3.4);
  [29, 37].forEach(x => { F(g, oval(x, -15, 2, 2.6), '#10214c'); }); S(g, new Path2D('M29 -9 Q33 -6 38 -9'), '#10214c', 1.6);
  limb(g, [[2, 4], [16, 20], [32, 20]], 8, suit, '#0b1440', 2);
});
function diver(g, x, y, t) {
  y += Math.sin(t * 1.6) * 6;
  put(g, diverS(), x, y);
  const a = Math.sin(t * 7) * .45; // el sallar
  const hx = x + 20 + Math.sin(a) * 14, hy = y - 30 - Math.cos(a) * 5;
  limb(g, [[x + 4, y - 4], [x + 6, y - 24], [hx, hy]], 7, '#4b5cae', '#0b1440', 2);
  F(g, oval(hx + 2, hy - 3, 6, 7, a), '#ffd9a8');
  for (let i = 0; i < 5; i++) { const k = mod(t * .55 + i / 5, 1); S(g, oval(x + 36 + Math.sin(i * 2 + t * 3) * 7, y - 26 - k * 90, 2 + k * 4.5), `rgba(210,255,250,${(.8 * (1 - k)).toFixed(2)})`, 1.6); }
}
const note = () => sprite('mm-seanote', 130, 40, 65, 20, g => {
  F(g, rr(-58, -13, 116, 26, 9), '#c8a070'); F(g, rr(-55, -10, 110, 20, 7), '#f2dcae');
  label(g, 'BURASI DA TRAFİK', 0, 0, 10, '#3a2a5c', 'center', '#3a2a5c', 0);
});

/** Cam arkasındaki deniz. sx: kesitin ekrandaki solu, len: uzunluğu, a..b: görünen aralık */
export function drawSea(g, sx, len, a, b, W, t) {
  g.fillStyle = seaGrad(g); g.fillRect(a, SEA_TOP, b - a, SEA_BOT - SEA_TOP);
  const at = (u, p) => W / 2 + (sx + u - W / 2) * p; // derinlik paralaksı
  for (let i = -1; i < 9; i++) { const x = at(i * 370, .5); if (x > a - 440 && x < b + 60) put(g, rays(), x + Math.sin(t * .5 + i) * 14, SEA_TOP, 0, 1, 1, .7 + Math.sin(t * .8 + i * 2) * .3); }
  // suyun yüzeyinden süzülen ışık ağı
  g.strokeStyle = 'rgba(190,255,240,.28)'; g.lineWidth = 2;
  for (let x = a - mod(a - sx * .6, 46); x < b; x += 46) { g.beginPath(); g.moveTo(x, SEA_TOP + 9 + Math.sin(t * 2 + x * .05) * 4); g.quadraticCurveTo(x + 22, SEA_TOP + 18 + Math.sin(t * 2.6 + x) * 4, x + 46, SEA_TOP + 9 + Math.sin(t * 2 + (x + 46) * .05) * 4); g.stroke(); }
  for (let i = -2; i < len / 260; i++) { const x = at(i * 520, .3); if (x < b && x + 520 > a) put(g, reef(0), x, SEA_BOT - 18); }
  // uzaktaki vapur altı silueti
  const fx = at(len * .34, .25); F(g, poly([[fx - 60, SEA_TOP], [fx + 60, SEA_TOP], [fx + 40, SEA_TOP + 20], [fx - 46, SEA_TOP + 20]]), 'rgba(8,40,84,.55)');
  for (let i = 0; i < 6; i++) {
    const dir = i % 2 ? 1 : -1, u = mod(i * 470 + t * dir * (22 + i * 4), len + 200) - 100, x = at(u, .55);
    if (x > a - 130 && x < b + 130) put(g, fishS(i % 3), x, 172 + (i * 67) % 170 + Math.sin(t * 1.3 + i) * 9, Math.sin(t * 2 + i) * .03, dir < 0 ? 1 : -1, 1);
  }
  const wx = at(len * .5, .62); if (wx > a - 220 && wx < b + 220) { put(g, wreck(), wx, SEA_BOT - 16); put(g, note(), wx + 108, 250 + Math.sin(t * 1.2) * 5, .08); L(g, [[wx + 108, 263], [wx + 100, 326]], 'rgba(220,255,250,.45)', 1.2); }
  for (let i = -1; i < len / 300; i++) { const x = at(i * 505, .72); if (x < b && x + 520 > a) put(g, reef(1), x, SEA_BOT + 6); }
  const dx = at(len * .24, .72); if (dx > a - 100 && dx < b + 100) diver(g, dx, 232, t);
  for (let i = 0; i < len / 200; i++) {
    const x = at(130 + i * 232 + hash(i) * 90, .8); if (x < a - 60 || x > b + 60) continue;
    jelly(g, x, 184 + hash(i + 5) * 150 + Math.sin(t * .9 + i * 2) * 20, i % 3, t + i, .45 + hash(i + 9) * .45);
  }
  // yosunlar ve kabarcıklar
  g.lineCap = 'round';
  for (let i = 0; i < len / 90; i++) {
    const x = at(i * 96 + hash(i) * 40, .9); if (x < a - 30 || x > b + 30) continue;
    const h = 30 + hash(i + 2) * 60, s = Math.sin(t * 1.5 + i) * 12;
    g.strokeStyle = i % 3 ? '#14705c' : '#1f8c6c'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, SEA_BOT); g.quadraticCurveTo(x - s, SEA_BOT - h * .6, x + s, SEA_BOT - h); g.stroke();
    if (i % 4 === 0) for (let k = 0; k < 3; k++) { const q = mod(t * .3 + k / 3 + i, 1); S(g, oval(x + Math.sin(q * 9 + i) * 5, SEA_BOT - q * 270, 1.6 + q * 3), `rgba(200,255,250,${(.6 * (1 - q)).toFixed(2)})`, 1.2); }
  }
}

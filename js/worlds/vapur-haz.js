// Boğaz engelleri ve kırık parçaları. Tehlike dili: sıcak kırmızı/macenta + sarı-beyaz şerit + kalın mor kontur.
import { sprite, put, rr, oval, poly, blob, limb, glow, clamp, hash, ease } from '../gfx.js';
import { wireBox, wireHits } from '../street-props.js';
import { INK, WHITE, F, S, R, L, line, svg, C, foam, miniGull } from './vapur-kit.js';

const DR = '#ff2448', DRD = '#b80f4e', DRL = '#ff7a8c', MG = '#ff2e9a', MGD = '#b3147a', MGL = '#ff86c8', WY = '#fff6c8', YL = '#ffd21e';
const red = (g, p, o = {}) => C(g, p, DR, DRD, DRL, o.lw ?? 4, o.d ?? 6);
function stripes(g, path, a = YL, b = DR, step = 14, lw = 4) {
  g.save(); g.clip(path); g.fillStyle = a; g.fillRect(-400, -400, 800, 800);
  g.fillStyle = b; for (let x = -416; x < 900; x += step * 2) g.fill(poly([[x, -400], [x + step, -400], [x + step - 800, 400], [x - 800, 400]]));
  g.restore(); S(g, path, INK, lw);
}
const aura = (g, x, y, r, t, c = '#ff2e6a') => glow(g, x, y, r, c, .36 + Math.sin(t * 7) * .13);
const rivet = (g, x, y) => { F(g, oval(x, y, 2.6), INK); F(g, oval(x - .7, y - .7, 1), '#ffe8c0'); };
const eye = (g, x, y, r, px = -1, brow = 0) => { F(g, oval(x, y, r, r * 1.08), WHITE); S(g, oval(x, y, r, r * 1.08), INK, 2.2); F(g, oval(x + px * r * .3, y + r * .12, r * .48), INK); F(g, oval(x + px * r * .3 - r * .16, y - r * .08, r * .18), '#fff'); if (brow) L(g, [[x - r * 1.2, y - r * (1.2 + brow * .5)], [x + r * 1.1, y - r * (1.2 - brow * .5)]], INK, 3.4); };
const star = (g, x, y, r, c = WY) => { const p = poly([[x - r, y], [x - r * .24, y - r * .24], [x, y - r], [x + r * .24, y - r * .24], [x + r, y], [x + r * .24, y + r * .24], [x, y + r], [x - r * .24, y + r * .24]]); F(g, p, c); S(g, p, MG, 1.2); };
/** Zikzak elektrik */
function bolt(g, x0, y0, x1, y1, jit, seed, w = 3) {
  const n = 8, pts = [[x0, y0]], len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
  for (let i = 1; i < n; i++) { const k = i / n, j = (hash(seed + i * 3.7) - .5) * jit * 2; pts.push([x0 + (x1 - x0) * k + nx * j, y0 + (y1 - y0) * k + ny * j]); }
  pts.push([x1, y1]);
  const p = line(pts); g.lineCap = g.lineJoin = 'round';
  S(g, p, MG, w * 2.6); S(g, p, YL, w * 1.4); S(g, p, '#ffffff', w * .6);
}
/** Su hattında köpük yakası ve halkalar (engel suyun içinde dursun) */
const collarS = w => sprite('vapur-collar' + w, w + 60, 46, w / 2 + 30, 20, g => {
  F(g, oval(0, 6, w / 2 + 6, 11), 'rgba(20,110,170,.55)');
  S(g, oval(0, 8, w / 2 + 22, 14), 'rgba(240,255,255,.75)', 2.4);
  const n = Math.round(w / 11);
  for (let c = 0; c < 2; c++) { const list = []; for (let i = 0; i <= 3; i++) { const k = i / 3, x = (c ? 1 : -1) * (w / 2 - k * w * .27); list.push([x, 5 + k * 4 + hash(i + c) * 3, 10 - k * 6 + hash(i + w) * 3]); } foam(g, list, 1.6); }
  for (let i = 0; i < n; i++) F(g, oval(-w * .3 + hash(i + 7) * w * .6, 9 + hash(i + w) * 8, 1.4 + hash(i) * 3, 1.2 + hash(i) * 1.6), '#f2feff');
});
function collar(g, x, y, w, t, seed) {
  put(g, collarS(w), x, y + Math.sin(t * 5 + seed) * 1.2, 0, 1 + Math.sin(t * 4 + seed) * .035, 1);
  for (let i = 0; i < 4; i++) { const k = (t * 1.6 + i / 4 + seed * .13) % 1, d = i % 2 ? 1 : -1; F(g, oval(x + d * (w / 2 + k * 20), y + 4 - Math.sin(k * Math.PI) * (14 + i * 3), 3.2 * (1 - k) + .8), '#f2feff'); }
}

/* ---------- Şamandıra ---------- */
const buoyS = () => sprite('vapur-h-buoy', 140, 175, 20, 14, g => {
  // gövde dikenleri
  [[16, 82, -1.95], [10, 108, -1.57], [15, 132, -1.15], [84, 82, 1.95], [90, 108, 1.57], [85, 132, 1.15]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); C(g, poly([[-9, 2], [0, -19], [9, 2]]), '#f4f0ff', '#b9a8e0', '#fff', 3.5, 4); g.restore(); });
  // fener direği
  [[31, 63, 40, 30], [69, 63, 60, 30]].forEach(([a, b, c, d]) => limb(g, [[a, b], [c, d]], 6, '#5a3f96', INK, 3));
  L(g, [[36, 49], [64, 49]], INK, 6); L(g, [[36, 49], [64, 49]], YL, 2.4);
  C(g, rr(34, 24, 32, 9, 3), '#5a3f96', null, '#8a6cc0', 3.5);
  C(g, rr(39, 7, 22, 19, 7), YL, '#ff9a1f', '#fffbd0', 3.5, 4); R(g, 49, 8, 2, 17, INK); R(g, 42, 11, 4, 9, '#fff', 2);
  C(g, poly([[36, 9], [50, -5], [64, 9]]), DR, DRD, DRL, 3.5, 4);
  // şamandıra gövdesi
  const body = svg('M22 62 Q50 50 78 62 L92 122 Q94 150 74 152 L26 152 Q6 150 8 122 Z');
  red(g, body, { d: 10 });
  g.save(); g.clip(body);
  [[80, 17], [119, 15]].forEach(([y, h]) => { F(g, svg(`M0 ${y} Q50 ${y + 9} 100 ${y} v${h} Q50 ${y + h + 9} 0 ${y + h} Z`), WHITE); F(g, svg(`M66 ${y + 6} Q84 ${y + 4} 100 ${y} v${h} L66 ${y + h + 7} Z`), '#cfc0ec'); });
  F(g, oval(26, 100, 6, 36, .1), 'rgba(255,255,255,.4)');
  R(g, 0, 140, 100, 16, 'rgba(70,0,110,.4)');
  for (let i = 0; i < 9; i++) F(g, oval(14 + i * 9 + hash(i) * 4, 143 + hash(i + 4) * 7, 3 + hash(i + 1) * 3), i % 2 ? '#3f9a80' : '#60b890'); // yosun
  g.restore(); S(g, body, INK, 4.5);
  [22, 36, 50, 64, 78].forEach(x => rivet(g, x, 72 + Math.sin((x - 8) / 84 * Math.PI) * 4));
  // ünlem levhası ve paslı halka
  C(g, poly([[50, 93], [65, 118], [35, 118]]), YL, '#f09a1a', '#fff08a', 3, 4); R(g, 48, 100, 4.4, 9, INK, 2); F(g, oval(50.2, 113.4, 2.4), INK);
  S(g, oval(14, 118, 5, 8), INK, 6); S(g, oval(14, 118, 5, 8), '#e8a070', 2.4);
});
const gullSit = (g, x, y, t) => { // tepedeki umursamaz martı
  const n = Math.sin(t * 2.1) > .7 ? 2 : 0;
  C(g, blob([[x - 14, y - 6], [x - 4, y - 14], [x + 8, y - 8], [x + 15, y - 1], [x + 2, y], [x - 10, y]], .7), WHITE, '#cdbbe8', null, 2.6, 3);
  F(g, blob([[x - 2, y - 9], [x + 14, y - 2], [x + 3, y - 2]], .6), '#7b8cc0');
  C(g, oval(x - 10, y - 14 + n, 7), WHITE, '#cdbbe8', null, 2.6, 2); C(g, poly([[x - 16, y - 15 + n], [x - 25, y - 11 + n], [x - 15, y - 10 + n]]), '#ffa040', null, null, 2); F(g, oval(x - 12, y - 16 + n, 1.6), INK);
};
function samandira(g, o, t) {
  const s = o.seed || 0, sway = Math.sin(t * 2.4 + s) * .045, ph = (t * 1.4 + s) % 1, on = ph < .14 || (ph > .24 && ph < .36);
  aura(g, o.x + 50, o.y + 95, 92, t);
  g.save(); g.translate(o.x + 50, o.y + 146); g.rotate(sway);
  put(g, buoyS(), -50, -146);
  if (on) { glow(g, 0, -130, 60, '#ffe14a', .95); for (let i = 0; i < 6; i++) { const a = -Math.PI + i / 5 * Math.PI; L(g, [[Math.cos(a) * 21, -130 + Math.sin(a) * 18], [Math.cos(a) * 33, -130 + Math.sin(a) * 30]], '#fff6b0', 3.4); } }
  if (hash(s) > .5) gullSit(g, 4, -150, t + s);
  g.restore();
  collar(g, o.x + 50, o.y + 143, 90, t, s);
}

/* ---------- Kayalık: deniz feneri ve öfkeli yengeç ---------- */
const rockS = () => sprite('vapur-h-rock', 180, 210, 15, 30, g => {
  // fener
  const tw = poly([[92, 92], [98, 22], [122, 22], [130, 92]]);
  C(g, tw, WHITE, '#c9b8e4', '#fff', 4, 9);
  g.save(); g.clip(tw); R(g, 80, 36, 60, 13, DR); R(g, 80, 66, 60, 14, DR); R(g, 118, 36, 20, 13, DRD); R(g, 118, 66, 20, 14, DRD); g.restore(); S(g, tw, INK, 4);
  C(g, rr(104, 52, 10, 13, 5), '#4b2c78', null, null, 2.5);
  C(g, rr(91, 14, 38, 10, 3), '#5a3f96', '#3f2a74', '#8a6cc0', 3.5);
  C(g, rr(98, -4, 24, 19, 3), YL, '#ff9a1f', '#fffbd0', 3.5, 4); R(g, 109, -3, 2.4, 17, INK);
  C(g, poly([[93, -2], [110, -22], [127, -2]]), DR, DRD, DRL, 3.5, 5); F(g, oval(110, -23, 3.6), INK); F(g, oval(110, -23, 2), YL);
  // sivri kayalar
  const back = poly([[8, 168], [16, 112], [36, 92], [46, 108], [70, 80], [90, 94], [112, 76], [132, 96], [142, 82], [156, 124], [164, 168]]);
  C(g, back, '#7a68b0', '#54448c', '#a894d8', 4.5, 13);
  const front = poly([[0, 170], [8, 138], [30, 122], [52, 132], [74, 116], [104, 130], [130, 114], [150, 136], [160, 130], [168, 170]]);
  C(g, front, '#9480c4', '#6a58a4', '#c4b0ea', 4.5, 11);
  [[[30, 122], [42, 146], [36, 162]], [[104, 130], [96, 150], [106, 168]], [[130, 114], [138, 140]], [[70, 80], [76, 100]], [[142, 82], [138, 108]]].forEach(p => L(g, p, '#4a3a80', 2.4));
  for (let i = 0; i < 16; i++) F(g, oval(12 + hash(i) * 140, 150 + hash(i + 3) * 14, 1.6 + hash(i + 1) * 2), '#c8baf0');
  [[14, 160], [62, 164], [120, 158], [150, 164]].forEach(([x, y], i) => F(g, blob([[x - 12, y + 6], [x - 6, y - 3], [x + 3, y + 1], [x + 12, y - 2], [x + 14, y + 8]], .7), i % 2 ? '#3f9a80' : '#5cb892'));
  [[46, 150], [52, 154], [134, 148]].forEach(([x, y]) => { C(g, poly([[x - 4, y + 3], [x, y - 4], [x + 4, y + 3]]), '#e8e0d4', null, null, 2); });
});
const claw = (g, x, y, s, open) => {
  g.save(); g.translate(x, y); g.scale(s, 1);
  C(g, svg(`M2 4 Q-16 4 -17 -12 Q-18 -26 -6 -${30 + open} Q-9 -18 -1 -15 Z`), DR, DRD, DRL, 3.5, 4);
  C(g, svg(`M-1 4 Q16 2 14 -14 Q12 -24 ${2 + open * .4} -28 Q6 -16 -1 -15 Z`), DR, DRD, DRL, 3.5, 4);
  g.restore();
};
function crab(g, x, y, t) {
  const bob = Math.sin(t * 6) * 2, op = Math.max(0, Math.sin(t * 9)) * 7;
  for (let i = 0; i < 3; i++) for (const d of [-1, 1]) limb(g, [[x + d * 18, y + 4 + i * 3], [x + d * (34 + i * 3), y - 2 + i * 6 + bob], [x + d * (38 + i * 4), y + 14 + i * 5]], 5, DR, INK, 2.6, false);
  [-1, 1].forEach(d => { limb(g, [[x + d * 20, y - 3 + bob], [x + d * 36, y - 8 + bob], [x + d * 40, y - 22 + bob - (d < 0 ? 6 : 0)]], 8, DR, INK, 3); claw(g, x + d * 41, y - 24 + bob - (d < 0 ? 6 : 0), -d, op); });
  [-8, 9].forEach((d, i) => limb(g, [[x + d * .8, y - 6 + bob], [x + d, y - 22 + bob]], 4.4, DR, INK, 2.6));
  C(g, blob([[x - 25, y + 1 + bob], [x - 16, y - 13 + bob], [x, y - 16 + bob], [x + 16, y - 13 + bob], [x + 25, y + 1 + bob], [x + 12, y + 13 + bob], [x - 12, y + 13 + bob]], .8), DR, DRD, DRL, 4, 7);
  [[-12, -5], [13, -4], [3, -9]].forEach(([a, b]) => F(g, oval(x + a, y + b + bob, 2.4), DRL));
  eye(g, x - 7.5, y - 25 + bob, 7.5, -1, -1); eye(g, x + 9.5, y - 25 + bob, 7.5, -1, 1);
  C(g, svg(`M${x - 11} ${y + 7 + bob} Q${x - 2} ${y - 3 + bob} ${x + 9} ${y + 6 + bob} Q${x - 1} ${y + 3 + bob} ${x - 11} ${y + 7 + bob} Z`), '#5a1040', null, null, 2.4);
  F(g, poly([[x - 6, y + 2 + bob], [x - 3, y + 1 + bob], [x - 4, y + 6 + bob]]), WHITE);
}
function kayalik(g, o, t) {
  const s = o.seed || 0;
  aura(g, o.x + 75, o.y + 105, 112, t);
  put(g, rockS(), o.x, o.y);
  const a = t * 2.2 + s, c = Math.cos(a), lx = o.x + 110, ly = o.y + 5;
  for (const d of [-1, 1]) F(g, poly([[lx, ly], [lx + d * 90 * c, ly - 15 - Math.abs(c) * 4], [lx + d * 90 * c, ly + 15 + Math.abs(c) * 4]]), 'rgba(255,240,140,.28)');
  glow(g, lx, ly, 26 + Math.abs(Math.sin(a)) * 22, '#fff08a', .85);
  crab(g, o.x + 55, o.y + 100, t + s);
  collar(g, o.x + 84, o.y + 166, 160, t, s);
}

/* ---------- Olta takımı (tepeden) ---------- */
const hookS = () => sprite('vapur-h-hook', 50, 64, 25, 8, g => {
  const p = svg('M0 0 V26 C0 50 -20 50 -20 30 L-12 36');
  S(g, p, INK, 11); S(g, p, '#e8f0ff', 4.6); S(g, svg('M-1.4 2 V26'), '#fff', 1.6); S(g, p, 'rgba(120,130,200,.35)', 1.6);
  F(g, poly([[-20, 24], [-25, 38], [-13, 33]]), INK); F(g, poly([[-20.4, 29], [-22.4, 35], [-16.6, 32.6]]), '#e8f0ff');
  S(g, oval(0, 0, 4.4), INK, 5); S(g, oval(0, 0, 4.4), YL, 2);
});
const bellS = () => sprite('vapur-h-bell', 40, 40, 20, 6, g => {
  C(g, svg('M-12 22 Q-9 18 -9 11 Q-9 1 0 1 Q9 1 9 11 Q9 18 12 22 Z'), YL, '#e8901a', '#fff6a0', 3, 4);
  C(g, rr(-14, 21, 28, 5, 2.5), '#ffb000', null, null, 2.6); F(g, oval(0, 29, 3.6), INK); R(g, -5, 7, 3, 9, '#fffbe0', 1.5);
});
const sardineS = () => sprite('vapur-h-sardine', 60, 90, 30, 10, g => {
  const p = svg('M0 0 C13 8 18 30 10 52 L5 60 L14 74 L0 69 L-14 74 L-5 60 L-10 52 C-18 30 -13 8 0 0 Z');
  C(g, p, '#9fd8f4', '#5a8cc8', '#e8fcff', 3.6, 7);
  g.save(); g.clip(p); F(g, svg('M2 2 C12 16 12 40 3 62 L20 60 L20 0 Z'), '#4a68b0'); for (let y = 24; y < 52; y += 7) L(g, [[1, y], [8, y - 4]], '#cfeaff', 1.4); g.restore(); S(g, p, INK, 3.6);
  S(g, svg('M-10 24 Q0 29 8 22'), INK, 1.8); eye(g, -4, 13, 5.4, -1); F(g, oval(2, 2, 3, 2.4), INK);
});
const plankS = () => sprite('vapur-h-rodbar', 190, 40, 20, 16, g => {
  stripes(g, rr(0, 0, 150, 18, 8), YL, DR, 11); R(g, 6, 3, 138, 3, 'rgba(255,255,255,.8)', 1.5); [10, 140].forEach(x => rivet(g, x, 11));
});
function olta(g, o, t) {
  const s = o.seed || 0, x = o.x, y = o.y;
  aura(g, x + 75, y + 168, 105, t);
  const bar = Math.max(12, y + 16);
  [22, 128].forEach(d => { L(g, [[x + d, -10], [x + d, bar]], INK, 6); L(g, [[x + d, -10], [x + d, bar]], '#c8b090', 2.6); });
  put(g, plankS(), x, bar - 9);
  const lines = [[20, 178, 0], [54, 214, 1], [96, 150, 2], [132, 196, 0]];
  lines.forEach(([dx, len, kind], i) => {
    const sw = Math.sin(t * 2.3 + i * 1.7 + s) * 4 + (o.k || 0) * 3, ex = x + dx + sw, ey = y + len + Math.sin(t * 3.1 + i) * 2;
    const p = svg(`M${x + dx} ${bar + 6} Q${x + dx} ${(bar + ey) / 2} ${ex} ${ey}`);
    S(g, p, INK, 4.4); S(g, p, '#f2feff', 1.6);
    if (kind === 2) put(g, sardineS(), ex, ey - 4, Math.sin(t * 7 + i) * .16);
    else put(g, hookS(), ex, ey, sw * .02);
    if (i === 1 || i === 3) put(g, bellS(), ex, bar + 30 + i * 9, Math.sin(t * 9 + i) * .35);
    // yem tüyleri
    if (i !== 2) { g.save(); g.translate(ex, ey - 26 - i * 4); g.rotate(Math.sin(t * 4 + i) * .2); C(g, oval(-8, 0, 9, 4, -.4), MG, null, MGL, 2.2, 2); C(g, oval(8, 1, 9, 4, .4), YL, null, null, 2.2, 2); C(g, oval(0, 0, 4.4), DR, null, null, 2.2); g.restore(); }
  });
  if (Math.sin(t * 9 + s) > .6) [[46, 0], [146, -8]].forEach(([dx, dy]) => [-1, 0, 1].forEach(k => L(g, [[x + dx + 14, y + 66 + dy + k * 8], [x + dx + 23, y + 66 + dy + k * 12]], WY, 2.6)));
}
const OLTA_HITS = [{ x: 4, y: 150, w: 30, h: 56 }, { x: 38, y: 186, w: 30, h: 56 }, { x: 82, y: 146, w: 30, h: 70 }, { x: 115, y: 170, w: 30, h: 52 }, { x: 16, y: 0, w: 118, h: 150 }];

/* ---------- Zincirde sallanan çapa ---------- */
const anchorS = () => sprite('vapur-h-anchor', 140, 130, 70, 14, g => {
  S(g, oval(0, 4, 12, 13), INK, 13); S(g, oval(0, 4, 12, 13), '#6a58a8', 6);
  const arms = svg('M-9 74 C-18 90 -34 90 -44 72 L-33 74 L-52 44 L-60 80 L-52 76 C-44 108 -16 110 0 110 C16 110 44 108 52 76 L60 80 L52 44 L33 74 L44 72 C34 90 18 90 9 74 Z');
  C(g, arms, '#6a58a8', '#43347c', '#a490dc', 4.5, 8);
  C(g, rr(-9, 14, 18, 92, 8), '#6a58a8', '#43347c', '#a490dc', 4.5, 7);
  stripes(g, rr(-34, 24, 68, 17, 8), YL, DR, 10); [-25, 25].forEach(x => rivet(g, x, 32));
  stripes(g, rr(-11, 62, 22, 14, 4), WY, DR, 8, 3.5);
  [[-40, 90], [30, 100], [-6, 52]].forEach(([x, y], i) => F(g, oval(x, y, 4 - i, 3), '#e8885c'));
  F(g, blob([[18, 104], [34, 96], [30, 112], [36, 122], [24, 114]], .8), '#4faf88');
  L(g, [[-4, 80], [-4, 100]], 'rgba(255,255,255,.6)', 2);
});
const linkS = v => sprite('vapur-h-link' + v, 34, 40, 17, 20, g => {
  const p = v ? rr(-3.5, -14, 7, 28, 3.5) : oval(0, 0, 9, 13);
  if (v) C(g, p, '#8a78c4', '#54448c', '#c4b4ec', 3, 3); else { S(g, p, INK, 11); S(g, p, '#8a78c4', 5); S(g, svg('M-8 -3 Q-8 -11 -2 -13'), '#d4c8f8', 2); }
});
const ZL = 165; // pivot -> çapa halkası
const zPt = (o, d, side = 0) => { const a = o.k || 0; return { x: 55 + Math.sin(a) * d + Math.cos(a) * side, y: Math.cos(a) * d - Math.sin(a) * side }; };
const zincirHits = o => [...[30, 70, 110, 150].map(d => ({ ...zPt(o, d), r: 9 })), { ...zPt(o, ZL + 36), r: 24 }, { ...zPt(o, ZL + 82, -34), r: 19 }, { ...zPt(o, ZL + 96), r: 17 }, { ...zPt(o, ZL + 82, 34), r: 19 }];
function zincir(g, o, t) {
  const a = o.k || 0, px = o.x + 55, py = o.y, c = zPt(o, ZL + 66), e = zPt(o, ZL);
  aura(g, o.x + c.x, py + c.y, 100, t);
  g.save(); g.translate(px, py); g.rotate(-a);
  for (let d = -Math.ceil(py / 18) * 18, i = 0; d < ZL; d += 18, i++) put(g, linkS(i & 1), 0, d);
  put(g, anchorS(), 0, ZL);
  g.restore();
  for (let i = 0; i < 2; i++) { const k = (t * 1.2 + i * .5) % 1; F(g, oval(o.x + e.x + (i ? 40 : -36), py + e.y + 70 + k * k * 46, 3, 5.4), `rgba(235,255,255,${(1 - k).toFixed(2)})`); }
  if (Math.abs(a) > .25) for (let i = 0; i < 3; i++) { const d = ZL + 40 + i * 30, q = zPt({ k: a - Math.sign(a) * .1 }, d, 0); L(g, [[o.x + q.x - Math.sign(a) * 40, py + q.y], [o.x + q.x - Math.sign(a) * 62, py + q.y]], 'rgba(255,255,255,.8)', 3); }
}

/* ---------- Elektrikli denizanası sütunu ---------- */
const jellyS = f => sprite('vapur-h-jelly' + f, 80, 90, 40, 32, g => {
  const sq = [0, .09, 0, -.08][f], w = 24 * (1 + sq), h = 24 * (1 - sq);
  [-15, -6, 4, 13].forEach((x, i) => limb(g, [[x, 8], [x + (i % 2 ? 15 : -15) * [1, .2, -1, -.2][(f + i) % 4], 28], [x + [0, 6, 0, -6][(f + i) % 4], 48 - i * 3]], 3.4, i % 2 ? MGL : YL, INK, 2));
  const bell = svg(`M${-w} 10 C${-w} ${-h * 1.35} ${w} ${-h * 1.35} ${w} 10 Q${w * .66} 3 ${w * .33} 11 Q0 3 ${-w * .33} 11 Q${-w * .66} 3 ${-w} 10 Z`);
  C(g, bell, MG, MGD, MGL, 4, 7);
  F(g, oval(-9, -h * .66, 6, 4, -.6), 'rgba(255,255,255,.85)'); [[7, -h * .7], [13, -h * .45], [-1, -h * .82]].forEach(([x, y]) => F(g, oval(x, y, 2.4), WY));
  eye(g, -8, -3, 6, -1, -1); eye(g, 8, -3, 6, -1, 1);
  F(g, svg('M-5 8 Q0 2 6 8 Q0 6 -5 8 Z'), INK);
});
function denizanasi(g, o, t) {
  const b = wireBox(o), len = o.len || 200, a = o.ang || 0, dx = Math.cos(a) * len, dy = Math.sin(a) * len;
  const x0 = o.x + (dx < 0 ? b.w : 0), y0 = o.y + (dy < 0 ? b.h : 0), x1 = x0 + dx, y1 = y0 + dy, f = Math.floor(t * 18) + (o.seed || 0) * 99;
  for (let i = 0; i <= 3; i++) glow(g, x0 + dx * i / 3, y0 + dy * i / 3, 44, '#ff2ec0', .5 + hash(f + i) * .25);
  bolt(g, x0, y0, x1, y1, 13, f, 5); bolt(g, x0, y0, x1, y1, 24, f + 50, 1.8);
  for (let i = 0; i < 4; i++) { const s = f + i * 17, k = .2 + hash(s) * .6, bx = x0 + dx * k, by = y0 + dy * k, an = a + (hash(s + 1) > .5 ? 1.2 : -1.2); bolt(g, bx, by, bx + Math.cos(an) * (18 + hash(s + 4) * 22), by + Math.sin(an) * (18 + hash(s + 4) * 22), 7, s, 1.4); }
  [[x0, y0], [x1, y1]].forEach(([x, y], i) => {
    glow(g, x, y, 42, '#ff58d8', .8);
    put(g, jellyS((Math.floor(t * 7 + i * 2) % 4 + 4) % 4), x, y + Math.sin(t * 5 + i * 3) * 1.5, Math.sin(t * 2 + i) * .08);
    star(g, x + hash(f + i * 9) * 52 - 26, y + hash(f + i * 9 + 1) * 52 - 26, 4 + hash(f + i) * 6);
  });
}

/* ---------- Simit hırsızı martı filosu lideri ---------- */
const simitR = (g, x, y, r) => { const p = oval(x, y, r, r * .82); S(g, p, INK, r * .7 + 4); S(g, p, '#e8861f', r * .7); S(g, oval(x - .8, y - 1.2, r, r * .82), '#ffc04a', r * .24); [0, 1.3, 2.6, 4, 5.2].forEach(a => F(g, oval(x + Math.cos(a) * r, y + Math.sin(a) * r * .82, 1.1), WY)); };
const martiS = f => sprite('vapur-h-marti' + f, 150, 120, 74, 62, g => {
  const u = [-1, -.35, .9, .15][f];
  const wing = (x, y, sh) => { const p = blob([[x - 12, y + 2], [x - 2, y - 26 * -Math.min(u, 0) - 6 + Math.max(u, 0) * 8], [x + 18, y + u * 42 - 6], [x + 34, y + u * 44], [x + 24, y + u * 30 + 6], [x + 30, y + u * 24 + 10], [x + 14, y + u * 14 + 11], [x + 10, y + 8]], .55); C(g, p, sh ? '#c8d0f0' : WHITE, sh ? '#8f98cc' : '#cdbbe8', sh ? null : '#fff', 3.6, 5); g.save(); g.clip(p); F(g, oval(x + 30, y + u * 40, 13), '#4a5490'); g.restore(); S(g, p, INK, 3.6); };
  wing(8, -8, true);
  C(g, poly([[20, -2], [42, -10], [38, 1], [44, 8], [20, 9]]), WHITE, '#cdbbe8', null, 3.4, 4);
  C(g, blob([[-20, -10], [0, -11], [22, -3], [28, 6], [8, 17], [-16, 15], [-28, 2]], .8), WHITE, '#cdbbe8', '#fff', 4, 8);
  [[-6, 17], [6, 16]].forEach(([x, y]) => limb(g, [[x, y - 2], [x + 8, y + 5]], 3.4, '#ffa030', INK, 2));
  // filo atkısı
  C(g, poly([[-10, -4], [18, -16 + u * 4], [26, -9 + u * 6], [16, -8], [24, -2 + u * 5], [-4, 3]]), DR, DRD, DRL, 3, 3);
  C(g, blob([[-24, -5], [-12, -8], [-4, 4], [-16, 10], [-24, 4]], .7), DR, DRD, null, 3, 3);
  // baş
  C(g, oval(-22, -14, 14.5, 13.5), WHITE, '#cdbbe8', '#fff', 4, 5);
  C(g, svg('M-32 -13 L-52 -10 Q-56 -6 -50 -3 L-46 -7 L-31 -5 Z'), '#ffb020', '#e8761a', '#ffe08a', 3, 3);
  C(g, svg('M-34 -23 Q-32 -36 -18 -34 Q-6 -32 -8 -22 Q-20 -27 -34 -23 Z'), '#8a4a3c', '#5c2a34', '#c07a5c', 3, 3);
  C(g, oval(-26, -27, 7, 6), '#7ff0ff', '#2f9fd0', '#eaffff', 3, 3); S(g, svg('M-19 -27 L-8 -24'), INK, 3);
  eye(g, -26, -15, 5.6, -1, -1);
  simitR(g, -49, -1, 11);
  C(g, svg('M-52 -9 L-34 -9 L-34 -6 L-50 -4 Z'), '#ffb020', null, null, 2.4);
  wing(-2, -3, false);
  C(g, rr(10, -2, 10, 8, 2), YL, null, null, 2);
});
const miniS = f => sprite('vapur-h-mini' + f, 56, 44, 27, 22, g => miniGull(g, f));
function marti(g, o, t) {
  const x = o.x + 38, y = o.y + 29, f = (Math.floor(t * 13 + (o.seed || 0)) % 4 + 4) % 4;
  aura(g, x - 4, y, 58, t);
  for (let i = 0; i < 3; i++) { const k = (t * 3 + i / 3) % 1; L(g, [[x + 40 + k * 36, y - 16 + i * 15], [x + 58 + k * 40, y - 16 + i * 15]], `rgba(255,255,255,${(.9 * (1 - k)).toFixed(2)})`, 3); }
  put(g, martiS(f), x, y + [2, 0, -3, -1][f]);
  // filonun küçük takipçileri
  for (let i = 0; i < 2; i++) put(g, miniS(Math.sin(t * 14 + i * 2) > 0 ? 1 : 0), x + 78 + i * 30, y + (i ? 24 : -28) + Math.sin(t * 7 + i * 2) * 4);
  for (let i = 0; i < 4; i++) { const k = (t * 2 + i * .27) % 1; F(g, oval(x - 40 + k * 90, y + 10 + k * k * 30 + i * 2, 2.6 * (1 - k) + .6), '#f0a840'); }
}

/* ---------- Hırçın dalga ---------- */
const waveS = () => sprite('vapur-h-wave', 340, 290, 30, 25, g => {
  // yerel: 260x250, taban y=250; sola doğru kıvrılır
  const body = svg('M4 262 C40 236 70 214 76 176 C80 142 62 126 46 128 C32 130 26 144 32 154 C2 146 -2 104 20 72 C52 22 132 -2 190 34 C238 66 240 130 262 186 C274 218 292 244 310 262 Z');
  C(g, body, '#2458c4', '#1a3290', '#4f9ae8', 5.5, 18);
  g.save(); g.clip(body);
  // iç oyuk ve su damarları
  F(g, svg('M70 262 C112 220 118 150 84 112 C132 118 168 160 160 262 Z'), '#1a2f86');
  [['M96 262 C140 210 150 130 110 76', '#35c8dc', 13], ['M132 262 C176 206 184 124 136 56', '#2a8fd8', 15], ['M182 262 C206 200 214 128 176 52', '#35c8dc', 9], ['M228 262 C226 212 236 160 222 108', '#7ff0e8', 5], ['M22 120 C28 70 82 30 146 30', '#7ff0e8', 7]].forEach(([d, c, w]) => S(g, svg(d), c, w));
  [['M112 262 C152 214 164 150 140 104'], ['M200 262 C214 220 222 184 214 146'], ['M38 96 C56 62 96 42 134 42']].forEach(([d]) => S(g, svg(d), 'rgba(240,255,255,.8)', 2.4));
  for (let i = 0; i < 34; i++) S(g, oval(90 + hash(i) * 180, 120 + hash(i + 5) * 130, 2 + hash(i + 2) * 4), 'rgba(200,250,255,.6)', 1.4);
  g.restore(); S(g, body, INK, 5.5);
  // köpük pençeler
  const crest = svg('M20 72 C52 22 132 -2 190 34 C204 44 214 54 221 66 Q204 58 196 68 Q190 48 170 56 Q170 36 148 46 Q140 28 118 40 Q104 26 86 44 Q64 36 52 62 Q34 58 32 82 Q14 82 14 102 C2 122 6 140 20 150 Q10 130 24 122 Q4 108 20 72 Z');
  C(g, crest, '#f2feff', '#a8d8f4', '#ffffff', 4, 6);
  [[50, 40, 13], [80, 22, 17], [114, 13, 20], [150, 17, 16], [180, 30, 12], [30, 60, 10]].forEach(([x, y, r]) => foam(g, [[x, y, r], [x + r * .8, y + 5, r * .6]], 2.4, INK));
  [[14, 152], [44, 134], [28, 160], [8, 40, 1], [52, 6, 1]].forEach(([x, y, d], i) => C(g, oval(x, y, d ? 6 : 8 - i), '#f2feff', '#a8d8f4', null, 3, 2));
  // yüz
  eye(g, 72, 80, 17, -1); eye(g, 118, 76, 20, -1);
  [['M46 56 L90 72 L86 80 L48 66 Z'], ['M148 48 L96 68 L100 77 L150 60 Z']].forEach(([d]) => C(g, svg(d), DR, DRD, null, 3.5, 3));
  const mouth = svg('M48 112 Q88 96 138 108 Q124 150 90 146 Q62 142 48 112 Z');
  C(g, mouth, '#3a0e50', null, null, 4.5);
  g.save(); g.clip(mouth); F(g, oval(98, 148, 30, 18), MG);
  F(g, poly([[50, 108], [62, 122], [70, 103], [82, 120], [92, 101], [104, 119], [116, 102], [126, 118], [140, 104], [140, 90], [50, 92]]), WHITE);
  F(g, poly([[60, 144], [72, 128], [80, 146], [100, 148], [112, 132], [118, 148], [60, 160]]), WHITE); g.restore(); S(g, mouth, INK, 4.5);
  F(g, oval(60, 98, 8, 5), 'rgba(255,90,160,.6)'); F(g, oval(146, 94, 9, 5.4), 'rgba(255,90,160,.6)');
});
const rise = o => .25 + .75 * ease(clamp((o.tt ?? 1) / .45, 0, 1));
const dalgaHits = o => { const k = rise(o), q = (x, y, w, h) => ({ x, y: 250 - (250 - y) * k, w, h: h * k }); return [q(46, 162, 190, 88), q(78, 112, 150, 52), q(40, 62, 150, 60)]; };
function dalga(g, o, t) {
  const k = rise(o), s = o.seed || 0, x = o.x, y = o.y;
  aura(g, x + 105, y + 250 - 150 * k, 170, t, '#ff2e8a');
  g.save(); g.translate(x + 130, y + 250); g.scale(1 + Math.sin(t * 7 + s) * .018, k * (1 + Math.sin(t * 9 + s) * .025)); g.transform(1, 0, Math.sin(t * 5) * .025, 1, 0, 0);
  put(g, waveS(), -130, -250); g.restore();
  for (let i = 0; i < 14; i++) { const q = (t * 1.7 + hash(i + 3)) % 1, px = x + 30 + hash(i) * 90 - q * 85, py = y + 250 - (235 - hash(i + 1) * 60) * k - Math.sin(q * Math.PI) * 38 + q * q * 90; C(g, oval(px, py, 6.5 * (1 - q) + 1.4), '#f2feff', null, null, 2, 2); }
  collar(g, x + 140, y + 246, 250, t, s);
}

/* ---------- Sıçrayan yunus ---------- */
const dolphinS = f => sprite('vapur-h-dolphin' + f, 180, 130, 90, 66, g => {
  const q = [-1, 0, 1, 0][f] * 7;
  C(g, svg(`M38 4 C50 6 ${56} ${10 + q} ${66} ${q - 4} C${64} ${10 + q} ${66} ${14 + q} ${70} ${28 + q} C${58} ${20 + q} 46 22 34 16 Z`), '#5a68d0', '#3c469c', '#98a8f4', 4, 5);
  C(g, svg('M-4 -20 Q10 -48 32 -46 Q22 -34 24 -12 Z'), '#5a68d0', '#3c469c', '#98a8f4', 4, 5);
  const body = svg('M-62 6 C-60 -2 -50 -4 -44 -6 C-34 -30 4 -32 26 -16 C40 -6 46 0 48 8 C30 22 -6 30 -30 20 C-42 18 -56 14 -62 6 Z');
  C(g, body, '#6c7ce0', '#4650ac', '#a8bcff', 4.5, 9);
  g.save(); g.clip(body); F(g, svg('M-64 8 C-38 10 -6 20 46 8 L40 40 L-64 40 Z'), '#e4f4ff'); F(g, svg('M-20 30 C0 26 24 18 40 12 L40 40 L-20 40 Z'), '#b8c8f0'); g.restore(); S(g, body, INK, 4.5);
  S(g, svg('M-61 7 Q-46 13 -34 8 Q-30 6 -30 2'), INK, 2.4);
  eye(g, -35, -6, 6.8, -1); S(g, svg('M-44 -17 Q-36 -21 -28 -15'), INK, 2.6); F(g, oval(-27, 5, 5, 3), 'rgba(255,110,170,.7)');
  // boynunda cankurtaran simidi: uzaktan "dikkat" der
  g.save(); g.translate(-6, -1); g.rotate(.18);
  const ring = new Path2D(); ring.ellipse(0, 0, 13, 30, 0, -1.62, 1.62);
  S(g, ring, INK, 19); S(g, ring, DR, 11); g.setLineDash([11, 11]); g.lineCap = 'butt'; S(g, ring, WY, 11); g.setLineDash([]); g.restore();
  C(g, svg(`M-8 16 Q-6 36 10 ${40 - q * .5} Q4 26 14 16 Z`), '#5a68d0', '#3c469c', '#98a8f4', 4, 5);
  S(g, svg('M-18 -24 Q-6 -28 8 -23'), 'rgba(255,255,255,.75)', 3);
});
function yunus(g, o, t) {
  const x = o.x + 60, y = o.y + 35, a = o.k || 0, f = (Math.floor(t * 10 + (o.seed || 0)) % 4 + 4) % 4;
  aura(g, x, y, 82, t);
  for (let i = 0; i < 9; i++) { const q = (t * 2.2 + i / 9) % 1, d = 66 + q * 60; F(g, oval(x + Math.cos(a) * d + Math.sin(i * 4) * 9, y + Math.sin(a) * d + Math.cos(i * 7) * 12 + q * q * 34, 5 * (1 - q) + 1), `rgba(235,255,255,${(1 - q).toFixed(2)})`); }
  put(g, dolphinS(f), x, y, a);
}

/* ---------- Kayıt ---------- */
const hz = (w, h, place, hits, draw, extra) => ({ w, h, place, hits, draw, hitsFor: () => hits, ...extra });
export const HAZARDS = {
  samandira: hz(100, 150, 'floor', [{ x: 12, y: 58, w: 76, h: 88 }, { x: 34, y: 6, w: 32, h: 52 }], samandira),
  kayalik: hz(150, 170, 'floor', [{ x: 8, y: 108, w: 140, h: 58 }, { x: 24, y: 66, w: 68, h: 46 }, { x: 94, y: 0, w: 34, h: 108 }], kayalik),
  olta: hz(150, 250, 'hang', OLTA_HITS, olta),
  zincir: hz(110, 260, 'hang', zincirHits({ k: 0 }), zincir, { hitsFor: zincirHits }),
  denizanasi: hz(200, 200, 'air', [], denizanasi, { hitsFor: wireHits, box: wireBox }),
  marti: hz(75, 55, 'air', [{ x: 2, y: 8, w: 66, h: 40 }], marti),
  dalga: hz(260, 250, 'floor', dalgaHits({}), dalga, { hitsFor: dalgaHits }),
  yunus: hz(120, 70, 'air', [{ x: 14, y: 14, w: 92, h: 44 }], yunus)
};
export { wireBox as jellyBox, wireHits as jellyHits };

/* ---------- Kırık parçalar ---------- */
const drop = g => { C(g, svg('M0 -14 C5 -5 10 0 9 6 C8 15 -8 15 -9 6 C-10 0 -5 -5 0 -14 Z'), '#8fe8f4', '#35a8d0', '#fff', 3, 4); };
const splat = g => foam(g, [[-6, 2, 8], [5, -3, 9], [8, 7, 6]], 2, INK);
const plate = (g, a, b) => stripes(g, poly([[-15, -9], [12, -11], [16, 0], [9, 11], [-12, 8], [-8, -1]]), a, b, 7, 3);
const stone = c => g => { C(g, poly([[-13, 4], [-7, -11], [8, -12], [14, 2], [4, 12]]), c, '#54448c', '#c4b0ea', 3.5, 5); };
const feather = g => { C(g, blob([[-16, 2], [-4, -7], [15, -5], [6, 4], [-6, 6]], .8), WHITE, '#cdbbe8', null, 2.5, 3); L(g, [[-15, 2], [12, -4]], '#8f7cc0', 1.4); };
const linkBit = g => { S(g, oval(0, 0, 8, 12), INK, 10); S(g, oval(0, 0, 8, 12), '#8a78c4', 4.5); };
const zap = g => { C(g, poly([[-3, -15], [9, -15], [2, -3], [10, -3], [-7, 16], [-2, 2], [-10, 2]]), YL, '#ff8a2a', null, 2.5, 3); };
const tent = g => { limb(g, [[-13, 8], [2, -12], [12, 9]], 5, MGL, INK, 2.5); };
const gel = g => { C(g, svg('M-13 7 C-13 -13 13 -13 13 7 Q6 1 0 7 Q-6 1 -13 7 Z'), MG, MGD, MGL, 3, 4); };
const hookBit = g => { put(g, hookS(), 6, -16, .2, .7); };
const simitBit = g => { g.lineCap = 'round'; S(g, svg('M-9 5 Q-6 -9 10 -5'), INK, 11); S(g, svg('M-9 5 Q-6 -9 10 -5'), '#f0983a', 6); };
const fishBit = g => { C(g, svg('M-13 0 C-5 -10 5 -9 10 0 L16 -7 L15 7 L10 0 C5 9 -5 10 -13 0 Z'), '#9fd8f4', '#5a8cc8', null, 2.8, 4); F(g, oval(-6, -2, 2), INK); };
const PIECES = {
  samandira: [g => plate(g, DR, DR), g => plate(g, WHITE, DR), splat, g => { C(g, poly([[-8, 9], [0, -13], [8, 9]]), '#f4f0ff', '#b9a8e0', null, 3, 3); }, drop, g => plate(g, DR, WHITE), g => { glow(g, 0, 0, 18, '#ffe14a', .8); C(g, rr(-8, -9, 16, 18, 6), YL, '#ff9a1f', null, 3, 4); }, splat],
  kayalik: [stone('#9480c4'), stone('#7a68b0'), g => { claw(g, 0, 10, .8, 4); }, stone('#9480c4'), g => plate(g, WHITE, DR), splat, stone('#7a68b0'), drop],
  olta: [hookBit, g => { put(g, bellS(), 0, -16); }, fishBit, hookBit, drop, g => plate(g, YL, DR), fishBit, splat],
  zincir: [linkBit, g => plate(g, YL, DR), linkBit, stone('#6a58a8'), splat, linkBit, drop, stone('#6a58a8')],
  denizanasi: [gel, zap, tent, drop, gel, zap, tent, splat],
  marti: [feather, feather, simitBit, feather, feather, g => simitR(g, 0, 0, 10), feather, feather],
  dalga: [splat, drop, splat, fishBit, drop, splat, drop, drop],
  yunus: [drop, splat, g => plate(g, WY, DR), drop, fishBit, splat, g => plate(g, DR, WY), drop]
};
const piece = (kind, i) => sprite(`vapur-db-${kind}-${i}`, 60, 56, 30, 28, PIECES[kind][i]);
/** d = {kind, i 0..7, x, y, rot, k: ömür 0..1} */
export function drawDebris(g, d) {
  if (!PIECES[d.kind]) return;
  put(g, piece(d.kind, (d.i | 0) % 8), d.x, d.y, d.rot || 0, 1, 1, clamp((1 - (d.k || 0)) * 3, 0, 1));
}

export function bakeHaz() {
  buoyS(); rockS(); hookS(); bellS(); sardineS(); plankS(); anchorS(); linkS(0); linkS(1); waveS(); collarS(90); collarS(160); collarS(250);
  for (let f = 0; f < 4; f++) { jellyS(f); martiS(f); dolphinS(f); } miniS(0); miniS(1);
  for (const k of Object.keys(PIECES)) for (let i = 0; i < 8; i++) piece(k, i);
}

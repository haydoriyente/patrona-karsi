// Boğaz arka planı: gökyüzü, uzak kıyı ve köprü, saray / Kız Kulesi / yalılar / rıhtım, katmanlı deniz.
import { PAL, sprite, put, rr, oval, poly, blob, lin, glow, clamp, hash, dropSprites } from '../gfx.js';
import { TAU, CORAL, CORALD, WHITE, F, S, R, L, svg, mod, foam } from './vapur-kit.js';

export const defGround = (px, t) => 470 + Math.sin(px * .006 + t * 1.7) * 22 + Math.sin(px * .013 - t * 1.1) * 10;
const haze = (g, c, x, y, w, h) => { g.save(); g.globalCompositeOperation = 'source-atop'; R(g, x, y, w, h, c); g.restore(); };

/* ================= Gökyüzü ================= */
const sky = W => sprite('vapur-sky' + W, W, 320, 0, 0, g => {
  const l = g.createLinearGradient(0, 0, 0, 305);
  [[0, '#1f8fe0'], [.34, '#45bdea'], [.62, '#93e2ea'], [.82, '#d6f6e6'], [1, '#fff0cf']].forEach(s => l.addColorStop(...s));
  R(g, 0, 0, W, 320, l);
  const sx = W * .2, sy = 122;
  g.save(); g.translate(sx, sy);
  for (let i = 0; i < 14; i++) { g.rotate(TAU / 14); F(g, poly([[0, 0], [1500, -75], [1500, 75]]), 'rgba(255,250,220,.065)'); }
  g.restore();
  glow(g, sx, sy, 230, '#fff3bd', .8); glow(g, sx, sy, 95, '#ffffff', .9);
  F(g, oval(sx, sy, 38), '#fffdf0'); S(g, oval(sx, sy, 47), 'rgba(255,248,200,.6)', 3);
  // ince yüksek bulutlar
  for (let i = 0; i < 9; i++) {
    const x = hash(i + 4) * W, y = 26 + hash(i + 9) * 130, w = 60 + hash(i) * 110;
    F(g, blob([[x, y], [x + w * .4, y - 4], [x + w, y - 1], [x + w * .55, y + 3]], .8), 'rgba(255,255,255,.38)');
    R(g, x + w * .3, y + 7, w * .5, 1.6, 'rgba(255,255,255,.3)', 1);
  }
}, .75);

const cloud = v => sprite('vapur-cloud' + v, 280, 130, 140, 100, g => {
  const puffs = [[[-74, -4, 26], [-40, -28, 38], [6, -44, 46], [50, -22, 36], [86, -4, 22]], [[-76, -2, 22], [-38, -18, 30], [4, -24, 32], [42, -36, 36], [78, -8, 24]], [[-46, -6, 24], [-8, -30, 36], [34, -12, 28]]][v];
  const p = new Path2D();
  puffs.forEach(([x, y, r]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); });
  p.roundRect(puffs[0][0] - 28, -10, puffs.at(-1)[0] - puffs[0][0] + 56, 30, 15);
  g.save(); g.clip(p);
  R(g, -140, -100, 280, 130, lin(g, 0, -80, 0, 22, ['#ffffff', '#f2fbff', '#a9daf0']));
  puffs.forEach(([x, y, r]) => { F(g, oval(x + r * .12, y + r * .34, r * .86, r * .6), 'rgba(140,190,235,.2)'); F(g, oval(x - r * .14, y - r * .18, r * .76, r * .68), 'rgba(255,255,255,.95)'); F(g, oval(x - r * .34, y - r * .42, r * .3, r * .22), '#fff8e0'); });
  R(g, -140, 12, 280, 20, 'rgba(120,170,230,.28)');
  g.restore();
});

/* ================= Uzak kıyı ve köprü ================= */
export const FAR_W = 1800;
function farDraw(g) {
  F(g, blob([[-80, 320], [-30, 270], [120, 246], [300, 268], [470, 262], [640, 284], [900, 290], [1120, 262], [1330, 240], [1520, 264], [1680, 254], [1760, 272], [1880, 320]], .9), '#8fc9df');
  F(g, blob([[-90, 320], [40, 282], [200, 276], [360, 296], [560, 292], [1200, 300], [1380, 270], [1560, 290], [1700, 280], [1880, 320]], .9), '#7cbbd4');
  // asma köprü (çok uzakta)
  const tw = [600, 930], c = '#6a9cc4';
  S(g, svg(`M470 268 Q540 258 ${tw[0]} 196 Q765 318 ${tw[1]} 196 Q990 258 1070 268`), c, 2.2);
  for (let x = tw[0] + 13; x < tw[1]; x += 13) { const k = (x - tw[0]) / 330; L(g, [[x, 196 + 244 * k * (1 - k)], [x, 270]], 'rgba(106,156,196,.75)', .9); }
  tw.forEach(x => { [-7, 3].forEach(d => R(g, x + d, 192, 4, 100, c)); R(g, x - 8, 192, 16, 4, c); R(g, x - 7, 226, 14, 3, c); R(g, x - 7, 194, 1.4, 90, '#d9f4f2'); });
  R(g, 470, 269, 600, 5, c); R(g, 470, 269, 600, 1.5, '#e8fbf4');
  // küçük binalar, camiler, ağaçlar
  for (let i = 0; i < 230; i++) {
    let x = hash(i + 3) * FAR_W; if (x > 560 && x < 1100) x = (x + 620) % FAR_W;
    const w = 5 + hash(i + 7) * 9, h = 5 + hash(i + 8) * 11, y = 296 - hash(i + 50) * 20;
    R(g, x, y - h, w, h + 4, ['#e8f3ee', '#cfe6ea', '#f6ddd0', '#bcd9e8', '#f4efd8'][i % 5]);
    F(g, poly([[x - 1, y - h], [x + w / 2, y - h - 4], [x + w + 1, y - h]]), i % 3 ? '#e8a4a0' : '#8fb4cc');
    R(g, x + 1.5, y - h + 2.5, 1.6, 2.4, '#7aa6c4');
  }
  [[190, 278, 1], [1270, 266, .8], [1640, 282, .65]].forEach(([x, y, s]) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    const m = '#86b4d0';
    [-48, 48].forEach(d => { R(g, d - 2, -62, 4, 70, m); F(g, poly([[d - 3, -62], [d, -78], [d + 3, -62]]), '#6796b8'); R(g, d - 4, -44, 8, 2.4, m); });
    R(g, -36, -14, 72, 24, '#b6d8e2'); [[-24, -13, 13], [24, -13, 13], [0, -18, 24]].forEach(([a, b, r]) => { F(g, svg(`M${a - r} ${b} C${a - r} ${b - r * 1.2} ${a + r} ${b - r * 1.2} ${a + r} ${b} Z`), '#9cc6da'); R(g, a - .6, b - r - 4, 1.2, 8, '#6796b8'); });
    for (let i = 0; i < 6; i++) R(g, -30 + i * 11, -8, 3.4, 7, '#7aa6c4');
    g.restore();
  });
  for (let i = 0; i < 90; i++) { const x = hash(i + 90) * FAR_W, r = 3 + hash(i) * 6; F(g, oval(x, 297 - r * .5, r, r * .8), i % 2 ? '#74b4bc' : '#86c2c2'); }
  R(g, -10, 296, FAR_W + 20, 8, '#8cc4cc');
  haze(g, 'rgba(230,250,235,.22)', -90, 0, FAR_W + 180, 330);
}
const far = () => sprite('vapur-far', FAR_W, 160, 0, -170, farDraw, .8); // 170..330 arası

/* ================= Orta kıyı yapıları (taban y=0) ================= */
const mid = (key, w, h, draw) => sprite('vapur-' + key, w, h + 56, 0, h, g => {
  draw(g);
  haze(g, 'rgba(190,240,236,.17)', -10, -h, w + 20, h + 4);
  // suya yansıma çizgileri
  g.save(); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < w / 4.5; i++) { const x = 8 + hash(i + w) * (w - 40), y = 3 + hash(i * 3 + 1) * 34; R(g, x, y, 6 + hash(i) * 22, 1.8, ['rgba(255,255,255,.5)', 'rgba(255,150,130,.3)', 'rgba(60,110,160,.22)', 'rgba(255,236,190,.45)'][i % 4], 1); }
  g.restore();
});
const win = (g, x, y, w, h, c = '#5d7fb0', arch) => { F(g, rr(x - 1, y - 1, w + 2, h + 2, arch ? [w, w, 1, 1] : 1), WHITE); F(g, rr(x, y, w, h, arch ? [w / 2, w / 2, 0, 0] : .5), c); R(g, x, y, w * .4, h * .5, 'rgba(255,255,255,.45)'); R(g, x + w / 2 - .4, y, .8, h, 'rgba(255,255,255,.7)'); };
function cypress(g, x, y, h, c = '#3f8f86') {
  F(g, blob([[x, y], [x - h * .15, y - h * .32], [x, y - h], [x + h * .15, y - h * .32]], .8), c);
  F(g, blob([[x - 2, y - 4], [x - h * .11, y - h * .34], [x - 1, y - h * .88], [x, y - h * .4]], .8), '#6fb89c');
}
function tree(g, x, y, r, i) {
  F(g, oval(x, y - r, r, r * .9), i % 2 ? '#4f9f8a' : '#5fae8c'); F(g, oval(x - r * .25, y - r * 1.25, r * .65, r * .55), '#86c99a'); F(g, oval(x - r * .4, y - r * 1.45, r * .26, r * .2), '#c2e8a8');
}
function cone(g, x, y, w, h, c = '#5f7fae') { F(g, poly([[x - w / 2, y], [x, y - h], [x + w / 2, y]]), c); F(g, poly([[x - w / 2, y], [x, y - h], [x - w * .12, y]]), '#8fb0d0'); L(g, [[x, y - h], [x, y - h - 8]], c, 1.2); F(g, oval(x, y - h - 5, 1.8), '#ffd870'); }
function dome(g, x, y, r, c = '#8fbccc') { F(g, svg(`M${x - r} ${y} C${x - r} ${y - r * 1.15} ${x + r} ${y - r * 1.15} ${x + r} ${y} Z`), c); F(g, svg(`M${x - r * .85} ${y - 1} C${x - r * .8} ${y - r * .75} ${x - r * .4} ${y - r * .9} ${x} ${y - r * .86} C${x - r * .5} ${y - r * .55} ${x - r * .55} ${y - r * .3} ${x - r * .55} ${y - 1} Z`), '#cfe8e8'); L(g, [[x, y - r * .84], [x, y - r * .84 - 7]], '#5f7fae', 1.2); F(g, oval(x, y - r * .84 - 6, 1.6), '#ffd870'); }

// Topkapı benzeri saray burnu
const palace = () => mid('palace', 620, 170, g => {
  F(g, blob([[0, 6], [34, -34], [130, -66], [300, -76], [470, -62], [570, -34], [620, 6]], .8), '#77bea0');
  for (let i = 0; i < 46; i++) { const x = 30 + hash(i + 11) * 560; tree(g, x, -6 - hash(i) * 30, 8 + hash(i + 2) * 7, i); }
  // surlar
  R(g, 46, -24, 520, 26, '#e9d3bc'); R(g, 46, -24, 520, 4, '#fff0d8'); for (let x = 48; x < 562; x += 11) R(g, x, -30, 6, 7, '#e9d3bc');
  for (let x = 62; x < 560; x += 25) { F(g, rr(x, -15, 8, 17, [4, 4, 0, 0]), '#b794a4'); R(g, x + 12, -18, 1, 20, 'rgba(120,90,140,.25)'); }
  [50, 210, 420, 556].forEach(x => { R(g, x - 13, -44, 26, 46, '#f2ddc4'); R(g, x + 3, -44, 10, 46, '#d6bcb4'); cone(g, x, -44, 32, 20, '#c8707c'); win(g, x - 3, -36, 6, 10, '#8a78a0', true); });
  // köşkler ve mutfak bacaları
  R(g, 100, -96, 112, 30, '#f8ecd8'); R(g, 96, -101, 120, 7, '#8fb0c8'); for (let i = 0; i < 8; i++) win(g, 106 + i * 13, -88, 7, 14, '#6f8ab4', true);
  [120, 156, 192].forEach(x => dome(g, x, -101, 15));
  for (let i = 0; i < 9; i++) { const x = 232 + i * 15; R(g, x, -108 + (i % 2) * 2, 7, 34, '#f4e2cc'); R(g, x + 4, -108, 3, 34, '#d2b8b4'); cone(g, x + 3.5, -108 + (i % 2) * 2, 11, 12, '#6f8fb4'); }
  R(g, 224, -82, 150, 18, '#ead8c4'); R(g, 224, -84, 150, 4, '#fff2dc');
  // Adalet Kulesi
  R(g, 388, -148, 30, 84, '#f6e8d4'); R(g, 406, -148, 12, 84, '#d4bcbc'); R(g, 383, -152, 40, 7, '#fff4e0'); R(g, 391, -172, 24, 20, '#f6e8d4');
  for (let i = 0; i < 3; i++) win(g, 393 + i * 8, -168, 4.5, 12, '#6f8ab4', true); R(g, 385, -154, 36, 3, '#c9a9b4');
  cone(g, 403, -172, 34, 34); [-136, -114, -92].forEach(y => win(g, 399, y, 8, 12, '#8a78a0', true));
  R(g, 432, -94, 100, 34, '#f8ecd8'); R(g, 428, -99, 108, 7, '#c8808c'); for (let i = 0; i < 7; i++) win(g, 438 + i * 13.5, -86, 7, 15, '#6f8ab4', true); dome(g, 458, -99, 17); dome(g, 505, -99, 13);
  [78, 90, 540, 368, 380].forEach((x, i) => cypress(g, x, -40 - (i > 2 ? 22 : 0), 40 + i * 5));
  R(g, 0, -2, 620, 8, '#cfdcd8'); for (let x = 6; x < 610; x += 19) F(g, oval(x + hash(x) * 8, 2, 9, 4.5), x % 2 ? '#b8ccd0' : '#dce8e0');
});

// Kız Kulesi ve adacığı
const maiden = () => mid('maiden', 190, 160, g => {
  F(g, blob([[8, 4], [30, -12], [78, -18], [140, -14], [184, 4]], .8), '#d8cfc4');
  for (let i = 0; i < 24; i++) F(g, oval(14 + i * 7.2 + hash(i) * 4, -1 - hash(i + 3) * 7, 7, 4.6), i % 2 ? '#bcb4bc' : '#e8dfd2');
  R(g, 40, -46, 112, 34, '#fbf2e2'); R(g, 130, -46, 22, 34, '#dcc8c4'); R(g, 36, -52, 120, 8, CORAL, 2); R(g, 36, -52, 120, 2.5, '#ffc0b0');
  for (let i = 0; i < 8; i++) win(g, 46 + i * 13, -38, 7, 14, '#6f8ab4', true);
  R(g, 76, -108, 38, 58, '#fbf2e2'); R(g, 100, -108, 14, 58, '#dcc8c4');
  [-98, -76].forEach(y => { win(g, 83, y, 7, 13, '#6f8ab4', true); win(g, 99, y, 7, 13, '#6f8ab4', true); });
  R(g, 68, -115, 54, 8, '#fff6e8', 2); for (let x = 70; x < 121; x += 6) R(g, x, -123, 1.6, 9, '#c8a8ac'); R(g, 68, -124, 54, 2, '#fff6e8');
  R(g, 80, -134, 30, 20, '#f4e6d4'); for (let i = 0; i < 3; i++) win(g, 84 + i * 8.6, -130, 4.6, 10, '#ffd98a', true);
  F(g, svg('M76 -134 C78 -152 92 -154 95 -166 C98 -154 112 -152 114 -134 Z'), '#7ba8b8'); F(g, svg('M79 -135 C82 -148 90 -153 94 -162 C91 -150 88 -146 88 -135 Z'), '#c0e0e0');
  L(g, [[95, -166], [95, -190]], '#5f7fae', 1.6); F(g, poly([[96, -189], [118, -184], [96, -179]]), '#ff5a5a'); F(g, oval(95, -168, 2.4), '#ffd870');
  cypress(g, 160, -14, 30); tree(g, 30, -10, 9, 1);
});

// ahşap yalılar ve arkalarındaki tepe
const yali = (x, w, h, wall, roof, shade) => g => {
  R(g, x, -h, w, h, wall); R(g, x + w - 9, -h, 9, h, shade);
  F(g, poly([[x - 7, -h], [x + 10, -h - 17], [x + w - 10, -h - 17], [x + w + 7, -h]]), roof); R(g, x - 7, -h - 2, w + 14, 4, '#fff6e6'); R(g, x + 10, -h - 17, w - 20, 2.4, '#ffc8b4');
  F(g, poly([[x + w * .32, -h], [x + w / 2, -h - 27], [x + w * .68, -h]]), roof); F(g, oval(x + w / 2, -h - 10, 4), WHITE); F(g, oval(x + w / 2, -h - 10, 2.6), '#6f8ab4');
  const n = Math.floor((w - 8) / 15), gap = (w - n * 8) / (n + 1);
  for (let row = 0; row < 2; row++) for (let i = 0; i < n; i++) win(g, x + gap + i * (8 + gap), -h + 9 + row * 24, 8, 15, (i + row) % 4 ? '#6f8ab4' : '#ffd98a');
  for (let k = x + 4; k < x + w - 9; k += 6) R(g, k, -h + 2, .9, h - 4, 'rgba(120,80,130,.13)');
  // cumba ve destekleri
  R(g, x + w * .3, -h + 4, w * .4, 28, wall); R(g, x + w * .3 - 3, -h + 30, w * .4 + 6, 4, '#fff6e6'); [0, 1].forEach(i => win(g, x + w * .36 + i * w * .16, -h + 9, w * .1, 17));
  L(g, [[x + w * .32, -h + 34], [x + w * .36, -h + 44]], '#c8a0a8', 2); L(g, [[x + w * .68, -h + 34], [x + w * .64, -h + 44]], '#c8a0a8', 2);
  // kayıkhane
  F(g, svg(`M${x + 12} 2 v-7 q10 -12 20 0 v7 Z`), '#5a6ca0'); R(g, x - 4, -1, w + 8, 6, '#d8ccc8'); R(g, x - 4, -1, w + 8, 1.6, '#fff4e4');
};
const yalis = () => mid('yali', 520, 170, g => {
  F(g, blob([[0, 4], [40, -60], [150, -96], [270, -74], [390, -112], [480, -72], [520, 4]], .9), '#86c8a8');
  for (let i = 0; i < 80; i++) { const x = 30 + hash(i + 70) * 460; tree(g, x, -20 - hash(i + 5) * 58 * Math.sin(x / 520 * Math.PI), 8 + hash(i) * 7, i); }
  [86, 96, 250, 440, 452, 462].forEach((x, i) => cypress(g, x, -48 - i % 3 * 8, 34 + i % 3 * 9));
  // tepede cami
  R(g, 348, -108, 52, 22, '#f4eee0'); dome(g, 374, -108, 22); [338, 410].forEach(x => { R(g, x - 2, -150, 4, 62, '#f4eee0'); cone(g, x, -150, 8, 14); R(g, x - 4, -134, 8, 2.6, '#c8b8c0'); });
  yali(22, 112, 58, '#ff9c86', '#c8566c', '#e8707c')(g);
  yali(146, 84, 68, '#fff0d0', '#d8766c', '#e8ccb8')(g);
  yali(244, 126, 54, '#9fd4c4', '#c8606c', '#78b4b0')(g);
  yali(386, 96, 62, '#f8d078', '#b85a74', '#e0a868')(g);
  [138, 236, 378, 494].forEach((x, i) => { tree(g, x, -2, 11, i); });
  R(g, 0, 0, 520, 5, '#c8d4d4');
});

// balıkçı rıhtımı
const quay = () => mid('quay', 440, 150, g => {
  [[30, 70, '#e8d4e4'], [98, 92, '#cfe4e8'], [170, 60, '#f6dcc8'], [244, 84, '#f4ecd4'], [330, 66, '#d4dcf0']].forEach(([x, h, c], i) => {
    R(g, x, -h - 30, 62, h, c); R(g, x + 52, -h - 30, 10, h, 'rgba(90,100,170,.18)'); F(g, poly([[x - 4, -h - 30], [x + 31, -h - 50], [x + 66, -h - 30]]), i % 2 ? '#d8908c' : '#8fb0c8');
    for (let r = 0; r < Math.floor(h / 22); r++) for (let k = 0; k < 4; k++) win(g, x + 6 + k * 14, -h - 23 + r * 20, 6, 10, '#7a98bc');
  });
  R(g, 4, -30, 432, 34, '#dccfc4'); R(g, 4, -30, 432, 5, '#fff2e0'); for (let r = 0; r < 3; r++) for (let x = 6 + r % 2 * 14; x < 420; x += 28) R(g, x, -22 + r * 8, 25, 6, 'rgba(140,110,150,.16)', 2);
  [40, 150, 290, 400].forEach((x, i) => { // bağlama halatı lastikleri
    S(g, oval(x + 20, -10, 6, 8), '#5a5a88', 4);
    R(g, x, -76, 3, 48, '#5f6ca0'); F(g, oval(x + 1.5, -78, 5), '#fff0b0');
  });
  // oltalı balıkçılar
  [[70, CORAL], [116, '#4a86c8'], [196, '#f0b84c'], [238, '#7a6cc0'], [340, '#58a890'], [376, CORAL]].forEach(([x, c], i) => {
    R(g, x - 5, -40, 3.6, 11, '#56608c'); R(g, x + 1, -40, 3.6, 11, '#56608c');
    F(g, blob([[x - 8, -39], [x - 5, -56], [x + 6, -56], [x + 8, -39]], .5), c); F(g, oval(x, -62, 6), PAL.skin);
    F(g, svg(`M${x - 7} -64 q7 -9 14 0 h3 v2 h-17 z`), i % 2 ? '#fff6e6' : '#56608c');
    L(g, [[x + 4, -50], [x + 24, -68], [x + 44, -76]], '#6a5a80', 1.4); L(g, [[x + 44, -76], [x + 46, 6]], 'rgba(90,110,160,.55)', .8);
    if (i % 3 === 0) { R(g, x - 20, -40, 10, 10, '#8fd0dc', 2); F(g, oval(x - 16, -41, 3, 2), '#b8d8f0'); }
  });
  // simit arabası ve martı
  R(g, 270, -52, 34, 18, CORAL, 3); F(g, poly([[264, -60], [310, -60], [304, -68], [270, -68]]), '#fff0e0'); [276, 286, 296].forEach(x => S(g, oval(x, -45, 3.4), '#f0b060', 2.4)); [276, 298].forEach(x => S(g, oval(x, -32, 4), '#56608c', 2));
  F(g, oval(424, -34, 7, 4), WHITE); F(g, oval(429, -39, 3.4), WHITE); F(g, poly([[431, -40], [437, -38], [431, -37]]), '#ffa040');
});

const lighthouse = () => mid('light', 380, 150, g => {
  F(g, blob([[0, 4], [50, -48], [150, -74], [260, -44], [330, -16], [380, 4]], .9), '#80c4a4');
  for (let i = 0; i < 26; i++) { const x = 30 + hash(i + 170) * 250; tree(g, x, -10 - hash(i + 7) * 40 * Math.sin(x / 380 * Math.PI), 8 + hash(i) * 6, i); }
  for (let i = 0; i < 16; i++) { const x = 36 + i * 17 + hash(i) * 8, y = -8 - hash(i + 2) * 22, c = ['#ffb4a0', '#fff0d0', '#a8d8d0', '#f8d488', '#c8c4ee'][i % 5]; R(g, x, y - 16, 15, 18, c); F(g, poly([[x - 2, y - 16], [x + 7.5, y - 24], [x + 17, y - 16]]), '#c86c74'); win(g, x + 4, y - 11, 6, 7, '#7a98bc'); }
  F(g, blob([[268, 4], [296, -16], [340, -14], [368, 4]], .7), '#c4bcc4');
  F(g, poly([[304, -12], [310, -112], [330, -112], [336, -12]]), '#fffaf0'); F(g, poly([[323, -12], [323, -112], [330, -112], [336, -12]]), '#dcd0d8');
  [-86, -52].forEach(y => F(g, poly([[307.5, y + 12], [308.6, y - 4], [331.4, y - 4], [332.5, y + 12]]), CORAL));
  R(g, 303, -118, 34, 7, '#56608c', 2); R(g, 311, -134, 18, 16, '#ffe9a0'); R(g, 319, -134, 2, 16, '#56608c'); cone(g, 320, -134, 26, 14, CORALD);
});

/* Orta katman dizilimi: [çizim, x] */
const MID_W = 2900, MID = [[palace, 0, 620], [maiden, 800, 190], [yalis, 1140, 520], [quay, 1800, 440], [lighthouse, 2420, 380]];

/* ================= Tekneler ================= */
const tanker = () => sprite('vapur-tanker', 230, 60, 115, 46, g => {
  F(g, poly([[-108, -12], [102, -12], [90, 8], [-96, 8]]), '#5b7fae'); R(g, -96, 1, 186, 7, '#d8707c'); R(g, -108, -13, 210, 2.6, '#cfe8f0');
  for (let i = 0; i < 6; i++) { F(g, rr(-60 + i * 22, -19, 18, 8, 3), '#7ea4c4'); R(g, -59 + i * 22, -18, 16, 2, '#b8d8e4'); }
  R(g, -100, -34, 30, 22, '#f2f8f4'); R(g, -96, -42, 20, 9, '#f2f8f4'); for (let i = 0; i < 4; i++) R(g, -97 + i * 7, -30, 4, 4, '#5b7fae'); R(g, -88, -54, 8, 13, '#d8707c'); L(g, [[80, -12], [80, -34]], '#5b7fae', 1.6); L(g, [[20, -20], [20, -30], [50, -30]], '#5b7fae', 1.2);
});
const ferry = () => sprite('vapur-ferry', 190, 90, 95, 72, g => {
  F(g, svg('M-86 -16 L84 -16 Q82 2 66 9 L-74 9 Q-86 0 -86 -16 Z'), '#4a5a98'); R(g, -83, -6, 165, 4, CORAL); R(g, -88, -19, 175, 4, WHITE);
  R(g, -70, -35, 132, 17, '#fff6e4', 3); for (let i = 0; i < 13; i++) R(g, -65 + i * 9.6, -31, 5.6, 9, '#6680b4', 1.5);
  R(g, -74, -38, 140, 4, '#f4c860'); R(g, -52, -52, 96, 14, '#fff6e4', 3); for (let i = 0; i < 10; i++) R(g, -48 + i * 9.2, -49, 4.6, 7, '#6680b4', 1);
  R(g, -56, -55, 104, 3.6, WHITE); R(g, -12, -72, 17, 18, '#f4c860', 2); R(g, -12, -72, 17, 6, '#38406c'); R(g, -12, -62, 17, 2.4, CORAL);
  L(g, [[34, -55], [34, -70]], '#4a5a98', 1.4); F(g, poly([[35, -70], [46, -67], [35, -64]]), '#ff5a5a');
  for (let i = 0; i < 9; i++) F(g, oval(-60 + i * 13 + hash(i) * 5, -20, 2.2, 3), ['#e8707c', '#58a890', '#7a6cc0'][i % 3]);
});
const smoke = () => sprite('vapur-smoke', 50, 50, 25, 25, g => { [[0, 0, 15], [-9, 4, 10], [10, 3, 11], [2, -8, 10]].forEach(([x, y, r]) => F(g, oval(x, y, r), '#d4e2f0')); [[-3, -4, 10], [7, -3, 7]].forEach(([x, y, r]) => F(g, oval(x, y, r), '#fbffff')); });
const sail = v => sprite('vapur-sail' + v, 90, 110, 45, 96, g => {
  L(g, [[0, -4], [0, -86]], '#7a6a94', 2.4);
  const c = [CORAL, WHITE, '#ffd25c'][v];
  F(g, svg('M2 -84 Q34 -50 34 -14 L2 -14 Z'), c); F(g, svg('M2 -84 Q18 -50 17 -14 L2 -14 Z'), 'rgba(255,255,255,.4)'); R(g, 2, -44, 27, 5, v === 1 ? CORAL : WHITE);
  F(g, svg('M-2 -72 Q-24 -46 -30 -14 L-2 -14 Z'), '#fffaf0'); F(g, svg('M-2 -72 Q-10 -44 -12 -14 L-2 -14 Z'), '#cfe4f4');
  F(g, poly([[-32, -10], [34, -10], [24, 2], [-22, 2]]), ['#4a6ab0', CORALD, '#3f8f98'][v]); R(g, -32, -11, 66, 2.6, WHITE);
  F(g, oval(-14, -16, 3.4), PAL.skin); R(g, -17, -14, 7, 6, '#4a6ab0', 2);
});
const caique = () => sprite('vapur-caique', 100, 50, 50, 36, g => {
  F(g, svg('M-40 -10 Q0 0 44 -14 Q36 6 16 8 L-22 8 Q-36 4 -40 -10 Z'), CORAL); F(g, svg('M-40 -10 Q0 0 44 -14 L42 -10 Q0 5 -37 -6 Z'), WHITE);
  F(g, blob([[-8, -8], [-6, -24], [5, -24], [8, -7]], .5), '#4a6ab0'); F(g, oval(0, -29, 5.4), PAL.skin); R(g, -6, -36, 12, 4, '#f4c860', 2);
  L(g, [[4, -18], [26, -30], [38, -28]], '#7a6a94', 1.4);
});
const dolphinFar = () => sprite('vapur-dolf', 60, 36, 30, 18, g => {
  F(g, svg('M-24 8 C-14 -12 10 -14 24 -1 L30 2 L22 4 C10 -1 -6 -1 -18 10 L-26 16 L-22 8 L-30 6 Z'), '#4f7fb8');
  F(g, poly([[-4, -8], [-6, -17], [6, -9]]), '#4f7fb8'); F(g, svg('M-16 6 C-6 -2 10 -2 22 4 C10 -1 -6 0 -18 10 Z'), '#cfe8f8'); F(g, oval(17, -2, 1.6), '#1d2a5c');
});

/* ================= Deniz katmanları (dikişsiz karo) ================= */
const SW = 640;
const SEAS = [
  { y: 385, amp: 3.6, n: 9, top: '#62d6da', bot: '#1f9fc0', crest: 'rgba(255,255,255,.85)', dark: 'rgba(30,120,170,.28)', lw: 2, par: .18, sp: 9 },
  { y: 424, amp: 7, n: 6, top: '#2fc4ce', bot: '#0f6fa6', crest: 'rgba(244,255,255,.82)', dark: 'rgba(14,86,140,.38)', lw: 3.4, par: .42, sp: 17 }
];
const seaTile = i => {
  const s = SEAS[i], h = 540 - s.y + 24;
  return sprite('vapur-sea' + i, SW + 2, h, 0, 26, g => {
    const P = SW / s.n;
    // sivri sırtlı dalga; her sırtın boyu farklı
    const big = k => .65 + hash(mod(k, s.n) + i * 13) * .75;
    const yAt = x => { const u = x / P - Math.floor(x / P), m = Math.pow(1 - Math.abs(Math.cos(u * Math.PI)), 1.5); return s.amp - 2 * s.amp * m * big(Math.floor(x / P)); };
    const path = (a, b) => { const q = new Path2D(); q.moveTo(a, yAt(a)); for (let x = a + 3; x <= b; x += 3) q.lineTo(x, yAt(x)); return q; };
    const p = path(0, SW + 2); p.lineTo(SW + 2, h); p.lineTo(0, h); p.closePath();
    F(g, p, lin(g, 0, -s.amp * 2, 0, h - 26, [s.top, s.bot]));
    g.save(); g.clip(p);
    // sırtın güneş yüzü açık, altı koyu kıvrım
    for (let k = -1; k <= s.n; k++) {
      const x = k * P + P / 2, top = yAt(x), a = s.amp;
      F(g, svg(`M${x - P * .32} ${a} Q${x - P * .06} ${a * .1} ${x} ${top} Q${x - P * .02} ${a * 1.2} ${x - P * .32} ${a} Z`), 'rgba(180,255,238,.55)');
      F(g, svg(`M${x} ${top} Q${x + P * .09} ${a * 1.3} ${x + P * .42} ${a * 1.5} Q${x + P * .14} ${a * 2.9} ${x - P * .05} ${a * 1.9} Q${x + P * .04} ${a * .6} ${x} ${top} Z`), s.dark);
    }
    for (let k = 0; k < 75; k++) {
      const x = hash(k + i * 31) * (SW - 40) + 6, y = s.amp * 2.4 + Math.pow(hash(k * 7 + i), 1.3) * 62, w = 8 + hash(k) * 26;
      S(g, svg(`M${x} ${y} q${w / 2} ${-2 - i * 1.5} ${w} 0`), k % 4 === 0 ? s.dark : k % 4 === 1 ? 'rgba(255,255,255,.5)' : 'rgba(160,250,236,.4)', 1.2 + i * .5);
    }
    g.restore();
    // kıvrılan köpük tepeler
    for (let k = -1; k <= s.n; k++) {
      const x = k * P + P / 2, m = mod(k, s.n), y = yAt(x), z = big(k) * (1 + i * .7);
      S(g, path(x - P * (.14 + hash(m + 3) * .14), x + P * .05), s.crest, s.lw);
      if (big(k) < .85) continue;
      F(g, svg(`M${x - 11 * z} ${y + 3 * z} Q${x - 2 * z} ${y - 4 * z} ${x + 6 * z} ${y - 1 * z} Q${x + 10 * z} ${y + 2 * z} ${x + 7 * z} ${y + 5 * z} Q${x + 6 * z} ${y + 1.5 * z} ${x + 1 * z} ${y + 2 * z} Q${x - 4 * z} ${y + 4 * z} ${x - 11 * z} ${y + 3 * z} Z`), s.crest);
      for (let j = 0; j < 5; j++) F(g, oval(x + (hash(j + m * 9) - .3) * 30 * z, y + 5 * z + hash(j + m) * 7 * z, .8 + hash(j + 2) * 1.4 * z, .7 + i * .4), s.crest);
    }
  });
};

export function bakeBack(W) {
  dropSprites('vapur-sky'); dropSprites('vapur-storm');
  sky(W); storm(W); far(); MID.forEach(m => m[0]()); tanker(); ferry(); smoke(); caique(); dolphinFar(); seaTile(0); seaTile(1);
  for (let i = 0; i < 3; i++) { cloud(i); sail(i); }
  gullFar(0); gullFar(1); rays(); fishS(0); fishS(1); jellyFar(); lace(0); lace(1); lace(2);
}

const gullFar = f => sprite('vapur-gull' + f, 60, 40, 30, 20, g => {
  const u = f ? -5 : 9;
  F(g, blob([[-26, -u], [-12, -5 - u * .4], [0, -2], [12, -5 - u * .4], [26, -u], [12, -u * .3 + 1], [0, 5], [-12, -u * .3 + 1]], .6), '#fffdf6');
  [-1, 1].forEach(d => F(g, poly([[d * 26, -u], [d * 17, -4 - u * .6], [d * 16, -u * .6]]), '#5f7fae'));
  F(g, poly([[-8, 0], [-14, 2], [-8, 3]]), '#ffa040'); F(g, oval(-5, -1, 1), '#2f3d78');
});

function sparkle(g, x, y, r) { g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r * .18, y - r * .2); g.lineTo(x, y - r * .7); g.lineTo(x + r * .18, y - r * .2); g.lineTo(x + r, y); g.lineTo(x + r * .18, y + r * .2); g.lineTo(x, y + r * .7); g.lineTo(x - r * .18, y + r * .2); g.closePath(); g.fill(); }
/** Güneş pırıltısı: güneş sütununda yoğun */
function glitter(g, W, t, y0, y1, n, seed, size) {
  g.fillStyle = '#fffdf0';
  for (let i = 0; i < n; i++) {
    const a = Math.sin(t * (2.6 + hash(i + seed) * 2) + i * 2.3); if (a < .25) continue;
    const k = hash(i + seed + 3), y = y0 + k * (y1 - y0), x = i % 3 ? W * .2 + (hash(i + seed + 9) - .5) * (70 + k * 190) : hash(i + seed + 11) * W;
    sparkle(g, x, y, a * size * (.6 + hash(i)));
  }
}

function boats(g, W, scroll, t) {
  // ufukta tanker
  const tx = mod(1500 - t * 5 - scroll * .03, W + 700) - 200;
  put(g, tanker(), tx, 308, 0, .8);
  R(g, tx + 90, 313, 60, 1.6, 'rgba(255,255,255,.7)'); R(g, tx + 120, 316, 70, 1.4, 'rgba(255,255,255,.45)');
}
/** Uzun dumanlı, köpük izli vapur */
function steamer(g, x, y, s, t, seed) {
  for (let i = 9; i >= 0; i--) {
    const k = (i + (t * 1.4 + seed) % 1) / 10;
    put(g, smoke(), x + (-4 + k * 190) * s, y + (-72 - k * 34 - Math.sin(k * 7 + seed) * 5) * s, 0, (.28 + k * .85) * s, undefined, (1 - k) * .85);
  }
  g.fillStyle = 'rgba(245,255,255,.85)';
  for (let i = 0; i < 9; i++) { const w = (20 - i * 1.6) * s, k = x + (80 + i * 22) * s + Math.sin(t * 5 + i) * 2; g.fillRect(k, y + (4 + i * 1.1) * s, w, 2.2 * s); g.fillRect(k + 8 * s, y + (10 + i * .4) * s, w * .6, 1.6 * s); }
  put(g, ferry(), x, y + Math.sin(t * 2 + seed) * 1.4, Math.sin(t * 1.3 + seed) * .01, s);
}

/** Arka planda ara sıra sıçrayan yunuslar */
function dolphins(g, W, scroll, t) {
  for (let i = 0; i < 3; i++) {
    const per = 7.3 + i * 1.9, n = Math.floor((t + i * 2.6) / per), k = ((t + i * 2.6) % per) / 1.25;
    const x0 = W * (.25 + hash(n * 3 + i) * .7) + i * 26, y0 = 408 + i * 3;
    if (k < 1.25) {
      if (k < 1) put(g, dolphinFar(), x0 - k * 110, y0 - Math.sin(k * Math.PI) * 58, Math.atan(Math.cos(k * Math.PI) * 1.35), -.95, .95);
      g.fillStyle = '#f4ffff';
      [[0, k], [-110, k - 1]].forEach(([dx, q]) => { if (q < 0 || q > .3) return; for (let j = 0; j < 7; j++) { const a = -2.9 + j * .45, r = 6 + q * 80; g.beginPath(); g.arc(x0 + dx + Math.cos(a) * r, y0 + Math.sin(a) * r * .7 + q * q * 90, 2.8 * (1 - q * 3) + .6, 0, TAU); g.fill(); } });
    }
  }
}

function seaLayer(g, W, scroll, t, i) {
  const s = SEAS[i], off = mod(scroll * s.par + t * s.sp, SW), bob = Math.sin(t * 1.5 + i * 2) * (1.5 + i * 1.5);
  for (let x = -off; x < W; x += SW) put(g, seaTile(i), x, s.y + bob);
}

/* ================= Ön deniz: motorun dalga fonksiyonunu birebir izler ================= */
const STEP = 12, YS = new Float32Array(130);
const GRAD = new WeakMap(), FARG = new WeakMap();
const lace = v => sprite('vapur-lace' + v, 150, 34, 75, 8, g => {
  if (v === 2) { [[-44, 4, 3.4], [-8, 3, 2.4], [38, 5, 3]].forEach(([x, y, r]) => { S(g, oval(x, y, r * 1.3, r), 'rgba(255,255,255,.8)', 1.4); }); return; }
  const pts = v ? [[-46, 1, 6], [-36, -1, 8], [-24, 1, 6], [-13, 2, 4], [-3, 2.5, 3], [18, 1, 4.5], [27, 0, 6], [36, 2, 4]] : [[-30, 2, 4], [-20, 0, 6.5], [-8, -1, 8.5], [5, 1, 6.5], [16, 2, 5], [26, 3, 3], [35, 3, 2.2]];
  foam(g, pts, 1.3);
  for (let i = 0; i < 6; i++) { const x = -50 + i * 19 + hash(i + v) * 7, y = 9 + hash(i * 3 + v) * 9; S(g, oval(x, y, 2 + hash(i) * 4, 1.4 + hash(i) * 2), 'rgba(235,255,255,.75)', 1.3); }
  S(g, svg('M-58 9 q14 8 30 2 q12 9 28 1 q16 9 40 -1'), 'rgba(235,255,255,.65)', 1.6);
});
const rays = () => sprite('vapur-ray', 120, 110, 30, 0, g => {
  F(g, poly([[-8, 0], [20, 0], [78, 110], [34, 110]]), lin(g, 0, 0, 0, 100, ['rgba(190,255,240,.34)', 'rgba(190,255,240,0)']));
  F(g, poly([[34, 0], [42, 0], [90, 90], [72, 90]]), lin(g, 0, 0, 0, 90, ['rgba(220,255,240,.3)', 'rgba(220,255,240,0)']));
});
const fishS = v => sprite('vapur-fish' + v, 36, 24, 18, 12, g => {
  const c = v ? '#ffb47c' : '#9fe8f0';
  F(g, svg('M-12 0 C-6 -8 6 -8 13 0 C6 8 -6 8 -12 0 Z'), c); F(g, poly([[9, 0], [17, -7], [15, 0], [17, 7]]), c); F(g, svg('M-9 2 C-2 6 5 5 10 1 C4 3 -3 4 -9 2 Z'), 'rgba(255,255,255,.7)');
  F(g, oval(-6, -1.6, 2), WHITE); F(g, oval(-6.4, -1.6, 1.1), '#1d2a5c'); L(g, [[-1, -4], [0, 4]], 'rgba(20,60,120,.35)', 1);
});
const jellyFar = () => sprite('vapur-jelly', 40, 50, 20, 18, g => {
  F(g, svg('M-13 3 C-13 -17 13 -17 13 3 Q7 0 4 4 Q0 0 -4 4 Q-7 0 -13 3 Z'), 'rgba(200,215,255,.65)'); F(g, oval(-4, -7, 4, 5), 'rgba(255,255,255,.55)');
  [-8, -2, 4, 9].forEach((x, i) => S(g, svg(`M${x} 4 q${i % 2 ? 5 : -5} 8 0 14 q${i % 2 ? -4 : 4} 6 0 10`), 'rgba(200,215,255,.55)', 1.3));
});

function frontSea(g, W, scroll, t, gr) {
  const n = Math.ceil((W + 24) / STEP) + 1;
  for (let i = 0; i < n; i++) YS[i] = gr(i * STEP - 12, t);
  const surf = new Path2D(); surf.moveTo(-12, YS[0]); for (let i = 1; i < n; i++) surf.lineTo(i * STEP - 12, YS[i]);
  const body = new Path2D(surf); body.lineTo(W + 24, 560); body.lineTo(-12, 560); body.closePath();
  let gd = GRAD.get(g); if (!gd) GRAD.set(g, gd = lin(g, 0, 440, 0, 540, ['#3fe0d4', '#14b4c8', '#0d7fb0', '#1a4f94']));
  g.save(); g.lineJoin = g.lineCap = 'round';
  F(g, body, gd);
  g.clip(body);
  // ışık huzmeleri
  const ro = mod(scroll * .7, 260);
  for (let x = -ro, i = 0; x < W + 80; x += 130, i++) put(g, rays(), x + Math.sin(t * .8 + i % 2 * 3) * 14, 446, 0, 1, 1, .8);
  // derin su canlıları (yavaş akar)
  for (let i = Math.floor((scroll * .8 - 100) / 190); i * 190 - scroll * .8 < W + 60; i++) {
    const h = hash(i + 500), x = i * 190 - scroll * .8 + h * 90, gy = gr(clamp(x, 0, W), t);
    if (h < .2) put(g, jellyFar(), x, Math.min(522, gy + 40 + Math.sin(t * 2 + i) * 5), Math.sin(t + i) * .1, 1, 1 + Math.sin(t * 4 + i) * .08, .85);
    else for (let j = 0; j < 2 + (h * 10 | 0) % 3; j++) put(g, fishS(i & 1), x + j * 24 + Math.sin(t * 2 + j) * 5, Math.min(530, gy + 30 + j % 2 * 12 + Math.sin(t * 3 + i + j) * 3 + h * 12), Math.sin(t * 6 + j) * .08, .72 + j % 2 * .18, undefined, .9);
  }
  g.fillStyle = 'rgba(220,255,250,.55)';
  for (let i = 0; i < 26; i++) { const x = mod(hash(i + 40) * 1500 - scroll * .95, W + 40) - 20, k = mod(t * (.35 + hash(i) * .3) + hash(i + 2), 1), y = 538 - k * (538 - gr(x, t) - 14); g.beginPath(); g.arc(x + Math.sin(k * 9 + i) * 3, y, 1 + hash(i + 5) * 2, 0, TAU); g.fill(); }
  // yüzeyin altında açık bant ve dalgalı ışık ağı
  g.translate(0, 9); S(g, surf, 'rgba(150,255,232,.55)', 13); g.translate(0, 11); S(g, surf, 'rgba(12,110,160,.3)', 5); g.translate(0, -20);
  const co = mod(scroll, 62);
  g.strokeStyle = 'rgba(200,255,244,.5)'; g.lineWidth = 2; g.beginPath();
  for (let x = -co, i = 0; x < W + 40; x += 62, i++) {
    const j = Math.floor(scroll / 62) + i, y = gr(x, t) + 27 + hash(j) * 14, w = 16 + hash(j + 1) * 24;
    g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 5 + Math.sin(t * 3 + j) * 3, x + w, y);
  }
  g.stroke();
  g.restore();
  // yüzey çizgisi: koyu kontur + parlak köpük
  g.save(); g.lineJoin = g.lineCap = 'round';
  g.translate(0, 1.5); S(g, surf, '#176a9c', 7.5); g.translate(0, -1.5); S(g, surf, '#f6ffff', 4.6);
  g.restore();
  // yüzeye binen köpük dantelleri
  for (let i = Math.floor((scroll - 120) / 118); i * 118 - scroll < W + 100; i++) {
    const x = i * 118 - scroll + hash(i + 8) * 46, y = gr(x, t), sl = Math.atan2(gr(x + 20, t) - gr(x - 20, t), 40), v = Math.floor(hash(i + 3) * 3);
    put(g, lace(v), x, y + (v === 2 ? 9 : 0), sl, .8 + hash(i + 1) * .3);
  }
  g.fillStyle = '#fffdf0';
  for (let i = 0; i < 24; i++) { const a = Math.sin(t * 5 + i * 1.9); if (a < .5) continue; const x = mod(hash(i + 60) * 1300 - scroll, W); sparkle(g, x, gr(x, t) + 7 + hash(i + 61) * 22, (a - .5) * 9 + 2); }
}

/* ================= Fırtına (mood) ================= */
const storm = W => sprite('vapur-storm' + W, W, 540, 0, 0, g => {
  R(g, 0, 0, W, 540, lin(g, 0, 0, 0, 540, ['rgba(36,30,96,.82)', 'rgba(52,64,128,.55)', 'rgba(20,60,110,.4)']));
  for (let i = 0; i < 26; i++) { const x = hash(i) * W, y = -10 + hash(i + 7) * 110; F(g, oval(x, y, 70 + hash(i + 2) * 80, 26 + hash(i + 3) * 24), i % 2 ? 'rgba(34,26,84,.55)' : 'rgba(84,80,150,.35)'); }
}, .4);

export function drawBack(g, W, scroll, t, mood = 0, x) {
  const gr = x && x.ground ? px => x.ground(px) : px => defGround(px, t);
  put(g, sky(W), 0, 0);
  for (let i = 0; i < 6; i++) { const span = W + 560, cx = mod(hash(i + 2) * 200 + i * span / 6 - t * (4 + i % 3 * 3) - scroll * .012, span) - 240; put(g, cloud(i % 3), cx, [118, 258, 92, 272, 156, 244][i], 0, i % 2 ? .5 : .92); }
  for (let i = 0; i < 5; i++) { const span = W + 320, gx = span - mod(t * (30 + i * 9) + i * 290 + scroll * .04, span) - 100; put(g, gullFar(Math.sin(t * 6 + i * 2) > .2 ? 1 : 0), gx, 112 + i * 33 + Math.sin(t * .9 + i * 2) * 14, Math.sin(t + i) * .1, .45 + i % 3 * .18); }
  // uzak kıyı
  const fx = mod(scroll * .035 + 380, FAR_W);
  for (let a = -fx; a < W; a += FAR_W) put(g, far(), a, 0);
  // uzak deniz
  let gd = FARG.get(g); if (!gd) FARG.set(g, gd = lin(g, 0, 302, 0, 440, ['#c4f0e6', '#86dfde', '#3cc0cc']));
  g.fillStyle = gd; g.fillRect(0, 302, W, 238);
  g.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 70; i++) { const y = 306 + hash(i + 4) * 70, a = mod(hash(i) * 2000 - scroll * .05 - t * 4, W + 60) - 30; g.fillRect(a, y, 6 + hash(i + 2) * 22, 1.5); }
  glitter(g, W, t, 305, 370, 46, 0, 4);
  boats(g, W, scroll, t);
  steamer(g, mod(W * .9 - t * 14 - scroll * .07, W + 620) - 200, 326, .5, t, 2);
  // orta kıyı: saray, Kız Kulesi, yalılar, rıhtım, fener
  const mx = mod(scroll * .1 + 40, MID_W);
  for (const base of [-mx, MID_W - mx]) for (const [s, a, w] of MID) if (base + a < W && base + a + w > 0) put(g, s(), base + a, 357);
  glitter(g, W, t, 362, 384, 16, 100, 5);
  seaLayer(g, W, scroll, t, 0);
  for (let i = 0; i < 3; i++) { const span = W + 900, a = mod(i * span / 3 + 260 - scroll * .2 - t * (6 + i * 3), span) - 120; put(g, sail(i), a, 394 + i * 4, Math.sin(t * 1.6 + i * 2) * .045, .8 + i * .08); R(g, a - 26, 398 + i * 4, 56, 2, 'rgba(255,255,255,.8)', 1); R(g, a - 14, 404 + i * 4, 30, 1.6, 'rgba(255,255,255,.55)', 1); }
  steamer(g, mod(W * .35 - t * 20 - scroll * .14 + 500, W + 1100) - 260, 398, .8, t, 0);
  dolphins(g, W, scroll, t);
  seaLayer(g, W, scroll, t, 1);
  const cq = mod(1400 - scroll * .42 - t * 17, W + 1300) - 100;
  put(g, caique(), cq, 424 + Math.sin(t * 2.2) * 3, Math.sin(t * 1.8) * .06);
  glitter(g, W, t, 392, 456, 22, 200, 6);
  frontSea(g, W, scroll, t, gr);
  if (mood > 0) stormOver(g, W, scroll, t, clamp(mood, 0, 1));
}

function stormOver(g, W, scroll, t, m) {
  put(g, storm(W), 0, 0, 0, 1, 1, m);
  g.strokeStyle = `rgba(215,240,255,${(.55 * m).toFixed(2)})`; g.lineWidth = 1.6; g.beginPath();
  for (let i = 0; i < 70; i++) { const y = mod(hash(i) * 700 + t * 900, 600) - 40, x = mod(hash(i + 8) * 1500 - y * .45 - scroll * .5, W + 60) - 30; g.moveTo(x, y); g.lineTo(x - 11, y + 24); }
  g.stroke();
  const f = mod(t, 4.7);
  if (f < .22) {
    g.fillStyle = `rgba(235,240,255,${(m * .35 * (1 - f / .22)).toFixed(2)})`; g.fillRect(0, 0, W, 540);
    const x = W * (.3 + hash(Math.floor(t / 4.7)) * .6); S(g, svg(`M${x} 20 l-18 80 l24 -6 l-30 96 l16 -4 l-14 70`), `rgba(255,252,210,${m.toFixed(2)})`, 4);
  }
}

/* ================= Ön plan ================= */
const drop = () => sprite('vapur-lens', 80, 80, 40, 40, g => {
  const p = blob([[-3, -24], [17, -10], [20, 12], [2, 25], [-18, 14], [-17, -8]], .8);
  F(g, p, 'rgba(210,250,255,.22)'); S(g, p, 'rgba(255,255,255,.6)', 2); S(g, svg('M-12 8 Q-12 -10 2 -18'), 'rgba(255,255,255,.95)', 3.4);
  F(g, oval(8, 11, 4, 3), 'rgba(255,255,255,.85)'); [[-28, 20, 4], [27, -20, 3], [24, 28, 5], [-24, -24, 2.4]].forEach(([x, y, r]) => { F(g, oval(x, y, r), 'rgba(215,250,255,.45)'); F(g, oval(x - r * .3, y - r * .3, r * .35), '#fff'); });
});
export function drawFront(g, W, scroll, t) {
  // mercekte su damlaları (kenarlarda)
  for (let i = 0; i < 3; i++) {
    const per = 5.1 + i * 2.3, n = Math.floor((t + i * 1.7) / per), q = (t + i * 1.7) % per;
    if (q > 2.4) continue;
    const x = hash(n * 5 + i) < .5 ? 20 + hash(n + i) * 140 : W - 30 - hash(n + i * 3) * 170, y = 492 - hash(n * 3 + i) * 56;
    put(g, drop(), x, y + q * q * 7, 0, .4 + hash(n + i * 7) * .35, undefined, clamp(q * 9, 0, 1) * clamp((2.4 - q) / 1.6, 0, 1) * .8);
  }
}

// Bölge A: 09:29 plaza ofisi. Pencerelerden İstanbul kuleleri, cam odalar, espresso köşesi.
import { PAL, sprite, put, rr, oval, poly, blob, glow, label, hash } from '../gfx.js';
import { icedCup } from '../drinks.js';
import { TAU, LN, AO, AO2, F, S, R, L, box, C, grad, mod, sheen, plant } from './ofis-kit.js';

const TOP = 72, HH = 368;                       // duvar modülü: ekranda y 72..440
const WALL = '#bfead9', WALL2 = '#a6dccb', WOOD = '#d99a66', WOODD = '#b4744e', CORAL = '#ff8f7e', CREAM = '#fff0d6';

/* ---------- Gökyüzü ve uzak kuleler ---------- */
const sky = W => sprite('of-sky' + W, W, 420, 0, 0, g => {
  grad(g, 0, 0, W, 420, ['#7fc4f4', '#a9e0f6', '#e6f6ea', '#ffe9c4']);
  glow(g, W * .7, 130, 200, '#fff6c8', .9); F(g, oval(W * .7, 130, 30), '#fffbe4');
  for (let i = 0; i < 9; i++) { const x = hash(i + 4) * W, y = 100 + hash(i + 8) * 110; [[0, 0, 18], [22, -7, 24], [48, 0, 17]].forEach(([a, b, r]) => F(g, oval(x + a, y + b, r, r * .6), 'rgba(255,255,255,.75)')); R(g, x - 12, y, 72, 9, 'rgba(255,255,255,.75)', 5); }
});
const FAR = 1500;
const far = () => sprite('of-far', FAR, 340, 0, 0, g => { // 0 = y 90
  F(g, blob([[-60, 340], [-20, 210], [180, 188], [420, 232], [640, 196], [900, 228], [1100, 182], [1330, 214], [1560, 200], [1560, 340]], .8), '#a9cfd8');
  // asma köprü
  const t = [560, 800];
  L(g, [[470, 232], [t[0], 130]], '#8fb0c8', 2.4); L(g, [[t[1], 130], [890, 232]], '#8fb0c8', 2.4);
  g.strokeStyle = '#8fb0c8'; g.beginPath(); g.moveTo(t[0], 130); g.quadraticCurveTo(680, 300, t[1], 130); g.stroke();
  for (let x = t[0] + 14; x < t[1]; x += 14) { const k = (x - t[0]) / 240; L(g, [[x, 130 + 340 * k * (1 - k)], [x, 232]], '#9cbace', 1); }
  t.forEach(x => R(g, x - 5, 126, 10, 126, '#8fb0c8')); R(g, 470, 230, 420, 6, '#86a6c0');
  // plaza kuleleri: her biri farklı tepe
  const tower = (x, y, w, c, top, seed) => {
    R(g, x, y, w, 340 - y, c);
    if (top === 0) F(g, poly([[x, y], [x + w, y - 24], [x + w, y]]), c);
    if (top === 1) { F(g, oval(x + w / 2, y, w / 2, 10), c); L(g, [[x + w / 2, y - 8], [x + w / 2, y - 38]], c, 2.5); }
    if (top === 2) { R(g, x + 6, y - 14, w - 12, 16, c); R(g, x + 12, y - 26, w - 24, 14, c); }
    R(g, x, y, w * .3, 340 - y, 'rgba(255,240,215,.34)'); R(g, x + w * .76, y, w * .24, 340 - y, 'rgba(70,60,150,.16)');
    for (let yy = y + 8; yy < 330; yy += 9) R(g, x + 3, yy, w - 6, 2.4, 'rgba(255,255,255,.34)');
    for (let i = 0; i < 9; i++) R(g, x + 4 + hash(seed + i) * (w - 12), y + 6 + Math.floor(hash(seed + i * 3) * 24) * 9, 7, 5, 'rgba(255,214,140,.75)');
    L(g, [[x + w * .62, y], [x + w * .62, 340]], 'rgba(255,255,255,.3)', 1);
  };
  [[30, 112, 52, 0], [96, 168, 40, 2], [190, 82, 46, 1], [262, 150, 58, 0], [360, 120, 38, 2], [920, 140, 50, 1], [990, 74, 56, 2], [1066, 160, 44, 0], [1180, 104, 48, 0], [1262, 176, 60, 2], [1390, 122, 42, 1]]
    .forEach(([x, y, w, top], i) => tower(x, y, w, ['#86b4cc', '#97a9d2', '#7fbcc0'][i % 3], top, i * 31));
  // döner kule vinci
  L(g, [[1145, 240], [1145, 96]], '#e59a7a', 3); L(g, [[1110, 100], [1205, 100]], '#e59a7a', 3); L(g, [[1190, 100], [1190, 124]], '#8a7a9c', 1);
  // mahalle ve deniz
  R(g, 0, 270, FAR, 70, '#9ccbd8'); for (let i = 0; i < 120; i++) R(g, hash(i) * FAR, 274 + hash(i + 3) * 40, 6 + hash(i) * 14, 1.5, 'rgba(255,255,255,.6)');
  for (let i = 0; i < 190; i++) { const x = hash(i + 50) * FAR, y = 236 + hash(i + 51) * 36, w = 10 + hash(i + 52) * 14, h = 8 + hash(i + 53) * 14; R(g, x, y, w, h + 8, ['#e8b8a8', '#d9c8b4', '#c4b4d4', '#f0d0a8'][i % 4]); F(g, poly([[x - 2, y], [x + w / 2, y - 6], [x + w + 2, y]]), '#d0887e'); R(g, x + 3, y + 3, 2.5, 4, '#8a84b4'); }
  for (let i = 0; i < 80; i++) F(g, oval(hash(i + 70) * FAR, 280 + hash(i + 71) * 8, 6 + hash(i) * 8), i % 2 ? '#6fb49a' : '#8cc8a4');
}, .7);

/* ================= Duvar modülleri ================= */
function wall(g, w, c = WALL) {
  R(g, 0, 0, w, HH, c);
  grad(g, 0, 0, w, HH, ['rgba(60,40,140,.16)', 'rgba(255,255,255,0)', 'rgba(255,255,255,.14)', 'rgba(255,170,130,.1)']);
  for (let i = 0; i < w / 3; i++) R(g, hash(i + w) * w, hash(i * 3 + w) * HH, 2.4, 1.2, i % 2 ? 'rgba(255,255,255,.5)' : 'rgba(60,40,120,.14)');
  // lambri ve süpürgelik
  R(g, 0, 296, w, 72, WOOD);
  for (let x = 0; x < w; x += 22) { R(g, x, 298, 1.6, 62, 'rgba(90,30,60,.3)'); R(g, x + 1.6, 298, 1.2, 62, 'rgba(255,230,190,.45)'); L(g, [[x + 8, 310 + hash(x) * 30], [x + 10, 340 + hash(x + 1) * 16]], 'rgba(120,50,50,.25)', 1); }
  box(g, -3, 290, w + 6, 9, CREAM, 2, 1.2); R(g, 0, 299, w, 4, AO); box(g, -3, 356, w + 6, 14, '#8a5a68', 2, 1.2);
}
function hole(g, x, y, w, h) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(rr(x, y, w, h, 8)); g.restore(); }
function windows(g, x, y, w, h, n) {
  hole(g, x, y, w, h); sheen(g, x, y, w, h, .14);
  const fr = rr(x, y, w, h, 8); S(g, fr, LN, 10); S(g, fr, CREAM, 6.5); S(g, rr(x + 4, y + 4, w - 8, h - 8, 5), 'rgba(90,60,140,.4)', 1.5);
  for (let i = 1; i < n; i++) box(g, x + w * i / n - 3, y, 6, h, CREAM, 1, 1);
  box(g, x, y + h * .3, w, 4.5, CREAM, 1, 1);
  box(g, x - 9, y + h - 1, w + 18, 10, CREAM, 3); R(g, x - 6, y + h + 9, w + 12, 4, AO);
}
const ac = (g, x, y) => { box(g, x, y, 62, 18, '#f4fbff', 7); for (let i = 0; i < 4; i++) R(g, x + 8, y + 10 + i * 1.8, 46, .8, LN); F(g, oval(x + 54, y + 6, 1.8), '#3ed67a'); };
function poster(g, x, y, w, h, c, text, sub) {
  R(g, x + 4, y + 4, w, h, AO); box(g, x, y, w, h, CREAM, 3, 1.6); R(g, x + 4, y + 4, w - 8, h - 8, c, 2);
  label(g, text, x + w / 2, y + h * .4, Math.min(13, w / text.length * 1.5), CREAM, 'center', LN, 0);
  if (sub) label(g, sub, x + w / 2, y + h * .72, 8, '#fff6c8', 'center', LN, 0);
}
/** Ofis sandalyesindeki oturan figür (sırttan hafif yan) */
function sitter(g, x, y, top, hair, sleep, flip = 1) {
  g.save(); g.translate(x, y); g.scale(flip, 1);
  box(g, -17, -36, 9, 40, '#57507e', 4);
  C(g, blob([[-12, -26], [4, -30], [13, -20], [14, 2], [-12, 2]], .5), top, AO, 'rgba(255,255,255,.35)', 1.6);
  const hx = sleep ? 7 : 2, hy = sleep ? -34 : -41;
  C(g, oval(hx, hy, 11, 11.5), PAL.skin, PAL.skinD, null, 1.5, 3);
  C(g, blob([[hx - 12, hy + 1], [hx - 9, hy - 12], [hx + 4, hy - 13], [hx + 12, hy - 6], [hx + 1, hy - 5], [hx - 6, hy + 4]], .7), hair, null, null, 1.4);
  if (sleep) { L(g, [[hx + 2, hy], [hx + 6, hy + 1]], LN, 1.3); F(g, oval(hx + 6, hy + 6, 2, 2.4), '#8a2a50'); F(g, oval(hx + 11, hy + 8, 1.6, 3), 'rgba(190,240,255,.9)'); }
  else { F(g, oval(hx + 5, hy, 1.3, 1.8), LN); L(g, [[hx + 3, hy + 5], [hx + 8, hy + 5]], LN, 1.1); }
  g.restore();
}
function monitor(g, x, y, c, kind) {
  box(g, x - 3, y + 26, 6, 9, '#8a86b0', 1, 1); box(g, x - 11, y + 33, 22, 4, '#8a86b0', 2, 1);
  box(g, x - 25, y, 50, 30, '#4c4474', 4); R(g, x - 22, y + 3, 44, 23, c, 2);
  if (kind === 0) for (let i = 0; i < 5; i++) R(g, x - 18, y + 6 + i * 4, 12 + hash(x + i) * 22, 1.8, 'rgba(255,255,255,.85)');
  else if (kind === 1) for (let i = 0; i < 6; i++) R(g, x - 18 + i * 6.5, y + 22 - 4 - hash(x + i) * 13, 4, 4 + hash(x + i) * 13, '#fff08a');
  else { R(g, x - 18, y + 6, 36, 16, '#d8ffd8'); for (let i = 1; i < 6; i++) { L(g, [[x - 18 + i * 6, y + 6], [x - 18 + i * 6, y + 22]], '#5fb487', .8); if (i < 4) L(g, [[x - 18, y + 6 + i * 4], [x + 18, y + 6 + i * 4]], '#5fb487', .8); } }
  F(g, poly([[x - 22, y + 3], [x - 6, y + 3], [x - 22, y + 18]]), 'rgba(255,255,255,.2)');
}

const BAYS = [
  { w: 330, draw(g, w) { // geniş pencere, bitkiler, ayaklı masa
    wall(g, w); windows(g, 22, 40, w - 44, 216, 3); ac(g, w / 2 - 31, 12);
    plant(g, 34, 362, 1.25); plant(g, w - 34, 362, 1.05, '#ffc94a', 1);
    box(g, 110, 268, 118, 9, '#e8b080', 3); [118, 216].forEach(x => box(g, x, 276, 6, 84, '#8a86b0', 2, 1));
    monitor(g, 150, 231, '#69c8e8', 1); box(g, 188, 263, 30, 5, '#d8d4ec', 2, 1);
    g.save(); g.translate(205, 256); g.scale(.42, .42); icedCup(g, 'latte'); g.restore();
  } },
  { w: 420, draw(g, w) { // cam toplantı odası: SİNERJİ 2.0
    wall(g, w, '#8fc9c2');
    R(g, 20, 40, w - 40, 318, '#5f83a8', 8); grad(g, 20, 40, w - 40, 318, ['rgba(30,20,90,.45)', 'rgba(40,40,120,.15)', 'rgba(255,220,180,.18)']);
    // perde
    box(g, 148, 56, 180, 112, '#fffaf2', 4, 2); R(g, 154, 62, 168, 14, CORAL, 2);
    label(g, 'SİNERJİ 2.0', 238, 70, 12, CREAM, 'center', LN, 0);
    for (let i = 0; i < 4; i++) L(g, [[162, 86 + i * 20], [314, 86 + i * 20]], 'rgba(90,70,150,.18)', 1);
    L(g, [[164, 84], [164, 156], [316, 156]], LN, 2);
    L(g, [[168, 92], [192, 104], [210, 98], [236, 124], [256, 118], [284, 146], [304, 150]], '#e8305a', 4.5); F(g, poly([[299, 141], [316, 156], [297, 158]]), '#e8305a');
    // sunucu
    C(g, blob([[104, 160], [126, 160], [132, 236], [98, 236]], .3), '#8a6cc8', AO, null, 1.6); C(g, oval(115, 143, 13), PAL.skin, PAL.skinD, null, 1.6); C(g, blob([[101, 140], [106, 128], [122, 128], [129, 138], [115, 134]], .7), '#4a2a40', null, null, 1.4);
    F(g, oval(120, 143, 1.6, 2), LN); F(g, oval(121, 151, 3.4, 2.6), '#8a2a50'); L(g, [[126, 176], [146, 140]], LN, 6); L(g, [[126, 176], [146, 140]], '#8a6cc8', 3.6); L(g, [[146, 140], [162, 118]], '#6a4a30', 2);
    // uyuyanlar ve masa
    sitter(g, 66, 282, '#ffc94a', '#5a2b1c', true); sitter(g, 160, 282, CORAL, '#2e1c34', true, -1); sitter(g, 252, 282, '#69c8b0', '#c87030', true); sitter(g, 344, 282, '#8f9ae0', '#4a2a30', true, -1);
    box(g, 44, 278, 330, 14, '#e8b080', 6, 1.8); box(g, 70, 292, 14, 66, WOODD, 3); box(g, 334, 292, 14, 66, WOODD, 3);
    [[108, 0], [206, 1], [300, 0]].forEach(([x, k]) => { box(g, x, 268, 28, 10, '#d8d4ec', 2, 1); if (k) { F(g, oval(x + 14, 266, 12, 4), '#f0c070'); } });
    box(g, 186, 258, 9, 20, '#fff', 2, 1);
    // cam, çerçeve, buzlu şerit
    sheen(g, 20, 40, w - 40, 318, .13);
    for (let i = 0; i < 40; i++) F(g, oval(30 + i * 9.2, 196 + (i % 2) * 5, 1.7), 'rgba(255,255,255,.55)');
    const fr = rr(20, 40, w - 40, 318, 8); S(g, fr, LN, 9); S(g, fr, '#e8f4ff', 5); box(g, w * .66, 40, 5, 318, '#e8f4ff', 1, 1); box(g, w * .66 - 12, 196, 6, 30, '#ffc94a', 3, 1.2);
    box(g, 128, 12, 164, 24, '#4c4474', 7); label(g, 'ODA: VİZYON · DOLU', 210, 24, 10.5, '#fff6c8', 'center', LN, 0);
  }, live(g, x, t) {
    for (let i = 0; i < 4; i++) { const k = mod(t * .5 + i * .27, 1); label(g, 'z', x + [76, 150, 262, 334][i] + k * 14, TOP + 224 - k * 38, 9 + k * 7, `rgba(255,255,255,${(1 - k).toFixed(2)})`, 'center', LN, 0); }
    g.fillStyle = 'rgba(255,48,90,' + (.5 + Math.sin(t * 8) * .5).toFixed(2) + ')'; g.beginPath(); g.arc(x + 162, TOP + 118, 2.6, 0, TAU); g.fill();
  } },
  { w: 360, draw(g, w) { // kübikler
    wall(g, w); windows(g, 30, 36, w - 60, 150, 4);
    for (let i = 0; i < 2; i++) {
      const x = 14 + i * 172;
      box(g, x, 196, 160, 162, i ? '#ff9f8c' : '#7cc8c0', 8, 1.8);
      for (let k = 0; k < 70; k++) R(g, x + 5 + hash(k + i) * 148, 202 + hash(k * 3 + i) * 148, 1.6, 1.6, 'rgba(255,255,255,.4)');
      sitter(g, x + 46, 298, i ? '#8f9ae0' : '#ffc94a', i ? '#2e1c34' : '#7a4a2c', false);
      monitor(g, x + 106, 240, i ? '#7fd6a0' : '#69a8e8', i ? 2 : 0);
      box(g, x + 4, 277, 152, 9, '#e8b080', 3); box(g, x + 140, 286, 8, 72, WOODD, 2, 1); box(g, x + 12, 286, 8, 72, WOODD, 2, 1);
      box(g, x + 134, 262, 12, 15, '#fff', 3, 1.2); [[18, '#fff08a'], [34, '#ff9ad0'], [128, '#9fe8ff']].forEach(([a, c], j) => { g.save(); g.translate(x + a, 214 + (j % 2) * 7); g.rotate(j * .1 - .1); box(g, -7, -7, 14, 14, c, 1, 1); L(g, [[-4, -2], [3, -2]], LN, .9); L(g, [[-4, 2], [4, 2]], LN, .9); g.restore(); });
      box(g, x - 3, 192, 166, 8, CREAM, 3);
    }
    plant(g, 182, 194, .5, '#8f9ae0', 1); ac(g, 150, 8);
  } },
  { w: 350, draw(g, w) { // espresso köşesi
    wall(g, w, '#ffb9a2');
    for (let y = 96; y < 250; y += 17) for (let x = 18 + (y % 34 ? 0 : 14); x < w - 36; x += 28) box(g, x, y, 26, 15, hash(x + y) > .8 ? '#ffd8c4' : '#fff0e0', 2, .8);
    box(g, 66, 24, 218, 54, '#4a3560', 9, 2); label(g, 'KAHVE DURAĞI', 175, 42, 17, '#fff0c8', 'center', LN, 0); label(g, 'LATTE · AMERİKANO · MATCHA', 175, 64, 9, '#8ff0d8', 'center', LN, 0);
    box(g, 26, 140, 92, 7, WOODD, 2); ['latte', 'matcha', 'americano', 'latte'].forEach((k, i) => { g.save(); g.translate(38 + i * 23, 122); g.scale(.52, .52); icedCup(g, k); g.restore(); });
    for (let i = 0; i < 4; i++) box(g, 246 + i * 20, 118 - hash(i) * 8, 15, 22 + hash(i) * 8, ['#c98a4e', '#7fb06a', '#a56a48', '#8f9ae0'][i], 3, 1); box(g, 240, 140, 90, 7, WOODD, 2);
    // barista
    C(g, blob([[190, 182], [222, 182], [228, 260], [184, 260]], .3), '#fffaf2', '#cdbbe8', null, 1.8); box(g, 192, 204, 28, 56, '#3f8f70', 5);
    C(g, oval(206, 165, 16), PAL.skin, PAL.skinD, null, 1.8); C(g, blob([[189, 162], [195, 147], [216, 147], [224, 160], [206, 155]], .7), '#2e1c34', null, null, 1.6); C(g, oval(188, 152, 8), '#2e1c34', null, null, 1.4);
    [200, 213].forEach(x => F(g, oval(x, 165, 1.8, 2.4), LN)); L(g, [[200, 173], [207, 176], [214, 173]], LN, 1.5); L(g, [[198, 170], [206, 168], [215, 170]], '#4a2a30', 2.6);
    // makine
    box(g, 58, 190, 96, 64, '#e4e8f8', 9, 2); R(g, 58, 190, 96, 15, '#ff5f6e', 7); [80, 128].forEach(x => { box(g, x - 10, 212, 20, 9, '#4c4474', 2, 1); box(g, x - 7, 232, 14, 14, '#fff', 3, 1.2); R(g, x - 4, 221, 8, 6, '#8a86b0'); }); F(g, oval(104, 222, 6), '#fff'); L(g, [[104, 222], [108, 218]], '#e8305a', 1.4);
    // tezgâh
    box(g, 16, 254, w - 32, 14, '#fff6e8', 4, 1.8); box(g, 24, 267, w - 48, 92, WOOD, 6, 1.8);
    for (let x = 34; x < w - 34; x += 13) { R(g, x, 272, 5, 82, 'rgba(110,40,60,.24)'); R(g, x + 5, 272, 1.4, 82, 'rgba(255,230,190,.55)'); }
    box(g, 106, 292, 138, 34, CREAM, 6); label(g, 'ÖNCE KAHVE', 175, 309, 14, '#8a3a50', 'center', LN, 0);
    g.save(); g.translate(266, 236); g.scale(.7, .7); icedCup(g, 'matcha'); g.restore();
    box(g, 290, 232, 30, 22, 'rgba(220,245,255,.8)', 8); [297, 306, 313].forEach(x => F(g, oval(x, 248, 5, 4), '#d98a48'));
  }, live(g, x, t) {
    for (let i = 0; i < 6; i++) { const k = mod(t * .6 + i / 6, 1); g.fillStyle = `rgba(255,255,255,${(.6 * (1 - k)).toFixed(2)})`; g.beginPath(); g.arc(x + (i % 2 ? 80 : 128) + Math.sin(t * 2 + i) * 4, TOP + 228 - k * 46, 2.5 + k * 5, 0, TAU); g.fill(); }
    const a = Math.sin(t * 5) * 4; g.lineCap = 'round'; L(g, [[x + 190, TOP + 196], [x + 172, TOP + 224], [x + 158 + a, TOP + 214]], LN, 9); L(g, [[x + 190, TOP + 196], [x + 172, TOP + 224], [x + 158 + a, TOP + 214]], '#fffaf2', 6); g.fillStyle = PAL.skin; g.beginPath(); g.arc(x + 157 + a, TOP + 213, 4.5, 0, TAU); g.fill();
  } },
  { w: 400, draw(g, w) { // neon yazı ve kullanılmayan pinpon masası
    wall(g, w, '#8a86c8');
    for (let y = 8; y < 286; y += 14) for (let x = (y % 28 ? 0 : 16); x < w; x += 32) { R(g, x, y, 30, 12, 'rgba(255,190,180,.16)', 1); R(g, x, y + 11, 30, 1.2, AO); }
    box(g, 44, 34, 312, 110, 'rgba(45,30,90,.85)', 16, 2);
    [[46, '#ff5fa8'], [52, '#ff5fa8']].forEach(([y], i) => S(g, rr(50 + i, 40 + i, 300 - i * 2, 98 - i * 2, 12), i ? '#ffe0f0' : 'rgba(255,95,168,.5)', i ? 1.6 : 6));
    [['BİZ BİR', 74, 32, '#ff5fa8'], ['AİLEYİZ', 114, 36, '#4ff0d8']].forEach(([s, y, sz, c]) => { label(g, s, 200, y, sz, 'rgba(0,0,0,0)', 'center', c === '#ff5fa8' ? 'rgba(255,95,168,.45)' : 'rgba(79,240,216,.45)', 11); label(g, s, 200, y, sz, '#fff', 'center', c, 4.5); });
    label(g, '(fazla mesai ücretsizdir)', 200, 160, 10, '#fff0d8', 'center', LN, 2.5);
    poster(g, 18, 176, 58, 72, CORAL, 'BAŞAR!', 'Cuma da'); poster(g, 326, 170, 58, 78, '#3f9f88', 'HEDEF', '%300');
    // pinpon
    box(g, 84, 272, 232, 12, '#2f8f7c', 4, 1.8); R(g, 86, 272, 228, 2.4, '#fff'); box(g, 196, 248, 8, 26, '#e8f4ff', 1, 1);
    for (let y = 254; y < 272; y += 5) L(g, [[182, y], [218, y]], 'rgba(255,255,255,.7)', .8); box(g, 180, 248, 40, 4, '#fff', 2, 1);
    [100, 290].forEach(x => box(g, x, 284, 9, 74, '#57507e', 2, 1.2)); L(g, [[109, 290], [290, 346]], '#57507e', 2); L(g, [[290, 290], [109, 346]], '#57507e', 2);
    C(g, oval(128, 266, 13, 7, -.2), '#e8305a', AO, null, 1.6); box(g, 138, 264, 15, 5, WOOD, 2, 1);
    // örümcek ağı: kimse oynamıyor
    for (let i = 0; i < 4; i++) L(g, [[204, 250], [222 + i * 6, 272 - i * 7]], 'rgba(255,255,255,.85)', .8); [9, 16].forEach(r => L(g, [[204 + r, 250 + r], [204 + r * 1.3, 250 + r * .5], [204 + r * 1.55, 250]], 'rgba(255,255,255,.85)', .8));
    plant(g, 38, 362, 1.1, '#ffc94a'); plant(g, 362, 362, 1.15, '#ff8b7a', 1);
  }, live(g, x, t) {
    if (Math.sin(t * 13) + Math.sin(t * 3.1) > -1.5) { glow(g, x + 200, TOP + 74, 110, '#ff5fa8', .22); glow(g, x + 200, TOP + 114, 120, '#4ff0d8', .2); }
  } },
  { w: 380, draw(g, w) { // post-it duvarı bir yüz oluşturuyor, su sebili dedikodusu
    wall(g, w);
    box(g, 30, 24, 196, 222, '#fff8ea', 6, 2); label(g, 'SPRINT 47', 128, 40, 13, '#6a3a78', 'center', LN, 0);
    const FACE = ['..1111111..', '.111111111.', '.1.......1.', '.1.22.22.1.', '.1..2...2..', '.....3.....', '.4444444440', '..4.....4..', '...44444...', '....555....', '....555....'];
    const COL = { 1: '#6a5ac8', 2: '#2f7bff', 3: '#ff8a5a', 4: '#ff5f8e', 5: '#e8305a', 0: '#ff5f8e' };
    FACE.forEach((row, j) => [...row].forEach((ch, i) => { const x = 40 + i * 16 + hash(i + j * 11) * 2.4, y = 54 + j * 17, c = COL[ch] || (hash(i * 7 + j) > .5 ? '#fff08a' : '#ffe0b0'); R(g, x + 1.5, y + 2, 14, 14, AO2); R(g, x, y, 14, 14, c, 1.5); R(g, x, y + 11, 14, 3, 'rgba(255,255,255,.3)'); if (!COL[ch]) L(g, [[x + 3, y + 5], [x + 10, y + 5]], 'rgba(110,70,120,.5)', .9); }));
    // sebil
    box(g, 270, 250, 40, 108, '#f4fbff', 7, 1.8); box(g, 276, 268, 28, 20, '#8a86b0', 4, 1); F(g, oval(283, 274, 3), '#2f7bff'); F(g, oval(297, 274, 3), '#e8305a');
    C(g, blob([[274, 250], [270, 222], [278, 196], [302, 196], [310, 222], [306, 250]], .5), '#9fdcf8', '#5fb0e0', '#e8fbff', 1.8);
    // dedikoducular
    const gal = (x, top, hair, flip) => { g.save(); g.translate(x, 358); g.scale(flip, 1); box(g, -10, -52, 8, 52, '#4c4474', 3, 1); box(g, 2, -52, 8, 52, '#4c4474', 3, 1); C(g, blob([[-13, -100], [10, -102], [15, -50], [-15, -50]], .5), top, AO, 'rgba(255,255,255,.35)', 1.7); C(g, oval(3, -117, 14), PAL.skin, PAL.skinD, null, 1.7); C(g, blob([[-13, -112], [-10, -131], [7, -134], [18, -124], [4, -124], [-4, -110]], .7), hair, null, null, 1.6); F(g, oval(10, -118, 1.7, 2.2), LN); F(g, oval(12, -109, 3.4, 2.4), '#8a2a50'); L(g, [[6, -92], [18, -80], [19, -100]], LN, 7); L(g, [[6, -92], [18, -80], [19, -100]], top, 4.5); F(g, oval(19, -102, 4), PAL.skin); g.restore(); };
    gal(246, '#ffc94a', '#8a3a20', 1); gal(342, '#8f9ae0', '#2e1c34', -1);
    box(g, 232, 130, 126, 34, '#fff', 14); F(g, poly([[262, 163], [272, 178], [280, 163]]), '#fff');
    ac(g, 270, 30);
  }, live(g, x, t) {
    const i = Math.floor(t / 1.6) % 3; label(g, ['duydun mu?!', 'zam yokmuş…', 'şşş, geliyor!'][i], x + 295, TOP + 147, 11, '#6a2a68', 'center', LN, 0);
    for (let k = 0; k < 3; k++) { const a = mod(t * .8 + k / 3, 1); g.strokeStyle = `rgba(255,255,255,${(1 - a).toFixed(2)})`; g.lineWidth = 1.2; g.beginPath(); g.arc(x + 282 + k * 8, TOP + 246 - a * 42, 2 + k % 2, 0, TAU); g.stroke(); }
  } },
  { w: 320, draw(g, w) { // sunucu odası
    wall(g, w, '#79a8c0');
    R(g, 24, 46, w - 48, 312, '#2a2658', 8); grad(g, 24, 46, w - 48, 312, ['rgba(20,10,50,.3)', 'rgba(60,200,220,.22)']);
    for (let i = 0; i < 3; i++) { const x = 40 + i * 84; box(g, x, 70, 70, 284, '#4a467e', 5, 1.8); for (let y = 80; y < 344; y += 20) { box(g, x + 6, y, 58, 16, '#34305e', 2, 1); for (let k = 0; k < 6; k++) R(g, x + 26 + k * 5.4, y + 5, 2.6, 6, 'rgba(180,200,255,.22)'); } }
    for (let i = 0; i < 9; i++) { g.strokeStyle = ['#ffc94a', '#4ff0d8', '#ff5f8e'][i % 3]; g.lineWidth = 2.2; g.beginPath(); g.moveTo(52 + i * 27, 66); g.bezierCurveTo(40 + i * 33, 110, 90 + i * 20, 40, 70 + i * 24, 74); g.stroke(); }
    sheen(g, 24, 46, w - 48, 312, .09);
    const fr = rr(24, 46, w - 48, 312, 8); S(g, fr, LN, 9); S(g, fr, '#dce8f8', 5);
    box(g, 82, 14, 156, 26, '#ffc94a', 6); label(g, 'SUNUCU · DOKUNMA', 160, 27, 11.5, '#4a1c50', 'center', LN, 0);
  }, live(g, x, t) {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 13; j++) for (let k = 0; k < 2; k++) {
      if (hash(i * 7 + j * 3 + k + Math.floor(t * 4 + j * .7) * .13) < .4) continue;
      g.fillStyle = hash(j + i * 5 + k) > .82 ? '#ff5f6e' : k ? '#4ff0d8' : '#8cff7a'; g.fillRect(x + 50 + i * 84 + k * 8, TOP + 85 + j * 20, 4, 4);
    }
    glow(g, x + 160, TOP + 200, 120, '#4ff0d8', .12 + Math.sin(t * 3) * .04);
  } },
  { w: 390, draw(g, w) { // doğum günü masası ve yazıcının üstünde kedi
    wall(g, w); windows(g, 190, 44, 176, 184, 2);
    // bayrakçıklar
    L(g, [[14, 36], [90, 58], [180, 34]], LN, 1.4); for (let i = 0; i < 9; i++) { const x = 20 + i * 18, y = 38 + Math.sin(i / 8 * Math.PI) * 17; F(g, poly([[x, y], [x + 13, y + 1], [x + 6, y + 17]]), ['#ff5f8e', '#ffc94a', '#4fc8c0', '#8f9ae0'][i % 4]); }
    [[34, '#ff5f8e'], [58, '#ffc94a'], [150, '#8f9ae0']].forEach(([x, c], i) => { L(g, [[x, 132 + i * 6], [x + 8, 252]], LN, .9); C(g, oval(x, 112 + i * 6, 15, 19), c, AO, 'rgba(255,255,255,.6)', 1.6); });
    box(g, 20, 254, 168, 12, '#fff6e8', 4); F(g, poly([[24, 264], [184, 264], [178, 300], [162, 286], [146, 302], [130, 286], [114, 302], [98, 286], [82, 302], [66, 286], [50, 302], [36, 286], [30, 298]]), '#ff8fae'); [40, 166].forEach(x => box(g, x, 296, 8, 62, WOODD, 2, 1));
    C(g, rr(64, 224, 74, 30, 5), '#ffe0ea', '#f0a0c0', null, 1.8); C(g, rr(76, 202, 50, 24, 5), '#fff0d0', '#f0c090', null, 1.8);
    [[64, 74, 224], [76, 50, 202]].forEach(([x, wd, y]) => { for (let i = 0; i < wd / 11 - 1; i++) F(g, oval(x + 8 + i * 11, y + 4, 6, 6), '#ff5f8e'); R(g, x + 1, y, wd - 2, 4, '#ff5f8e', 2); });
    label(g, 'İYİ Kİ DOĞDUN ?', 101, 240, 7.5, '#8a2a58', 'center', LN, 0);
    [88, 101, 114].forEach(x => box(g, x - 2, 188, 4, 15, '#8f9ae0', 1, .8)); F(g, oval(158, 251, 17, 4), '#fff'); [150, 162].forEach(x => F(g, poly([[x, 249], [x + 12, 249], [x + 4, 238]]), '#ffd0a0'));
    // yazıcı ve kedi
    box(g, 232, 274, 118, 84, '#e4e8f8', 9, 2); box(g, 242, 260, 98, 16, '#8a86b0', 4); box(g, 244, 298, 94, 10, '#4c4474', 2, 1); box(g, 252, 284, 74, 17, '#fff', 1, 1); box(g, 246, 322, 90, 26, '#cfd4ec', 4, 1); F(g, oval(331, 286, 3), '#3ed67a');
    C(g, blob([[252, 260], [258, 238], [284, 232], [312, 240], [316, 260]], .7), '#f0a050', '#c86c38', '#ffd090', 1.8);
    C(g, oval(308, 239, 15, 13), '#f0a050', '#c86c38', '#ffd090', 1.8); [[296, -1], [316, 1]].forEach(([x, d]) => C(g, poly([[x - 6, 231], [x + d * 2, 217], [x + 7, 230]]), '#f0a050', null, null, 1.6));
    [302, 315].forEach(x => L(g, [[x - 4, 239], [x, 241], [x + 4, 239]], LN, 1.5)); F(g, poly([[306, 244], [311, 244], [308.5, 247]]), '#c85874'); [266, 278, 290].forEach(x => L(g, [[x, 235], [x - 3, 246]], '#c86c38', 3));
    plant(g, 208, 362, .9, '#8f9ae0', 1);
  }, live(g, x, t) {
    [88, 101, 114].forEach((a, i) => { const f = Math.sin(t * 14 + i * 2); glow(g, x + a, TOP + 182, 9, '#ffd24a', .8); g.fillStyle = '#ff9a2a'; g.beginPath(); g.ellipse(x + a + f, TOP + 182, 2.6, 5 + f, 0, 0, TAU); g.fill(); });
    const s = Math.sin(t * 2) * 10; g.lineCap = 'round'; L(g, [[x + 256, TOP + 254], [x + 236, TOP + 262], [x + 238 + s * .4, TOP + 292 - Math.abs(s) * .3]], LN, 10); L(g, [[x + 256, TOP + 254], [x + 236, TOP + 262], [x + 238 + s * .4, TOP + 292 - Math.abs(s) * .3]], '#f0a050', 6.5);
    label(g, 'z', x + 326 + mod(t * .4, 1) * 10, TOP + 222 - mod(t * .4, 1) * 24, 11, '#fff', 'center', LN, 2);
  } }
];
const bay = i => sprite('of-bay' + i, BAYS[i].w, HH, 0, 0, g => BAYS[i].draw(g, BAYS[i].w));
const ORDER = [0, 1, 2, 3, 4, 0, 5, 6, 2, 7];
const ROW = (() => { let x = 0; const list = ORDER.map(i => { const o = { i, x }; x += BAYS[i].w + 26; return o; }); return { list, len: x }; })();

// iki modül arasındaki ahşap kolon
const column = (v = 0) => sprite('of-col' + v, 44, 380, 22, 4, g => {
  box(g, -13, 0, 26, 368, WOOD, 3, 1.6);
  [-7, 2, 8].forEach((x, i) => L(g, [[x, 4], [x + 2, 120 + i * 40], [x - 1, 364]], 'rgba(110,40,60,.3)', 1.2));
  R(g, -13, 0, 4, 368, 'rgba(255,230,190,.5)'); R(g, 7, 0, 6, 368, AO);
  box(g, -17, 352, 34, 16, '#8a5a68', 3); box(g, -16, 0, 32, 12, CREAM, 3);
  if (!v) { C(g, oval(0, 112, 12), '#fff6e8', '#cdbbe8', null, 1.6, 3); L(g, [[0, 112], [0, 105]], LN, 1.4); L(g, [[0, 112], [6, 114]], '#e8305a', 1.2); }
  else { box(g, -12, 96, 24, 32, '#fff6e8', 2); box(g, -8, 100, 16, 20, '#8f9ae0', 1, 1); F(g, oval(0, 107, 4), '#ffd9b0'); F(g, poly([[-6, 120], [0, 111], [6, 120]]), '#4c4474'); }
  for (let i = 0; i < 5; i++) { const x = -10 + i * 5, len = 24 + hash(i) * 30; L(g, [[x, 196], [x + Math.sin(i) * 4, 196 + len]], '#3f8f70', 1.6); for (let y = 204; y < 196 + len; y += 9) F(g, oval(x + (y % 18 ? 3 : -3), y, 3.6, 2.4, .5), i % 2 ? '#4fb287' : '#76cf9c'); }
  C(g, poly([[-13, 184], [13, 184], [9, 198], [-9, 198]]), '#ff8b7a', AO, null, 1.5, 3);
});

/* ---------- Tavan ---------- */
const CEIL = 480;
const ceil = () => sprite('of-ceil', CEIL + 2, 92, 0, 0, g => {
  grad(g, 0, 0, CEIL + 2, 80, ['#5f6fa8', '#8ea6c8']);
  box(g, -6, 16, CEIL + 14, 20, '#c8d4ec', 10, 1.6); for (let x = 30; x < CEIL; x += 80) box(g, x, 13, 9, 26, '#9aa6cc', 3, 1);
  L(g, [[0, 48], [120, 52], [260, 46], [380, 54], [480, 48]], '#ff8f7e', 3); L(g, [[0, 54], [150, 58], [300, 52], [480, 54]], '#ffc94a', 2.2);
  R(g, 0, 66, CEIL + 2, 14, CREAM); R(g, 0, 66, CEIL + 2, 2, '#fff'); R(g, 0, 80, CEIL + 2, 5, AO); R(g, 0, 85, CEIL + 2, 5, AO2);
  for (let x = 14; x < CEIL; x += 60) R(g, x, 71, 30, 4, '#fff6c0', 2);
});
const pendant = () => sprite('of-pend', 70, 80, 35, 4, g => {
  L(g, [[0, -4], [0, 36]], LN, 2);
  C(g, blob([[-26, 56], [-20, 40], [0, 33], [20, 40], [26, 56]], .6), '#ff8f7e', '#d8607a', '#ffc4b0', 1.6);
  F(g, oval(0, 57, 24, 5), '#fff6c0'); box(g, -5, 30, 10, 7, CREAM, 2, 1);
});

/* ---------- Zemin ---------- */
const FL = 480;
const floor = () => sprite('of-floor', FL + 2, 114, 0, 0, g => { // 0 = y 426
  R(g, 0, 0, FL + 2, 60, '#dfa878');
  for (let r = 0, y = 4; r < 4; r++) { const h = 9 + r * 3; for (let i = -1; i < 8; i++) { const x = i * 80 + (r * 33) % 80, c = ['#e3ac7a', '#d69c6c', '#ebb886'][Math.floor(hash(((i + 6) % 6) + r * 9) * 3)]; R(g, x, y, 79, h - 1, c); R(g, x, y, 79, 1.3, 'rgba(255,230,190,.6)'); R(g, x, y, 1.4, h, 'rgba(100,40,70,.35)'); L(g, [[x + 10, y + h * .5], [x + 38 + hash(i + r) * 20, y + h * .62]], 'rgba(130,60,50,.25)', 1); } y += h; R(g, 0, y - 1, FL + 2, 1, 'rgba(100,40,70,.35)'); }
  R(g, 0, 0, FL + 2, 5, 'rgba(70,24,100,.3)');
  // mercan halı yolu, yüzey y=470
  R(g, 0, 36, FL + 2, 14, '#f4877c'); R(g, 0, 36, FL + 2, 2, '#ffd0a8'); R(g, 0, 48, FL + 2, 2, '#c85670');
  for (let x = 0; x < FL; x += 24) F(g, poly([[x + 6, 43], [x + 12, 39.5], [x + 18, 43], [x + 12, 46.5]]), '#ffd6a0');
  // yükseltilmiş döşeme kesiti: kablolar, borular
  R(g, 0, 60, FL + 2, 10, '#f4e4d4'); R(g, 0, 60, FL + 2, 2, '#fff'); R(g, 0, 68, FL + 2, 3, '#b08aa0');
  for (let x = 0; x < FL; x += 60) R(g, x, 60, 2, 11, 'rgba(90,40,100,.45)');
  R(g, 0, 71, FL + 2, 43, '#4a3a70'); R(g, 0, 71, FL + 2, 7, '#34285a');
  [[84, '#ff8f7e', 0], [91, '#4fc8c0', 2], [100, '#ffc94a', 4]].forEach(([y, c, p]) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= FL; x += 60) g.quadraticCurveTo(x + 30, y + ((x / 60 + p) % 2 ? 7 : -5), x + 60, y); g.stroke(); });
  for (let x = 40; x < FL; x += 120) { box(g, x, 72, 12, 42, '#8a86b0', 2, 1.4); box(g, x - 5, 72, 22, 7, '#b4b0d4', 2, 1); box(g, x + 58, 88, 26, 18, '#6c64a0', 3, 1); F(g, oval(x + 65, 97, 2), '#8cff7a'); }
});

/* ---------- Zemin kenarındaki ufak eşyalar ---------- */
const clutter = v => sprite('of-clut' + v, 70, 40, 35, 32, g => {
  F(g, oval(0, 1, 22, 3.4), AO);
  if (v === 0) { C(g, poly([[-12, -24], [12, -24], [9, 0], [-9, 0]]), '#8f9ae0', AO, '#c4ccf4', 1.5, 3); for (let x = -6; x <= 6; x += 6) L(g, [[x, -20], [x * .8, -4]], LN, 1); [[-5, -26], [4, -28], [18, -4]].forEach(([x, y]) => C(g, oval(x, y, 5, 4.4), '#fffaf2', '#cdbbe8', null, 1.2, 2)); }
  if (v === 1) { box(g, -19, -19, 30, 19, '#e8b880', 2); R(g, -6, -19, 5, 19, '#c8906a'); box(g, 4, -10, 18, 10, '#d9a46c', 2); label(g, 'ARŞİV', -4, -8, 6, LN, 'center', LN, 0); }
  if (v === 2) { g.save(); g.translate(0, -12); g.scale(.5, .5); icedCup(g, 'latte'); g.restore(); F(g, oval(14, -1, 7, 2), '#c98a4e'); }
  if (v === 3) { box(g, -24, -7, 48, 7, '#6a649c', 3); for (let x = -18; x < 20; x += 8) R(g, x, -7, 4, 3, '#ffc94a'); }
});

/* ---------- Turnikeli giriş (bölüm başı) ---------- */
const lobby = () => sprite('of-lobby', 620, 400, 0, 0, g => { // 0 = y 70
  R(g, 0, 0, 600, 370, '#e8ddf0'); grad(g, 0, 0, 600, 370, ['rgba(80,60,150,.2)', 'rgba(255,255,255,.1)', 'rgba(255,200,160,.15)']);
  for (let y = 46; y < 370; y += 54) L(g, [[0, y], [600, y + 4]], 'rgba(120,100,170,.3)', 1.2);
  for (let x = 30; x < 600; x += 96) L(g, [[x, 0], [x, 370]], 'rgba(120,100,170,.3)', 1.2);
  for (let i = 0; i < 16; i++) { const x = hash(i) * 580, y = hash(i + 5) * 340; L(g, [[x, y], [x + 26, y + 12], [x + 34, y + 28]], 'rgba(130,110,180,.28)', 1); }
  box(g, 150, 34, 300, 70, '#4a3560', 12, 2); label(g, 'PLAZA SİNERJİ', 300, 60, 24, '#fff0c8', 'center', LN, 0); label(g, 'KART BASMADAN GEÇEN YAZILIR', 300, 88, 10, '#8ff0d8', 'center', LN, 0);
  C(g, oval(520, 70, 32), '#fffaf2', '#cdbbe8', null, 2); L(g, [[520, 70], [534, 70]], LN, 3); L(g, [[520, 70], [520.5, 92]], '#e8305a', 2); label(g, '09:29', 520, 118, 13, '#e8305a', 'center', LN, 0);
  // güvenlik ve danışma
  C(g, blob([[92, 200], [132, 200], [140, 280], [84, 280]], .3), '#4c5aa0', AO, null, 1.8); C(g, oval(112, 182, 17), PAL.skin, PAL.skinD, null, 1.8); box(g, 94, 160, 38, 12, '#34407c', 5); [106, 119].forEach(x => L(g, [[x - 3, 184], [x + 3, 184]], LN, 1.6)); L(g, [[104, 193], [120, 192]], '#4a2a30', 3);
  box(g, 40, 252, 170, 108, WOOD, 10, 2); box(g, 32, 246, 186, 14, CREAM, 5); label(g, 'DANIŞMA', 125, 292, 15, CREAM, 'center', LN, 2.5);
  plant(g, 250, 362, 1.4, '#ffc94a');
  for (let i = 0; i < 3; i++) { const x = 310 + i * 92; box(g, x, 270, 40, 90, '#d8dcf0', 9, 2); box(g, x + 6, 262, 28, 14, '#4c4474', 4); F(g, oval(x + 20, 269, 4), i === 1 ? '#3ed67a' : '#e8305a'); box(g, x + 40, 296, 30, 40, 'rgba(160,230,255,.6)', 6, 1.6); R(g, x + 6, 290, 28, 4, '#ff8f7e'); }
  plant(g, 590, 362, 1.2);
  for (const x of [-2, 586]) { box(g, x, 0, 18, 370, WOOD, 2, 1.6); R(g, x + 2, 2, 3, 364, 'rgba(255,230,190,.55)'); R(g, x + 11, 2, 6, 364, AO); }
});

export function bakeOffice(W) {
  sky(W); far(); ceil(); pendant(); floor(); column(0); column(1); lobby(); for (let i = 0; i < 4; i++) clutter(i);
  for (let i = 0; i < BAYS.length; i++) bay(i);
}

export function drawOffice(g, W, scroll, t, mood, x) {
  put(g, sky(W), 0, 0);
  const fx = mod(scroll * .06, FAR);
  for (let X = -fx; X < W; X += FAR) put(g, far(), X, 90);
  // martı ve reklam uçağı pencerelerin dışında
  for (let i = 0; i < 3; i++) { const sx = W + 100 - mod(t * (30 + i * 13) + i * 430 + scroll * .08, W + 240), sy = 140 + i * 30 + Math.sin(t + i) * 8, u = Math.sin(t * 6 + i * 2) * 5; L(g, [[sx - 10, sy - u], [sx - 4, sy - 3], [sx, sy], [sx + 4, sy - 3], [sx + 10, sy - u]], '#fffaf2', 2.6); }
  // duvar modülleri
  const off = mod(scroll * .42 + 30, ROW.len);
  for (let base = -off; base < W; base += ROW.len) for (const it of ROW.list) {
    const X = base + it.x, b = BAYS[it.i];
    if (X > W || X + b.w + 26 < 0) continue;
    put(g, bay(it.i), X, TOP);
    b.live?.(g, X, t);
    put(g, column(it.i % 3 === 1 ? 1 : 0), X + b.w + 13, TOP);
  }
  // arka plan oyun katmanından sakin kalsın
  g.fillStyle = 'rgba(214,240,246,.14)'; g.fillRect(0, TOP, W, 356);
  const k = x?.k ?? 1, lx = W * .12 - k * 22000;           // bölüm başı: turnikeli lobi
  if (lx > -640) put(g, lobby(), lx, 70);
  // tavan ve sarkıt lambalar
  for (let X = -mod(scroll * .55, CEIL); X < W; X += CEIL) put(g, ceil(), X, 0);
  for (let n = Math.floor(scroll * .55 / 400) - 1; n * 400 - scroll * .55 < W + 50; n++) {
    const X = n * 400 + 150 - scroll * .55; if (X > lx - 30 && X < lx + 630) continue; put(g, pendant(), X, 82, Math.sin(t * 1.3 + n) * .035); glow(g, X, 146, 44, '#fff0b0', .3);
  }
  for (let X = -mod(scroll, FL); X < W; X += FL) put(g, floor(), X, 426);
  for (let n = Math.floor(scroll / 330) - 1; n * 330 - scroll < W + 40; n++) if (hash(n + 17) > .35) put(g, clutter(Math.floor(hash(n + 2) * 4)), n * 330 + hash(n) * 200 - scroll, 448);
  if (mood > 0) { g.fillStyle = `rgba(90,20,110,${(.34 * mood).toFixed(2)})`; g.fillRect(0, 0, W, 540); }
}

/* ---------- Ön plan ---------- */
const leaves = () => sprite('of-fleaf', 200, 130, 100, 110, g => {
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * .33, len = 50 + (i * 29) % 40;
    g.save(); g.translate(Math.cos(a) * len * .8, 30 + Math.sin(a) * len); g.rotate(a + Math.PI / 2);
    const p = blob([[0, -26], [17, -10], [13, 14], [0, 24], [-13, 14], [-17, -10]], .8); F(g, p, i % 2 ? '#2c5a66' : '#3a7272');
    L(g, [[0, -22], [0, 22]], '#62a090', 1.6); [-1, 1].forEach(d => [-8, 6].forEach(y => L(g, [[d * 17, y], [d * 5, y + 5]], '#22404e', 2.4)));
    g.restore();
  }
});
export function frontOffice(g, W, scroll, t) {
  const s = scroll * 1.4;
  for (let n = Math.floor(s / 1100) - 1; n * 1100 - s < W + 160; n++) put(g, leaves(), n * 1100 + 300 + hash(n + 4) * 500 - s, 544, Math.sin(t * 1.8 + n) * .03, .72);
}

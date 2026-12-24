// İstanbul sokağı arka planı: gün doğumu, siluet, Balat evleri, dükkânlar, kaldırım.
import { PAL, sprite, put, rr, oval, poly, blob, lin, cel, limb, glow, label, clamp, hash, dropSprites } from './gfx.js';

const TAU = Math.PI * 2;
const F = (g, p, c) => { g.fillStyle = c; g.fill(p); };
const R = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; if (r) g.fill(rr(x, y, w, h, r)); else g.fillRect(x, y, w, h); };
const L = (g, pts, c, w = 1.5) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
/** Uzaklık pusu: çizilmiş her şeyi ufuk rengine doğru soldurur */
const haze = (g, c, x, y, w, h) => { g.save(); g.globalCompositeOperation = 'source-atop'; R(g, x, y, w, h, c); g.restore(); };
const mod = (a, n) => ((a % n) + n) % n;

/* ================= Gökyüzü ================= */
const sky = W => sprite('st-sky' + W, W, 440, 0, 0, g => {
  const l = g.createLinearGradient(0, 0, 0, 390);
  [[0, '#5668d6'], [.26, '#8c7be4'], [.5, '#e58cc4'], [.7, '#ff9f9a'], [.85, '#ffc286'], [1, '#ffe4a6']].forEach(s => l.addColorStop(...s));
  R(g, 0, 0, W, 440, l);
  const sx = W * .2, sy = 232;
  // yumuşak ışık huzmeleri
  g.save(); g.translate(sx, sy);
  for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); F(g, poly([[0, 0], [700, -46], [700, 46]]), 'rgba(255,236,190,.07)'); }
  g.restore();
  glow(g, sx, sy, 270, '#ffe9a8', .85); glow(g, sx, sy, 130, '#fff6cf', .9);
  F(g, oval(sx, sy, 58), lin(g, sx, sy - 58, sx, sy + 58, ['#fffbe2', '#ffd873']));
  for (let i = 0; i < 5; i++) R(g, sx - 120 + hash(i) * 150, sy + 6 + i * 11, 90 + hash(i + 9) * 80, 2.5 + i * .6, 'rgba(255,150,150,.34)', 2);
}, 1);

const cloud = v => sprite('st-cloud' + v, 260, 100, 130, 70, g => {
  const puffs = [[[-70, 0, 28], [-32, -20, 36], [14, -28, 42], [58, -10, 32], [90, 4, 20]], [[-80, 4, 20], [-44, -10, 30], [0, -22, 34], [40, -12, 28], [74, 2, 22]], [[-50, 0, 24], [-10, -18, 34], [32, -4, 28]]][v];
  const p = new Path2D();
  puffs.forEach(([x, y, r]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); });
  p.roundRect(puffs[0][0] - 26, -6, puffs.at(-1)[0] - puffs[0][0] + 52, 26, 13);
  g.save(); g.clip(p);
  R(g, -130, -70, 260, 100, lin(g, 0, -60, 0, 20, ['#fff1da', '#ffc4b8', '#d98fcb']));
  puffs.forEach(([x, y, r]) => F(g, oval(x - r * .18, y - r * .25, r * .62, r * .5), 'rgba(255,250,235,.38)'));
  g.restore();
}, .7);

/* ================= Uzak siluet (Boğaz) ================= */
const FAR_W = 1700;
function farDraw(g) {
  const C = '#a577bd', C2 = '#bb85bd', LIT = '#e7a8b4';
  // arka tepe (Anadolu yakası)
  F(g, blob([[-120, 330], [-60, 250], [0, 256], [80, 214], [270, 236], [430, 268], [620, 262], [820, 226], [1010, 250], [1200, 268], [1400, 204], [1590, 236], [1700, 256], [1760, 250], [1820, 330]], .9), '#c995c4');
  // asma köprü
  const tw = [705, 985];
  g.strokeStyle = '#96689f'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(590, 262); g.quadraticCurveTo(660, 250, tw[0], 158);
  g.quadraticCurveTo(845, 340, tw[1], 158); g.quadraticCurveTo(1030, 250, 1100, 262); g.stroke();
  for (let x = tw[0] + 14; x < tw[1]; x += 14) { const k = (x - tw[0]) / (tw[1] - tw[0]); L(g, [[x, 158 + 364 * k * (1 - k)], [x, 260]], 'rgba(150,104,159,.7)', 1); }
  tw.forEach(x => { R(g, x - 9, 154, 5, 126, '#96689f'); R(g, x + 4, 154, 5, 126, '#96689f'); R(g, x - 10, 154, 20, 6, '#96689f'); R(g, x - 8, 196, 16, 4, '#96689f'); R(g, x - 9, 156, 2, 100, LIT); });
  R(g, 590, 259, 520, 6, '#8f619c'); R(g, 590, 259, 520, 1.6, LIT);
  // deniz
  R(g, -10, 278, FAR_W + 20, 62, lin(g, 0, 278, 0, 340, ['#f2aebb', '#b58ac8', '#8f7cc4']));
  for (let i = 0; i < 150; i++) R(g, hash(i) * FAR_W, 282 + hash(i + 3) * 40, 6 + hash(i + 5) * 20, 1.4, i % 3 ? 'rgba(255,232,190,.55)' : 'rgba(120,90,170,.35)', 1);
  // tepe üstü ev kümeleri
  const houses = (x0, x1, base, rise, n, seed) => {
    for (let i = 0; i < n; i++) {
      const k = hash(seed + i), x = x0 + (x1 - x0) * k, hill = Math.sin(k * Math.PI), row = hash(seed + i + 50);
      const w = 9 + hash(seed + i + 7) * 12, h = 9 + hash(seed + i + 8) * 16, y = base - hill * rise * row;
      R(g, x, y - h, w, h + 8, ['#c78bb6', '#b681bd', '#d99aae', '#a97cbb', '#e3a9ad'][i % 5]);
      F(g, poly([[x - 1.5, y - h], [x + w / 2, y - h - 6], [x + w + 1.5, y - h]]), '#a86d9f');
      R(g, x + 2, y - h + 3, 2.4, 3.4, i % 4 ? '#8a62a6' : '#ffe0a0'); R(g, x, y - h, 1.6, h, 'rgba(255,215,180,.55)');
    }
  };
  // Galata tepesi ve kulesi
  F(g, blob([[30, 330], [100, 262], [235, 214], [370, 258], [470, 330]], .9), C2);
  R(g, 214, 122, 44, 108, C); R(g, 214, 122, 14, 108, LIT);
  R(g, 208, 112, 56, 12, C); R(g, 208, 112, 56, 3, LIT);
  R(g, 217, 90, 38, 24, C); R(g, 217, 90, 11, 24, LIT);
  for (let i = 0; i < 4; i++) { F(g, rr(220 + i * 9, 95, 5, 12, 3), '#7d589f'); F(g, rr(218 + i * 10, 134, 5, 10, 3), '#7d589f'); }
  for (let x = 210; x < 263; x += 6) R(g, x, 104, 1.4, 10, '#7d589f');
  F(g, poly([[212, 92], [236, 46], [260, 92]]), '#8d629f'); F(g, poly([[212, 92], [236, 46], [229, 92]]), '#cf8fa8');
  L(g, [[236, 48], [236, 30]], '#8d629f', 2); F(g, oval(236, 36, 2.6), '#ffdf9a');
  houses(60, 430, 318, 74, 90, 100);
  // tarihi yarımada: camiler
  F(g, blob([[1060, 332], [1150, 262], [1300, 240], [1470, 258], [1610, 332]], .9), C2);
  const minaret = (x, y, h) => {
    R(g, x - 3.5, y - h, 7, h, C); R(g, x - 3.5, y - h, 2.4, h, LIT);
    [0.55, 0.78].forEach(k => { R(g, x - 7, y - h * k, 14, 4, C); R(g, x - 7, y - h * k, 14, 1.4, LIT); });
    F(g, poly([[x - 4.5, y - h], [x, y - h - 26], [x + 4.5, y - h]]), '#8d629f'); L(g, [[x, y - h - 24], [x, y - h - 34]], '#8d629f', 1.3);
  };
  const dome = (x, y, r) => {
    const p = new Path2D(); p.moveTo(x - r, y); p.bezierCurveTo(x - r, y - r * 1.15, x + r, y - r * 1.15, x + r, y); p.closePath();
    F(g, p, C); const q = new Path2D(); q.moveTo(x - r * .9, y - 2); q.bezierCurveTo(x - r * .85, y - r * .8, x - r * .4, y - r * .9, x - r * .1, y - r * .86); q.bezierCurveTo(x - r * .55, y - r * .65, x - r * .65, y - r * .35, x - r * .62, y - 2); F(g, q, LIT);
    L(g, [[x, y - r * .84], [x, y - r * .84 - 11]], '#8d629f', 1.6); F(g, oval(x, y - r * .84 - 9, 2.2), '#ffdf9a');
  };
  const mosque = (x, y, s) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    minaret(-92, 6, 128); minaret(92, 6, 128); minaret(-66, -14, 98); minaret(66, -14, 98);
    R(g, -70, -28, 140, 40, C); R(g, -46, -46, 92, 20, C);
    dome(-48, -24, 24); dome(48, -24, 24); dome(0, -44, 46);
    for (let i = 0; i < 9; i++) F(g, rr(-36 + i * 8.5, -42, 3.6, 8, 2), '#ffd9a6');
    for (let i = 0; i < 11; i++) F(g, rr(-62 + i * 12, -18, 5, 11, 3), '#7d589f');
    g.restore();
  };
  mosque(1270, 260, 1); mosque(1525, 280, .66);
  houses(1070, 1600, 318, 56, 100, 300);
  houses(480, 640, 292, 16, 14, 500); houses(1620, 1760, 300, 20, 14, 600); houses(-40, 60, 300, 20, 10, 700);
  // kıyı ağaçları
  for (let i = 0; i < 70; i++) { const x = hash(i + 40) * FAR_W; if (x > 480 && x < 1080) continue; const r = 5 + hash(i) * 8; F(g, oval(x, 320 - r * .5, r, r * .9), '#8e74ad'); F(g, oval(x - r * .3, 320 - r * .8, r * .5), '#b48cb4'); }
  R(g, -10, 320, FAR_W + 20, 90, '#8e74ad');
  haze(g, 'rgba(255,190,170,.16)', -60, 0, FAR_W + 120, 420);
}
const far = () => sprite('st-far', FAR_W, 400, 0, 0, farDraw);

const ferry = () => sprite('st-ferry', 100, 46, 50, 34, g => {
  F(g, poly([[-44, -4], [42, -4], [32, 9], [-36, 9]]), '#6c4f94'); R(g, -40, 3, 76, 3, '#d9707c');
  F(g, rr(-32, -15, 60, 12, 3), '#fff0e0'); F(g, rr(-22, -23, 40, 9, 3), '#ffe3d4');
  for (let i = 0; i < 9; i++) R(g, -28 + i * 6, -12, 3, 5, '#8268aa');
  R(g, -4, -34, 10, 12, '#ffd27a'); R(g, -4, -34, 10, 4, '#6c4f94'); L(g, [[20, -22], [20, -33]], '#6c4f94', 1.4);
});

/* ================= Balat evleri (orta katman) ================= */
const WALLS = ['#f0a35e', '#53b7b4', '#e8849c', '#f4c95d', '#8f86d6', '#93c47d', '#e9776b', '#6fa3dc', '#f3d3a8', '#c88bc4', '#5fb598', '#f2b09a'];
const HW = [108, 92, 122, 100, 86, 116, 104, 96, 128, 90, 110, 98];
const HH = [196, 236, 170, 214, 248, 184, 226, 162, 204, 240, 178, 218];
const FRAME = '#fff3df', GLASS = '#5d5698', SHADE = 'rgba(92,40,120,.24)';

function windowAt(g, x, y, w, h, k, shutter) {
  if (shutter) { R(g, x - 8, y, 7, h, shutter); R(g, x + w + 1, y, 7, h, shutter); for (let i = 4; i < h - 2; i += 5) { R(g, x - 7, y + i, 5, 1.3, SHADE); R(g, x + w + 2, y + i, 5, 1.3, SHADE); } }
  F(g, rr(x - 2.5, y - 2.5, w + 5, h + 5, k > .6 ? [w / 2, w / 2, 2, 2] : 3), FRAME);
  F(g, rr(x, y, w, h, k > .6 ? [w / 2, w / 2, 1, 1] : 1), k < .18 ? '#ffd98a' : GLASS);
  if (k >= .18) F(g, poly([[x, y + h * .65], [x + w * .65, y], [x + w, y], [x + w, y + h * .12], [x + w * .12, y + h], [x, y + h]]), 'rgba(255,205,205,.34)');
  R(g, x + w / 2 - .8, y, 1.6, h, FRAME); R(g, x, y + h * .42, w, 1.6, FRAME);
  if (k > .35 && k < .6) { F(g, poly([[x, y], [x + w * .42, y], [x, y + h * .7]]), '#ffb6b0'); F(g, poly([[x + w, y], [x + w * .58, y], [x + w, y + h * .7]]), '#ffb6b0'); }
  R(g, x - 4, y + h + 1.5, w + 8, 3.5, '#ffe2c4'); R(g, x - 3, y + h + 5, w + 6, 3, SHADE);
}
function flowerPot(g, x, y, i) {
  F(g, poly([[x - 6, y - 8], [x + 6, y - 8], [x + 4, y], [x - 4, y]]), '#c9685a');
  for (let j = 0; j < 4; j++) F(g, oval(x - 6 + j * 4, y - 11 - hash(i + j) * 5, 3.4), '#4f9a6c');
  for (let j = 0; j < 3; j++) F(g, oval(x - 4 + j * 4, y - 14 - hash(i + j + 4) * 4, 2), ['#ff7d9c', '#fff0a0', '#ff9a6a'][i % 3]);
}
function sleepingCat(g, x, y, c) {
  F(g, oval(x, y - 7, 12, 7.5), c); F(g, oval(x - 10, y - 9, 6.5), c);
  F(g, poly([[x - 16, y - 12], [x - 14, y - 20], [x - 10, y - 14]]), c); F(g, poly([[x - 9, y - 15], [x - 5, y - 19], [x - 4, y - 11]]), c);
  L(g, [[x - 14, y - 9], [x - 11, y - 8.5]], '#4a2a52', 1); limb(g, [[x + 10, y - 5], [x + 14, y + 1], [x + 4, y]], 3.4, c, c, 0);
}
function house(i) {
  const w = HW[i], h = HH[i];
  return sprite('st-house' + i, w + 24, h + 70, 12, h + 60, g => {
    const wall = WALLS[i], trim = WALLS[(i + 4) % 12], top = -h;
    // çatı
    if (i % 3 === 0) { F(g, poly([[-6, top + 2], [w * .5, top - 30], [w + 6, top + 2]]), '#c46a62'); F(g, poly([[-6, top + 2], [w * .5, top - 30], [w * .5, top - 24], [6, top + 2]]), '#e8937a'); F(g, oval(w * .5, top - 10, 6), FRAME); F(g, oval(w * .5, top - 10, 3.8), GLASS); }
    else if (i % 3 === 1) { R(g, -5, top - 8, w + 10, 10, '#b9605f', 3); for (let x = -4; x < w + 2; x += 9) F(g, oval(x + 4, top - 7, 4.5, 6), '#d97d66'); }
    else { F(g, blob([[0, top + 4], [w * .2, top - 16], [w * .5, top - 25], [w * .8, top - 16], [w, top + 4]], .7), wall); R(g, -4, top - 2, w + 8, 7, FRAME, 3); F(g, oval(w / 2, top - 11, 5), FRAME); }
    // baca + çanak anten
    R(g, w * .72, top - 30, 13, 26, '#b9605f'); R(g, w * .72 - 2, top - 33, 17, 5, '#e8937a');
    if (i % 2) { const dx = w * .2; L(g, [[dx, top - 2], [dx, top - 18]], '#6e5a8c', 2); F(g, oval(dx + 2, top - 22, 13, 11, -.5), '#f4e8ee'); F(g, oval(dx + 4, top - 21, 9, 7.5, -.5), '#cdbbd6'); L(g, [[dx + 3, top - 22], [dx + 14, top - 30]], '#6e5a8c', 1.4); }
    // gövde
    R(g, 0, top, w, h + 10, wall);
    R(g, w - 10, top, 10, h + 10, SHADE); R(g, 0, top, 3, h, 'rgba(255,240,215,.6)'); R(g, 0, top, w, 7, SHADE);
    if (i % 4 === 2) for (let y = top + 16; y < -10; y += 9) R(g, 0, y, w, 1.4, 'rgba(92,40,120,.13)');
    else for (let j = 0; j < 7; j++) { const x = 6 + hash(i * 9 + j) * (w - 26), y = top + 14 + hash(i * 7 + j) * (h - 40); R(g, x, y, 9, 3.4, 'rgba(92,40,120,.12)', 1); R(g, x + 6, y + 5, 9, 3.4, 'rgba(92,40,120,.12)', 1); }
    // cumba (çıkma)
    const floors = Math.floor((h - 70) / 58), bay = i % 2 === 0 || i % 5 === 0;
    for (let f = 0; f < floors; f++) {
      const y = top + 20 + f * 58, inBay = bay && f < 2;
      if (inBay) {
        const bx = w * .17, bw = w * .66;
        R(g, bx + 7, y - 6, bw, 58, SHADE); R(g, bx, y - 10, bw, 56, wall); R(g, bx, y - 10, bw, 56, 'rgba(255,240,220,.18)');
        R(g, bx - 4, y - 14, bw + 8, 6, FRAME, 2); R(g, bx - 3, y + 44, bw + 6, 6, trim, 2);
        if (f === Math.min(1, floors - 1)) [bx + 8, bx + bw - 8].forEach(x => F(g, poly([[x - 5, y + 50], [x + 5, y + 50], [x - 1, y + 63]]), trim));
        const ww = (bw - 30) / 2; windowAt(g, bx + 9, y + 2, ww, 32, hash(i + f * 3)); windowAt(g, bx + 21 + ww, y + 2, ww, 32, hash(i + f * 3 + 1));
      } else {
        const n = w > 100 ? 3 : 2, ww = 19, gap = (w - n * ww) / (n + 1);
        for (let c = 0; c < n; c++) {
          const x = gap + c * (ww + gap), k = hash(i * 11 + f * 5 + c);
          windowAt(g, x, y, ww, 30, k, k > .72 && n === 2 ? trim : null);
          if (hash(i * 3 + f + c * 7) > .72) flowerPot(g, x + ww / 2, y + 32, i + c);
          if (k > .12 && k < .18) { R(g, x + 5, y + 24, 6, 8, '#ffe9c0', 2); }
        }
      }
    }
    // klima + uyuyan kedi
    if (i % 3 !== 2) {
      const x = i % 2 ? w - 34 : 8, y = -62;
      R(g, x + 3, y + 3, 28, 18, SHADE); R(g, x, y, 28, 18, '#f1e7ee', 3); F(g, oval(x + 10, y + 9, 6), '#bba8c8'); for (let j = 0; j < 4; j++) R(g, x + 19, y + 4 + j * 3, 7, 1.3, '#bba8c8');
      if (i % 4 === 0 || i === 7) sleepingCat(g, x + 15, y + 1, i % 8 ? '#f39a50' : '#5d4a78');
      L(g, [[x + 26, y + 18], [x + 28, y + 36], [x + 24, -6]], '#7b6699', 1.6);
    }
    // giriş kapısı + tente
    const dx = i % 2 ? 16 : w - 46;
    F(g, rr(dx - 3, -46, 34, 52, [17, 17, 0, 0]), FRAME); F(g, rr(dx, -43, 28, 49, [14, 14, 0, 0]), trim); R(g, dx + 13, -40, 2, 46, SHADE); F(g, oval(dx + 9, -18, 2), '#ffe08a');
    L(g, [[w - 4, top + 6], [w - 4, 0]], '#7b6699', 3);
    haze(g, 'rgba(255,180,188,.34)', -12, -h - 60, w + 24, h + 70);
  }, HS); // ekrandaki ölçekte pişirilir: kare başı yeniden örnekleme yok
}

// evler arası manzara boşluğu: korkuluk, küçük çatılar, servi
const seaView = () => sprite('st-view', 300, 130, 0, 120, g => {
  [[30, 46, '#d99aae'], [96, 30, '#b88fc4'], [190, 40, '#e8ab9c'], [250, 54, '#a996d0']].forEach(([x, h, c]) => { R(g, x, -h, 52, h, c); F(g, poly([[x - 5, -h], [x + 26, -h - 18], [x + 57, -h]]), '#b97690'); for (let k = 0; k < 2; k++) R(g, x + 9 + k * 24, -h + 9, 10, 13, '#8a70ac', 2); });
  [[80, 92], [170, 68]].forEach(([x, h]) => { F(g, blob([[x, 0], [x - 14, -h * .35], [x, -h], [x + 14, -h * .35]], .8), '#6f8c94'); F(g, blob([[x - 2, -8], [x - 10, -h * .36], [x - 1, -h * .9], [x + 1, -h * .4]], .8), '#8fa89c'); });
  R(g, 0, -24, 300, 30, '#c895a6'); R(g, 0, -28, 300, 6, '#f2c4b8', 2);
  for (let x = 8; x < 300; x += 18) R(g, x, -20, 7, 16, '#a9779c', 3);
});

/* ================= Yakın katman: dükkânlar, çınarlar, direkler ================= */
const SHOPS = [
  { n: 'SİMİTÇİ NURİ', w: 210, wall: '#d98a5a', sign: '#7c3b62', aw: '#e8a24a' },
  { n: 'ÇAY OCAĞI', w: 180, wall: '#3f9c9a', sign: '#2f4d7c', aw: '#2f7f8c' },
  { n: 'BERBER CEMAL', w: 190, wall: '#7f78c4', sign: '#3b3474', aw: '#5a62b0' },
  { n: 'MAHALLE BAKKALI', w: 230, wall: '#8fae6a', sign: '#355f56', aw: '#4f9a78' },
  { n: 'ÇİÇEKÇİ LALE', w: 170, wall: '#d58aa6', sign: '#6e3a78', aw: '#a85c96' }
];
function shop(i) {
  const s = SHOPS[i], w = s.w;
  return sprite('st-shop' + i, w + 40, 196, 20, 176, g => {
    R(g, 0, -138, w, 140, s.wall); R(g, w - 9, -138, 9, 140, SHADE);
    R(g, -6, -150, w + 12, 13, '#f7d9bd', 4); R(g, -3, -138, w + 6, 4, SHADE);
    F(g, rr(12, -135, w - 24, 25, 7), s.sign); F(g, rr(15, -132, w - 30, 19, 5), 'rgba(255,240,215,.12)');
    label(g, s.n, w / 2, -122, 16, '#ffe9c2', 'center', s.sign, 0);
    // vitrin ve kapı
    R(g, 10, -84, w - 70, 68, '#f7ddc0', 4); R(g, 14, -80, w - 78, 60, lin(g, 0, -80, 0, -20, ['#4b3f7e', '#8a5c8c']));
    R(g, w - 52, -88, 40, 90, '#f7ddc0', 4); R(g, w - 48, -84, 32, 86, '#5a4784'); R(g, w - 44, -78, 24, 46, '#8d74ac', 3); F(g, oval(w - 22, -28, 2.4), '#ffd873');
    R(g, 8, -16, w - 66, 18, '#b9777a', 3);
    const inner = w - 78;
    if (i === 0) { for (let r = 0; r < 2; r++) { R(g, 18, -52 + r * 26, inner - 8, 3, '#d9a878'); for (let x = 30; x < inner; x += 24) { g.strokeStyle = '#d98f48'; g.lineWidth = 6; g.stroke(oval(x + r * 6, -61 + r * 26, 8, 7)); R(g, x + r * 6 - 5, -68 + r * 26, 3, 2, '#ffe0a0'); } } }
    if (i === 1) { F(g, rr(24, -58, 26, 34, 8), '#d8c0d8'); F(g, rr(28, -72, 18, 16, 6), '#efe0ee'); L(g, [[50, -48], [62, -58]], '#d8c0d8', 5); for (let x = 70; x < inner; x += 17) { F(g, blob([[x, -36], [x + 9, -36], [x + 7, -30], [x + 9, -23], [x, -23], [x + 2, -30]], .6), '#e99250'); R(g, x - 1, -38, 11, 2, '#fff0d8'); } R(g, 18, -23, inner - 8, 3, '#d9a878'); }
    if (i === 2) { F(g, oval(inner * .34, -54, 18, 22), '#f3d9b0'); F(g, oval(inner * .34, -54, 14, 18), '#a9c4e8'); F(g, blob([[inner * .62, -20], [inner * .6, -44], [inner * .7, -56], [inner * .82, -44], [inner * .8, -20]]), '#d77b86'); for (let k = 0; k < 4; k++) R(g, 22 + k * 9, -34, 5, 12, ['#e8a0b0', '#8fd0cc', '#f3cf7a', '#c9a0e0'][k], 2); }
    if (i === 3) { for (let r = 0; r < 3; r++) { R(g, 18, -61 + r * 20, inner - 8, 2.5, '#d9a878'); for (let x = 20; x < inner + 2; x += 11) R(g, x, -74 + r * 20 + hash(x + r) * 4, 8, 13 - hash(x + r) * 4, ['#d9707c', '#e8b65a', '#6cb0b4', '#a98ad0', '#8cbb72'][Math.floor(hash(x * 3 + r) * 5)], 2); } }
    if (i === 4) { for (let k = 0; k < 9; k++) { const x = 24 + k * (inner - 16) / 8, y = -40 - hash(k) * 24; L(g, [[x, -22], [x, y]], '#6fa878', 2); F(g, oval(x, y, 7), ['#f59ab2', '#f6d072', '#c49ae0', '#fff0e0'][k % 4]); F(g, oval(x, y, 2.4), '#a85c6c'); } R(g, 20, -30, inner - 12, 12, '#c9786a', 3); }
    F(g, poly([[14, -80], [46, -80], [18, -34], [14, -34]]), 'rgba(255,230,220,.2)');
    // tente
    const aw = w - 62, n = Math.round(aw / 17), sw = aw / n;
    R(g, 6, -88, aw, 6, SHADE);
    for (let k = 0; k < n; k++) { const x = 6 + k * sw, c = k % 2 ? '#fbe6cb' : s.aw; F(g, poly([[x + 6, -108], [x + sw + 6, -108], [x + sw, -90], [x, -90]]), c); F(g, oval(x + sw / 2, -90, sw / 2, 6), c); }
    R(g, 12, -110, aw, 4, s.sign, 2);
    // kapı önü: kasa, tabure, saksı
    if (i === 1) [26, 66].forEach(x => { R(g, x - 10, -14, 22, 6, '#d9a060', 2); L(g, [[x - 7, -9], [x - 9, 2]], '#a56a48', 3); L(g, [[x + 9, -9], [x + 11, 2]], '#a56a48', 3); R(g, x - 3, -23, 7, 9, '#e99250', 2); });
    if (i === 3 || i === 4) for (let k = 0; k < 3; k++) { const x = 16 + k * 30; R(g, x, -14, 27, 16, '#b98058', 2); R(g, x, -8, 27, 2, SHADE); for (let j = 0; j < 4; j++) F(g, oval(x + 4 + j * 6.4, -15 - (j % 2) * 3, 4.5), ['#ee9a52', '#8cbb62', '#d4717e'][k]); }
    if (i === 0) { R(g, 20, -20, 44, 14, '#c9605f', 4); for (let j = 0; j < 3; j++) { g.strokeStyle = '#d99a50'; g.lineWidth = 4; g.stroke(oval(30 + j * 12, -24, 6, 5)); } [26, 58].forEach(x => F(g, oval(x, -4, 6), '#5a4474')); }
    if (i === 2) { R(g, w - 74, -74, 10, 46, '#f7ead8', 5); g.save(); g.clip(rr(w - 74, -74, 10, 46, 5)); for (let y = -80; y < -20; y += 12) L(g, [[w - 76, y + 8], [w - 62, y - 2]], y % 24 ? '#c9606e' : '#5d70c0', 4); g.restore(); F(g, oval(w - 69, -77, 6), '#d9b56a'); }
    flowerPot(g, w + 8, 2, i);
    haze(g, 'rgba(255,182,170,.17)', -20, -176, w + 40, 196);
  });
}
const tree = v => sprite('st-tree' + v, 220, 290, 110, 276, g => {
  limb(g, [[0, 6], [-4, -70], [2, -140]], 20, '#c9a690', '#c9a690', 0);
  limb(g, [[-2, -105], [-20, -140], [-46, -168]], 9, '#c9a690', '#c9a690', 0); limb(g, [[0, -112], [22, -146], [44, -170]], 9, '#c9a690', '#c9a690', 0);
  for (let i = 0; i < 9; i++) F(g, oval(-6 + hash(i) * 10, -12 - i * 13, 3 + hash(i + 2) * 3, 6), i % 2 ? '#ecd5ba' : '#9d7f86');
  const clumps = [[-55, -180, 40], [52, -184, 42], [0, -215, 52], [-30, -232, 36], [34, -234, 34], [-70, -204, 26], [74, -206, 24], [4, -180, 38]];
  clumps.forEach(([x, y, r]) => F(g, oval(x, y + 5, r, r * .82), '#4f8a7c'));
  clumps.forEach(([x, y, r]) => F(g, oval(x - 4, y - 3, r * .86, r * .68), v ? '#8fae62' : '#69a87a'));
  clumps.forEach(([x, y, r], j) => { for (let i = 0; i < 9; i++) { const a = hash(j * 13 + i) * TAU, d = hash(j * 7 + i) * r * .72; F(g, oval(x - 7 + Math.cos(a) * d, y - 9 + Math.sin(a) * d * .7, 6, 3.4, a), i % 3 ? (v ? '#c6c46c' : '#98c884') : '#f0c470'); } });
  R(g, -22, -2, 44, 9, '#a98292', 3);
  haze(g, 'rgba(255,182,170,.18)', -110, -276, 220, 290);
});
const lamp = () => sprite('st-lamp', 70, 260, 20, 246, g => {
  const c = '#5b4a86';
  limb(g, [[0, 0], [0, -196]], 6, c, c, 0); limb(g, [[0, -192], [2, -220], [28, -212]], 5, c, c, 0);
  R(g, -8, -16, 16, 20, c, 4); R(g, -5, -60, 10, 5, c, 2); R(g, -1, -190, 2, 180, 'rgba(255,215,200,.5)');
  F(g, poly([[18, -212], [40, -212], [35, -190], [23, -190]]), '#ffe3a6'); R(g, 15, -218, 28, 8, c, 4); R(g, 22, -191, 14, 5, c, 2);
  R(g, -14, -130, 12, 18, '#f6d27a', 2); R(g, -12, -126, 8, 2, c); R(g, -12, -120, 8, 2, c);
});
const pole = () => sprite('st-pole', 70, 330, 35, 316, g => {
  limb(g, [[0, 4], [0, -296]], 9, '#8a6a80', '#8a6a80', 0); R(g, -3, -290, 2.4, 290, 'rgba(255,215,190,.55)');
  [-290, -268].forEach(y => { R(g, -26, y, 52, 5, '#6e5276', 2); [-22, -10, 10, 22].forEach(x => F(g, oval(x, y - 2, 3, 4), '#9fd4cc')); });
  R(g, -13, -225, 24, 30, '#a5839a', 3); R(g, -10, -220, 18, 3, '#6e5276'); F(g, rr(-9, -150, 18, 24, 2), '#fff0d8'); R(g, -6, -145, 12, 2, '#a5839a'); R(g, -6, -139, 9, 2, '#a5839a');
  g.strokeStyle = '#4e3a68'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, -200); g.bezierCurveTo(-30, -170, 18, -160, 2, -110); g.stroke();
});

/* ================= Kaldırım ve yol ================= */
const PAVE_W = 480;
const pave = () => sprite('st-pave', PAVE_W + 2, 108, 0, 0, g => { // 0 = y 432
  R(g, 0, 0, PAVE_W + 2, 56, lin(g, 0, 0, 0, 56, ['#c98e9e', '#eab3a2', '#f7c9aa']));
  R(g, 0, 0, PAVE_W + 2, 3, '#8d648e');
  [3, 14, 36, 55].forEach(y => R(g, 0, y, PAVE_W + 2, 1.4, 'rgba(120,66,120,.28)'));
  for (let x = 0; x <= PAVE_W; x += 48) { L(g, [[x + 16, 3], [x, 55]], 'rgba(120,66,120,.26)', 1.4); }
  // hissedilebilir yüzey şeridi
  R(g, 0, 20, PAVE_W + 2, 11, '#eeb869');
  for (let x = 4; x < PAVE_W; x += 16) { R(g, x, 22.5, 11, 2, '#ffdc92', 1); R(g, x - 1.5, 27, 11, 2, '#ffdc92', 1); }
  // bordür
  R(g, 0, 55, PAVE_W + 2, 6, '#ffe0c4'); R(g, 0, 61, PAVE_W + 2, 9, '#b9809c');
  for (let x = 0; x < PAVE_W; x += 60) { R(g, x, 55, 2, 15, 'rgba(90,40,100,.4)'); }
  // yol
  R(g, 0, 70, PAVE_W + 2, 38, lin(g, 0, 70, 0, 108, ['#584079', '#6e5590']));
  R(g, 0, 70, PAVE_W + 2, 5, '#44305f');
  for (let x = 20; x < PAVE_W; x += 160) R(g, x, 93, 74, 6, '#e9c9c4', 3);
  for (let i = 0; i < 70; i++) R(g, hash(i + 70) * (PAVE_W - 4), 78 + hash(i + 90) * 28, 3, 1.6, i % 2 ? '#806aa4' : '#4c3870');
});
const litter = v => sprite('st-litter' + v, 70, 30, 35, 15, g => {
  if (v === 0) { F(g, oval(0, 0, 24, 8), '#a57a94'); F(g, oval(0, -1, 20, 6), '#c49aa6'); for (let x = -12; x <= 12; x += 6) R(g, x, -5, 2, 8, '#8d648e'); }
  if (v === 1) [[-14, 2, .5], [6, -4, -.8], [18, 3, 1.6]].forEach(([x, y, a], i) => { F(g, blob([[x - 8, y], [x - 2, y - 4], [x + 8, y], [x - 2, y + 4]], .7), i % 2 ? '#e9a24e' : '#c97a5a'); });
  if (v === 2) { F(g, oval(0, 0, 28, 6), '#b58cc0'); F(g, oval(-5, -1, 17, 3), '#ffd0bc'); }
  if (v === 3) { R(g, -10, -3, 14, 7, '#fff0dc', 2); F(g, oval(12, 2, 3.5, 2), '#e99250'); }
});

/* ================= Kuşlar ================= */
function pigeon(g, x, y, fly, t, seed) {
  const s = sprite('st-pigeon', 40, 30, 20, 26, q => {
    F(q, blob([[-11, -10], [-2, -15], [7, -13], [16, -7], [6, -4], [-6, -3]], .9), '#8d85b8'); F(q, oval(-9, -15, 5.5), '#7c74aa');
    F(q, oval(-6, -11, 4, 3), '#5fa9a4'); F(q, poly([[-14, -16], [-19, -14], [-14, -13]]), '#f0a860'); F(q, oval(-10.5, -16, 1.3), PAL.ink);
    L(q, [[-2, -4], [-3, 0]], '#e0768a', 1.6); L(q, [[4, -4], [4, 0]], '#e0768a', 1.6);
  });
  const peck = !fly && Math.sin(t * 5 + seed * 9) > .5;
  put(g, s, x, y, peck ? -.28 : fly ? .25 : 0);
  if (fly || Math.sin(t * 2 + seed) > .97) {
    const f = Math.sin(t * 28 + seed * 5);
    F(g, blob([[x - 6, y - 12], [x + 2, y - 14 - f * 17], [x + 14, y - 13 - f * 12], [x + 5, y - 9]], .8), '#b9b0dc');
  }
}
function seagull(g, x, y, s, flap) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const u = flap * 9;
  F(g, blob([[-26, -u], [-12, -5 - u * .5], [0, -2], [12, -5 - u * .5], [26, -u], [12, -u * .3], [0, 4], [-12, -u * .3]], .6), '#fff2ea');
  F(g, poly([[-26, -u], [-18, -4 - u * .7], [-16, -u * .6]]), '#8c6a9c'); F(g, poly([[26, -u], [18, -4 - u * .7], [16, -u * .6]]), '#8c6a9c');
  F(g, oval(0, 1, 8, 4), '#fffaf2'); F(g, poly([[-7, 0], [-13, 2], [-7, 3]]), '#f0a860');
  g.restore();
}

const tram = () => sprite('st-tram', 300, 130, 10, 110, g => {
  L(g, [[126, -92], [146, -106], [168, -92]], '#5b4a86', 2.5);
  F(g, rr(0, -90, 278, 88, [34, 34, 10, 10]), '#d9606c');
  R(g, 8, -76, 262, 36, '#ffe6b8', 10); R(g, 0, -30, 278, 8, '#f6cc62');
  for (let x = 16; x < 250; x += 40) { R(g, x, -71, 33, 30, '#6560a4', 6); F(g, poly([[x + 2, -52], [x + 16, -70], [x + 25, -70], [x + 2, -43]]), 'rgba(255,220,215,.35)'); if (x % 80 === 16) { F(g, oval(x + 17, -55, 6), '#3f3672'); F(g, rr(x + 8, -50, 18, 10, 5), '#3f3672'); } }
  label(g, 'NOSTALJİK', 139, -15, 12, '#ffe6b8', 'center', '#d9606c', 0);
  F(g, oval(268, -20, 6), '#fff0a0'); [34, 74, 204, 244].forEach(x => { F(g, oval(x, 0, 12), '#4a376c'); F(g, oval(x, 0, 5), '#c3aad0'); });
  haze(g, 'rgba(255,182,175,.22)', -10, -110, 300, 130);
});

/* ================= Boss modu örtüsü ================= */
const moodLay = W => sprite('st-mood' + W, W, 540, 0, 0, g => {
  const l = g.createLinearGradient(0, 0, 0, 540);
  [[0, 'rgba(34,8,74,.94)'], [.34, 'rgba(96,14,128,.82)'], [.56, 'rgba(214,28,92,.7)'], [.68, 'rgba(150,20,100,.55)'], [1, 'rgba(48,10,80,.45)']].forEach(s => l.addColorStop(...s));
  R(g, 0, 0, W, 540, l);
  glow(g, W * .2, 232, 190, '#ff4a50', .75); F(g, oval(W * .2, 232, 46), 'rgba(255,92,70,.7)');
  for (let i = 0; i < 9; i++) F(g, blob([[hash(i) * W - 110, 50 + i % 4 * 26], [hash(i) * W, 30 + i % 4 * 26], [hash(i) * W + 130, 52 + i % 4 * 26], [hash(i) * W, 62 + i % 4 * 26]], .9), 'rgba(30,4,60,.35)');
}, .5);

/* ================= Dizilimler ================= */
function layout(items) { let x = 0; const list = items.map(it => { const o = { ...it, x }; x += it.w; return o; }); return { list, len: x }; }
const HS = .82; // ev ölçeği: arkadaki Boğaz görünsün
const houseRow = layout(Array.from({ length: 72 }, (_, i) => {
  const v = (i * 5 + Math.floor(i / 12) * 7) % 12, view = i % 6 === 5, gap = view ? 250 + Math.floor(hash(i) * 150) : i % 6 === 2 ? 40 : -3;
  return { v, w: HW[v] * HS + gap, gap, view, i };
}));
// yakın katman: dükkân, çınar, lamba ve direkler karışık
const nearRow = layout(Array.from({ length: 48 }, (_, i) => {
  const kind = ['shop', 'tree', 'gap', 'shop', 'lamp', 'gap', 'shop', 'pole'][(i + Math.floor(i / 8) * 3) % 8];
  const v = kind === 'shop' ? Math.floor(i * .7 + Math.floor(i / 5)) % 5 : i % 2;
  const w = kind === 'shop' ? SHOPS[v].w + 40 : kind === 'tree' ? 170 : kind === 'gap' ? 130 + hash(i) * 170 : 110;
  return { kind, v, w, i };
}));
function each(row, off, W, pad, fn) {
  const o = mod(off, row.len);
  for (const base of [-o - row.len, -o, -o + row.len]) {
    if (base > W + pad || base + row.len < -pad) continue;
    for (const it of row.list) { const x = base + it.x; if (x > W + pad) break; if (x + it.w > -pad) fn(it, x); }
  }
}

export function bakeBack(W) {
  dropSprites('st-sky'); dropSprites('st-mood');
  sky(W); moodLay(W); far(); ferry(); pave(); tram(); lamp(); pole(); tree(0); tree(1);
  for (let i = 0; i < 3; i++) cloud(i);
  for (let i = 0; i < 4; i++) litter(i);
  seaView(); for (let i = 0; i < 12; i++) house(i);
  for (let i = 0; i < 5; i++) shop(i);
}

const LAUNDRY = ['#fff2e2', '#8fd0d4', '#f6b8c4', '#f7d27a', '#b4a2e6'];
function laundry(g, x0, y, x1, t, seed) {
  const sag = 14;
  g.strokeStyle = '#8b6c98'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); g.stroke();
  for (let i = 0; i < 4; i++) {
    const k = .14 + i * .24, x = x0 + (x1 - x0) * k, yy = y + 4 * sag * k * (1 - k), sw = Math.sin(t * 2.2 + seed + i) * 3, c = LAUNDRY[(seed + i) % 5];
    g.fillStyle = c; g.beginPath();
    if ((seed + i) % 3 === 0) { g.moveTo(x - 9, yy); g.lineTo(x + 9, yy); g.lineTo(x + 10 + sw, yy + 26); g.lineTo(x + 3 + sw, yy + 26); g.lineTo(x, yy + 11); g.lineTo(x - 3 + sw, yy + 26); g.lineTo(x - 10 + sw, yy + 26); }
    else { g.moveTo(x - 8, yy); g.lineTo(x + 8, yy); g.lineTo(x + 15, yy + 8); g.lineTo(x + 9, yy + 11); g.lineTo(x + 9 + sw, yy + 25); g.lineTo(x - 9 + sw, yy + 25); g.lineTo(x - 9, yy + 11); g.lineTo(x - 15, yy + 8); }
    g.fill();
  }
}

export function drawBack(g, W, scroll, t, mood = 0) {
  put(g, sky(W), 0, 0);
  // bulutlar: iki derinlik, yavaş kayar
  for (let i = 0; i < 6; i++) {
    const span = W + 500, x = mod(hash(i + 2) * 180 + i * span / 6 - t * (5 + i % 3 * 3) - scroll * .012, span) - 220;
    put(g, cloud(i % 3), x, 62 + [0, 74, 26, 108, 8, 60][i], 0, i % 2 ? .62 : 1);
  }
  // süzülen martılar
  for (let i = 0; i < 4; i++) {
    const span = W + 320, x = span - mod(t * (34 + i * 11) + i * 370 + scroll * .03, span) - 100;
    seagull(g, x, 78 + i * 34 + Math.sin(t * .9 + i * 2) * 12, .5 + i % 3 * .16, Math.sin(t * 5 + i * 2) * (Math.sin(t * .7 + i) > 0 ? 1 : .15) + .2);
  }
  // Boğaz silueti
  const fx = mod(scroll * .045 + 60, FAR_W);
  for (let x = -fx; x < W; x += FAR_W) {
    put(g, far(), x, 16);
  }
  const vx = W + 100 - mod(t * 13 + scroll * .05 + W * .45, W + 500);
  put(g, ferry(), vx, 316 + Math.sin(t * 1.6) * 1.2);
  g.fillStyle = 'rgba(255,240,215,.7)'; for (let i = 0; i < 4; i++) g.fillRect(vx + 46 + i * 15 + Math.sin(t * 4 + i) * 3, 322 + i % 2 * 2, 11 - i * 2, 1.6);
  for (let i = 0; i < 10; i++) { const a = Math.sin(t * 3 + i * 2.4); if (a > .3) g.fillRect(mod(hash(i) * 1900 - scroll * .045, W), 298 + hash(i + 4) * 30, 9 * a, 1.8); }
  // Balat evleri
  each(houseRow, scroll * .2, W, 420, (it, x) => {
    const h = HH[it.v] * HS, w = HW[it.v] * HS; put(g, house(it.v), x, 426, 0, HS);
    if (it.view) put(g, seaView(), x + w - 4, 426, 0, (it.gap + 8) / 300, 1);
    else if (it.gap > 0) laundry(g, x + w - 5, 310 + hash(it.i) * 30, x + it.w + 5, t, it.i);
    if (it.i % 7 === 3) laundry(g, x + 8, 426 - h * .5, x + w - 8, t, it.i);
    if (it.i % 5 === 1) for (let k = 0; k < 3; k++) { // baca dumanı
      const a = mod(t * .45 + k / 3 + it.i, 1);
      g.fillStyle = `rgba(255,232,226,${(.5 * (1 - a)).toFixed(2)})`; g.beginPath(); g.arc(x + w * .72 + 5 + a * 22, 426 - h - 30 - a * 34, 4 + a * 8, 0, TAU); g.fill();
    }
  });
  // nostaljik tramvay: ara sıra geçer
  const tk = mod(t + 13, 19);
  if (tk < 9) put(g, tram(), W + 40 - tk * (W + 400) / 9, 424 + Math.sin(t * 18) * .7);
  R(g, 0, 420, W, 16, '#a9779c'); R(g, 0, 420, W, 3, '#dda6ac');
  // dükkânlar, çınarlar, direkler
  const off = scroll * .62;
  let lastPole = null;
  each(nearRow, off, W, 320, (it, x) => {
    if (it.kind === 'shop') put(g, shop(it.v), x + 20, 438);
    else if (it.kind === 'tree') put(g, tree(it.v), x + 85, 440, Math.sin(t * 1.1 + it.i) * .008);
    else if (it.kind === 'lamp') { put(g, lamp(), x + 40, 440); glow(g, x + 69, 242, 24, '#ffe9a8', .5 + Math.sin(t * 3 + it.i) * .06); }
    else if (it.kind === 'pole') {
      const px = x + 55; put(g, pole(), px, 440);
      if (lastPole !== null) {
        g.strokeStyle = 'rgba(78,52,100,.55)'; g.lineWidth = 1.3;
        [[150, -22, 30], [150, 22, 40], [172, -10, 52]].forEach(([y, dx, s]) => { g.beginPath(); g.moveTo(lastPole + dx, y); g.quadraticCurveTo((lastPole + px) / 2 + dx, y + s + Math.sin(t * 1.4) * 2, px + dx, y); g.stroke(); });
      }
      lastPole = px;
    } else if (it.i % 2 === 0) { // boşluk: bank ya da çöp kovası yerine alçak bahçe duvarı
      R(g, x + 6, 408, it.w - 12, 30, '#c58c9c', 4); R(g, x + 3, 404, it.w - 6, 8, '#f0bfb0', 3);
      for (let k = 14; k < it.w - 14; k += 22) { g.fillStyle = k % 44 > 22 ? '#6f9e78' : '#85b47e'; g.beginPath(); g.arc(x + k, 404, 11 + hash(it.i + k) * 6, Math.PI, 0); g.fill(); }
    }
  });
  // kaldırım
  const po = mod(scroll, PAVE_W);
  for (let x = -po; x < W; x += PAVE_W) put(g, pave(), x, 432);
  for (let n = Math.floor(scroll / 390) - 1; n * 390 - scroll < W + 40; n++) {
    if (hash(n + 21) < .35) continue;
    const v = Math.floor(hash(n + 5) * 4), x = n * 390 - scroll + hash(n) * 250;
    put(g, litter(v), x, v === 0 ? 517 : 472);
  }
  // güvercinler: yaklaşınca havalanır
  for (let n = Math.floor((scroll - 500) / 1150); n * 1150 - scroll < W + 200; n++) {
    const x = n * 1150 + hash(n + 33) * 500 - scroll;
    for (let i = 0; i < 2 + Math.floor(hash(n) * 3); i++) {
      const px = x + i * 27 + hash(n * 7 + i) * 14, k = clamp((380 + i * 24 - px) / 240, 0, 2.6);
      pigeon(g, px + k * (60 + i * 50), 462 + hash(n + i) * 9 - k * k * (70 + i * 22) - k * 60, k > 0, t, n + i * .37);
    }
  }
  if (mood > 0) put(g, moodLay(W), 0, 0, 0, 1, 1, clamp(mood, 0, 1));
}

/* ================= Ön plan: ince derinlik siluetleri ================= */
const frontSpr = v => sprite('st-front' + v, 240, 100, 120, 50, g => {
  const d = '#3a1c5c', d2 = '#52307a';
  if (v === 0) for (let i = 0; i < 16; i++) { const x = -70 + hash(i) * 140, y = 18 - Math.sin((x + 80) / 160 * Math.PI) * 20 + hash(i + 3) * 14; F(g, oval(x, y, 20, 9, hash(i + 1) * 3 - 1.5), i % 3 ? d : d2); }
  if (v === 1) { [-30, 34].forEach(x => { F(g, rr(x - 7, -2, 14, 55, 6), d); F(g, oval(x, -5, 10), d); R(g, x - 7, 10, 14, 5, d2); }); L(g, [[-30, 4], [2, 16], [34, 4]], d, 3); }
  if (v === 2) F(g, blob([[-86, 52], [-66, 14], [-30, -4], [12, -12], [50, 2], [76, 20], [88, 52]], .8), d);
  if (v === 2) for (let i = 0; i < 26; i++) { // yapraklı çalı
    const a = -Math.PI * (.08 + .84 * hash(i)), r = 14 + hash(i + 5) * 22, x = Math.cos(a) * r * 2, y = 30 + Math.sin(a) * r;
    F(g, blob([[x, y], [x + Math.cos(a) * 11 - Math.sin(a) * 7, y + Math.sin(a) * 11 + Math.cos(a) * 7], [x + Math.cos(a) * 26, y + Math.sin(a) * 26], [x + Math.cos(a) * 11 + Math.sin(a) * 7, y + Math.sin(a) * 11 - Math.cos(a) * 7]], .7), i % 3 ? d : d2);
  }
  if (v === 3) { // üstten sarkan yapraklar: ekran kenarından çıkar
    F(g, blob([[-105, -50], [105, -50], [70, -26], [20, -18], [-20, -28], [-70, -16]], .6), d);
    for (let i = 0; i < 34; i++) { const x = -92 + i * 5.5, y = -30 + hash(i) * 16 + Math.sin(i * .8) * 5; F(g, blob([[x, y - 9], [x + 6, y], [x, y + 9], [x - 6, y]], .8), i % 4 ? d : d2); }
  }
});
export function drawFront(g, W, scroll, t) {
  const s = scroll * 1.45;
  for (let n = Math.floor(s / 760) - 1; n * 760 - s < W + 140; n++) {
    if (hash(n + 61) < .25) continue;
    const x = n * 760 + hash(n + 8) * 460 - s, v = Math.floor(hash(n + 12) * 3);
    put(g, frontSpr(v), x, v === 0 ? 532 : v === 1 ? 512 : 522, v === 0 ? Math.sin(t * 2.4 + n) * .03 : 0, v === 2 ? .9 : 1);
  }
  for (let n = Math.floor(s / 1900) - 1; n * 1900 - s < W + 140; n++) {
    const x = n * 1900 + hash(n + 2) * 900 - s;
    put(g, frontSpr(3), x, 14, Math.sin(t * 1.7 + n) * .02, 1.1, .8);
  }
}

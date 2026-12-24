// İstanbul sokağı arka planı: gün doğumu, siluet, Balat evleri, dükkânlar, kaldırım.
import { icedCup } from './drinks.js';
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
});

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

const WINS = [];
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
    const wall = WALLS[i], trim = WALLS[(i + 4) % 12], top = -h, wins = WINS[i] = [];
    const win = (x, y, ww, wh, k, sh) => { if (k >= .18) wins.push([x + ww * .3, y + wh * .25]); windowAt(g, x, y, ww, wh, k, sh); };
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
        const ww = (bw - 30) / 2; win(bx + 9, y + 2, ww, 32, hash(i + f * 3)); win(bx + 21 + ww, y + 2, ww, 32, hash(i + f * 3 + 1));
      } else {
        const n = w > 100 ? 3 : 2, ww = 19, gap = (w - n * ww) / (n + 1);
        for (let c = 0; c < n; c++) {
          const x = gap + c * (ww + gap), k = hash(i * 11 + f * 5 + c);
          win(x, y, ww, 30, k, k > .72 && n === 2 ? trim : null);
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
const AO = 'rgba(80,30,120,.3)', AO2 = 'rgba(80,30,120,.16)', RIM = '#ffdca8', LINE = 'rgba(62,28,92,.75)';
const box = (g, x, y, w, h, c, r = 2, lw = 1.4) => { const p = rr(x, y, w, h, r); F(g, p, c); g.strokeStyle = LINE; g.lineWidth = lw; g.stroke(p); R(g, x + 1.5, y + 1, w - 3, 1.2, 'rgba(255,232,196,.75)'); };
function bricks(g, x, y, w, h, seed) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (let r = 0; r * 8 < h; r++) {
    R(g, x, y + r * 8, w, 1.1, 'rgba(255,226,200,.34)');
    for (let cx = x - (r % 2) * 9; cx < x + w; cx += 18) {
      const k = hash(seed + r * 31 + cx);
      R(g, cx, y + r * 8 + 1, 1.1, 7, 'rgba(255,226,200,.3)');
      if (k > .68) R(g, cx + 1.5, y + r * 8 + 1.5, 15.5, 6, k > .85 ? 'rgba(255,190,140,.28)' : 'rgba(92,30,110,.2)', 1);
      else R(g, cx + 2, y + r * 8 + 6.6, 14, 1, 'rgba(92,30,110,.25)');
    }
  }
  g.restore();
}
function plaster(g, x, y, w, h, seed) {
  for (let i = 0; i < w * h / 130; i++) { const k = hash(seed + i * 1.7); R(g, x + hash(seed + i) * (w - 3), y + hash(seed + i * 3.1) * (h - 2), 1 + k * 2, 1.1, i % 2 ? 'rgba(255,236,216,.4)' : 'rgba(80,30,120,.2)'); }
  for (let i = 0; i < 2; i++) { let cx = x + 10 + hash(seed + i * 9) * (w - 20), cy = y + 2; const pts = [[cx, cy]]; for (let k = 0; k < 4; k++) pts.push([cx += (hash(seed + k + i * 5) - .5) * 9, cy += 4 + hash(seed + k) * 4]); L(g, pts, 'rgba(80,30,100,.3)', 1); }
}
function reflection(g, x, y, w, h) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  R(g, x, y, w, h, lin(g, 0, y, 0, y + h, ['rgba(255,150,190,.2)', 'rgba(255,190,130,.28)', 'rgba(255,190,130,0)']));
  // camda karşı sıranın silueti
  for (let i = 0, cx = x; cx < x + w; i++) { const bw = 12 + hash(i + w) * 14, bh = 8 + hash(i * 3 + w) * 18; R(g, cx, y + h * .42 - bh, bw, bh, 'rgba(255,200,170,.14)'); cx += bw; }
  [[.1, 9], [.2, 3], [.66, 15], [.82, 3]].forEach(([k, bw]) => F(g, poly([[x + w * k, y + h], [x + w * k + h * .7, y], [x + w * k + h * .7 + bw, y], [x + w * k + bw, y + h]]), 'rgba(255,240,224,.2)'));
  g.restore();
}
// küçük çizimli fiyat kartı
function card(g, x, y, kind, price) {
  L(g, [[x - 8, y - 6], [x, y - 11], [x + 8, y - 6]], LINE, 1);
  box(g, x - 13, y - 7, 26, 22, '#fff2da', 3, 1.2);
  if (kind === 'simit') { g.strokeStyle = '#d98a3a'; g.lineWidth = 3; g.stroke(oval(x, y, 5, 4.2)); }
  else if (kind === 'tea') { F(g, blob([[x - 4, y - 5], [x + 4, y - 5], [x + 2, y], [x + 4, y + 4], [x - 4, y + 4], [x - 2, y]], .5), '#d8602a'); R(g, x - 6, y + 4, 12, 1.6, '#c0485c'); }
  else if (kind === 'cut') { L(g, [[x - 5, y - 4], [x + 5, y + 2]], '#5a62b0', 1.6); L(g, [[x + 5, y - 4], [x - 5, y + 2]], '#5a62b0', 1.6); g.strokeStyle = '#5a62b0'; g.lineWidth = 1.4; g.stroke(oval(x - 6, y + 3, 2.2)); g.stroke(oval(x + 6, y + 3, 2.2)); }
  else if (kind === 'ice') { g.save(); g.translate(x, y + 1); g.scale(.24, .24); icedCup(g, 'latte'); g.restore(); }
  else if (kind === 'egg') { [-5, 4].forEach((d, i) => F(g, oval(x + d, y, 3.6, 4.6), i ? '#e8b878' : '#f2d2a0')); }
  else { for (let i = 0; i < 5; i++) F(g, oval(x + Math.cos(i * 1.26) * 3.6, y - 1 + Math.sin(i * 1.26) * 3.6, 2.6), '#e8708c'); F(g, oval(x, y - 1, 2), '#f6cc50'); }
  label(g, price + '₺', x, y + 10.5, 7.5, '#6a2a68', 'center', '#6a2a68', 0);
}
const SHOPS = [
  { n: 'SİMİTÇİ NURİ', w: 210, wall: '#cf8462', brick: true, sign: '#743a62', aw: '#e59e48', tag: ['simit', 15] },
  { n: 'ÇAY OCAĞI', w: 180, wall: '#4a9a9a', brick: false, sign: '#2f4d7c', aw: '#2f7f8c', tag: ['tea', 10] },
  { n: 'BERBER CEMAL', w: 190, wall: '#837cc0', brick: false, sign: '#3b3474', aw: '#5a62b0', tag: ['cut', 150] },
  { n: 'MAHALLE BAKKALI', w: 230, wall: '#8ca874', brick: true, sign: '#355f56', aw: '#4f9a78', tag: ['egg', 90] },
  { n: 'ÇİÇEKÇİ LALE', w: 170, wall: '#cc869e', brick: false, sign: '#6e3a78', aw: '#a45c94', tag: ['flower', 60] },
  { n: 'ÜÇÜNCÜ DALGA', w: 210, wall: '#6f7f8c', brick: true, sign: '#2f2a44', aw: '#c98a4e', tag: ['ice', 180] }
];
function goods(g, i, x0, w) { // vitrin içi, zemin y=-20
  const x1 = x0 + w;
  [-52, -26].forEach(y => { if (i === 2 || i === 4 || i === 5 && y === -26) return; R(g, x0, y, w, 3, '#d9a878'); R(g, x0, y, w, 1, RIM); R(g, x0, y + 3, w, 4, AO); });
  if (i === 0) for (const y of [-58, -32]) for (let x = x0 + 11; x < x1 - 6; x += 20) {
    g.strokeStyle = '#b86a38'; g.lineWidth = 6.4; g.stroke(oval(x, y, 7, 5.6)); g.strokeStyle = '#e6a052'; g.lineWidth = 4; g.stroke(oval(x, y - .6, 7, 5.6));
    for (let k = 0; k < 6; k++) R(g, x + Math.cos(k) * 7 - .7, y + Math.sin(k) * 5.6 - 1, 1.6, 1.2, '#fff0c8');
  }
  if (i === 1) {
    box(g, x0 + 6, -56, 24, 30, '#d9c4dc', 7); box(g, x0 + 10, -72, 16, 17, '#f0e2f0', 6); R(g, x0 + 15, -76, 6, 4, '#8a6a9a', 2);
    limb(g, [[x0 + 29, -46], [x0 + 40, -56]], 3.4, '#d9c4dc', LINE, 1.2); F(g, oval(x0 + 18, -40, 3), '#c0485c'); R(g, x0 + 10, -52, 3, 20, 'rgba(255,255,255,.7)', 1.5);
    for (let x = x0 + 46; x < x1 - 8; x += 15) { const p = blob([[x, -40], [x + 9, -40], [x + 6.6, -34], [x + 9, -26.5], [x, -26.5], [x + 2.4, -34]], .6); F(g, p, '#e48a48'); g.strokeStyle = LINE; g.lineWidth = .9; g.stroke(p); R(g, x, -42, 9, 2, '#fff0d8'); R(g, x + 1.6, -38, 1.2, 9, 'rgba(255,255,255,.6)'); F(g, oval(x + 4.5, -25.6, 7, 1.8), '#c0586a'); }
    for (let x = x0 + 50; x < x1 - 8; x += 22) box(g, x, -68, 13, 15, ['#c9a0d8', '#e8b65a', '#7fc0c0'][Math.floor(x) % 3], 2, 1);
  }
  if (i === 2) {
    const mx = x0 + w * .3; F(g, oval(mx, -52, 18, 22), '#e8c890'); F(g, oval(mx, -52, 14.5, 18.5), lin(g, mx - 14, -70, mx + 14, -34, ['#d8e4f8', '#9fb4dc'])); L(g, [[mx - 8, -58], [mx + 3, -66]], '#fff', 2.4); L(g, [[mx - 9, -50], [mx - 4, -54]], '#fff', 1.4);
    const cx = x0 + w * .7; box(g, cx - 14, -52, 28, 30, '#d4707e', 8); box(g, cx - 9, -64, 18, 13, '#d4707e', 6); box(g, cx - 18, -38, 7, 16, '#b8586e', 3); box(g, cx + 11, -38, 7, 16, '#b8586e', 3); R(g, cx - 3, -22, 6, 6, '#d9c4dc'); box(g, cx - 10, -17, 20, 5, '#d9c4dc', 2, 1);
    for (let k = 0; k < 5; k++) box(g, x0 + 4 + k * 9, -34 - hash(k) * 6, 6, 14 + hash(k) * 6, ['#e8a0b0', '#8fd0cc', '#f3cf7a', '#c9a0e0', '#a0d890'][k], 2, .9);
  }
  if (i === 3) for (const y of [-70, -52, -26]) for (let x = x0 + 4, k = 0; x < x1 - 9; k++) {
    const h = y === -26 ? 13 + hash(x) * 5 : 11 + hash(x + y) * 6, bw = 7 + hash(k + y) * 5, c = ['#d46e7c', '#e8b056', '#68aab0', '#a288cc', '#8ab46e', '#f0dcc0'][Math.floor(hash(x * 3 + y) * 6)];
    box(g, x, y - h + (y === -70 ? 2 : 0), bw, h, c, k % 3 === 0 ? 3.5 : 1.5, .9); R(g, x + 1, y - h * .6, bw - 2, h * .26, 'rgba(255,246,224,.85)'); x += bw + 2.5;
  }
  if (i === 5) { // espresso makinesi, soğuk içecek rafı, öğütücü
    ['latte', 'matcha', 'americano', 'latte', 'matcha', 'americano', 'latte'].forEach((k, j) => { const x = x0 + 12 + j * 16; if (x > x1 - 8) return; g.save(); g.translate(x, -64); g.scale(.42, .42); icedCup(g, k); g.restore(); });
    box(g, x0 + 6, -46, 50, 26, '#d8dcec', 5); R(g, x0 + 6, -46, 50, 7, '#b04a5c', 3); [x0 + 20, x0 + 40].forEach(x => { R(g, x - 5, -36, 10, 4, '#4e3a68', 1.5); L(g, [[x + 5, -34], [x + 12, -32]], '#6a3a20', 2.6); box(g, x - 4, -28, 8, 6, '#fff6e6', 1.5, .8); }); F(g, oval(x0 + 49, -34, 2.2), '#ffcf6a');
    box(g, x0 + 66, -38, 13, 18, '#4e3a68', 3); F(g, poly([[x0 + 63, -52], [x0 + 82, -52], [x0 + 77, -38], [x0 + 68, -38]]), '#8a5a34'); g.strokeStyle = LINE; g.lineWidth = 1; g.stroke(poly([[x0 + 63, -52], [x0 + 82, -52], [x0 + 77, -38], [x0 + 68, -38]]));
    for (let k = 0; k < 3; k++) box(g, x0 + 90 + k * 13, -36, 10, 16, ['#c98a4e', '#7fb06a', '#a56a48'][k], 1.5, 1);
  }
  if (i === 4) {
    for (let k = 0; k < 11; k++) { const x = x0 + 8 + k * (w - 16) / 10, y = -40 - hash(k) * 26; L(g, [[x, -28], [x + 2, y]], '#5f9868', 1.8); F(g, oval(x + 4, (y - 26) / 2, 5, 2.2, -.6), '#78b078');
      const c = ['#f090ac', '#f6cc60', '#be94e0', '#fff0e0'][k % 4]; for (let j = 0; j < 6; j++) F(g, oval(x + 2 + Math.cos(j) * 4.6, y + Math.sin(j) * 4.6, 3.4), c); F(g, oval(x + 2, y, 2.6), '#a8546c'); }
    for (let k = 0; k < 3; k++) box(g, x0 + 4 + k * (w - 8) / 3, -32, (w - 16) / 3, 16, ['#c9786a', '#6f9ab0', '#c9786a'][k], 4);
  }
}
function shop(i) {
  const s = SHOPS[i], w = s.w;
  return sprite('st-shop' + i, w + 40, 196, 20, 176, g => {
    // duvar
    R(g, 0, -140, w, 142, s.wall);
    s.brick ? bricks(g, 0, -138, w, 138, i * 17) : plaster(g, 0, -138, w, 130, i * 23);
    R(g, 0, -140, w, 142, lin(g, 0, 0, w, 0, ['rgba(255,214,150,.3)', 'rgba(255,214,150,0)', 'rgba(80,30,120,.08)', 'rgba(80,30,120,.3)']));
    // çatı silmesi ve dişleri
    box(g, -7, -152, w + 14, 9, '#f6d6bc', 2); box(g, -3, -143, w + 6, 6, '#dcaeb0', 1, 1);
    for (let x = 2; x < w - 4; x += 12) { R(g, x, -137, 6, 5, '#e8bfb4'); R(g, x + 5, -137, 1.4, 5, AO); }
    R(g, 0, -132, w, 5, AO2);
    for (let x = 0; x < w; x += 15) F(g, oval(x + 8, -152, 8, 4.4), x % 30 ? '#c4685e' : '#d67c66');
    R(g, -7, -153, w + 14, 1.4, RIM);
    // tabela
    R(g, 13, -130, w - 22, 26, AO);
    box(g, 9, -134, w - 22, 26, s.sign, 6, 2); const inner0 = rr(12.5, -130.5, w - 29, 19, 4); g.strokeStyle = '#e8c48a'; g.lineWidth = 1.4; g.stroke(inner0);
    label(g, s.n, w / 2 - 2, -120.5, 15.5, '#ffe9c2', 'center', 'rgba(45,16,72,.9)', 3);
    [15, w - 19].forEach(x => { F(g, oval(x, -121, 2), '#e8c48a'); });
    // vitrin
    const vw = w - 70, inner = w - 80;
    box(g, 8, -86, vw, 72, '#f3d8bc', 4, 2);
    R(g, 13, -81, inner, 62, lin(g, 0, -81, 0, -19, ['#43366e', '#6a487e', '#96607c']));
    R(g, 13, -81, inner, 10, AO);
    goods(g, i, 14, inner - 2);
    reflection(g, 13, -81, inner, 62);
    R(g, 13, -81, inner, 2, AO); R(g, 13 + inner / 2 - 1.2, -81, 2.4, 62, '#f3d8bc'); R(g, 13 + inner / 2 + 1.2, -81, 1, 62, AO);
    g.strokeStyle = LINE; g.lineWidth = 1.6; g.strokeRect(13, -81, inner, 62);
    card(g, 13 + inner * .76, -66, ...s.tag);
    // denizlik ve taş kaide
    box(g, 4, -18, vw + 8, 6, '#f6d6bc', 2); R(g, 8, -12, vw, 3, AO);
    for (let x = 8, k = 0; x < 8 + vw - 4; k++) { const bw = Math.min(26 + hash(k + i) * 16, 8 + vw - x); box(g, x, -10, bw, 12, k % 2 ? '#b27e84' : '#a87082', 2, 1); x += bw; }
    // kapı: kasa, panjur kanadı, cam, kol
    const dx = w - 54;
    box(g, dx - 4, -92, 44, 94, '#f3d8bc', 4, 2); box(g, dx, -87, 36, 89, s.sign, 3, 1.6);
    box(g, dx + 5, -81, 26, 40, '#6f5890', 3); reflection(g, dx + 6, -80, 24, 38); L(g, [[dx + 18, -81], [dx + 18, -41]], '#f3d8bc', 1.8);
    box(g, dx + 5, -36, 26, 26, 'rgba(255,230,200,.14)', 3); for (let y = -31; y < -13; y += 5) { R(g, dx + 8, y, 20, 1.6, AO); R(g, dx + 8, y + 1.6, 20, 1, 'rgba(255,224,190,.5)'); }
    box(g, dx + 3, -8, 30, 7, '#c8a070', 1, 1);
    R(g, dx + 28, -42, 4, 12, '#e8b860', 2); F(g, oval(dx + 30, -40, 3.2), '#ffd880'); F(g, oval(dx + 29, -41, 1.1), '#fff6d8'); F(g, oval(dx + 30, -28, 1.4), LINE);
    L(g, [[dx + 11, -74], [dx + 18, -80], [dx + 25, -74]], LINE, .9); box(g, dx + 7, -74, 22, 11, '#fff0d4', 2, 1); label(g, 'AÇIK', dx + 18, -68.2, 7.5, '#b83c62', 'center', '#b83c62', 0);
    box(g, dx - 6, 0, 48, 5, '#d8b4b4', 2, 1);
    // yan panjurlar ve yağmur borusu
    R(g, w - 9, -128, 4, 34, '#8a6c9c'); R(g, w - 9, -128, 1.2, 34, RIM); [-124, -100].forEach(y => R(g, w - 11, y, 8, 3, '#6c4e84', 1));
    // tente: kumaş kıvrımları
    const aw = w - 62, n = Math.round(aw / 17), sw = aw / n;
    R(g, 6, -86, aw + 3, 9, AO); R(g, 9, -77, aw, 4, AO2);
    for (let k = 0; k < n; k++) {
      const x = 6 + k * sw, c = k % 2 ? '#fbe2c4' : s.aw, p = new Path2D();
      p.moveTo(x + 6, -106); p.lineTo(x + sw + 6, -106); p.quadraticCurveTo(x + sw + 5, -95, x + sw, -89); p.quadraticCurveTo(x + sw, -80, x + sw / 2, -80); p.quadraticCurveTo(x, -80, x, -89); p.quadraticCurveTo(x + 5, -95, x + 6, -106); p.closePath();
      F(g, p, c); g.save(); g.clip(p);
      R(g, x - 2, -108, sw + 10, 30, lin(g, x, 0, x + sw + 4, 0, ['rgba(255,236,200,.45)', 'rgba(255,236,200,0)', 'rgba(80,30,120,.25)']));
      R(g, x - 2, -90, sw + 8, 2, 'rgba(80,30,120,.28)'); R(g, x - 2, -108, sw + 10, 5, AO2);
      L(g, [[x + sw * .65, -104], [x + sw * .5, -90]], 'rgba(80,30,120,.22)', 1.4); g.restore();
      g.strokeStyle = LINE; g.lineWidth = 1.1; g.stroke(p);
      L(g, [[x + 2.5, -84], [x + sw / 2, -82.6], [x + sw - 2.5, -84]], 'rgba(255,240,214,.8)', .9);
    }
    box(g, 9, -110, aw + 6, 5, '#8a6c9c', 2.5, 1.2);
    // duvar feneri
    L(g, [[3, -98], [-4, -100], [-4, -92]], '#4e3a68', 2); box(g, -9, -92, 10, 13, '#ffe0a0', 3, 1.4); R(g, -10, -94, 12, 3, '#4e3a68', 1); R(g, -4.6, -91, 1, 11, '#c8964c');
    // kapı önü
    const shadow = (x, rx) => F(g, oval(x, 3, rx, 3.6), AO);
    if (i === 1) [26, 70].forEach(x => { shadow(x, 17); limb(g, [[x - 7, -9], [x - 10, 2]], 2.6, '#a56a48', LINE, 1); limb(g, [[x + 7, -9], [x + 10, 2]], 2.6, '#a56a48', LINE, 1); box(g, x - 12, -15, 24, 7, '#d9a060', 3); for (let k = -8; k < 9; k += 4) R(g, x + k, -14, 1.4, 5, '#c07a48'); F(g, blob([[x - 4, -25], [x + 4, -25], [x + 2.4, -20], [x + 4, -15.6], [x - 4, -15.6], [x - 2.4, -20]], .5), '#e48a48'); });
    if (i === 3) for (let k = 0; k < 3; k++) { const x = 14 + k * 31; shadow(x + 14, 17); box(g, x, -14, 28, 17, '#b98058', 2); [-9, -3].forEach(y => R(g, x + 2, y, 24, 1.6, AO)); [x + 3, x + 23].forEach(a => R(g, a, -12, 2.4, 13, '#96603c'));
      for (let j = 0; j < 7; j++) { const fx = x + 4 + (j % 4) * 6.4 + (j > 3 ? 3 : 0), fy = -15 - (j > 3 ? 5 : 0); F(g, oval(fx, fy, 4), ['#ec9650', '#8ab860', '#d46c7c'][k]); F(g, oval(fx - 1.3, fy - 1.3, 1.2), '#ffe6c0'); } }
    if (i === 4) for (let k = 0; k < 3; k++) { const x = 20 + k * 26; shadow(x, 12); flowerPot(g, x, 2, k + 1); flowerPot(g, x + 9, 3, k + 4); }
    if (i === 0) { shadow(44, 30); box(g, 18, -24, 52, 18, '#c46260', 4); R(g, 22, -18, 44, 3, '#f6d27a'); for (let j = 0; j < 4; j++) { g.strokeStyle = '#a8602e'; g.lineWidth = 4.6; g.stroke(oval(27 + j * 11.4, -28, 5.6, 4.6)); g.strokeStyle = '#e8a454'; g.lineWidth = 2.8; g.stroke(oval(27 + j * 11.4, -28.5, 5.6, 4.6)); } [27, 61].forEach(x => { F(g, oval(x, -4, 6.4), '#4e3a68'); F(g, oval(x, -4, 3.4), '#c8b0d0'); L(g, [[x - 3, -4], [x + 3, -4]], '#4e3a68', 1); }); }
    if (i === 2) { R(g, dx - 14, -76, 9, 48, '#f7ead8', 4.5); g.save(); g.clip(rr(dx - 14, -76, 9, 48, 4.5)); for (let y = -84; y < -18; y += 12) L(g, [[dx - 16, y + 8], [dx - 3, y - 2]], (y + 84) % 24 ? '#c9606e' : '#5d70c0', 4); R(g, dx - 7, -76, 2, 48, AO); R(g, dx - 12.6, -76, 1.4, 48, '#fff'); g.restore(); g.strokeStyle = LINE; g.lineWidth = 1.4; g.stroke(rr(dx - 14, -76, 9, 48, 4.5)); F(g, oval(dx - 9.5, -79, 5.4), '#d9b56a'); F(g, oval(dx - 11, -81, 1.6), '#fff2c8'); }
    shadow(w + 8, 11); flowerPot(g, w + 8, 2, i);
    R(g, 0, -4, w, 6, AO); R(g, 0, -140, 2.4, 140, RIM);
    haze(g, 'rgba(255,184,176,.13)', -20, -176, w + 40, 196);
  });
}
const tree = v => sprite('st-tree' + v, 220, 290, 110, 276, g => {
  F(g, oval(0, 6, 34, 6), AO);
  const trunk = blob([[-15, 7], [-9, -20], [-11, -80], [-7, -142], [8, -142], [12, -80], [9, -22], [17, 7]], .4);
  limb(g, [[-2, -105], [-20, -140], [-46, -168]], 9, '#bd9888', LINE, 1.2); limb(g, [[0, -112], [22, -146], [44, -170]], 9, '#bd9888', LINE, 1.2);
  F(g, trunk, '#c8a590'); g.save(); g.clip(trunk);
  for (let i = 0; i < 26; i++) F(g, blob([[-12 + hash(i) * 22, -i * 6], [-6 + hash(i) * 20, -i * 6 - 9], [-1 + hash(i + 2) * 12, -i * 6 - 2], [-8 + hash(i) * 18, -i * 6 + 5]], .8), ['#eed8bc', '#9e8088', '#b69a8c'][i % 3]);
  R(g, 3, -150, 16, 160, 'rgba(80,30,120,.3)'); R(g, -13, -150, 3, 160, RIM); R(g, -20, -150, 40, 24, AO);
  g.restore(); g.strokeStyle = LINE; g.lineWidth = 1.5; g.stroke(trunk);
  const clumps = [[-55, -180, 40], [52, -184, 42], [0, -215, 52], [-30, -232, 36], [34, -234, 34], [-70, -204, 26], [74, -206, 24], [4, -180, 38]];
  clumps.forEach(([x, y, r]) => F(g, oval(x, y + 6, r, r * .82), '#46786e'));
  const leaf = (x, y, s, a, c) => { const cs = Math.cos(a) * s, sn = Math.sin(a) * s; g.fillStyle = c; g.beginPath(); g.moveTo(x - cs, y - sn); g.quadraticCurveTo(x + sn, y - cs, x + cs, y + sn); g.quadraticCurveTo(x - sn, y + cs, x - cs, y - sn); g.fill(); };
  // her kümede üç ton yaprak: gölge, orta, güneş alan
  clumps.forEach(([x, y, r], j) => {
    F(g, oval(x - 4, y - 3, r * .84, r * .66), v ? '#7fa062' : '#5e9c78');
    for (let i = 0; i < r * 1.7; i++) {
      const a = hash(j * 13 + i) * TAU, d = Math.sqrt(hash(j * 7 + i)) * r, lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d * .82, sun = (x - lx + (y - ly) * 1.4) / r + (hash(i + j) - .5);
      leaf(lx, ly, 4.6 + hash(i) * 2.4, a + 1, sun > .7 ? (v ? '#d8c870' : '#b4d488') : sun > 0 ? (v ? '#a4b868' : '#7eb47e') : sun > -.7 ? (v ? '#789860' : '#589478') : '#41706c');
      if (sun > 1.15) leaf(lx - 2, ly - 2, 3, a + 1, '#ffd486');
    }
  });
  box(g, -24, -2, 48, 10, '#a98292', 3); for (let x = -16; x < 20; x += 12) L(g, [[x, -1], [x, 7]], LINE, 1);
  for (let i = 0; i < 9; i++) L(g, [[-18 + i * 4.4, -2], [-20 + i * 4.8, -8 - hash(i) * 6]], '#6c9c70', 1.6);
  haze(g, 'rgba(255,184,176,.12)', -110, -276, 220, 290);
});
const lamp = () => sprite('st-lamp', 70, 260, 20, 246, g => {
  const c = '#564582';
  F(g, oval(0, 5, 18, 4), AO);
  limb(g, [[0, 0], [0, -196]], 6, c, LINE, 1); limb(g, [[0, -192], [2, -220], [28, -212]], 4.4, c, LINE, 1);
  g.strokeStyle = c; g.lineWidth = 2.2; g.beginPath(); g.moveTo(1, -188); g.bezierCurveTo(20, -188, 18, -208, 10, -204); g.bezierCurveTo(6, -200, 12, -196, 14, -200); g.stroke();
  box(g, -10, -10, 20, 14, c, 3); box(g, -7, -22, 14, 13, '#6a589a', 3); [-58, -64, -168].forEach(y => box(g, -5, y, 10, 4, '#6a589a', 2, 1));
  R(g, -2, -188, 1.6, 164, RIM); R(g, 1.4, -188, 1.4, 164, AO);
  const gl = poly([[18, -212], [40, -212], [35, -190], [23, -190]]); F(g, gl, lin(g, 0, -212, 0, -190, ['#fff2c4', '#ffc878'])); g.strokeStyle = c; g.lineWidth = 1.8; g.stroke(gl); L(g, [[29, -212], [29, -190]], c, 1.4); L(g, [[22, -209], [25, -194]], '#fff', 1.6);
  box(g, 15, -219, 28, 8, c, 4); box(g, 25, -224, 8, 6, '#6a589a', 3, 1); box(g, 22, -191, 14, 5, c, 2);
  box(g, -15, -132, 13, 20, '#f2cc74', 2); R(g, -12, -127, 7, 2, c); R(g, -12, -122, 7, 2, c); F(g, oval(-8.5, -115.5, 2), '#c0586a');
});
const pole = () => sprite('st-pole', 70, 330, 35, 316, g => {
  F(g, oval(0, 6, 16, 4), AO);
  limb(g, [[0, 4], [0, -296]], 9, '#8a6478', LINE, 1.2);
  for (let i = 0; i < 40; i++) { const x = -3 + hash(i) * 5, y = -290 + i * 7.3; L(g, [[x, y], [x + (hash(i + 1) - .5) * 2, y + 6 + hash(i) * 12]], i % 2 ? 'rgba(60,24,80,.45)' : 'rgba(255,210,180,.4)', 1); }
  R(g, -4, -290, 2, 290, RIM);
  [-290, -268].forEach(y => { box(g, -27, y, 54, 6, '#6e5276', 2, 1.2); [-22, -10, 10, 22].forEach(x => { box(g, x - 3, y - 7, 6, 7, '#9fd4cc', 2.5, 1); R(g, x - 1.6, y - 6, 1.4, 4, '#fff'); }); L(g, [[-18, y + 6], [-4, y + 18]], '#6e5276', 1.8); L(g, [[18, y + 6], [4, y + 18]], '#6e5276', 1.8); });
  box(g, -13, -226, 26, 32, '#a5839a', 3); L(g, [[0, -224], [0, -196]], LINE, 1); F(g, poly([[0, -218], [-4, -209], [0, -210], [-2, -202], [5, -213], [1, -212], [4, -218]]), '#f6cc60'); [-10, 10].forEach(x => F(g, oval(x, -222, 1.3), LINE));
  g.save(); g.translate(0, -138); g.rotate(-.05); box(g, -10, -14, 20, 27, '#fff0d8', 1, 1); R(g, -7, -10, 14, 4, '#c0586a'); for (let y = -3; y < 5; y += 4) R(g, -7, y, 12, 1.6, '#8a6a9a'); for (let x = -9; x < 9; x += 4) L(g, [[x, 7], [x, 13]], LINE, .7); g.restore();
  g.strokeStyle = '#4e3a68'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, -196); g.bezierCurveTo(-30, -170, 18, -160, 2, -108); g.stroke();
  [-60, -30].forEach(y => box(g, -6, y, 12, 4, '#6e5276', 1, 1));
});

/* ================= Kaldırım ve yol ================= */
const PAVE_W = 480;
const pave = () => sprite('st-pave', PAVE_W + 2, 108, 0, 0, g => { // 0 = y 432
  R(g, 0, 0, PAVE_W + 2, 56, '#b88098');
  // aşınmış kaldırım taşları: iki sıra, her biri ayrı tonda
  const stone = (x, y, w, h, sk, seed) => {
    const k = hash(seed), c = ['#e8b0a0', '#efbda6', '#dfa6a2', '#f4c6a8'][Math.floor(k * 4)];
    const p = blob([[x + sk + 1, y + .5], [x + sk + w - 1, y + 1], [x + w - .5, y + h - 1], [x + 1.5, y + h - .5]], .12);
    F(g, p, c); g.save(); g.clip(p);
    R(g, x - 4, y, w + sk + 8, 1.8, '#ffe0c0'); R(g, x - 4, y + h - 2.4, w + 8, 2.4, 'rgba(100,46,110,.3)');
    for (let i = 0; i < 9; i++) R(g, x + hash(seed + i) * w, y + 2 + hash(seed + i * 3) * (h - 4), 1.4 + hash(i) * 1.6, 1.1, i % 2 ? 'rgba(100,46,110,.25)' : 'rgba(255,230,200,.55)');
    if (k > .72) L(g, [[x + w * .3, y], [x + w * .42, y + h * .4], [x + w * .36, y + h * .6], [x + w * .5, y + h]], 'rgba(90,36,100,.4)', 1);
    if (k < .3) F(g, poly([[x + w - 7, y + h], [x + w, y + h - 6], [x + w, y + h]]), '#b88098');
    g.restore();
  };
  for (let i = -1; i <= 10; i++) { const n = (i + 10) % 10; stone(i * 48, 3, 47, 15, 6, n * 3 + 1); stone(i * 48 + 20, 33, 47, 21, -9, n * 5 + 2); }
  R(g, 0, 0, PAVE_W + 2, 3, '#825a88'); R(g, 0, 3, PAVE_W + 2, 5, 'rgba(100,46,110,.28)');
  // hissedilebilir şerit: oluklar yatay (hızda titreşmez)
  R(g, 0, 19, PAVE_W + 2, 13, '#e5ac66'); R(g, 0, 18, PAVE_W + 2, 1.4, 'rgba(100,46,110,.45)'); R(g, 0, 32, PAVE_W + 2, 1.4, 'rgba(100,46,110,.45)');
  [20.5, 24.5, 28.5].forEach(y => { R(g, 0, y, PAVE_W + 2, 1.5, '#ffd68e'); R(g, 0, y + 1.5, PAVE_W + 2, 1.2, '#c4845c'); });
  for (let x = 0; x <= PAVE_W; x += 60) { R(g, x, 19, 1.6, 13, 'rgba(100,46,110,.45)'); R(g, x + 1.6, 19, 1, 13, '#ffdc9c'); }
  for (let i = 0; i < 9; i++) { const x = 20 + hash(i + 40) * 440; for (let j = 0; j < 4; j++) L(g, [[x + j * 2, 55], [x + j * 3 - 2, 49 - hash(i + j) * 4]], '#7d9c6c', 1.2); }
  // bordür: boyalı bloklar, hız hissi
  for (let x = 0, k = 0; x < PAVE_W; x += 60, k++) {
    const c = k % 2 ? ['#f6cf7c', '#c8925a'] : ['#f6e0d8', '#b58aa8'];
    R(g, x, 55, 60, 6, c[0]); R(g, x, 61, 60, 10, c[1]); R(g, x, 55, 60, 1.4, '#fff2dc'); R(g, x, 61, 60, 1.4, 'rgba(90,36,100,.3)');
    R(g, x, 55, 2, 16, 'rgba(80,30,96,.55)'); R(g, x + 2, 55, 1.2, 16, 'rgba(255,240,214,.7)');
    for (let i = 0; i < 5; i++) R(g, x + 6 + hash(k * 7 + i) * 46, 56 + hash(k * 3 + i) * 12, 2 + hash(i) * 3, 1.2, 'rgba(90,36,100,.35)');
  }
  // yol
  R(g, 0, 71, PAVE_W + 2, 37, lin(g, 0, 71, 0, 108, ['#574078', '#6e5590']));
  R(g, 0, 71, PAVE_W + 2, 4, '#3e2a58'); R(g, 0, 75, PAVE_W + 2, 2, '#8c6a9c');
  for (let i = 0; i < 330; i++) R(g, hash(i + 70) * (PAVE_W - 3), 79 + hash(i + 90) * 28, 1.2 + hash(i) * 1.6, 1.2, i % 3 === 0 ? '#9a80b8' : i % 3 === 1 ? '#7c64a0' : '#48346a');
  for (let x = 20; x < PAVE_W; x += 160) { R(g, x, 93, 74, 7, '#4a3668', 3); R(g, x, 92, 74, 6, '#ecccc4', 3); for (let i = 0; i < 8; i++) R(g, x + 4 + hash(x + i) * 64, 92.5 + hash(i) * 4, 3, 1.4, '#8a6a9c'); }
  L(g, [[120, 108], [132, 98], [128, 90], [140, 82]], '#3e2a58', 1.2); L(g, [[350, 80], [362, 88], [378, 90]], '#3e2a58', 1.2);
});
const bollard = () => sprite('st-bollard', 24, 38, 12, 32, g => {
  F(g, oval(2, 0, 11, 3), AO); box(g, -5, -23, 10, 23, '#7a68a4', 3, 1.4); F(g, oval(0, -25, 6, 5), '#8c7ab4'); g.strokeStyle = LINE; g.lineWidth = 1.4; g.stroke(oval(0, -25, 6, 5));
  R(g, -5, -18, 10, 3, '#f0d0a0'); R(g, -3.6, -22, 1.8, 20, RIM); F(g, oval(-2, -27, 1.8), '#ffe8c8');
});
const litter = v => sprite('st-litter' + v, 70, 30, 35, 15, g => {
  if (v === 0) { F(g, oval(0, 0, 25, 8.4), '#3e2a58'); F(g, oval(0, -.6, 22, 7), '#a57a94'); F(g, oval(0, -1.4, 19, 5.6), '#8a6488'); for (let x = -14; x <= 14; x += 5) { R(g, x, -5.4, 1.6, 8.4, '#c49aa6'); } F(g, oval(0, -1.4, 6, 2), '#c49aa6'); }
  if (v === 1) [[-14, 2], [6, -4], [18, 3]].forEach(([x, y], i) => { F(g, blob([[x - 8, y], [x - 2, y - 4], [x + 8, y], [x - 2, y + 4]], .7), i % 2 ? '#e9a24e' : '#c97a5a'); L(g, [[x - 7, y], [x + 7, y]], '#8a4a50', .8); });
  if (v === 2) { F(g, oval(0, 0, 28, 6), '#9a78b0'); F(g, oval(1, .5, 25, 4.6), '#c8a4d0'); F(g, oval(-5, -1, 17, 2.6), '#ffd0bc'); R(g, -14, -2, 9, 1.2, '#fff2dc'); }
  if (v === 3) { R(g, -10, -3, 14, 7, '#fff0dc', 2); R(g, -8, -1, 10, 1.2, '#8a6a9a'); F(g, oval(12, 2, 3.5, 2), '#e99250'); g.strokeStyle = '#d98a48'; g.lineWidth = 3; g.stroke(oval(-19, 1, 5, 2.6)); }
  if (v === 4) { R(g, -17, -5, 34, 9, '#3e2a58', 2); for (let x = -13; x < 15; x += 6) { R(g, x, -4, 2.6, 7, '#8c6a9c'); R(g, x, -4, 1, 7, '#c49ab4'); } }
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

/* ================= Işık: huzme, parıltı, toz ================= */
const shaft = () => sprite('st-shaft', 260, 520, 130, 0, g => {
  [[-20, 110, .1], [-8, 66, .12], [4, 26, .16]].forEach(([x, w, a]) => F(g, poly([[x - w * .25, 0], [x + w * .25, 0], [x + w, 520], [x - w, 520]]), lin(g, 0, 0, 0, 500, [`rgba(255,240,190,${a * 1.6})`, `rgba(255,214,170,${a})`, 'rgba(255,190,190,0)'])));
}, .25);
function glint(g, x, y, r, a) {
  g.fillStyle = `rgba(255,250,215,${a.toFixed(2)})`; g.beginPath();
  g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill();
}
// evlerle oyun katmanı arasındaki ince pus (bağlam başına tek gradyan)
const veils = new WeakMap();
function veil(g, W) {
  let v = veils.get(g);
  if (!v) { v = lin(g, 0, 190, 0, 440, ['rgba(255,196,196,0)', 'rgba(246,188,206,.2)', 'rgba(214,170,214,.24)']); veils.set(g, v); }
  g.fillStyle = v; g.fillRect(0, 190, W, 244);
}

/* ================= Boss modu örtüsü ================= */
const moodLay = W => sprite('st-mood' + W, W, 540, 0, 0, g => {
  const l = g.createLinearGradient(0, 0, 0, 540);
  [[0, 'rgba(34,8,74,.94)'], [.34, 'rgba(96,14,128,.82)'], [.56, 'rgba(214,28,92,.7)'], [.68, 'rgba(150,20,100,.55)'], [1, 'rgba(48,10,80,.45)']].forEach(s => l.addColorStop(...s));
  R(g, 0, 0, W, 540, l);
  glow(g, W * .2, 232, 190, '#ff4a50', .75); F(g, oval(W * .2, 232, 46), 'rgba(255,92,70,.7)');
  for (let i = 0; i < 9; i++) F(g, blob([[hash(i) * W - 110, 50 + i % 4 * 26], [hash(i) * W, 30 + i % 4 * 26], [hash(i) * W + 130, 52 + i % 4 * 26], [hash(i) * W, 62 + i % 4 * 26]], .9), 'rgba(30,4,60,.35)');
});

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
  const v = kind === 'shop' ? Math.floor(i * .7 + Math.floor(i / 5)) % 6 : i % 2;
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
  sky(W); moodLay(W); far(); ferry(); pave(); tram(); lamp(); pole(); tree(0); tree(1); shaft(); bollard(); frontPost();
  for (let i = 0; i < 3; i++) cloud(i);
  for (let i = 0; i < 5; i++) litter(i);
  seaView(); for (let i = 0; i < 12; i++) house(i);
  for (let i = 0; i < 6; i++) shop(i);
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
    const h = HH[it.v] * HS, w = HW[it.v] * HS; put(g, house(it.v), x, 426);
    for (const [wx, wy] of WINS[it.v]) {
      const sx = x + wx * HS, d = 1 - Math.abs(sx - W * .2 - (wy + 200) * .25) / 46;
      if (d > 0) glint(g, sx, 426 + wy * HS, 3 + d * 9, d);
    }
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
  veil(g, W);
  // güneşten süpüren huzmeler
  for (let i = 0; i < 4; i++) {
    const span = W + 700, x = mod(i * span / 4 - scroll * .11 - t * 9, span) - 300;
    put(g, shaft(), x, -20, -.52 + Math.sin(t * .35 + i * 2) * .04, i % 2 ? .6 : 1, 1, .55 + Math.sin(t * .8 + i * 1.7) * .3);
  }
  // dükkânlar, çınarlar, direkler
  const off = scroll * .62;
  let lastPole = null;
  each(nearRow, off, W, 320, (it, x) => {
    if (it.kind === 'shop') {
      put(g, shop(it.v), x + 20, 438);
      const gx = x + 20 + 40, d = 1 - Math.abs(gx - W * .2 - 60) / 70; // vitrin camında güneş
      if (d > 0) glint(g, gx + (1 - d) * 26, 372 - d * 8, 4 + d * 11, d * .9);
    }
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
  // toz zerreleri
  for (let i = 0; i < 22; i++) {
    const x = mod(hash(i + 300) * 1400 - scroll * (.3 + hash(i) * .25) - t * 8, W + 40) - 20, y = 150 + hash(i + 301) * 270 + Math.sin(t * .9 + i) * 14, a = .35 + .45 * Math.sin(t * 1.7 + i * 2.3);
    if (a > 0) { g.fillStyle = `rgba(255,244,205,${a.toFixed(2)})`; g.beginPath(); g.arc(x, y, 1 + hash(i + 7) * 1.5, 0, TAU); g.fill(); }
  }
  // kaldırım
  const po = mod(scroll, PAVE_W);
  for (let x = -po; x < W; x += PAVE_W) put(g, pave(), x, 432);
  for (let n = Math.floor(scroll / 390) - 1; n * 390 - scroll < W + 40; n++) {
    const bx = n * 390 - scroll;
    if (hash(n + 77) < .55) put(g, bollard(), bx + 140 + hash(n + 3) * 60, 446);
    if (hash(n + 21) < .3) continue;
    const v = Math.floor(hash(n + 5) * 5);
    put(g, litter(v), bx + hash(n) * 250, v === 0 ? 518 : v === 4 ? 497 : 476);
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
// hızla geçen ön plan direği: yatay bulaşık izle pişirilir, yarı saydam
const frontPost = () => sprite('st-fpost', 110, 580, 55, 560, g => {
  for (let i = -5; i <= 5; i++) {
    g.save(); g.translate(i * 2.2, 0); g.globalAlpha = .26 * (1 - Math.abs(i) / 7);
    R(g, -6, -440, 12, 450, '#2e1450'); R(g, -12, -36, 24, 46, '#2e1450', 5); R(g, -10, -450, 20, 14, '#2e1450', 5);
    L(g, [[0, -446], [4, -478], [28, -470]], '#2e1450', 7);
    F(g, poly([[16, -470], [40, -470], [35, -446], [21, -446]]), '#ffd090'); R(g, 14, -478, 28, 9, '#2e1450', 4);
    g.restore();
  }
});
export function drawFront(g, W, scroll, t) {
  const fs = scroll * 1.7;
  for (let n = Math.floor(fs / 5200) - 1; n * 5200 - fs < W + 200; n++) put(g, frontPost(), n * 5200 + 900 + hash(n + 91) * 1800 - fs, 540, 0, 1, 1, .62);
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

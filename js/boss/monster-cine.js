// Boss girişleri, tanıtım kartları.
import { PAL, zoomed, put, rr, oval, poly, blob, lin, cel, limb, glow, FONT, label, clamp, lerp, ease, back, hash } from '../gfx.js';
import { drawFace, DEFAULT_FACE } from './face.js';
import { bolt } from './monster-giant.js';
import { TAU, CYAN, MAG, ACID, GOO, SUIT, SUITD, SUITL, seg, smooth, stroke, collar, monitor, sheet, tentacle, crown, antennae, litHead, clockSprite } from './monster-parts.js';

/* ---------------- Gölge girişi (1,6 sn): karttan önce ---------------- */
function lamp(g, x, on, t) {
  limb(g, [[x, 470], [x, 214]], 9, '#2a1650', '#8a6cf0', 1.6);
  limb(g, [[x, 218], [x + 4, 190], [x + 34, 190]], 6, '#2a1650', '#8a6cf0', 1.6);
  cel(g, poly([[x + 24, 186], [x + 52, 186], [x + 58, 202], [x + 18, 202]]), { fill: '#3a2470', shade: GOO, light: '#8a6cf0', lw: 2.5, d: 5 });
  g.fillStyle = on > .5 ? '#fff6c0' : '#160a2c'; g.fill(oval(x + 38, 203, 15, 6));
  if (on > 0) {
    glow(g, x + 38, 206, 62, '#ffd870', on);
    g.fillStyle = '#ffe9a0'; g.globalAlpha = on * .16; g.fill(poly([[x + 24, 204], [x + 52, 204], [x + 112, 470], [x - 36, 470]])); g.globalAlpha = 1;
  }
}

export function drawShadowIntro(g, W, k, face, t, kind = 'suit') {
  k = clamp(k, 0, 1);
  if (k <= 0 || k >= 1) return;
  g.save(); g.lineJoin = g.lineCap = 'round';
  SHADOWS[kind](g, W, k, face || DEFAULT_FACE, t);
  g.globalAlpha = seg(k, .95, 1); g.fillStyle = '#0a0420'; g.fillRect(0, 0, W, 540);
  g.restore();
}

/* 1. bölüm: uzayan gölge ve çarpan kapı, henüz dokunaç yok */
function shadowSuit(g, W, k, face, t) {
  const H = 540, dim = smooth(seg(k, 0, .25)), grow = ease(seg(k, .08, .62)), slam = seg(k, .68, .73), dx = W * .84;
  g.globalAlpha = dim * .62; g.fillStyle = lin(g, 0, 0, 0, H, ['#3a0c3c', '#a8303c', '#ff8a3a']); g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  if (slam >= 1) g.translate(Math.sin(t * 90) * 9 * (1 - seg(k, .73, .86)), Math.cos(t * 77) * 6 * (1 - seg(k, .73, .86)));
  // kapıdan sızan ışık
  const gap = 1 - slam ** 2;
  cel(g, rr(dx - 74, 252, 148, 224, 6), { fill: '#4a2450', shade: GOO, lw: 5, d: 10 });
  g.fillStyle = '#fff0b0'; g.fillRect(dx - 62, 264, 124, 206); glow(g, dx, 370, 210 * (.3 + gap), '#ffd870', .8 * gap + .1);
  // kapıdaki adam: yalnız silüet
  const man = new Path2D();
  man.addPath(blob([[-46, -66], [0, -76], [46, -66], [54, 10], [34, 16], [30, 104], [6, 104], [0, 40], [-6, 104], [-30, 104], [-34, 16], [-54, 10]], .4));
  man.addPath(oval(0, -106, 34, 38));
  if (gap > .05) { g.save(); g.translate(dx, 366); g.globalAlpha = gap; g.fillStyle = '#14062e'; g.fill(man); g.restore(); }
  // yola serilen upuzun gölge: ayaklar kapı eşiğinde, baş sokağın öbür ucunda
  g.save(); g.translate(dx, 504); g.rotate(-Math.PI / 2); g.scale(.62, .25 + grow * 2.45); g.translate(0, -104);
  g.globalAlpha = .85 * dim; g.fillStyle = '#0c0322'; g.fill(man);
  g.fillStyle = '#d0203a'; g.fill(poly([[-7, -68], [7, -68], [12, -6], [0, 8], [-12, -6]])); g.restore();
  // kapı kanadı menteşeden kapanır
  const w = 124 * (slam ** 2);
  if (w > 2) {
    cel(g, rr(dx + 62 - w, 264, w, 206, 3), { fill: '#b8602e', shade: '#6a2c18', light: '#f09a58', lw: 4, d: 9 });
    if (w > 100) {
      for (const y of [334, 394]) cel(g, rr(dx - 40, y, 80, 52, 5), { fill: '#a8542a', shade: '#6a2c18', lw: 3, d: 6 });
      cel(g, rr(dx - 36, 290, 72, 26, 4), { fill: PAL.gold, shade: '#d07a00', lw: 2.5, d: 4 }); label(g, 'MÜDÜR', dx, 304, 15, PAL.ink, 'center', null, 0); cel(g, oval(dx - 46, 388, 9), { fill: PAL.gold, lw: 2.5 });
    }
  }
  if (slam >= 1) {
    const u = seg(k, .73, .84), pop = back(u);
    g.lineWidth = 8 * (1 - u); g.strokeStyle = '#ffffff'; g.beginPath(); g.ellipse(dx, 370, 90 + u * 220, 130 + u * 200, 0, 0, TAU); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12, d = 90 + u * 130, e = d + 40 * (1 - u) + 6; stroke(g, [[dx + Math.cos(a) * d, 370 + Math.sin(a) * d], [dx + Math.cos(a) * e, 370 + Math.sin(a) * e]], 6, PAL.goldL); }
    g.save(); g.translate(dx - 60, 214); g.rotate(-.12); g.scale(pop, pop); label(g, 'BAM!', 0, 0, 76, PAL.yellow, 'center', GOO, 14); g.restore();
  }
  if (k > .75) {
    const say = back(seg(k, .75, .84));
    g.save(); g.translate(W * .44, 178); g.rotate(-.05); g.scale(say, say); g.font = `38px ${FONT}`; const w2 = g.measureText(QUOTE.suit).width + 50;
    cel(g, blob([[-w2 / 2, -34], [w2 / 2, -36], [w2 / 2 + 6, 30], [w2 / 2 - 60, 32], [w2 / 2 + 18, 62], [w2 / 2 - 120, 32], [-w2 / 2 - 6, 30]], .25), { fill: PAL.white, shade: '#e0d0f4', lw: 5, d: 8 });
    label(g, QUOTE.suit, 0, 0, 38, PAL.ink, 'center', null, 0); g.restore();
  }
}

/* 3. bölüm: zifiri karanlıkta ekranlar tek tek açılır */
let faceCv = null;
function shadowCable(g, W, k, face, t) {
  const H = 540;
  g.globalAlpha = smooth(seg(k, 0, .16)); g.fillStyle = '#02010a'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  // yüz karede bir kez çizilir, bütün ekranlara kopyalanır
  if (!faceCv) { faceCv = document.createElement('canvas'); faceCv.width = faceCv.height = 440; }
  const q = faceCv.getContext('2d'), R = 440 / 300;
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 440, 440); q.setTransform(R, 0, 0, R, 220, 215); q.lineJoin = q.lineCap = 'round';
  drawFace(q, face, { expr: k > .7 ? 'shout' : 'smug', look: { x: 0, y: 0 }, mouth: k > .7 ? .4 + Math.abs(Math.sin(t * 19)) * .6 : 0, blink: k > .58 && k < .61 ? 1 : 0, t });
  const TV = [[.2, .32, 1], [.79, .28, 1], [.09, .66, .8], [.72, .7, .9], [.3, .7, 1], [.92, .6, .8], [.36, .22, .7], [.64, .18, .75], [.51, .44, 2.1]];
  TV.forEach(([ux, uy, sc], i) => {
    const big = i === 8, at = big ? .54 : .12 + i * .048; if (k < at) return;
    const u = seg(k, at, at + .06), x = ux * W, y = uy * H, w = 130 * sc, h = 104 * sc, col = [CYAN, MAG, ACID][i % 3];
    limb(g, [[x, y > 270 ? 570 : -30], [x + Math.sin(i * 3) * 70, y + (y > 270 ? 120 : -120)], [x, y]], 9 * sc, '#1c1248', col, 1.6);
    glow(g, x, y, w * .95, col, .34 * u);
    cel(g, rr(x - w / 2 - 9, y - h / 2 - 9, w + 18, h + 18, 12), { fill: '#3a3478', shade: '#1a1448', light: '#8a7ce0', lw: 4, d: 8 });
    g.save(); g.beginPath(); g.rect(x - w / 2, y - h / 2 * u, w, h * u); g.clip();
    g.fillStyle = '#0c2c48'; g.fillRect(x - w / 2, y - h / 2, w, h);
    const z = h * 1.18, jx = hash(Math.floor(t * 12) + i) > .86 ? (hash(i + Math.floor(t * 30)) - .5) * 22 : 0;
    g.drawImage(faceCv, x - z / 2 + jx, y - z / 2 + 3, z, z);
    g.globalAlpha = .2; g.fillStyle = col; g.fillRect(x - w / 2, y - h / 2, w, h); g.globalAlpha = 1;
    g.fillStyle = '#02010a55'; for (let j = 0; j < h; j += 6) g.fillRect(x - w / 2, y - h / 2 + j, w, 2);
    g.restore();
    if (u < 1) { g.fillStyle = '#ffffff'; g.fillRect(x - w / 2, y - 2, w, 4 * (1 - u) + 1); }
  });
  if (k > .72) { const say = back(seg(k, .72, .82)); g.save(); g.translate(W / 2, 458); g.rotate(-.03); g.scale(say, say); label(g, QUOTE.cable, 0, 0, Math.min(44, W / 22), PAL.yellow, 'center', GOO, 11); g.restore(); }
}

/* 5. bölüm: dokunaçlı dev gölge */
function shadowAlien(g, W, k, face, t) {
  const H = 540, cx = W * .68, dim = smooth(seg(k, 0, .34)), rise = seg(k, .2, .66), lit = seg(k, .6, .68), beat = seg(k, .74, .8);
  g.globalAlpha = dim * .9; g.fillStyle = lin(g, 0, 0, 0, H, ['#14062e', '#4a0f50', '#8a1c48']); g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  // şimşek
  if (k > .58 && (k % .13) < .035) { const seed = Math.floor(k / .13); g.fillStyle = '#d8ecff55'; g.fillRect(0, 0, W, H); bolt(g, W * .24 + seed * 40, -10, W * .34, 300, seed, 6); bolt(g, W * .96, -10, W * .88, 260, seed + 9, 5); }
  // evlerin arkasından yükselen dev silüet
  if (rise > 0) {
    const y = lerp(720, 322, ease(rise)) + Math.sin(t * 2) * 4, sway = Math.sin(t * 1.7) * 6;
    glow(g, cx, y - 90, 300, '#ff2f7e', .5 * rise);
    g.save(); g.translate(cx, y);
    const tent = [[-90, 0, -250, -40, -236, -190, 46], [90, -10, 260, -70, 232, -214, 46], [-100, 70, -310, 90, -340, -40, 40], [104, 60, 300, 100, 330, -60, 40], [-60, -50, -150, -230, -120, -268, 26], [62, -50, 160, -220, 128, -262, 26]];
    tent.forEach(([x0, y0, mx, my, x1, y1, w], i) => tentacle(g, x0, y0, mx, my + Math.sin(t * 2 + i) * 16, x1 + Math.cos(t * 1.6 + i * 2) * 14, y1, w, t, i * 1.7, 18, '#12061f', i < 4));
    const sil = blob([[0, -96], [70, -110], [150, -84], [138, -16], [106, 40], [120, 180], [-120, 180], [-106, 40], [-138, -16], [-150, -84], [-70, -110]], .6);
    g.lineWidth = 9; g.strokeStyle = '#ff3d8e'; g.stroke(sil); g.fillStyle = '#12061f'; g.fill(sil);
    const skull = blob([[0, -218], [46, -202], [58, -150], [34, -98], [-34, -98], [-58, -150], [-46, -202]], .75);
    g.save(); g.translate(sway, 0);
    // boynuz tacı, saplı gözler ve antenler: insan olmayan silüet
    for (const [a, len] of [[-2.8, 92], [-2.35, 112], [-1.57, 100], [-.8, 112], [-.35, 92]]) { const c = Math.cos(a), n = Math.sin(a), horn = poly([[c * 40 - n * 11, -158 + n * 40 + c * 11], [c * len, -158 + n * len], [c * 40 + n * 11, -158 + n * 40 - c * 11]]); g.lineWidth = 7; g.strokeStyle = '#ff3d8e'; g.stroke(horn); g.fillStyle = '#12061f'; g.fill(horn); }
    for (const s of [-1, 1]) {
      const x = s * (176 + Math.sin(t * 2 + s) * 9), y = -126 + Math.cos(t * 2.4 + s) * 8;
      limb(g, [[s * 100, -76], [s * 172, -82], [x, y]], 8, '#12061f', '#ff3d8e', 2.5);
      g.fillStyle = '#12061f'; g.fill(oval(x, y, 17, 14)); g.lineWidth = 2.5; g.strokeStyle = '#ff3d8e'; g.stroke(oval(x, y, 17, 14));
      if (lit > 0) { g.globalAlpha = lit; g.fillStyle = MAG; g.fill(oval(x - 3, y, 6, 8)); g.fillStyle = '#ffffff'; g.fill(oval(x - 5, y - 3, 2)); g.globalAlpha = 1; }
    }
    g.lineWidth = 9; g.strokeStyle = '#ff3d8e'; g.stroke(skull); g.fillStyle = '#12061f'; g.fill(skull);
    if (lit > 0) {
      // yalnız gözler parlar
      const ex = (face?.eye?.x ?? 37) * .72, blink = k > .86 && k < .885 ? .15 : 1;
      for (const s of [-1, 1]) { glow(g, s * ex, -156, 34 * lit, '#eaffb0', lit); g.fillStyle = '#f8ffd8'; g.fill(poly([[s * (ex - 15), -154 - 2 * blink], [s * (ex + 16), -154 - 13 * blink], [s * (ex + 11), -154 + 3 * blink], [s * (ex - 8), -154 + 6 * blink]])); }
    }
    g.restore();
    if (lit > 0) {
      // fotokopi dişleri
      const open = 18 + Math.sin(t * 6) * 4;
      glow(g, 0, -10, 130 * lit, ACID, lit * .8);
      g.globalAlpha = lit; g.fillStyle = '#eaffc8';
      for (let i = 0; i < 8; i++) { const x = -68 + i * 17; g.fill(poly([[x, -10 - open], [x + 15, -10 - open], [x + 7.5, -10 - open + 20 + (i % 3) * 3]])); if (i < 7) g.fill(poly([[x + 8, -4 + open], [x + 23, -4 + open], [x + 15.5, -20 + open - (i % 2) * 4]])); }
      g.globalAlpha = 1;
    }
    // kravatını düzeltir
    if (beat > 0) {
      const fix = Math.sin(seg(k, .78, .96) * Math.PI * 5) * 9 * (1 - seg(k, .92, .98));
      const tie = poly([[-11 + fix, -84], [11 + fix, -84], [8 + fix * .6, -68], [17, -26], [0, -8], [-17, -26], [-8 + fix * .6, -68]]);
      g.globalAlpha = beat; g.lineWidth = 7; g.strokeStyle = GOO; g.stroke(tie); g.fillStyle = PAL.red; g.fill(tie);
      const reach = ease(seg(k, .74, .82)) * (1 - smooth(seg(k, .94, 1)));
      tentacle(g, -120, 30, -110, -20, lerp(-190, -12 + fix, reach), lerp(20, -70, reach), 24, t, 3.2, 3, '#1d0a30', true);
      g.globalAlpha = 1;
    }
    g.restore();
  }
  // önde İstanbul çatıları: baca, anten, martı, ışığı yanan pencere
  g.globalAlpha = dim;
  g.fillStyle = '#1a0a38'; g.strokeStyle = '#7a4ad0'; g.lineWidth = 2.5;
  for (let x = -20, i = 0; x < W; x += 112, i++) {
    const hh = 66 + hash(i + 21) * 62, top = 470 - hh, q = poly([[x, 540], [x, top], [x + 30, top - 24 * (i % 2)], [x + 60, top], [x + 78, top], [x + 78, top - 18], [x + 90, top - 18], [x + 90, top], [x + 114, top], [x + 114, 540]]);
    g.fillStyle = i % 2 ? '#1a0a38' : '#220e44'; g.fill(q); g.stroke(q);
    stroke(g, [[x + 100, top], [x + 100, top - 34]], 2, '#4a2a80'); stroke(g, [[x + 91, top - 30], [x + 109, top - 30]], 2, '#4a2a80');
    for (let j = 0; j < 2; j++) { const on = hash(i * 3 + j) > .5 && k < .2 + hash(i + j * 9) * .4; g.fillStyle = on ? '#ffd870' : '#38206a'; g.fillRect(x + 20 + j * 46, top + 24, 18, 24); g.fillStyle = '#1a0a38'; g.fillRect(x + 28 + j * 46, top + 24, 2.5, 24); }
  }
  // sokak lambaları tek tek söner (sönmeden önce titrer)
  [.07, .15, .23, .31].forEach((off, i) => lamp(g, W * (.08 + i * .24) - 20, k > off ? 0 : k > off - .05 ? (Math.sin(t * 70 + i) > 0 ? 1 : .15) : 1, t));
  g.globalAlpha = 1;
  if (beat > 0) {
    // sessiz komik an: asansör lambası "ding"
    const ex = cx - 352, ey = 232, pop = back(seg(k, .76, .84));
    g.save(); g.translate(ex, ey); g.scale(pop, pop);
    cel(g, rr(-34, -20, 68, 40, 8), { fill: '#d9d4f6', shade: '#7f74c0', light: '#ffffff', lw: 3.5, d: 6 }); cel(g, rr(-27, -13, 54, 26, 4), { fill: GOO, lw: 2 });
    glow(g, -10, 0, 30, ACID); g.fillStyle = ACID; g.fill(poly([[-18, 7], [-10, -8], [-2, 7]])); label(g, '13', 13, 1, 17, ACID, 'center', null, 0);
    g.restore();
    label(g, 'DING!', ex, ey - 46 - ease(seg(k, .76, 1)) * 10, 30 * pop, PAL.goldL);
  }
  if (k > .76) { const say = back(seg(k, .76, .86)); g.save(); g.translate(W * .28, 344); g.rotate(-.05); g.scale(say, say); label(g, 'Performans görüşmen', 0, -24, 40, PAL.yellow, 'center', GOO, 10); label(g, 'başlıyor!', 0, 26, 48, PAL.yellow, 'center', GOO, 11); g.restore(); }
}

const SHADOWS = { suit: shadowSuit, cable: shadowCable, alien: shadowAlien };
const QUOTE = { suit: 'Mesai bitmeden çıkamazsın!', cable: 'Tünelde çekmiyor bahanesi bitti!', alien: 'Performans görüşmen başlıyor!' };
const SKY = { suit: ['#5a1a08', '#c8481c', '#f09a28'], cable: ['#02040e', '#0c2450', '#146a78'], alien: ['#1a0638', '#6a0f54', '#b81c4c'] };

/* ---------------- Tanıtım kartı (1,8 sn) ---------------- */
export function drawIntroCard(g, W, k, face, t, kind = 'suit') {
  k = clamp(k, 0, 1);
  if (k <= 0 || k >= 1) return;
  face = face || DEFAULT_FACE;
  const inn = back(seg(k, 0, .2)), out = seg(k, .86, 1) ** 2, pop = back(seg(k, .16, .34)), sub = back(seg(k, .28, .46));
  const cut = W * .47, H = 540;
  g.save(); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = '#14062e'; g.globalAlpha = .9 * Math.min(1, k * 8) * (1 - out); g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  // sol yarı: alttan aydınlatılmış yakın plan yüz
  g.save(); g.translate(-(1 - inn) * W * .6 - out * W * .75, 0);
  const left = poly([[-60, 0], [cut + 70, 0], [cut - 70, H], [-60, H]]);
  g.clip(left); g.fillStyle = lin(g, 0, 0, 0, H, kind === 'suit' ? ['#5a1438', '#c8401c', '#ffb428'] : ['#12062c', '#3a1468', '#0f6a68']); g.fill(left);
  const fx = cut * .5, fy = 262;
  g.fillStyle = kind === 'suit' ? '#fff2b0' : '#8dff6a'; g.globalAlpha = .13; g.beginPath();
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + t * .4; g.moveTo(fx, fy + 280); g.arc(fx, fy + 280, 900, a, a + TAU / 36); } g.fill(); g.globalAlpha = 1;
  glow(g, fx, fy - 40, 260, kind === 'cable' ? CYAN : '#ff2f7e', .8); glow(g, fx, H + 20, 260, kind === 'suit' ? '#ffd870' : ACID, .7);
  g.save(); g.translate(fx, fy + 6); const z = 1.66 + k * .22; g.scale(z, z);
  if (kind === 'alien') { zoomed(1.25, () => put(g, crown(), 0, 6, Math.sin(t * 2) * .04, 1.25)); g.save(); g.scale(1.2, 1.2); antennae(g, 0, 0, t, 0); g.restore(); }
  else if (kind === 'cable') for (const [x, y, i] of [[-142, -62, 0], [136, -84, 1], [146, 30, 2], [-148, 44, 3]]) { limb(g, [[x * .3, 90], [x * 1.1, y + 62], [x, y]], 6, '#3c2286', CYAN, 1.4); put(g, monitor(), x, y, Math.sin(t * 2 + i) * .14, .9); }
  // yaka ve takım omuzları
  const sh = blob([[-44, 80], [-108, 104], [-124, 180], [124, 180], [108, 104], [44, 80], [0, 92]], .5);
  g.lineWidth = 6; g.strokeStyle = CYAN; g.stroke(sh); cel(g, sh, { fill: SUIT, shade: SUITD, light: SUITL, lw: 2.2, d: 8 });
  litHead(g, face, { expr: k > .55 ? 'shout' : 'angry', look: { x: 0, y: 0 }, mouth: k > .55 ? 1 : 0, blink: 0, t }, 0, 0, Math.sin(t * 2.4) * .02, 1, 1);
  put(g, collar(), 0, 108, 0, 1.05);
  g.restore(); g.restore();
  // sağ yarı: başlık
  g.save(); g.translate((1 - inn) * W * .6 + out * W * .75, 0);
  const right = poly([[cut + 70, 0], [W + 60, 0], [W + 60, H], [cut - 70, H]]);
  g.clip(right);
  g.fillStyle = lin(g, 0, 0, 0, H, SKY[kind]); g.fill(right);
  for (let i = 0; i < 26; i++) {
    const y = hash(i) * H, len = 80 + hash(i + 1) * 220, x = W + 200 - ((t * (900 + hash(i + 2) * 900) + hash(i + 3) * 2000) % (W - cut + 500));
    g.globalAlpha = .12 + hash(i + 4) * .25; g.fillStyle = kind === 'suit' ? '#fff2b0' : i % 3 ? (kind === 'cable' ? CYAN : '#ff7ab8') : ACID;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y - 3); g.lineTo(x + len, y + 3); g.fill();
  }
  g.globalAlpha = 1;
  const close = ease(seg(k, .1, .8)), tx = (cut + W) / 2;
  if (kind === 'suit') {
    // yağan evraklar ve 17:55'te takılan saat
    for (let i = 0; i < 16; i++) { const u = (t * (.35 + hash(i) * .3) + hash(i + 5)) % 1; put(g, sheet(), cut + 40 + hash(i + 2) * (W - cut - 40) + Math.sin(t * 2 + i) * 24, u * 640 - 50, t * 2 + i, 1.5 * Math.cos(t * 3 + i), 1.5, .8); }
    zoomed(1.6, () => put(g, clockSprite(), W - 90, 100 - (1 - close) * 200, Math.sin(t * 30) * .12, 1.7));
  } else {
    // başlığın üstüne kapanan dokunaçlar (tünelde: fişli kablolar)
    const cab = kind === 'cable';
    const T = [[W + 60, 40, W - 40, -30, tx + 110, 92], [W + 60, 300, W - 10, 190, W - 74, 292], [W + 60, 540, W - 70, 400, tx + 150, 446], [tx - 40, 620, tx - 190, 520, tx - 165, 430], [tx - 20, -60, tx - 140, 0, tx - 175, 108]];
    T.forEach(([x0, y0, mx, my, x1, y1], i) => tentacle(g, x0, y0, mx, my, lerp(x0, x1, close), lerp(y0, y1, close), cab ? 24 : 52, t * 1.6, i * 1.7, 16, cab ? (i % 2 ? '#2a5ab0' : '#4c2f9a') : i % 2 ? '#6a2f92' : '#3c2286'));
  }
  if (kind === 'alien' && k > .3 && (k % .17) < .045) { bolt(g, tx + 140, -10, tx + 90, 190, Math.floor(k * 9), 5); bolt(g, cut + 60, 340, cut + 140, 560, Math.floor(k * 7), 4); }
  g.restore();
  // çapraz yırtık şerit
  g.save(); g.translate(-(1 - inn) * W * .6 - out * W * .75, 0);
  const rip = new Path2D(); for (let i = 0; i <= 14; i++) { const u = i / 14; rip[i ? 'lineTo' : 'moveTo'](cut + 76 - 152 * u + (i % 2 ? 11 : -11), -10 + u * (H + 20)); }
  g.lineWidth = 26; g.strokeStyle = GOO; g.stroke(rip); g.lineWidth = 12; g.strokeStyle = MAG; g.stroke(rip); g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.stroke(rip);
  g.restore();
  const cx = (cut + W) / 2 + out * W * .8, room = W - cut - 80;
  if (pop > 0 && k > .16) {
    g.save(); g.translate(cx, 214); g.rotate(-.075); const s = lerp(2.6, 1, pop) * (1 + Math.sin(t * 9) * .012); g.scale(s, s);
    const size = Math.min(140, room / 4);
    label(g, 'PATRON', 7, 10, size, MAG, 'center', MAG, size * .24);
    label(g, 'PATRON', 0, 0, size, PAL.yellow, 'center', GOO, size * .17);
    g.restore();
  }
  if (sub > 0 && k > .28) {
    g.save(); g.translate(cx + (1 - sub) * 400, 350); g.rotate(-.075);
    const line = QUOTE[kind];
    g.font = `38px ${FONT}`;
    const w = g.measureText(line).width + 44, s = Math.min(1, room / w); g.scale(s, s);
    cel(g, poly([[-w / 2 - 8, -27], [w / 2 + 12, -29], [w / 2 - 6, 27], [-w / 2 - 16, 24]]), { fill: PAL.white, shade: '#d9c4f2', lw: 5, d: 7 });
    label(g, line, 0, 0, 38, PAL.ink, 'center', null, 0);
    g.restore();
  }
  const flash = 1 - Math.abs(k - .19) / .05;
  if (flash > 0) { g.globalAlpha = flash * .7; g.fillStyle = '#e8ffd8'; g.fillRect(0, 0, W, H); }
  g.restore();
}

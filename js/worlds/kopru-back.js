// 09:05 trafiği: A bölgesi E-5 metrobüs hattı, B bölgesi Boğaz Köprüsü, sınırda gişe ve ilk kule.
import { sprite, put, rr, oval, poly, blob, lin, glow, label, clamp, hash } from '../gfx.js';
import { TAU, F, S, R, L, mod, haze, stops, layout, each, pick } from './kopru-kit.js';

const AO = 'rgba(90,40,90,.25)', INKS = 'rgba(70,36,84,.6)', RIM = '#ffe9b8';

/* ================= Gökyüzü ================= */
const skyA = W => sprite('kopru-skyA' + W, W, 450, 0, 0, g => {
  R(g, 0, 0, W, 450, stops(g, 0, 0, 0, 400, [[0, '#19b4cc'], [.3, '#57d3cc'], [.55, '#bfe9b4'], [.7, '#ffe27a'], [.85, '#ffb443'], [1, '#ff8a3c']]));
  glow(g, W * .22, 150, 250, '#fff6b8', .95); F(g, oval(W * .22, 150, 40), '#fffbe0');
  for (let i = 0; i < 6; i++) R(g, W * .22 - 190 + hash(i) * 240, 196 + i * 17, 110 + hash(i + 5) * 170, 3 + i, 'rgba(255,240,190,.35)', 3);
}, .5);
const skyB = W => sprite('kopru-skyB' + W, W, 450, 0, 0, g => {
  R(g, 0, 0, W, 450, stops(g, 0, 0, 0, 320, [[0, '#0f5fd4'], [.35, '#2596ee'], [.68, '#6fd2fb'], [.9, '#c6f1ff'], [1, '#f6fdf4']]));
  glow(g, W * .2, 110, 230, '#ffffff', .8); F(g, oval(W * .2, 110, 32), '#fffef0');
}, .5);

const cloud = v => sprite('kopru-cloud' + v, 240, 96, 120, 66, g => {
  const puffs = [[[-66, 2, 24], [-30, -18, 34], [14, -26, 40], [56, -8, 30], [86, 6, 17]], [[-74, 6, 18], [-40, -8, 28], [2, -18, 31], [44, -6, 25], [72, 6, 18]], [[-44, 2, 22], [-6, -16, 33], [34, -2, 26]]][v];
  const p = new Path2D();
  puffs.forEach(([x, y, r]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); });
  p.roundRect(puffs[0][0] - 22, -4, puffs.at(-1)[0] - puffs[0][0] + 44, 26, 13);
  g.save(); g.clip(p);
  R(g, -120, -66, 240, 96, stops(g, 0, -56, 0, 22, [[0, '#ffffff'], [.6, '#eefaff'], [1, '#a9d4f4']]));
  puffs.forEach(([x, y, r]) => F(g, oval(x - r * .2, y - r * .3, r * .6, r * .45), 'rgba(255,255,240,.8)'));
  g.restore();
});

/* ================= A: uzak şehir ================= */
const FA = 1300;
const farA = () => sprite('kopru-farA', FA, 240, 0, 0, g => { // alt kenar: y=410
  F(g, blob([[-90, 260], [-20, 170], [0, 160], [180, 118], [380, 160], [600, 130], [820, 176], [1040, 116], [1220, 156], [1300, 160], [1330, 170], [1390, 260]], .8), '#f0a878');
  const tower = (x, w, h, c, seed) => {
    R(g, x, 232 - h, w, h, c); R(g, x, 232 - h, 3, h, 'rgba(255,236,190,.7)'); R(g, x + w - 6, 232 - h, 6, h, 'rgba(150,60,110,.22)');
    for (let y = 232 - h + 6; y < 222; y += 9) for (let k = x + 6; k < x + w - 9; k += 8) R(g, k, y, 4, 5, hash(seed + y * 3 + k) > .82 ? '#ffe9a8' : 'rgba(150,66,110,.34)');
    R(g, x + w * .3, 232 - h - 6, w * .4, 6, c);
  };
  for (let i = 0; i < 30; i++) { const x = i * 44 + hash(i) * 20; tower(x, 22 + hash(i + 2) * 20, 46 + hash(i + 3) * 74, pick(['#e08f82', '#d98390', '#e8a07c', '#cf8694'], i), i); }
  // yapım halindeki kuleler ve vinçler
  [[150, 148], [560, 170], [930, 138]].forEach(([x, h], n) => {
    for (let y = 232; y > 232 - h; y -= 13) { R(g, x, y - 3, 46, 3.5, '#b9708a'); [2, 21, 41].forEach(k => R(g, x + k, y - 13, 3, 10, '#b9708a')); if (y > 232 - h * .6) R(g, x + 5, y - 12, 36, 9, '#e6937e'); }
    const tx = x + 56, top = 232 - h - 34;
    L(g, [[tx, 232], [tx, top]], '#d9822f', 5); for (let y = 226; y > top; y -= 12) L(g, [[tx - 2.5, y], [tx + 2.5, y - 8]], '#ffd27a', 1.2);
    const d = n % 2 ? 1 : -1;
    L(g, [[tx - d * 26, top], [tx + d * 84, top]], '#d9822f', 4); L(g, [[tx - d * 26, top], [tx, top - 16], [tx + d * 84, top]], '#b9708a', 1.2);
    L(g, [[tx + d * 62, top], [tx + d * 62, top + 40]], '#9a5a80', 1.2); R(g, tx + d * 62 - 7, top + 40, 14, 8, '#c4607a'); R(g, tx - d * 30 - 6, top - 3, 13, 9, '#9a5a80');
  });
  // cami
  const mx = 760;
  [[-52, 122], [52, 122], [-36, 92], [36, 92]].forEach(([dx, h]) => { R(g, mx + dx - 3, 232 - h, 6, h, '#b46a92'); R(g, mx + dx - 6, 232 - h * .7, 12, 4, '#b46a92'); F(g, poly([[mx + dx - 4, 232 - h], [mx + dx, 232 - h - 20], [mx + dx + 4, 232 - h]]), '#8f5684'); });
  R(g, mx - 40, 190, 80, 42, '#c2759a'); [[-24, 190, 16], [24, 190, 16], [0, 180, 28]].forEach(([dx, y, r]) => { const d = new Path2D(); d.arc(mx + dx, y, r, Math.PI, 0); F(g, d, '#b46a92'); L(g, [[mx + dx, y - r], [mx + dx, y - r - 9]], '#8f5684', 1.6); });
  R(g, -100, 228, FA + 200, 20, '#c9788c');
  haze(g, 'rgba(255,196,110,.3)', -100, 0, FA + 200, 240);
});

/* ================= A: orta katman: apartman, inşaat, reklam panosu ================= */
const APT = ['#f3c9a0', '#e9a596', '#f6dc9c', '#b9cdb4', '#d9b3c8', '#a9c4d0'];
const apt = v => sprite('kopru-apt' + v, 120, 250, 5, 244, g => {
  const w = 84 + v * 6 % 28, h = 138 + (v * 47) % 90, c = APT[v];
  R(g, 0, -h, w, h, c); R(g, w - 11, -h, 11, h, 'rgba(110,50,110,.2)'); R(g, 0, -h, 3, h, 'rgba(255,244,210,.8)');
  R(g, -3, -h - 6, w + 6, 8, '#c9828a', 2); R(g, w * .2, -h - 18, 22, 13, '#d9d0dc', 3); L(g, [[w * .68, -h - 4], [w * .68, -h - 26]], '#8a6a90', 1.6); L(g, [[w * .68 - 6, -h - 22], [w * .68 + 6, -h - 24]], '#8a6a90', 1.6);
  for (let f = 0; -h + 14 + f * 27 < -30; f++) {
    const y = -h + 14 + f * 27;
    for (let k = 0; k < 3; k++) { const x = 9 + k * (w - 30) / 2; R(g, x - 1.5, y - 1.5, 16, 18, '#fff2dc', 2); R(g, x, y, 13, 15, hash(v * 31 + f * 3 + k) > .8 ? '#ffe39a' : '#7f7aac', 1); F(g, poly([[x, y + 10], [x + 8, y], [x + 13, y], [x, y + 15]]), 'rgba(255,220,200,.35)'); }
    R(g, 4, y + 18, w - 8, 3.5, '#fbe7cc'); R(g, 4, y + 21, w - 8, 3, AO);
    if ((f + v) % 3 === 0) { R(g, w - 30, y + 6, 15, 10, '#f4eef2', 2); F(g, oval(w - 25, y + 11, 3.4), '#b9a4c4'); }
  }
  R(g, 0, -26, w, 26, '#b9707c'); for (let x = 6; x < w - 12; x += 22) R(g, x, -20, 16, 20, '#6e5688', 2); for (let x = 0; x < w; x += 12) F(g, poly([[x, -27], [x + 12, -27], [x + 10, -18], [x + 2, -18]]), x % 24 ? '#fff0d8' : '#e0707c');
  haze(g, 'rgba(255,188,120,.3)', -5, -244, 120, 250);
});
const building = () => sprite('kopru-const', 190, 330, 40, 320, g => {
  for (let f = 0; f < 7; f++) {
    const y = -f * 32;
    if (f < 5) { R(g, 4, y - 28, 92, 25, f % 2 ? '#d8a498' : '#cf958e'); for (let x = 10; x < 90; x += 22) R(g, x, y - 23, 13, 17, '#8a6480', 1); }
    R(g, 0, y - 33, 100, 6, '#e2c2b4'); R(g, 0, y - 27, 100, 2, AO);
    [2, 34, 66, 93].forEach(x => R(g, x, y - 27, 5, 27, '#bd928e'));
  }
  [6, 37, 69, 90].forEach(x => L(g, [[x, -229], [x, -244]], '#8a6480', 1.6));
  R(g, -6, -160, 30, 130, 'rgba(90,180,150,.5)'); for (let y = -156; y < -34; y += 10) L(g, [[-6, y], [24, y + 8]], 'rgba(40,120,120,.35)', 1);
  // kule vinç
  L(g, [[118, 0], [118, -288]], '#e2952f', 8); for (let y = -8; y > -286; y -= 16) L(g, [[114, y], [122, y - 12]], '#ffdc8a', 1.6);
  R(g, -36, -292, 180, 6, '#e2952f'); L(g, [[-36, -288], [118, -314], [144, -290]], '#a86a70', 1.4); R(g, 126, -288, 20, 14, '#8a6480', 2); R(g, 108, -288, 20, 16, '#f6e7d0', 3); R(g, 111, -285, 9, 8, '#7f9ac0', 1);
  L(g, [[-4, -288], [-4, -250]], '#8a6480', 1.4); R(g, -24, -250, 40, 7, '#c9707a', 1);
  R(g, 6, -54, 80, 16, '#fff0c4', 2); label(g, 'MANZARALI 1+0', 46, -46, 8.5, '#a8506a', 'center', '#a8506a', 0);
  haze(g, 'rgba(255,190,120,.26)', -40, -320, 190, 330);
});
const BILL = [['BİNMEYEN', 'KALMASIN', '#2f6f9a', '#fff0c0'], ['BİR DURAK', 'DAHA SABRET', '#8a4a8c', '#ffe6f0'], ['UYKUNA DOYMA', 'KAHVE CAN', '#1f7a78', '#fff6d8'], ['ARAÇ DOLU', 'UMUT DOLU', '#c0653a', '#fff2d0']];
const bill = i => sprite('kopru-bill' + i, 200, 256, 10, 204, g => {
  const [a, b, bg, fg] = BILL[i];
  [44, 130].forEach(x => { R(g, x, -112, 9, 158, '#9a86a4'); R(g, x, -112, 3, 158, RIM); });
  L(g, [[53, -96], [130, -20]], '#9a86a4', 2.5); L(g, [[53, -20], [130, -96]], '#9a86a4', 2.5);
  R(g, -4, -190, 188, 84, '#e8dce4', 5); R(g, 1, -185, 178, 74, bg, 3);
  F(g, poly([[1, -111], [60, -185], [92, -185], [33, -111]]), 'rgba(255,255,255,.1)');
  label(g, a, 90, -164, 21, fg, 'center', bg, 0); label(g, b, 90, -134, i === 1 ? 19 : 23, fg, 'center', bg, 0);
  [20, 90, 160].forEach(x => { L(g, [[x, -190], [x, -200]], '#8a6a90', 2); F(g, oval(x, -200, 7, 3.5), '#fff0b0'); });
  haze(g, 'rgba(255,190,120,.2)', -10, -204, 200, 210);
});
const midA = layout(Array.from({ length: 36 }, (_, i) => {
  const kind = ['apt', 'apt', 'bill', 'apt', 'const', 'apt'][(i + Math.floor(i / 6) * 2) % 6];
  return { kind, i, v: kind === 'apt' ? (i * 5 + Math.floor(i / 4)) % 6 : Math.floor(i / 6) % 4, w: kind === 'apt' ? 100 + hash(i) * 14 : 200 };
}));

/* viyadük: tek karo */
const VW = 420;
const viaduct = () => sprite('kopru-viaduct', VW, 150, 0, 0, g => { // üst kenar y=296
  R(g, 180, 30, 38, 120, '#d8b4a8'); R(g, 180, 30, 9, 120, '#f4d8bc'); R(g, 208, 30, 10, 120, AO);
  F(g, poly([[150, 30], [248, 30], [218, 52], [180, 52]]), '#cfa8a0');
  R(g, 0, 10, VW, 22, '#e2c4b6'); R(g, 0, 10, VW, 3, RIM); R(g, 0, 27, VW, 7, AO);
  R(g, 0, 0, VW, 3, '#a8849c'); for (let x = 0; x < VW; x += 21) R(g, x + 4, 0, 3, 11, '#a8849c');
  R(g, 46, 15, 68, 13, '#3f8a7a', 2); label(g, 'E-5 · KÖPRÜ ↑', 80, 22, 8, '#eafff4', 'center', '#000', 0);
  haze(g, 'rgba(255,190,120,.22)', 0, 0, VW, 150);
});

/* ================= Araçlar (arka şerit) ================= */
const bgBus = () => sprite('kopru-bgbus', 320, 90, 10, 76, g => {
  const body = c => { F(g, rr(0, -70, 148, 64, [16, 8, 4, 4]), c); F(g, rr(156, -70, 144, 64, [6, 16, 4, 4]), c); };
  body('#e6e2ea'); R(g, 147, -66, 11, 58, '#8a7c9c'); for (let x = 149; x < 158; x += 3) R(g, x, -66, 1, 58, '#6e607f');
  R(g, 0, -28, 300, 10, '#d4607a'); R(g, 0, -17, 300, 3, '#f0b060');
  for (let x = 8; x < 292; x += 27) { if (x > 130 && x < 162) continue; R(g, x, -60, 23, 28, '#6a7cb0', 4); F(g, oval(x + 11 + hash(x) * 4, -44, 6), '#4a4878'); F(g, rr(x + 4, -40, 16, 8, 4), '#4a4878'); F(g, poly([[x, -48], [x + 9, -60], [x + 15, -60], [x, -40]]), 'rgba(255,240,220,.3)'); }
  [34, 112, 196, 266].forEach(x => { F(g, oval(x, -5, 11), '#4e3f64'); F(g, oval(x, -5, 4.6), '#c8b8d0'); });
  haze(g, 'rgba(255,200,140,.3)', -10, -76, 320, 90);
});
const CARS = ['#e0c35a', '#7fa8c8', '#d8d4e0', '#a890c0', '#86b4a0', '#d89a80', '#98a0b8'];
const car = i => sprite('kopru-car' + i, 130, 70, 8, 60, g => {
  const c = CARS[i], tall = i === 2 || i === 4;
  const body = tall ? rr(0, -46, 100, 40, [18, 8, 5, 6]) : blob([[2, -8], [3, -24], [20, -28], [32, -45], [72, -45], [86, -29], [108, -24], [110, -8]], .3);
  F(g, body, c); g.save(); g.clip(body); R(g, -5, -20, 130, 20, 'rgba(70,40,110,.2)'); R(g, -5, -46, 130, 3, 'rgba(255,255,255,.55)'); g.restore(); S(g, body, INKS, 1.6);
  const win = tall ? rr(8, -40, 84, 18, 6) : poly([[25, -28], [35, -41], [69, -41], [80, -28]]);
  F(g, win, '#5d6c9c'); F(g, poly([[tall ? 14 : 34, -28], [tall ? 26 : 45, -40], [tall ? 34 : 52, -40], [tall ? 22 : 41, -28]]), 'rgba(235,245,255,.45)');
  // kornaya basan şoför
  F(g, oval(34 + i * 3, -32, 6.5), '#4a3c68'); F(g, rr(25 + i * 3, -28, 18, 8, 3), '#4a3c68');
  if (i === 0) { R(g, 40, -53, 26, 9, '#f6d86a', 3); label(g, 'TAKSİ', 53, -48.5, 6.6, '#5a4060', 'center', '#000', 0); }
  if (i === 3) { R(g, 18, -52, 70, 6, '#7c5a78', 2); R(g, 26, -63, 30, 11, '#c9906a', 2); R(g, 58, -59, 22, 7, '#8ab0a8', 2); }
  F(g, oval(tall ? 4 : 5, -18, 3, 4), '#fff2b0'); R(g, tall ? 95 : 104, -21, 6, 7, '#e0607a', 2);
  [22, tall ? 78 : 86].forEach(x => { F(g, oval(x, -7, 10.5), '#46385e'); F(g, oval(x, -7, 4.6), '#c0b4d0'); });
  haze(g, 'rgba(190,230,255,.24)', -10, -66, 130, 76);
});
const jam = layout(Array.from({ length: 26 }, (_, i) => ({ v: (i * 3 + Math.floor(i / 7)) % 7, i, w: 116 + (hash(i + 4) > .75 ? 90 : hash(i) * 22) })));

/* ================= A: istasyon, üst geçit, bariyer ================= */
const folk = (g, x, y, i) => {
  const c = ['#5c6a9c', '#a8607c', '#4c8a86', '#c08448', '#7a62a0', '#6c7488'][i % 6];
  F(g, rr(x - 8, y - 30 - i % 3 * 2, 16, 32, [8, 8, 2, 2]), c); F(g, oval(x, y - 37 - i % 3 * 2, 6.6), ['#eab090', '#d8987a', '#f0c0a0'][i % 3]);
  const h = new Path2D(); h.arc(x, y - 39 - i % 3 * 2, 6.6, Math.PI * .95, Math.PI * 2.05); F(g, h, ['#4a2c40', '#7a4a34', '#2e2240'][(i + 1) % 3]);
  if (i % 4 === 0) R(g, x + 6, y - 24, 4, 7, '#c8f4ff', 1); if (i % 5 === 2) R(g, x - 13, y - 18, 7, 9, '#5a3c58', 2);
};
const station = v => sprite('kopru-station' + v, 440, 220, 10, 210, g => { // zemin 0
  // peron
  R(g, 0, -34, 420, 36, '#c4b4c2'); R(g, 0, -34, 420, 4, '#fff0d6'); R(g, 0, -28, 420, 5, '#eab04c'); for (let x = 6; x < 420; x += 26) R(g, x, -20, 15, 22, 'rgba(90,50,100,.18)', 2);
  // cam arka duvar
  R(g, 14, -108, 392, 74, 'rgba(180,236,232,.34)'); for (let x = 14; x <= 406; x += 49) R(g, x - 1.5, -108, 3, 74, '#8c7c98');
  R(g, 14, -108, 392, 3, '#8c7c98');
  // kalabalık
  for (let i = 0; i < 27; i++) folk(g, 26 + i * 14.2 + hash(i + v * 30) * 7, -36 + (i % 2) * 3, i + v * 3);
  // korkuluk
  R(g, 0, -54, 420, 4, '#d8ccd8'); for (let x = 4; x < 420; x += 12) R(g, x, -52, 2, 18, '#a796b0');
  // direkler ve dalgalı çatı
  [22, 148, 274, 398].forEach(x => { R(g, x - 3.5, -138, 7, 104, '#8a7a9a'); R(g, x - 3.5, -138, 2.4, 104, RIM); });
  const roof = new Path2D(); roof.moveTo(-6, -136); for (let k = 0; k < 4; k++) roof.quadraticCurveTo(-6 + k * 108 + 54, -172, -6 + (k + 1) * 108, -136); roof.lineTo(426, -126); roof.lineTo(-6, -126); roof.closePath();
  F(g, roof, '#ece6ee'); g.save(); g.clip(roof); for (let x = -10; x < 430; x += 18) R(g, x, -180, 2, 60, 'rgba(120,90,140,.28)'); R(g, -10, -137, 440, 6, '#d45a6c'); R(g, -10, -130, 440, 5, AO); g.restore(); S(g, roof, INKS, 1.6);
  // durak tabelası ve saat
  R(g, 96, -126, 110, 22, '#3f4a7c', 5); label(g, ['ALTUNİZADE', 'UZUNÇAYIR', 'ZİNCİRLİKUYU'][v % 3], 151, -115, 11, '#fff2d8', 'center', '#000', 0);
  R(g, 236, -124, 62, 18, '#2e2448', 4); label(g, '09:05', 267, -115, 12, '#ffb04a', 'center', '#000', 0);
  R(g, 318, -100, 46, 40, '#fff0d4', 3); label(g, 'AKBİL', 341, -88, 8, '#a8506a', 'center', '#000', 0); label(g, 'DOLDUR', 341, -74, 8, '#a8506a', 'center', '#000', 0);
  haze(g, 'rgba(255,196,130,.15)', -10, -210, 440, 220);
});
const overpass = () => sprite('kopru-over', 300, 260, 10, 250, g => {
  // merdiven
  for (let k = 0; k < 13; k++) R(g, 24 + k * 9, -12 - k * 12, 16, 7, '#c8b8c8', 1);
  L(g, [[20, -34], [150, -207]], '#8a7a9a', 6); L(g, [[24, -6], [152, -178]], '#8a7a9a', 6); for (let k = 1; k < 9; k++) L(g, [[24 + k * 15, -10 - k * 20], [22 + k * 15, -35 - k * 20]], '#8a7a9a', 2);
  [146, 240].forEach(x => { R(g, x, -172, 15, 174, '#b8a6bc'); R(g, x, -172, 4, 174, RIM); R(g, x + 11, -172, 4, 174, AO); });
  R(g, 130, -188, 160, 20, '#d9ced8'); R(g, 130, -188, 160, 4, '#fff0d6'); R(g, 130, -172, 160, 5, '#d45a6c');
  R(g, 130, -222, 160, 4, '#8a7a9a'); for (let x = 134; x < 290; x += 13) R(g, x, -220, 2.4, 32, '#8a7a9a');
  [170, 205, 262].forEach((x, i) => folk(g, x, -189, i + 1));
  R(g, 172, -184, 80, 13, '#3f4a7c', 3); label(g, 'METROBÜS →', 212, -177.5, 8.5, '#fff2d8', 'center', '#000', 0);
  haze(g, 'rgba(255,196,130,.15)', -10, -250, 300, 260);
});
const nearA = layout(Array.from({ length: 16 }, (_, i) => {
  const kind = ['station', 'gap', 'over', 'gap', 'station', 'gap'][(i + Math.floor(i / 6)) % 6];
  return { kind, i, v: i % 3, w: kind === 'station' ? 450 : kind === 'over' ? 300 : 150 + hash(i + 9) * 200 };
}));
const jersey = () => sprite('kopru-jersey', 98, 34, 1, 30, g => {
  const p = poly([[0, 0], [6, -9], [11, -26], [83, -26], [88, -9], [94, 0]]);
  F(g, p, '#d6c6cc'); g.save(); g.clip(p); R(g, 0, -26, 96, 4, '#fff0d8'); R(g, 0, -8, 96, 8, 'rgba(90,50,100,.22)'); for (let i = 0; i < 14; i++) R(g, 8 + hash(i) * 76, -21 + hash(i + 3) * 17, 2, 1.4, 'rgba(110,70,110,.4)'); g.restore(); S(g, p, INKS, 1.4);
  R(g, 40, -17, 14, 6, '#eca24c', 2);
});

/* ================= Zeminler ================= */
const PW = 480;
const road = z => sprite('kopru-road' + z, PW + 2, 104, 0, 0, g => { // 0 = y 436
  const a = z === 'A';
  R(g, 0, 0, PW + 2, 58, stops(g, 0, 0, 0, 58, a ? [[0, '#a8899c'], [.6, '#c4a0a6'], [1, '#d4aea8']] : [[0, '#8494bc'], [.6, '#9cacd0'], [1, '#aebcdc']]));
  for (let i = 0; i < 300; i++) R(g, hash(i + 3) * (PW - 3), 4 + hash(i + 700) * 50, 1.2 + hash(i) * 1.8, 1.2, i % 2 ? 'rgba(255,240,230,.45)' : 'rgba(70,40,100,.28)');
  R(g, 0, 0, PW + 2, 3, a ? '#7c5a7c' : '#56669a');
  if (a) { R(g, 0, 8, PW + 2, 6, '#ffd35a'); R(g, 0, 14, PW + 2, 1.6, AO); R(g, 0, 46, PW + 2, 8, '#d45a60'); R(g, 0, 46, PW + 2, 2, '#f08c88'); R(g, 0, 54, PW + 2, 2, AO); for (let x = 30; x < PW; x += 240) label(g, 'METROBÜS', x + 70, 28, 13, 'rgba(255,244,230,.6)', 'center', '#000', 0); }
  else { R(g, 0, 9, PW + 2, 4, '#f4f8ff'); for (let x = 10; x < PW; x += 160) { R(g, x, 46, 78, 6, '#f4f8ff', 3); R(g, x, 51, 78, 2, AO); } R(g, 236, 3, 8, 55, '#525a86'); for (let y = 6; y < 56; y += 9) F(g, poly([[236, y], [244, y + 4], [236, y + 8]]), '#c8d0ec'); }
  // bordür bloklar
  for (let x = 0, k = 0; x < PW; x += 60, k++) { const c = a ? (k % 2 ? ['#f0e6e6', '#ab94ac'] : ['#f2c25a', '#b8804c']) : (k % 2 ? ['#eef4ff', '#8e9cc8'] : ['#e8947c', '#a85c74']); R(g, x, 58, 60, 6, c[0]); R(g, x, 64, 60, 9, c[1]); R(g, x, 58, 60, 1.4, '#fffbe8'); R(g, x, 58, 2, 15, 'rgba(60,30,90,.5)'); R(g, x + 2, 58, 1.2, 15, 'rgba(255,240,214,.7)'); }
  R(g, 0, 73, PW + 2, 31, stops(g, 0, 73, 0, 104, a ? [[0, '#5a4266'], [1, '#745478']] : [[0, '#394a78'], [1, '#52649a']]));
  R(g, 0, 73, PW + 2, 3, 'rgba(30,14,60,.55)');
  for (let i = 0; i < 200; i++) R(g, hash(i + 70) * (PW - 3), 79 + hash(i + 90) * 23, 1.2 + hash(i) * 1.6, 1.2, i % 2 ? 'rgba(255,230,250,.32)' : 'rgba(30,10,60,.35)');
  if (a) for (let x = 20; x < PW; x += 120) R(g, x, 90, 46, 5, '#f4dcc4', 2);
  else for (let x = 0; x < PW; x += 48) { R(g, x, 80, 6, 20, '#2c3a64', 2); R(g, x + 1.5, 82, 2, 16, '#8a9cd0'); }
});

/* ================= B: kıyılar, deniz, köprü ================= */
const FB = 1600;
const farB = () => sprite('kopru-farB', FB, 180, 0, 0, g => { // kıyı çizgisi yerel 150 = y 318
  F(g, blob([[-90, 190], [-20, 100], [0, 96], [190, 52], [360, 98], [520, 130], [760, 150], [1000, 116], [1180, 58], [1380, 100], [1540, 92], [1600, 96], [1660, 100], [1720, 190]], .7), '#6fb0c0');
  F(g, blob([[-60, 190], [40, 122], [200, 92], [330, 134], [470, 164], [900, 166], [1040, 134], [1220, 100], [1400, 136], [1640, 120], [1700, 190]], .7), '#4f9a9c');
  for (let i = 0; i < 260; i++) { const x = hash(i) * FB; if (x > 480 && x < 960) continue; const y = 148 - hash(i + 9) * hash(i + 5) * 62, r = 3 + hash(i + 2) * 6; F(g, oval(x, y, r, r * .85), i % 2 ? '#3f8a86' : '#62ac96'); }
  for (let i = 0; i < 170; i++) {
    const x = hash(i + 40) * FB; if (x > 480 && x < 990) continue;
    const y = 150 - hash(i + 41) * hash(i + 42) * 52, w = 8 + hash(i + 43) * 11, h = 7 + hash(i + 44) * 10;
    R(g, x, y - h, w, h, pick(['#f6e2cc', '#f0c4a8', '#e8ddea', '#f8d898', '#d8c4dc'], i)); F(g, poly([[x - 1.5, y - h], [x + w / 2, y - h - 5], [x + w + 1.5, y - h]]), '#d0706c'); R(g, x + 2, y - h + 2, 2.4, 3.4, '#5c78a8'); R(g, x + w - 4, y - h + 2, 2.4, 3.4, '#5c78a8');
  }
  // ahşap yalılar
  [[60, 88, '#c4705c'], [164, 66, '#f2e4d0'], [1330, 96, '#f2e4d0'], [1446, 70, '#b96a68']].forEach(([x, w, c]) => {
    R(g, x, 122, w, 30, c); F(g, poly([[x - 7, 123], [x + 10, 108], [x + w - 10, 108], [x + w + 7, 123]]), '#8a5068'); R(g, x + w * .32, 102, w * .36, 14, c); F(g, poly([[x + w * .28, 103], [x + w * .5, 91], [x + w * .72, 103]]), '#8a5068');
    for (let k = x + 5; k < x + w - 6; k += 11) { R(g, k, 128, 6, 9, '#4e6490', 2); R(g, k, 141, 6, 9, '#4e6490'); R(g, k - 1, 137, 8, 1.6, '#fff4e0'); }
    R(g, x - 4, 151, w + 8, 4, '#b8a0b4');
  });
  // kıyı camisi (Ortaköy havasında): iki ince minare, süslü kubbe
  const mx = 1130, C1 = '#fbe8cc', C2 = '#d8a8a0';
  [-56, 56].forEach(d => { R(g, mx + d - 3.5, 54, 7, 98, C1); R(g, mx + d + .5, 54, 3, 98, C2); [78, 100].forEach(y => R(g, mx + d - 7, y, 14, 4, C1)); F(g, poly([[mx + d - 5, 55], [mx + d, 24], [mx + d + 5, 55]]), '#7c90b8'); L(g, [[mx + d, 26], [mx + d, 16]], '#d8a040', 1.6); });
  R(g, mx - 40, 104, 80, 48, C1); R(g, mx + 18, 104, 22, 48, C2);
  for (let k = 0; k < 4; k++) { F(g, rr(mx - 34 + k * 19, 118, 10, 26, [5, 5, 1, 1]), '#7a8cb8'); R(g, mx - 30 + k * 19, 118, 1.4, 26, C1); }
  R(g, mx - 44, 100, 88, 6, C2); R(g, mx - 26, 86, 52, 16, C1); for (let k = 0; k < 6; k++) F(g, rr(mx - 22 + k * 8, 90, 4, 8, 2), '#7a8cb8');
  const d = new Path2D(); d.moveTo(mx - 27, 87); d.bezierCurveTo(mx - 27, 52, mx + 27, 52, mx + 27, 87); F(g, d, '#8ca0c4'); F(g, blob([[mx - 20, 80], [mx - 12, 66], [mx - 2, 63], [mx - 14, 74], [mx - 17, 84]], .8), '#c4d8ec'); L(g, [[mx, 61], [mx, 46]], '#d8a040', 2); F(g, oval(mx, 49, 3), '#ffd060');
  R(g, mx - 70, 150, 140, 6, '#e0c4b4');
  R(g, -100, 153, FB + 200, 30, lin(g, 0, 153, 0, 180, ['#4e9cb4', '#2a8cb8']));
  for (let i = 0; i < 420; i++) { const x = hash(i + 90) * FB, y = 156 + hash(i + 91) * 16; R(g, x, y, 2.4 + hash(i) * 4, 1.4 + hash(i + 2) * 5 * (1 - (y - 156) / 16), ['rgba(255,240,216,.35)', 'rgba(255,190,170,.28)', 'rgba(20,70,130,.25)'][i % 3]); }
  haze(g, 'rgba(190,236,255,.3)', -100, 0, FB + 200, 180);
});
const seaS = W => sprite('kopru-sea' + W, W, 160, 0, 0, g => { // 0 = y 318
  R(g, 0, 0, W, 160, stops(g, 0, 0, 0, 140, [[0, '#8fd8e8'], [.16, '#35b0d0'], [.55, '#1282bc'], [1, '#0a5596']]));
  for (let i = 0; i < 330; i++) { const k = hash(i + 1) ** 1.4, y = 3 + k * 130; R(g, hash(i) * W, y, 5 + k * 22, 1 + k * 1.4, i % 3 ? 'rgba(200,250,255,.3)' : 'rgba(8,50,120,.3)', 1); }
}, .75);
const ferry = () => sprite('kopru-ferry', 180, 80, 90, 58, g => {
  F(g, poly([[-70, 12], [70, 12], [86, 20], [-92, 20]]), 'rgba(230,255,255,.55)');
  F(g, poly([[-66, -6], [66, -6], [52, 14], [-56, 14]]), '#f4f0ec'); R(g, -58, 6, 112, 5, '#c85a68');
  F(g, rr(-48, -22, 92, 18, 4), '#fff6e8'); F(g, rr(-34, -34, 62, 13, 4), '#f4e6dc'); for (let i = 0; i < 12; i++) R(g, -43 + i * 7.3, -18, 4, 8, '#46679c'); for (let i = 0; i < 7; i++) R(g, -28 + i * 8, -31, 5, 6, '#46679c');
  R(g, -6, -52, 13, 19, '#f0b83c'); R(g, -6, -52, 13, 6, '#4c3c6c'); R(g, -6, -46, 13, 3, '#c85a68'); L(g, [[30, -34], [30, -50]], '#4c3c6c', 1.6); R(g, 31, -50, 9, 6, '#d8606c');
});
const tanker = () => sprite('kopru-ship', 260, 70, 130, 48, g => {
  F(g, poly([[-110, 12], [116, 12], [128, 18], [-128, 18]]), 'rgba(230,255,255,.5)');
  F(g, poly([[-118, -12], [112, -12], [100, 13], [-104, 13]]), '#8a4c68'); R(g, -108, 4, 210, 6, '#c86470'); R(g, -116, -12, 226, 3, '#d89c90');
  for (let x = -88; x < 40; x += 34) { F(g, rr(x, -21, 28, 10, 5), '#d4c8d4'); R(g, x + 12, -25, 4, 5, '#a890a8'); }
  R(g, 58, -36, 40, 25, '#f2e8e0', 2); for (let i = 0; i < 5; i++) R(g, 62 + i * 7, -31, 4, 6, '#46679c'); R(g, 78, -46, 10, 11, '#d89c50'); L(g, [[-100, -12], [-100, -30]], '#6a4868', 2);
});
const gullB = () => sprite('kopru-gullb', 50, 20, 25, 12, g => { F(g, blob([[-22, -5], [-10, -6], [0, 0], [10, -6], [22, -5], [9, -1], [0, 5], [-9, -1]], .6), '#fdfdff'); F(g, poly([[-22, -5], [-14, -6], [-15, -2]]), '#7a80a8'); F(g, poly([[22, -5], [14, -6], [15, -2]]), '#7a80a8'); });

/** Askı halatları: kuleler arasında sarkan ana kablo + düşey halatlar (her karede yol olarak) */
function cables(g, off, lo, hi, o) {
  const { span, top, low, deck, step, main, hang, mw, hw, tw, c1, c2 } = o, first = Math.floor((off + lo - 200) / span);
  for (let n = first; n * span - off < hi + 200; n++) {
    const x0 = n * span - off, x1 = x0 + span, yAt = x => { const u = (x - x0) / span * 2 - 1; return top + (low - top) * (1 - u * u); };
    g.strokeStyle = hang; g.lineWidth = hw; g.beginPath();
    for (let x = x0 + step; x < x1; x += step) if (x > lo - 10 && x < hi + 10) { g.moveTo(x, yAt(x)); g.lineTo(x, deck); }
    g.stroke();
    g.strokeStyle = main; g.lineWidth = mw; g.beginPath(); g.moveTo(x0, top); g.quadraticCurveTo(x0 + span / 2, low * 2 - top, x1, top); g.stroke();
    if (x0 > lo - tw * 3 && x0 < hi + tw * 3) { // kule: kırmızı-beyaz bloklar, kenarsız ve puslu
      R(g, x0 - tw / 2, top - 26, tw, deck - top + 26, c1); for (let y = top + 40; y < deck - 20; y += 118) R(g, x0 - tw / 2, y, tw, 26, c2); for (let y = top + 6; y < deck; y += 59) R(g, x0 - tw / 2, y, tw, 1.6, 'rgba(90,30,80,.25)');
      R(g, x0 - tw / 2, top - 26, tw * .28, deck - top + 26, 'rgba(255,250,230,.35)'); R(g, x0 + tw * .22, top - 26, tw * .28, deck - top + 26, 'rgba(60,40,110,.18)');
      R(g, x0 - tw / 2 - 4, top - 34, tw + 8, 10, c1, 3); glow(g, x0, top - 38, 10, '#ff8a70', .8);
    }
  }
}
const FARC = { span: 1500, top: 84, low: 372, deck: 426, step: 40, main: '#e8a89c', hang: 'rgba(255,236,232,.6)', mw: 4, hw: 1.3, tw: 22, c1: '#d98478', c2: '#f4ded8' };
const NEARC = { span: 2300, top: -30, low: 348, deck: 440, step: 132, main: 'rgba(206,110,118,.86)', hang: 'rgba(218,138,140,.55)', mw: 8, hw: 2.8, tw: 40, c1: '#cc7478', c2: '#eedcda' };
const rail = () => sprite('kopru-rail', 362, 42, 0, 0, g => { // üst y=404
  R(g, 0, 2, 362, 5, '#e8eefc'); R(g, 0, 7, 362, 2, 'rgba(40,40,100,.3)'); R(g, 0, 20, 362, 2.4, '#aab8dc');
  for (let x = 8; x < 360; x += 36) { R(g, x, 4, 4.5, 36, '#b8c4e4'); R(g, x, 4, 1.6, 36, '#fff'); }
  R(g, 0, 36, 362, 6, '#6c7aac');
});

/* ================= Bölge çizimleri ================= */
function zoneA(g, W, sc, t, lo, hi) {
  put(g, skyA(W), 0, 0);
  for (let i = 0; i < 4; i++) { const span = W + 400, x = mod(i * span / 4 + hash(i) * 140 - t * 6 - sc * .008, span) - 180; if (x > lo - 130 && x < hi + 130) put(g, cloud(2 - i % 2), x, 74 + [6, 62, 24, 88][i], 0, .72, .55, .75); }
  for (let x = -mod(sc * .05, FA); x < hi; x += FA) if (x + FA > lo) put(g, farA(), x, 196);
  each(midA, sc * .17, lo, hi, 220, (it, x) => {
    if (it.kind === 'apt') put(g, apt(it.v), x + 4, 424);
    else if (it.kind === 'bill') put(g, bill(it.v), x + 8, 378);
    else put(g, building(), x + 40, 424);
  });
  const vo = mod(sc * .3, VW);
  for (let x = -vo - VW; x < hi; x += VW) if (x + VW > lo) put(g, viaduct(), x, 300);
  // viyadükte dur-kalk araçlar
  for (let i = 0; i < 8; i++) { const x = mod(i * 190 + hash(i) * 70 - sc * .3 - t * 12, W + 300) - 100; if (x > lo - 60 && x < hi + 20) { R(g, x, 287 - (i % 3 === 0 ? 6 : 0), i % 3 ? 27 : 36, 9 + (i % 3 ? 0 : 6), pick(['#e8d4dc', '#8fb0c0', '#e8b45c', '#c47c8c'], i), 4); R(g, x + 5, 289 - (i % 3 ? 0 : 6), 12, 4, '#6a5c8c', 2); F(g, oval(x + 6, 297, 3.4), '#4e3f64'); F(g, oval(x + 22, 297, 3.4), '#4e3f64'); } }
  // arkadan geçen metrobüsler
  for (let i = 0; i < 2; i++) { const span = W + 1500, x = mod(i * span / 2 + 500 - t * (90 + i * 40) - sc * .42, span) - 400; if (x > lo - 320 && x < hi + 10) put(g, bgBus(), x, 424 + Math.sin(t * 15 + i) * .6); }
  each(nearA, sc * .62, lo, hi, 60, (it, x) => {
    if (it.kind === 'station') {
      put(g, station(it.v), x + 14, 438);
      if (Math.sin(t * 2 + it.i) > .2) { g.fillStyle = '#ffb04a'; g.beginPath(); g.arc(x + 311, 323, 2.2, 0, TAU); g.fill(); }
      for (let k = 0; k < 3; k++) { const hx = x + 70 + k * 130 + hash(it.i + k) * 40; if (Math.sin(t * 5 + k + it.i) > .6) R(g, hx, 388 - Math.abs(Math.sin(t * 5 + k)) * 6, 3, 8, '#8a62a0', 1); }
    } else if (it.kind === 'over') put(g, overpass(), x + 10, 438);
  });
  const jo = mod(sc * .84, 96);
  for (let x = -jo - 96; x < hi; x += 96) if (x + 96 > lo) put(g, jersey(), x, 442);
}
function zoneB(g, W, sc, t, lo, hi) {
  put(g, skyB(W), 0, 0);
  for (let i = 0; i < 6; i++) { // rüzgârla hızlı bulutlar
    const span = W + 440, x = mod(i * span / 6 + hash(i + 2) * 120 - t * (16 + i % 3 * 9) - sc * .014, span) - 200;
    if (x > lo - 140 && x < hi + 140) put(g, cloud(i % 3), x, 72 + [0, 82, 30, 112, 12, 58][i], 0, i % 2 ? .6 : .95);
  }
  for (let i = 0; i < 4; i++) { const span = W + 300, x = span - mod(t * (40 + i * 13) + i * 350 + sc * .02, span) - 60; if (x > lo - 40 && x < hi + 40) put(g, gullB(), x, 130 + i * 34 + Math.sin(t * 1.3 + i * 2) * 14, 0, .55 + i % 3 * .2, (.55 + i % 3 * .2) * (.5 + Math.sin(t * 6 + i) * .5)); }
  put(g, seaS(W), 0, 318);
  for (let x = -mod(sc * .035 + 420, FB); x < hi; x += FB) if (x + FB > lo) put(g, farB(), x, 169);
  // gemiler ve izleri: uzaktan yakına
  [[tanker, 340, .5, .06, 14, 0], [ferry, 361, .62, .1, -26, 700], [tanker, 392, .95, .15, 22, 900], [ferry, 412, .85, .2, -34, 250]].forEach(([s, y, k, p, v, ph], i) => {
    const span = W + 900, x = mod(ph + 300 - sc * p - t * v, span) - 250, dir = v > 0 ? 1 : -1;
    if (x < lo - 250 || x > hi + 250) return;
    g.fillStyle = 'rgba(225,252,255,.5)';
    for (let j = 0; j < 9; j++) { const d = 60 * k + j * 22 * k, w = (20 - j * 1.6) * k; g.fillRect(x + dir * d - w / 2 + Math.sin(t * 5 + j) * 2, y + 13 * k + (j % 2 ? 1 : -1) * j * .9 * k, w, 1.8); }
    put(g, s(), x, y + Math.sin(t * 1.6 + i) * 1.4, 0, k * dir * (s === tanker ? -1 : 1), k);
  });
  g.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 34; i++) { const a = Math.sin(t * 3.2 + i * 2.1); if (a > .25) { const x = mod(hash(i) * 1900 - sc * .1, W + 40) - 20; if (x > lo && x < hi) g.fillRect(x, 325 + hash(i + 4) * 90, 11 * a, 1.6); } }
  cables(g, sc * .28 + 380, lo, hi, FARC);
  const ro = mod(sc * .8, 360);
  for (let x = -ro - 360; x < hi; x += 360) if (x + 360 > lo) put(g, rail(), x, 404);
  // arka şeritte sıkışık trafik
  each(jam, sc * .82 + t * 6, lo, hi, 130, (it, x) => {
    const creep = Math.sin(t * 1.4 + it.i * 1.7) * 2.5;
    put(g, car(it.v), x + creep, 446 + Math.sin(t * 24 + it.i) * .5);
    if (it.i % 3 === 0) { const a = mod(t * .8 + it.i * .3, 1); g.fillStyle = `rgba(235,240,255,${(.55 * (1 - a)).toFixed(2)})`; g.beginPath(); g.arc(x + 112 + a * 22, 437 - a * 10, 3 + a * 6, 0, TAU); g.fill(); }
    if (it.i % 7 === 2 && Math.sin(t * 2.3 + it.i) > .55) { R(g, x + 56, 376, 40, 16, '#fff', 7); F(g, poly([[x + 62, 391], [x + 58, 399], [x + 71, 391]]), '#fff'); label(g, it.i % 2 ? 'DÜÜT!' : 'BİİİP', x + 76, 384.5, 9, '#c84c64', 'center', '#000', 0); }
  });
  cables(g, sc * .62, lo, hi, NEARC);
  // rüzgâr çizgileri
  g.fillStyle = 'rgba(255,255,255,.4)';
  for (let i = 0; i < 9; i++) { const x = mod(hash(i + 11) * 1700 - t * (220 + i * 14) - sc * .4, W + 300) - 150; if (x > lo - 80 && x < hi) g.fillRect(x, 110 + hash(i + 12) * 260 + Math.sin(x * .02) * 6, 46 + hash(i) * 50, 1.8); }
}

/* ================= Sınır: gişe, ilk kule ve tabela ================= */
const gate = () => sprite('kopru-gate', 620, 580, 310, 500, g => { // 0,0 = (zoneX, 470)
  // ilk kule: sınırı tamamen örter
  const leg = poly([[-48, 72], [-30, -500], [30, -500], [48, 72]]);
  g.save(); g.clip(leg);
  for (let y = 72, k = 0; y > -540; y -= 58, k++) R(g, -60, y - 58, 120, 58, k % 2 ? '#f2e2dc' : '#cf6a68');
  R(g, -60, -500, 36, 580, 'rgba(255,248,220,.34)'); R(g, 16, -500, 50, 580, 'rgba(70,40,120,.26)');
  for (let y = 40; y > -500; y -= 29) { R(g, -60, y, 120, 1.6, 'rgba(90,40,90,.3)'); [-24, -8, 8, 24].forEach(x => F(g, oval(x, y - 6, 1.6), 'rgba(90,40,90,.4)')); }
  g.restore(); S(g, leg, INKS, 2);
  R(g, -58, 40, 116, 34, '#a89cb8', 4); R(g, -58, 40, 116, 5, '#efe6f4');
  // gişe
  R(g, -196, -98, 84, 98, '#dfe6f4', 7); R(g, -196, -98, 84, 16, '#3f5a9c', 7); label(g, 'GİŞE', -154, -89, 11, '#fff', 'center', '#000', 0); R(g, -186, -74, 64, 36, '#6f9cc8', 4); R(g, -112, -34, 7, 34, '#5a4c78');
  F(g, oval(-158, -52, 10), '#d8a088'); F(g, rr(-172, -43, 30, 8, 4), '#4c5a90'); L(g, [[-163, -53], [-159, -51]], '#3a2450', 1.6); L(g, [[-153, -53], [-149, -51]], '#3a2450', 1.6); label(g, 'z', -138, -62, 10, '#fff', 'center', '#3a2450', 2);
  R(g, -116, -58, 10, 14, '#f4c04c', 2); g.save(); g.translate(-108, -50); g.rotate(-1.05); R(g, 0, -4, 96, 8, '#f4ece8', 4); for (let x = 12; x < 90; x += 26) R(g, x, -4, 13, 8, '#cf6a68'); g.restore();
  // portal ve büyük tabela
  [-262, 236].forEach(x => { R(g, x, -392, 14, 392, '#a4b0d0'); R(g, x, -392, 4, 392, '#f4f8ff'); R(g, x + 10, -392, 4, 392, AO); });
  R(g, -276, -398, 540, 12, '#8c98bc', 3); for (let x = -270; x < 250; x += 30) L(g, [[x, -396], [x + 15, -388], [x + 30, -396]], '#e8eefc', 1.6);
  R(g, -232, -360, 464, 108, '#f4f8ff', 12); R(g, -226, -354, 452, 96, '#1f8a6c', 9);
  label(g, "ANADOLU'YA HOŞ GELDİN!", 0, -322, 29, '#fffaf0', 'center', '#14503e', 5);
  label(g, '(trafik bizden hediye)', 0, -283, 17, '#ffe27a', 'center', '#14503e', 0);
  [-206, 206].forEach(x => { F(g, oval(x, -280, 11), '#ffe27a'); label(g, '↑', x, -281, 15, '#1f6a54', 'center', '#000', 0); });
  [-150, 150].forEach(x => { R(g, x - 3, -386, 6, 28, '#8c98bc'); });
  haze(g, 'rgba(200,230,255,.1)', -310, -500, 620, 580);
});

export function drawBack(g, W, sc, t, mood, x) {
  const zx = x ? x.zoneX : Infinity, clip = (lo, hi, fn) => { g.save(); g.beginPath(); g.rect(lo, 0, hi - lo, 540); g.clip(); fn(lo, hi); g.restore(); };
  const edge = clamp(zx, 0, W);
  if (edge > 0) clip(0, edge, (lo, hi) => { zoneA(g, W, sc, t, lo, hi); floor(g, 'A', sc, lo, hi); });
  if (edge < W) clip(edge, W, (lo, hi) => { zoneB(g, W, sc, t, lo, hi); floor(g, 'B', sc, lo, hi); });
  if (zx > -320 && zx < W + 320) put(g, gate(), zx, 470);
  if (mood > 0) put(g, moodLay(W), 0, 0, 0, 1, 1, clamp(mood, 0, 1));
  if (x && x.dark > 0) { g.fillStyle = `rgba(20,8,52,${(.78 * clamp(x.dark, 0, 1)).toFixed(2)})`; g.fillRect(0, 0, W, 540); }
}
function floor(g, z, sc, lo, hi) {
  for (let x = -mod(sc, PW); x < hi; x += PW) if (x + PW > lo) put(g, road(z), x, 436);
}
const moodLay = W => sprite('kopru-mood' + W, W, 540, 0, 0, g => {
  R(g, 0, 0, W, 540, stops(g, 0, 0, 0, 540, [[0, 'rgba(40,8,80,.9)'], [.4, 'rgba(120,14,110,.75)'], [.6, 'rgba(216,36,90,.6)'], [1, 'rgba(50,10,80,.45)']]));
}, .25);

/* ================= Ön plan ================= */
const frontSpr = v => sprite('kopru-front' + v, 200, 70, 100, 35, g => {
  const d = v ? '#1c2c60' : '#43224e', d2 = v ? '#33488c' : '#66386a';
  R(g, -90, -6, 180, 9, d, 4); R(g, -90, -6, 180, 2.4, d2); R(g, -90, 14, 180, 7, d, 3);
  [-78, -14, 50].forEach(x => { R(g, x, -12, 11, 52, d, 4); R(g, x, -12, 3, 52, d2); });
});
export function drawFront(g, W, sc, t, x) {
  const zx = x ? x.zoneX : Infinity, s = sc * 1.45;
  for (let n = Math.floor(s / 900) - 1; n * 900 - s < W + 140; n++) {
    if (hash(n + 61) < .3) continue;
    const px = n * 900 + hash(n + 8) * 500 - s; put(g, frontSpr(px < zx ? 0 : 1), px, 532);
  }
}

export function bakeBack(W) {
  skyA(W); skyB(W); farA(); farB(); seaS(W); viaduct(); building(); jersey(); road('A'); road('B'); rail(); bgBus(); gate(); ferry(); tanker(); gullB(); overpass();
  for (let i = 0; i < 3; i++) { cloud(i); station(i); }
  for (let i = 0; i < 6; i++) apt(i);
  for (let i = 0; i < 4; i++) bill(i);
  for (let i = 0; i < 7; i++) car(i);
}

// Bölge B: fırtınalı gece, yönetim katı. Koyu mor mermer, kırmızı halı, altın çerçeveler.
import { sprite, put, rr, oval, poly, blob, lin, glow, label, hash } from '../gfx.js';
import { TAU, F, S, R, L, C, grad, mod, sheen } from './ofis-kit.js';

const TOP = 72, HH = 368, LN = 'rgba(18,4,40,.8)';
const GOLD = '#d9a440', GOLDL = '#ffe49a', GOLDD = '#96622e', MARB = '#35205c', SH = 'rgba(8,0,30,.34)';
const box = (g, x, y, w, h, c, r = 3, lw = 1.4) => { const p = rr(x, y, w, h, r); F(g, p, c); S(g, p, LN, lw); if (w > 4 && h > 4) { R(g, x + 1.5, y + 1.2, w - 3, 1.3, 'rgba(214,190,255,.45)'); R(g, x + 1.5, y + h - 2.8, w - 3, 1.8, SH); } };
const gold = (g, x, y, w, h, r = 3) => { const p = rr(x, y, w, h, r); g.fillStyle = lin(g, x, y, x + w, y + h, [GOLDL, GOLD, GOLDD, GOLD]); g.fill(p); S(g, p, LN, 1.4); };

/** Şimşek: yalnızca t'ye bağlı. {a: ışık 0..1, n: çakma numarası} */
export function flash(t, mood = 0) {
  const P = mood > .5 ? 2.3 : 3.6, n = Math.floor(t / P), d = t - n * P - hash(n) * (P - .7);
  const a = d < 0 || d > .55 ? 0 : d < .09 ? 1 - d * 4 : d < .17 ? .15 : Math.max(0, .85 * (1 - (d - .17) / .38));
  return { a, n };
}

/* ---------- Fırtına göğü ve Boğaz silueti ---------- */
const sky = (W, m) => sprite(`of-nsky${m}-${W}`, W, 440, 0, 0, g => {
  grad(g, 0, 0, W, 440, m ? ['#2a0636', '#6a0e58', '#c81e5a', '#ff5a5a'] : ['#141046', '#2b2272', '#4a3c96', '#7a5cac']);
  for (let i = 0; i < 26; i++) { const x = hash(i + 3) * W, y = 70 + hash(i + 9) * 150, r = 26 + hash(i) * 34; const c = m ? ['#3c0844', '#5a0c50'][i % 2] : ['#211a5e', '#352a7e'][i % 2]; [[-r, 6, r * .7], [0, -4, r], [r, 8, r * .75], [r * 1.8, 12, r * .45]].forEach(([a, b, q]) => F(g, oval(x + a, y + b, q, q * .55), c)); L(g, [[x - r, y + r * .42], [x + r, y + r * .46]], m ? 'rgba(255,110,120,.45)' : 'rgba(150,130,230,.4)', 2.4); }
}, .6);
const FAR = 1400;
const city = () => sprite('of-ncity', FAR, 250, 0, 0, g => { // 0 = y 200
  F(g, blob([[-60, 260], [-10, 110], [200, 80], [420, 130], [700, 100], [960, 128], [1180, 76], [1400, 112], [1460, 110], [1460, 260]], .8), '#2a1c62');
  for (let i = 0; i < 260; i++) { const x = hash(i) * FAR, y = 104 + hash(i + 1) * 70, w = 8 + hash(i + 2) * 16, h = 8 + hash(i + 3) * 20; R(g, x, y, w, h + 30, ['#23175a', '#2e2070', '#1c1250'][i % 3]); if (i % 2) R(g, x + 2, y + 3, 2.6, 3.4, '#ffd27a'); if (i % 5 === 0) R(g, x + 7, y + 9, 2.6, 3.4, '#ffb0c8'); }
  // ışıklı asma köprü
  const t = [500, 830]; g.strokeStyle = '#6a58b8'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(380, 150); g.quadraticCurveTo(450, 138, t[0], 24); g.quadraticCurveTo(665, 236, t[1], 24); g.quadraticCurveTo(880, 138, 960, 150); g.stroke();
  t.forEach(x => { R(g, x - 8, 20, 5, 155, '#5a48a8'); R(g, x + 3, 20, 5, 155, '#5a48a8'); R(g, x - 8, 20, 16, 5, '#5a48a8'); F(g, oval(x, 17, 2.6), '#ff5f8e'); });
  for (let x = t[0] + 15; x < t[1]; x += 15) { const k = (x - t[0]) / 330; const y = 24 + 424 * k * (1 - k); L(g, [[x, y], [x, 150]], 'rgba(120,100,200,.55)', 1); F(g, oval(x, y, 2), '#8ff0ff'); }
  R(g, 380, 149, 580, 5, '#7a66c8'); for (let x = 386; x < 956; x += 12) F(g, oval(x, 149, 1.8), '#ffe09a');
  // cami silueti
  const cx = 1100; [-86, 86, -62, 62].forEach((d, i) => { const h = i < 2 ? 112 : 88; R(g, cx + d - 3, 150 - h, 6, h, '#160c44'); F(g, poly([[cx + d - 4, 150 - h], [cx + d, 128 - h], [cx + d + 4, 150 - h]]), '#160c44'); R(g, cx + d - 6, 170 - h, 12, 3, '#ffd27a'); });
  R(g, cx - 66, 126, 132, 44, '#160c44'); [[-42, 126, 22], [42, 126, 22], [0, 112, 40]].forEach(([d, y, r]) => { g.fillStyle = '#160c44'; g.beginPath(); g.arc(cx + d, y, r, Math.PI, 0); g.fill(); }); for (let i = 0; i < 10; i++) R(g, cx - 56 + i * 12, 138, 4, 9, '#ffcf8a');
  grad(g, 0, 176, FAR, 74, ['#2c2076', '#140c42']); for (let i = 0; i < 160; i++) R(g, hash(i + 80) * FAR, 180 + hash(i + 81) * 60, 3 + hash(i) * 16, 1.5, i % 3 ? 'rgba(255,208,130,.55)' : 'rgba(140,210,255,.4)');
}, .7);

/* ---------- Duvar modülleri ---------- */
function marble(g, w) {
  R(g, 0, 0, w, HH, MARB); grad(g, 0, 0, w, HH, ['rgba(6,0,30,.5)', 'rgba(120,80,190,.16)', 'rgba(150,100,200,.1)', 'rgba(6,0,30,.3)']);
  for (let i = 0; i < w / 26; i++) { let x = hash(i + w) * w, y = hash(i * 3 + w) * 280; const pts = [[x, y]]; for (let k = 0; k < 5; k++) pts.push([x += 6 + hash(i + k) * 22, y += (hash(i * 2 + k) - .3) * 24]); L(g, pts, i % 3 ? 'rgba(196,160,255,.2)' : 'rgba(255,220,150,.2)', i % 4 ? 1 : 2); }
  for (let x = 0; x < w; x += 120) { L(g, [[x, 0], [x, 300]], SH, 1.5); L(g, [[x + 1.6, 0], [x + 1.6, 300]], 'rgba(190,160,255,.16)', 1); }
  gold(g, -4, 298, w + 8, 6, 1); box(g, -3, 304, w + 6, 56, '#2a1448', 1, 1);
  for (let x = 8; x < w - 40; x += 74) { box(g, x, 313, 62, 38, '#341a56', 3); S(g, rr(x + 4, 317, 54, 30, 2), 'rgba(217,164,64,.55)', 1.2); }
  gold(g, -4, 358, w + 8, 5, 1); box(g, -3, 362, w + 6, 8, '#160a30', 1, 1); gold(g, -4, 2, w + 8, 7, 1);
}
function window_(g, x, y, w, h) {
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; const p = new Path2D(); p.roundRect(x, y, w, h, [w / 2.6, w / 2.6, 6, 6]); g.fill(p); g.restore();
  sheen(g, x, y + 50, w, h - 50, .06);
  const fr = new Path2D(); fr.roundRect(x, y, w, h, [w / 2.6, w / 2.6, 6, 6]); S(g, fr, LN, 12); S(g, fr, GOLD, 7); S(g, fr, GOLDL, 1.6);
  [w / 2].forEach(d => { R(g, x + d - 2.5, y, 5, h, GOLDD); R(g, x + d - 2.5, y, 1.6, h, GOLDL); });
  R(g, x, y + h * .34, w, 4, GOLDD); R(g, x, y + h * .34, w, 1.4, GOLDL);
  gold(g, x - 10, y + h - 2, w + 20, 10, 3); R(g, x - 6, y + h + 8, w + 12, 5, SH);
}
function curtain(g, x, y, h, flip) {
  g.save(); g.translate(x, y); g.scale(flip, 1);
  const p = blob([[0, 0], [38, 0], [30, h * .35], [14, h * .55], [30, h * .75], [40, h], [0, h]], .5); F(g, p, '#8a1c4c'); S(g, p, LN, 1.6);
  g.save(); g.clip(p); [7, 17, 28].forEach(a => { R(g, a, 0, 4, h, SH); R(g, a + 4, 0, 1.8, h, 'rgba(255,140,170,.35)'); }); g.restore();
  gold(g, -2, h * .53, 24, 8, 4); g.restore();
}
/** Patron portresi: yüz boş (siluet), yalnızca kravat */
function portrait(g, cx, cy, w, h, k) {
  R(g, cx - w / 2 + 6, cy - h / 2 + 8, w, h, SH);
  gold(g, cx - w / 2, cy - h / 2, w, h, k % 2 ? w / 2.4 : 8);
  const iw = w - 18, ih = h - 18, p = rr(cx - iw / 2, cy - ih / 2, iw, ih, k % 2 ? iw / 2.4 : 4);
  g.fillStyle = lin(g, cx, cy - ih / 2, cx, cy + ih / 2, k % 3 ? ['#7a1c52', '#3a0e3c'] : ['#1c5a6a', '#10283e']); g.fill(p); S(g, p, LN, 2);
  g.save(); g.clip(p);
  glow(g, cx, cy - ih * .16, iw * .7, '#ff9ac8', .35);
  F(g, blob([[cx - iw * .42, cy + ih / 2 + 6], [cx - iw * .32, cy + ih * .12], [cx, cy + ih * .02], [cx + iw * .32, cy + ih * .12], [cx + iw * .42, cy + ih / 2 + 6]], .6), '#190a32');
  F(g, poly([[cx - 10, cy + ih * .06], [cx + 10, cy + ih * .06], [cx, cy + ih * .3]]), '#e8dcf4');
  F(g, poly([[cx - 4, cy + ih * .08], [cx + 4, cy + ih * .08], [cx + 3, cy + ih * .14], [cx + 7, cy + ih * .38], [cx, cy + ih * .45], [cx - 7, cy + ih * .38], [cx - 3, cy + ih * .14]]), '#ff2e5e');
  F(g, oval(cx, cy - ih * .17, iw * .2, ih * .19), '#190a32'); [-1, 1].forEach(d => F(g, oval(cx + d * iw * .2, cy - ih * .16, 4, 6), '#190a32'));
  F(g, blob([[cx - iw * .22, cy - ih * .24], [cx - iw * .08, cy - ih * .39], [cx + iw * .16, cy - ih * .37], [cx + iw * .2, cy - ih * .27], [cx, cy - ih * .31]], .7), '#2c1244');
  L(g, [[cx - iw * .19, cy - ih * .2], [cx - iw * .14, cy - ih * .05]], 'rgba(255,160,200,.7)', 1.6);
  F(g, poly([[cx - iw / 2, cy - ih / 2 + 18], [cx - iw / 2 + 18, cy - ih / 2], [cx - iw / 2 + 34, cy - ih / 2], [cx - iw / 2, cy - ih / 2 + 34]]), 'rgba(255,255,255,.12)');
  g.restore();
  for (const d of [-1, 1]) for (const e of [-1, 1]) F(g, oval(cx + d * (w / 2 - 5), cy + e * (h / 2 - 5), 4), k % 2 ? 'rgba(0,0,0,0)' : GOLDL);
}
const plate = (g, cx, y, text, s = 9) => { const w = text.length * s * .68 + 14; gold(g, cx - w / 2, y, w, s + 8, 3); label(g, text, cx, y + s / 2 + 4, s, '#3a1440', 'center', LN, 0); };

const BAYS = [
  { w: 340, holes: [[56, 34, 228, 244]], draw(g, w) { marble(g, w); window_(g, 56, 34, 228, 244); curtain(g, 24, 28, 262, 1); curtain(g, 316, 28, 262, -1); gold(g, 16, 20, w - 32, 7, 3); } },
  { w: 380, holes: [], draw(g, w) { // portre galerisi
    marble(g, w);
    portrait(g, 86, 152, 116, 156, 0); portrait(g, 208, 118, 88, 116, 1); portrait(g, 318, 160, 100, 140, 2);
    plate(g, 86, 240, 'AYIN PATRONU'); plate(g, 208, 186, 'YILIN PATRONU', 8); plate(g, 318, 240, 'YÜZYILIN', 9);
    [86, 318].forEach(x => { gold(g, x - 18, 58, 36, 7, 3); R(g, x - 2, 48, 4, 12, GOLDD); });
    box(g, 172, 254, 74, 12, '#4a2868', 3); box(g, 180, 266, 8, 38, GOLDD, 2, 1); box(g, 230, 266, 8, 38, GOLDD, 2, 1);
    F(g, blob([[196, 254], [190, 238], [209, 228], [228, 238], [222, 254]], .7), '#c8305e'); [[198, 222], [210, 210], [222, 224]].forEach(([x, y]) => { L(g, [[209, 232], [x, y]], '#4a9a80', 2); F(g, oval(x, y, 7), '#ff7aa8'); F(g, oval(x, y, 2.4), GOLDL); });
  } },
  { w: 370, holes: [], draw(g, w) { // köpekbalığı akvaryumu
    marble(g, w); gold(g, 30, 74, w - 60, 208, 16); const p = rr(42, 86, w - 84, 184, 9);
    g.fillStyle = lin(g, 0, 86, 0, 270, ['#2a9ab8', '#1a5a90', '#122a62']); g.fill(p); S(g, p, LN, 2.4);
    g.save(); g.clip(p);
    for (let i = 0; i < 4; i++) F(g, poly([[60 + i * 76, 86], [86 + i * 76, 86], [50 + i * 76, 270], [20 + i * 76, 270]]), 'rgba(170,240,255,.1)');
    R(g, 42, 250, w - 84, 20, '#b08a5a'); for (let i = 0; i < 50; i++) F(g, oval(46 + hash(i) * 276, 252 + hash(i + 3) * 15, 3), ['#d9b47a', '#8a6a4a', '#e8d0a0'][i % 3]);
    [58, 78, 290, 312].forEach((x, i) => { for (const [c, lw, d] of [['#2c8a72', 7, 0], ['#5fd0a0', 2.4, -1.5]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x + d, 256); g.bezierCurveTo(x - 20 + d, 228, x + 18 + d, 206, x - 4 + d, 162 + i * 11); g.stroke(); } });
    C(g, blob([[150, 256], [164, 232], [178, 244], [190, 224], [208, 256]], .5), '#6a5a8a'); [[232, 246], [244, 254]].forEach(([x, y]) => F(g, oval(x, y, 8, 5), '#ff7aa8'));
    g.restore();
    box(g, 48, 282, w - 96, 20, '#2a1448', 4); gold(g, w / 2 - 22, 289, 44, 5, 2); [62, w - 74].forEach(x => gold(g, x, 289, 12, 5, 2));
    plate(g, w / 2, 46, 'STAJYER MÜDÜRÜ', 11);
  }, live(g, x, t) {
    const sx = x + 185 + Math.sin(t * .7) * 66, d = Math.cos(t * .7) >= 0 ? 1 : -1, sy = TOP + 172 + Math.sin(t * 1.4) * 9;
    put(g, shark(), sx, sy, Math.sin(t * 4) * .03, d, 1);
    for (let i = 0; i < 7; i++) { const k = mod(t * .34 + hash(i), 1); g.strokeStyle = 'rgba(210,250,255,.8)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x + 62 + hash(i + 2) * 240 + Math.sin(t * 3 + i) * 3, TOP + 252 - k * 150, 1.6 + i % 3, 0, TAU); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(x + 52, TOP + 262); g.lineTo(x + 130, TOP + 88); g.lineTo(x + 158, TOP + 88); g.lineTo(x + 80, TOP + 262); g.fill();
  } },
  { w: 300, holes: [], draw(g, w) { // #1 kupa dolabı
    marble(g, w); gold(g, 36, 40, w - 72, 258, 10); box(g, 46, 50, w - 92, 238, '#1c0c3a', 4, 2);
    glow(g, w / 2, 96, 110, '#ffd27a', .5);
    const cup = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); gold(g, -12, -8, 24, 8, 2); gold(g, -3, -18, 6, 12, 1); [-1, 1].forEach(d => { S(g, oval(d * 15, -34, 6, 8), LN, 6); S(g, oval(d * 15, -34, 6, 8), GOLD, 3); }); const c = blob([[-16, -46], [16, -46], [11, -26], [0, -17], [-11, -26]], .4); g.fillStyle = lin(g, -16, 0, 16, 0, [GOLDL, GOLD, GOLDD]); g.fill(c); S(g, c, LN, 1.6); R(g, -10, -43, 3, 17, 'rgba(255,255,255,.7)'); g.restore(); };
    [132, 208, 284].forEach(y => { R(g, 46, y, w - 92, 5, '#8fd8e8'); R(g, 46, y + 5, w - 92, 4, SH); });
    cup(150, 132, 1.6); label(g, '#1', 150, 82, 17, '#3a1440', 'center', LN, 0);
    cup(78, 208, .9); cup(222, 208, .9); box(g, 130, 170, 40, 38, '#8a2050', 4); label(g, '#1', 150, 189, 16, GOLDL, 'center', LN, 3);
    cup(108, 284, 1.1); cup(194, 284, .8); F(g, oval(226, 262, 15), GOLD); S(g, oval(226, 262, 15), LN, 1.5); label(g, '1', 226, 262, 15, '#3a1440', 'center', LN, 0); box(g, 214, 275, 24, 9, '#4a2868', 2, 1);
    sheen(g, 46, 50, w - 92, 238, .1); plate(g, w / 2, 14, 'BAŞARILARIM', 10);
  }, live(g, x, t) { for (let i = 0; i < 3; i++) { const a = Math.sin(t * 2.4 + i * 2.1); if (a > .6) glow(g, x + [150, 78, 222][i] - 10, TOP + [70, 172, 172][i], 10 * a, '#ffffff', a); } } },
  { w: 440, holes: [[34, 40, 164, 222], [242, 40, 164, 222]], draw(g, w) { // uzun toplantı masası
    marble(g, w); window_(g, 34, 40, 164, 222); window_(g, 242, 40, 164, 222);
    for (let i = 0; i < 6; i++) { const x = 40 + i * 66; box(g, x, 250, 36, 62, '#54163e', 12); R(g, x + 8, 262, 20, 3, 'rgba(255,150,180,.35)'); }
    box(g, 202, 204, 36, 106, '#6e1a48', 15, 2); gold(g, 209, 196, 22, 12, 6);
    box(g, 16, 292, w - 32, 16, '#6a3a2e', 6, 2); R(g, 24, 295, w - 48, 2, 'rgba(255,200,150,.5)'); [56, 368].forEach(x => box(g, x, 308, 18, 50, '#48241e', 3));
    for (let i = 0; i < 6; i++) { const x = 48 + i * 68; box(g, x, 284, 24, 8, '#e8dcf4', 1, 1); if (i % 2) box(g, x + 32, 279, 7, 13, '#c8304e', 2, 1); }
    plate(g, w / 2, 14, 'KARAR ODASI', 10);
  } },
  { w: 300, holes: [], draw(g, w) { // tek dev portre ve deri koltuk
    marble(g, w); portrait(g, w / 2, 152, 168, 222, 3);
    plate(g, w / 2, 272, 'KURUCU · CEO · VİZYONER', 9);
    [22, 278].forEach(x => { gold(g, x - 4, 110, 8, 30, 3); F(g, blob([[x - 11, 110], [x, 84], [x + 11, 110]], .6), '#ffd890'); });
  }, live(g, x, t) { [22, 278].forEach((a, i) => glow(g, x + a, TOP + 98, 34 + Math.sin(t * 11 + i * 3) * 4, '#ffb050', .6)); } }
];
const shark = () => sprite('of-shark', 150, 84, 75, 42, g => {
  const body = blob([[62, 4], [40, -12], [4, -19], [-34, -9], [-52, -2], [-70, -24], [-62, 2], [-68, 22], [-50, 8], [-24, 16], [16, 20], [46, 15]], .6);
  F(g, poly([[-6, -16], [-18, -36], [18, -18]]), '#8aa8d0'); S(g, poly([[-6, -16], [-18, -36], [18, -18]]), LN, 2);
  F(g, body, '#9cc0e0'); g.save(); g.clip(body); F(g, oval(8, 22, 62, 17), '#eef4ff'); R(g, -70, -30, 140, 10, 'rgba(255,255,255,.3)'); g.restore(); S(g, body, LN, 2.2);
  F(g, poly([[0, 12], [-10, 34], [18, 17]]), '#7a98c4'); S(g, poly([[0, 12], [-10, 34], [18, 17]]), LN, 1.8);
  F(g, oval(36, -5, 5.5), '#fff'); F(g, oval(38, -4, 2.6), LN); L(g, [[28, -14], [44, -9]], LN, 2.6);
  F(g, blob([[34, 7], [58, 6], [48, 15], [37, 13]], .4), '#6a1438'); for (let i = 0; i < 5; i++) F(g, poly([[36 + i * 4.4, 7], [40 + i * 4.4, 7], [38 + i * 4.4, 11.5]]), '#fff');
  [10, 15, 20].forEach(x => L(g, [[x, -4], [x - 3, 8]], '#5a7aa8', 1.5));
  F(g, poly([[14, 16], [24, 16], [22, 22], [30, 34], [20, 41], [13, 32], [17, 22]]), '#ff2e5e'); S(g, poly([[14, 16], [24, 16], [22, 22], [30, 34], [20, 41], [13, 32], [17, 22]]), LN, 1.6);
});
const bay = i => sprite('of-nbay' + i, BAYS[i].w, HH, 0, 0, g => BAYS[i].draw(g, BAYS[i].w));
const ORDER = [1, 0, 2, 4, 3, 0, 5, 4];
const ROW = (() => { let x = 0; const list = ORDER.map(i => { const o = { i, x }; x += BAYS[i].w + 34; return o; }); return { list, len: x }; })();

const column = () => sprite('of-ncol', 56, 380, 28, 4, g => {
  grad(g, -14, 0, 28, 370, ['#1e0e40', '#5a3a8a', '#44286e', '#1a0a38'], true); S(g, rr(-14, -4, 28, 376, 1), LN, 1.6);
  [-6, 1, 8].forEach(x => { R(g, x, 18, 2, 332, SH); R(g, x + 2, 18, 1, 332, 'rgba(210,180,255,.3)'); });
  gold(g, -20, 0, 40, 16, 3); gold(g, -18, 348, 36, 20, 3);
});
const CW = 420;
const coffer = () => sprite('of-coffer', CW + 1, 76, 0, 0, g => {
  g.fillStyle = '#12062c'; g.fillRect(0, 0, CW + 1, 74); R(g, 0, 72, CW + 1, 4, GOLDD); R(g, 0, 72, CW + 1, 1.4, GOLDL);
  for (let x = 0; x < CW; x += 70) {
    box(g, x + 4, 8, 62, 52, '#27124c', 4); box(g, x + 11, 15, 48, 38, '#351a60', 3, 1); S(g, rr(x + 15, 19, 40, 30, 2), 'rgba(217,164,64,.45)', 1);
    F(g, poly([[x + 35, 26], [x + 43, 34], [x + 35, 42], [x + 27, 34]]), GOLDD); F(g, oval(x + 35, 34, 3), GOLDL);
  }
});
const chand = () => sprite('of-chand', 140, 130, 70, 4, g => {
  L(g, [[0, -4], [0, 40]], GOLD, 3);
  [[-52, 72], [-28, 84], [0, 90], [28, 84], [52, 72]].forEach(([x, y]) => { g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 46); g.quadraticCurveTo(x * .5, y + 22, x, y); g.stroke(); gold(g, x - 6, y - 4, 12, 6, 2); R(g, x - 2, y - 18, 4, 14, '#f4ecff'); F(g, oval(x, y - 22, 3, 6), '#ffd870'); });
  gold(g, -9, 36, 18, 18, 8);
  for (let i = 0; i < 11; i++) { const x = -44 + i * 8.8, y = 92 - Math.abs(x) * .26; L(g, [[x, y], [x, y + 8]], 'rgba(230,220,255,.7)', .8); F(g, poly([[x, y + 8], [x + 3, y + 13], [x, y + 20], [x - 3, y + 13]]), '#cfe4ff'); }
});

/* ---------- Zemin: mermer ve kırmızı halı ---------- */
const FL = 480;
const floor = () => sprite('of-nfloor', FL + 2, 114, 0, 0, g => { // 0 = y 426
  grad(g, 0, 0, FL + 2, 70, ['#24104a', '#4a2c74']);
  for (let i = -1; i < 9; i++) { L(g, [[i * 60 + 24, 0], [i * 60 - 14, 70]], 'rgba(190,160,255,.25)', 1.2); }
  [14, 62].forEach(y => R(g, 0, y, FL + 2, 1.2, 'rgba(190,160,255,.25)'));
  for (let i = 0; i < 26; i++) { const x = hash(i + 30) * 440, y = 3 + hash(i + 31) * 60; L(g, [[x, y], [x + 9, y + 2], [x + 20, y - 1]], 'rgba(220,190,255,.24)', 1); }
  for (let i = 0; i < 6; i++) F(g, poly([[i * 80 + 20, 0], [i * 80 + 34, 0], [i * 80 + 10, 24], [i * 80 - 4, 24]]), 'rgba(160,140,255,.12)');
  R(g, 0, 28, FL + 2, 34, '#b01e48'); grad(g, 0, 28, FL + 2, 34, ['rgba(40,0,40,.35)', 'rgba(255,120,140,.14)', 'rgba(40,0,40,.25)']);
  [28, 59].forEach(y => { R(g, 0, y, FL + 2, 3.4, GOLD); R(g, 0, y, FL + 2, 1.2, GOLDL); });
  for (let x = 0; x < FL; x += 40) { F(g, poly([[x + 12, 45], [x + 20, 38], [x + 28, 45], [x + 20, 52]]), 'rgba(255,200,110,.5)'); F(g, oval(x, 45, 2.4), 'rgba(255,200,110,.5)'); }
  for (let i = 0; i < 160; i++) R(g, hash(i) * FL, 33 + hash(i + 2) * 24, 1.4, 1.4, i % 2 ? 'rgba(255,150,170,.35)' : 'rgba(60,0,40,.35)');
  R(g, 0, 70, FL + 2, 8, '#6a4a98'); R(g, 0, 70, FL + 2, 2, '#c4a4f0');
  grad(g, 0, 78, FL + 2, 36, ['#2a1250', '#140828']);
  for (let x = 0; x < FL; x += 96) { gold(g, x + 6, 82, 9, 32, 2); box(g, x + 26, 85, 62, 22, '#331a5c', 3); }
  for (let i = 0; i < 30; i++) { const x = hash(i + 60) * 450, y = 80 + hash(i + 61) * 30; L(g, [[x, y], [x + 14, y + 4]], 'rgba(210,180,255,.2)', 1); }
});

/* ---------- Sınır: altın asansör kapısı / güvenlik geçidi ---------- */
const PW = 380;
// eşik: iki zeminin birleşimini örter
const sill = () => sprite('of-sill', 260, 116, 130, 0, g => { // 0 = y 426
  const p = poly([[-92, 4], [92, 4], [116, 116], [-116, 116]]); g.fillStyle = lin(g, 0, 0, 0, 116, ['#5a0c34', '#b01e48', '#6a1038']); g.fill(p); S(g, p, LN, 2);
  for (const d of [-1, 1]) { const q = poly([[d * 92, 4], [d * 80, 4], [d * 102, 116], [d * 116, 116]]); F(g, q, GOLD); S(g, q, LN, 1.4); L(g, [[d * 90, 6], [d * 113, 116]], GOLDL, 1.6); }
  gold(g, -100, 40, 200, 8, 2); label(g, '★ VIP ★', 0, 66, 13, GOLDL, 'center', LN, 0);
});
const portal = () => sprite('of-portal', PW + 20, 476, PW / 2 + 10, 30, g => { // 0 = y 26, x 0 = sınır
  const h = 408, hw = PW / 2;
  gold(g, -26, -30, 52, 50, 2); R(g, -16, -30, 32, 50, '#2c1650');
  box(g, -hw, 16, PW, h - 16, '#2c1650', 12, 3);
  for (let y = 40; y < h; y += 44) [-1, 1].forEach(d => L(g, [[d * hw, y], [d * 126, y + 6]], 'rgba(190,160,255,.25)', 1.2));
  // kapı boşluğu
  const door = new Path2D(); door.roundRect(-118, 108, 236, h - 108, [110, 110, 0, 0]);
  g.fillStyle = lin(g, 0, 108, 0, h, ['#ffd27a', '#c8506e', '#4a1a62']); g.fill(door);
  g.save(); g.clip(door);
  for (let i = -5; i <= 5; i++) F(g, poly([[0, 150], [i * 40 - 9, h], [i * 40 + 9, h]]), 'rgba(255,236,170,.13)');
  [-1, 1].forEach(d => { gold(g, d * 118 - (d > 0 ? 34 : 0), 108, 34, h - 108, 0); for (let y = 150; y < h; y += 58) S(g, rr(d * 118 - (d > 0 ? 28 : -6), y, 22, 46, 3), GOLDD, 2); });
  g.restore();
  const ring = new Path2D(); ring.roundRect(-126, 100, 252, h - 96, [118, 118, 0, 0]); S(g, ring, LN, 20); S(g, ring, GOLD, 14); S(g, ring, GOLDL, 3);
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; F(g, oval(Math.cos(a) * 126, 218 + Math.sin(a) * 118, 3), '#3a1440'); }
  // tabela
  gold(g, -172, 40, 344, 66, 10); box(g, -164, 47, 328, 52, '#7a1038', 6, 2);
  label(g, 'YÖNETİM KATI:', 0, 63, 17, '#ffe9a8', 'center', '#2b0828', 3);
  label(g, 'RANDEVUSUZ GİRİLMEZ', 0, 85, 19, '#fff', 'center', '#2b0828', 3.5);
  F(g, oval(0, 22, 20), GOLD); S(g, oval(0, 22, 20), LN, 2.5); F(g, poly([[-5, 9], [5, 9], [3, 15], [8, 30], [0, 37], [-8, 30], [-3, 15]]), '#e8204a');
  // yan sütunlar, güvenlik okuyucusu ve kordon
  [-1, 1].forEach(d => {
    const x = d * 160; gold(g, x - 14, 112, 28, h - 112, 4); [-6, 3].forEach(a => R(g, x + a, 126, 3, h - 150, 'rgba(90,40,30,.4)'));
    gold(g, x - 19, 108, 38, 14, 4); gold(g, x - 19, h - 20, 38, 20, 4);
    box(g, x - 11, 236, 22, 40, '#1c0c34', 5, 2); R(g, x - 7, 252, 14, 3, '#8fd8e8'); R(g, x - 7, 260, 14, 3, '#8fd8e8');
  });
  plate(g, -160, 150, 'DUR', 9); plate(g, 160, 150, 'SUS', 9);
});

export function bakeNight(W) {
  sky(W, 0); sky(W, 1); city(); coffer(); floor(); column(); chand(); shark(); sill(); portal(); shards(); calm();
  for (let i = 0; i < BAYS.length; i++) bay(i);
}
export function drawPortal(g, X, t, mood = 0) {
  put(g, sill(), X, 426); put(g, portal(), X, 26);
  const p = .5 + Math.sin(t * 3) * .5;
  glow(g, X, 250, 130, '#ffd27a', .22 + p * .1);
  [-160, 160].forEach(d => { g.fillStyle = Math.sin(t * 6 + d) > 0 || mood > .5 ? '#ff2e5e' : '#3ed67a'; g.beginPath(); g.arc(X + d, 270, 4.5, 0, TAU); g.fill(); glow(g, X + d, 270, 16, '#ff2e5e', p * .5); });
  for (let i = 0; i < 6; i++) { const k = mod(t * .3 + hash(i), 1); g.fillStyle = `rgba(255,240,180,${(Math.sin(k * Math.PI) * .9).toFixed(2)})`; g.beginPath(); g.arc(X - 80 + hash(i + 3) * 160, 420 - k * 250, 1.8, 0, TAU); g.fill(); }
}

/* ---------- Boss modu: kırık cam, rüzgâr, sakin sağ yarı ---------- */
const shards = () => sprite('of-shards', 240, 252, 120, 4, g => { // pencere 228x244
  const arch = new Path2D(); arch.roundRect(-114, 0, 228, 244, [88, 88, 6, 6]);
  const pts = []; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + hash(i) * .1, k = i % 2 ? .93 + hash(i + 3) * .07 : .5 + hash(i + 5) * .36; pts.push([Math.cos(a) * 126 * k, 126 + Math.sin(a) * 140 * k]); }
  const hole = poly(pts), ring = new Path2D(arch); ring.addPath(hole);
  g.save(); g.clip(arch); g.fillStyle = 'rgba(170,205,255,.24)'; g.fill(ring, 'evenodd');
  S(g, hole, 'rgba(225,240,255,.85)', 1.4);
  for (let i = 0; i < 34; i += 2) { const [x, y] = pts[i]; L(g, [[x, y], [x * 1.25 + (hash(i) - .5) * 18, 126 + (y - 126) * 1.25 + (hash(i + 1) - .5) * 18], [x * 1.6, 126 + (y - 126) * 1.6]], 'rgba(225,240,255,.6)', 1); if (i % 6 === 0) F(g, poly([[x, y], [x * 1.2 + 10, 126 + (y - 126) * 1.2], [x * 1.2 - 6, 126 + (y - 126) * 1.2 + 12]]), 'rgba(255,255,255,.28)'); }
  g.restore();
});
/** Rüzgârda savrulan yırtık tül perde; (x,y) korniş ucu */
function drape(g, x, y, t, seed, a) {
  const w = k => Math.sin(t * 8 - k * 5 + seed) * 16 * k, P = (k, d) => [x - k * 190, y + d + k * 62 + w(k)];
  const top = [0, .25, .5, .75, 1].map(k => P(k, 0)), low = [.86, .9, .66, .5, .34, .14, 0].map((k, i) => P(k, [34, 58, 50, 72, 62, 76, 70][i] * (1 - k * .4)));
  const p = blob([...top, ...low], .55);
  g.globalAlpha = a; F(g, p, '#8a1c4c'); S(g, p, LN, 1.6); g.save(); g.clip(p);
  [[16, '#b02a5e', 9], [34, 'rgba(20,0,40,.35)', 7], [52, 'rgba(255,140,170,.3)', 3]].forEach(([d, c, lw]) => L(g, [0, .2, .4, .6, .8, 1].map(k => P(k, d * (1 - k * .4))), c, lw));
  g.restore(); g.globalAlpha = 1;
}
const calm = () => sprite('of-calm', 256, 440, 0, 0, g => { grad(g, 0, 0, 256, 440, ['rgba(30,4,56,0)', 'rgba(30,4,56,.55)', 'rgba(30,4,56,.66)'], true); }, .25);

function bolt(g, x, y, seed, a, len = 200) {
  const pts = [[x, y]]; for (let i = 1; i < 8; i++) pts.push([x += (hash(seed + i) - .5) * 52, y += len / 8 + hash(seed + i * 3) * 10]);
  const branch = [pts[3], [pts[3][0] + 26, pts[3][1] + 24], [pts[3][0] + 30, pts[3][1] + 58]];
  g.globalAlpha = a; [[9, 'rgba(180,150,255,.35)'], [4, '#c9b4ff'], [1.8, '#fff']].forEach(([w, c]) => { L(g, pts, c, w); L(g, branch, c, w * .6); }); g.globalAlpha = 1;
}
/** Uçuşan kâğıt */
function sheet(g, x, y, a, s) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(1, .35 + .65 * Math.abs(Math.cos(a * 1.7)));
  g.fillStyle = '#efe4f8'; g.fillRect(-9 * s, -12 * s, 18 * s, 24 * s); g.fillStyle = '#9a86c0'; for (let i = -7; i < 8; i += 5) g.fillRect(-6 * s, i * s, 12 * s, 1.4 * s); g.restore();
}

export function drawNight(g, W, scroll, t, mood) {
  const f = flash(t, mood);
  if (mood < 1) put(g, sky(W, 0), 0, 0);
  if (mood > 0) put(g, sky(W, 1), 0, 0, 0, 1, 1, mood);
  if (f.a > 0) { g.fillStyle = `rgba(215,200,255,${(f.a * .34).toFixed(2)})`; g.fillRect(0, 74, W, 306); }
  const fx = mod(scroll * .05 + 240, FAR);
  for (let X = -fx; X < W; X += FAR) put(g, city(), X, 200);
  const off = mod(scroll * .42, ROW.len), vis = [];
  for (let base = -off; base < W; base += ROW.len) for (const it of ROW.list) if (base + it.x < W && base + it.x + BAYS[it.i].w + 34 > 0) vis.push([BAYS[it.i], it.i, base + it.x]);
  // gökteki şimşek, pencerelerin ardında
  if (f.a > 0) { let k = 0; for (const [b, , X] of vis) for (const h of b.holes) { if (hash(f.n + k++) < .55) bolt(g, X + h[0] + h[2] * (.3 + hash(f.n + k) * .4), h[1] + TOP, f.n * 7 + k, f.a, 210); } }
  // yağmur: yalnız pencere açıklıklarında
  g.strokeStyle = mood > .5 ? 'rgba(255,190,200,.55)' : 'rgba(180,200,255,.5)'; g.lineWidth = 1.2; g.beginPath();
  for (const [b, , X] of vis) for (const h of b.holes) for (let i = 0; i < 22; i++) {
    const y = h[1] + TOP + 16 + mod(t * 430 + hash(i) * 500, h[3] - 40), rx = X + h[0] + 16 + mod(hash(i + 7) * 300 - t * (60 + mood * 140), h[2] - 24);
    g.moveTo(rx, y); g.lineTo(rx - 3 - mood * 6, y + 13);
  }
  g.stroke();
  for (const [b, i, X] of vis) {
    put(g, bay(i), X, TOP); b.live?.(g, X, t);
    if (mood > 0) for (const h of b.holes) if (X + h[0] < W * .6) { put(g, shards(), X + h[0] + h[2] / 2, TOP + h[1], 0, h[2] / 228, h[3] / 244, mood); drape(g, X + h[0] + h[2] + 26, TOP + h[1] - 8, t, i + h[0], mood); }
    put(g, column(), X + b.w + 17, TOP);
  }
  // tavan bandı ve sallanan avizeler
  for (let X = -mod(scroll * .42, CW); X < W; X += CW) put(g, coffer(), X, 0);
  for (let n = Math.floor(scroll * .55 / 560) - 1; n * 560 - scroll * .55 < W + 80; n++) {
    const X = n * 560 + 260 - scroll * .55, sw = Math.sin(t * (1.5 + mood) + n * 2) * (.06 + mood * .2);
    if (mood > .5 && X > W * .55) continue;
    put(g, chand(), X, 70, sw, .86); glow(g, X - sw * 70, 138, 80, '#ffcf70', .24 + Math.sin(t * 9 + n) * .03);
  }
  for (let X = -mod(scroll, FL); X < W; X += FL) put(g, floor(), X, 426);
  if (f.a > 0) { // çakma anı: içerisi aydınlanır, camlardan yere ışık düşer
    g.fillStyle = `rgba(190,170,255,${(f.a * .11).toFixed(2)})`; g.fillRect(0, 0, W, 540);
    g.fillStyle = `rgba(225,215,255,${(f.a * .14).toFixed(2)})`;
    for (const [b, , X] of vis) for (const h of b.holes) { g.beginPath(); g.moveTo(X + h[0], 430); g.lineTo(X + h[0] + h[2], 430); g.lineTo(X + h[0] + h[2] - 90, 496); g.lineTo(X + h[0] - 90, 496); g.fill(); }
  }
  if (mood > 0) {
    // sağ yarı sakin kalsın: dev patron öne çıksın
    g.globalAlpha = mood; const c = calm(); const x0 = Math.round(W * .42), x1 = Math.round(W * .72); g.drawImage(c.img, x0, 0, x1 - x0, 426); g.fillStyle = 'rgba(30,4,56,.66)'; g.fillRect(x1, 0, W - x1, 426); g.globalAlpha = 1;
    g.globalAlpha = mood;
    for (let i = 0; i < 16; i++) {
      const X = mod(hash(i) * 2000 - t * (260 + hash(i + 1) * 240), W + 80) - 40; if (X > W * .6 && i % 3) continue;
      sheet(g, X, 110 + hash(i + 2) * 280 + Math.sin(t * 3 + i) * 24, t * (3 + i % 4) + i, .6 + hash(i + 3) * .5);
    }
    for (let i = 0; i < 12; i++) { const X = mod(hash(i + 40) * 3000 - t * 900, W + 300) - 150, y = 100 + hash(i + 41) * 300; g.fillStyle = 'rgba(255,200,230,.28)'; g.fillRect(X, y, (X > W * .55 ? 30 : 70), 1.8); }
    g.globalAlpha = 1;
  }
}

/* ---------- Ön plan: altın kordon direkleri ---------- */
const rope = () => sprite('of-rope', 200, 80, 100, 66, g => {
  g.strokeStyle = '#7a1438'; g.lineWidth = 9; g.beginPath(); g.moveTo(-72, -44); g.quadraticCurveTo(0, 2, 72, -44); g.stroke();
  [-72, 72].forEach(x => { gold(g, x - 5, -50, 10, 62, 3); F(g, oval(x, -53, 9), GOLD); S(g, oval(x, -53, 9), LN, 2); F(g, oval(x - 3, -56, 2.6), GOLDL); });
});
export function frontNight(g, W, scroll, t) {
  const s = scroll * 1.45;
  for (let n = Math.floor(s / 1300) - 1; n * 1300 - s < W + 140; n++) put(g, rope(), n * 1300 + 500 + hash(n + 9) * 500 - s, 548, 0, 1, 1, .7);
}

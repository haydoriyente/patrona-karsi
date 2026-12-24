// Tünel sahnesi: istasyon, halka tünel, panoramik cam, bakım alanı, kazı vitrini; zemin ve ön plan.
import { sprite, put, rr, oval, poly, blob, lin, limb, glow, label, clamp, hash } from '../gfx.js';
import { TAU, F, S, R, L, mod, AMBER, TURQ } from './marmaray-kit.js';
import { drawSea, SEA_TOP, SEA_BOT } from './marmaray-sea.js';

const WALL_P = .45;                 // duvar katmanı hızı
const FLOOR_W = 320;
const SEGS = [['station', 2300], ['tunnel', 1000], ['glass', 2500], ['tunnel', 760], ['yard', 1800], ['tunnel', 620], ['dig', 1900], ['tunnel', 760]];
const NAMES = { station: 'PERON', tunnel: 'TÜP GEÇİT', glass: 'PANORAMA', yard: 'BAKIM', dig: 'KAZI ALANI' };
let total = 0;
const LIST = SEGS.map(([type, len]) => { const s = { type, at: total, len }; total += len; return s; });

/* ================= İstasyon ================= */
const tiles = () => sprite('mm-tiles', 240, 312, 0, 0, g => {
  R(g, 0, 0, 240, 312, '#62aeb8');
  for (let r = 0; r < 8; r++) for (let c = -1; c < 6; c++) {
    const x = c * 48 + (r % 2) * 24, y = r * 30, k = hash(r * 13 + ((c + 5) % 5));
    R(g, x + 1.5, y + 1.5, 45, 27, k > .8 ? '#a9dfdc' : k > .4 ? '#94d2d2' : '#88c8cc', 3);
    R(g, x + 4, y + 3, 30, 2.2, 'rgba(235,255,250,.75)', 1); R(g, x + 4, y + 25, 41, 2.4, 'rgba(30,70,130,.22)', 1);
  }
  R(g, 0, 0, 240, 30, 'rgba(14,32,84,.3)'); R(g, 0, 30, 240, 20, 'rgba(14,32,84,.12)');
  // hat şeridi
  R(g, 0, 58, 240, 16, '#19707e'); R(g, 0, 60, 240, 4, TURQ); R(g, 0, 70, 240, 2, '#ffe2a0');
  // alt süpürgelik
  R(g, 0, 240, 240, 72, '#27607c'); R(g, 0, 240, 240, 4, '#c6f4ec'); R(g, 0, 246, 240, 3, 'rgba(8,20,60,.4)');
  for (let x = 0; x < 240; x += 60) { R(g, x, 250, 2, 62, 'rgba(8,20,60,.35)'); R(g, x + 3, 250, 1.4, 62, 'rgba(160,240,240,.25)'); }
  R(g, 0, 290, 240, 22, 'rgba(8,18,56,.3)');
});
const mapS = () => sprite('mm-map', 400, 190, 0, 0, g => {
  R(g, 6, 8, 394, 182, 'rgba(8,20,60,.3)', 14);
  R(g, 0, 0, 392, 180, '#b9d8e0', 14); R(g, 6, 6, 380, 168, '#132454', 10);
  label(g, 'BOĞAZ ALTI HATTI', 196, 22, 15, '#d8fff8', 'center', '#132454', 0);
  const line = (pts, c) => { L(g, pts, c + '44', 13); L(g, pts, c, 6); L(g, pts, 'rgba(255,255,255,.7)', 1.6); };
  line([[24, 70], [110, 70], [146, 106], [262, 106], [296, 72], [368, 72]], '#3ff2e0');
  line([[40, 140], [146, 140], [178, 106], [240, 106], [276, 142], [356, 142]], '#ffb640');
  S(g, new Path2D('M196 40 C170 80 228 112 204 170'), 'rgba(90,170,255,.35)', 22);
  [[34, 70, 'ZAMSIZ', -1], [106, 70, 'UYKULUÇEŞME', 1], [204, 106, 'MESAİALTI', -1], [356, 72, 'SON UMUT', 1], [56, 140, 'AYSONU', 1], [142, 140, 'KİRAYOKUŞU', -1], [318, 142, 'ZİMMETKÖY', 1]].forEach(([x, y, n, d]) => {
    F(g, oval(x, y, 7), '#fff'); F(g, oval(x, y, 3), '#132454');
    label(g, n, clamp(x, 38, 350), y - d * 17, 9.5, '#eafcff', 'center', '#132454', 2.5);
  });
  F(g, oval(204, 106, 11), '#ffffff55'); R(g, 250, 156, 128, 14, '#22407c', 4); label(g, '● BURADASIN (maalesef)', 314, 163, 8, '#ffd27a', 'center', '#22407c', 0);
  F(g, poly([[20, 6], [90, 6], [40, 174], [6, 174], [6, 60]]), 'rgba(200,240,255,.08)');
});
const escS = () => sprite('mm-esc', 330, 320, 0, 312, g => {
  // duvardaki açıklık
  F(g, poly([[92, 0], [168, -300], [316, -300], [316, 0]]), '#1b3566'); F(g, poly([[180, -300], [316, -300], [316, -130]]), '#264a80');
  for (let i = 0; i < 4; i++) { R(g, 190 + i * 30, -292 + i * 6, 16, 4, '#ffd890', 2); }
  const rampa = (dy, c, w) => limb(g, [[36, -22 + dy], [250, -268 + dy]], w, c, c, 0);
  rampa(8, '#0f1f4c', 50); rampa(0, '#7d9cc0', 38); rampa(0, '#46639a', 26);
  rampa(-33, '#14265c', 13); rampa(-35, '#3ff2e0', 4); rampa(-28, '#9fd8e4', 3);
  rampa(27, '#cfeef2', 5);
  for (let i = 0; i < 8; i++) { const x = 52 + i * 26, y = -40 - i * 30; L(g, [[x, y - 2], [x, y - 30]], '#9fd8e4', 3); }
  R(g, 8, -40, 52, 40, '#5f82ac', 6); R(g, 12, -36, 44, 6, '#cfeef2', 2); R(g, 18, -24, 32, 14, '#14265c', 3); label(g, '▲ ÇIKIŞ', 34, -17, 8, '#9affd8', 'center', '#14265c', 0);
  R(g, 246, -292, 44, 26, '#5f82ac', 6);
});
function escalator(g, x, y, t) {
  put(g, escS(), x, y);
  for (let i = 0; i < 10; i++) { // yürüyen basamaklar
    const k = mod(i / 10 + t * .14, 1), px = x + 46 + k * 200, py = y - 34 - k * 230;
    R(g, px - 10, py - 3, 22, 5, '#d4f0f4', 1.5); R(g, px - 8, py + 2, 20, 3, '#1c3064');
  }
}
const signS = () => sprite('mm-led', 300, 96, 150, 0, g => {
  [-100, 100].forEach(x => R(g, x - 2.5, 0, 5, 40, '#24406c'));
  R(g, -140, 30, 280, 54, '#5d80aa', 9); R(g, -135, 35, 270, 44, '#0a1232', 6);
  for (let x = -130; x < 134; x += 6) for (let y = 40; y < 76; y += 6) R(g, x, y, 2, 2, 'rgba(70,110,160,.3)');
  label(g, 'SIRADAKİ TREN: BELKİ', 0, 52, 17, AMBER, 'center', '#0a1232', 0);
  label(g, 'gecikme için özür dilemiyoruz', 0, 70, 9.5, '#7ff5e4', 'center', '#0a1232', 0);
});
const benchS = () => sprite('mm-bench', 190, 72, 10, 66, g => {
  F(g, oval(84, -1, 88, 5), 'rgba(8,16,50,.3)');
  [22, 146].forEach(x => { R(g, x - 4, -30, 8, 30, '#2c4a74'); R(g, x - 10, -4, 20, 5, '#2c4a74', 2); });
  for (let i = 0; i < 4; i++) { const x = 6 + i * 40; R(g, x, -58, 36, 26, '#d99058', 8); R(g, x + 3, -55, 30, 5, '#f4bc84', 2); R(g, x - 1, -30, 39, 9, '#b86c48', 4); R(g, x + 1, -29, 35, 2.4, '#f4bc84', 1); }
  R(g, 118, -40, 22, 11, '#e6f2f4', 3); label(g, 'GAZETE', 129, -34.5, 6, '#24406c', 'center', '#24406c', 0); // unutulan gazete
});
const vendS = () => sprite('mm-vend', 96, 170, 10, 164, g => {
  F(g, oval(38, -1, 46, 5), 'rgba(8,16,50,.3)');
  R(g, 0, -156, 76, 156, '#2a5f86', 9); R(g, 4, -152, 68, 5, '#7fd8dc', 2); R(g, 66, -150, 10, 148, 'rgba(8,20,60,.3)', 4);
  R(g, 6, -142, 64, 20, '#123060', 4); label(g, 'ÇAY·AYRAN', 38, -132, 9.5, '#8ffff0', 'center', '#123060', 0);
  R(g, 7, -116, 48, 82, '#d8f8f4', 4);
  for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) { const x = 11 + c * 15, y = -112 + r * 27; R(g, x, y + 4, 10, 17, ['#e86a5a', '#f6f6ff', '#f0b040', '#58b8d0'][(r * 3 + c) % 4], 3); R(g, x + 2, y, 6, 5, '#44608c', 1); R(g, x + 2, y + 6, 2, 12, 'rgba(255,255,255,.7)'); } R(g, 8, -90 + r * 27, 46, 3, '#5d80aa'); }
  R(g, 59, -112, 9, 34, '#0e2450', 3); [0, 1, 2].forEach(i => F(g, oval(63.5, -104 + i * 10, 2.4), i ? '#ffd27a' : '#7ff5e4'));
  R(g, 12, -26, 40, 13, '#0e2450', 3); R(g, 14, -82, 34, 13, '#fff0a8', 2); label(g, 'BOZUK', 31, -75.5, 7.5, '#a01840', 'center', '#a01840', 0);
});
const posterS = v => sprite('mm-poster' + v, 100, 130, 0, 0, g => {
  R(g, 3, 4, 94, 124, 'rgba(8,20,60,.28)', 6); R(g, 0, 0, 92, 122, '#c6e4ea', 6);
  R(g, 5, 5, 82, 112, ['#f2c27a', '#8b7ad8', '#e8889c'][v], 3);
  const t = (s, y, z, c = '#2a1c58') => label(g, s, 46, y, z, c, 'center', c, 0);
  if (v === 0) { F(g, oval(46, 60, 24), '#fff2d8'); S(g, oval(46, 60, 24), '#2a1c58', 3); L(g, [[46, 60], [46, 44]], '#2a1c58', 3); L(g, [[46, 60], [59, 66]], '#2a1c58', 3); t('GEÇ Mİ', 20, 14); t('KALDIN?', 96, 14); t('biz de.', 110, 9); }
  if (v === 1) { t('YAZ TATİLİ', 18, 11.5, '#fff6e0'); F(g, oval(46, 56, 22), '#ffd890'); R(g, 5, 68, 82, 34, '#3fb8c8'); for (let i = 0; i < 4; i++) S(g, new Path2D(`M8 ${74 + i * 8} q10 -5 20 0 t20 0 t20 0 t18 0`), '#c8f8f4', 1.6); t('izin yok', 110, 10, '#fff6e0'); }
  if (v === 2) { t('PATRONUN', 18, 11, '#fff6ec'); t('SENİ ARIYOR', 32, 10.5, '#fff6ec'); R(g, 30, 46, 32, 52, '#2a1c58', 7); R(g, 33, 52, 26, 38, '#9ff0e8', 3); F(g, oval(46, 66, 8), '#e8405c'); t('AÇMA', 108, 13, '#fff6ec'); }
  F(g, poly([[5, 5], [42, 5], [5, 74]]), 'rgba(255,255,255,.16)');
});
const roundelS = () => sprite('mm-round', 240, 56, 0, 0, g => {
  R(g, 4, 6, 232, 46, 'rgba(8,20,60,.28)', 23); R(g, 0, 0, 230, 46, '#17336a', 23); S(g, rr(4, 4, 222, 38, 19), '#8ff5ea', 2);
  F(g, oval(24, 23, 15), '#3ff2e0'); label(g, 'M', 24, 24, 17, '#17336a', 'center', '#17336a', 0);
  label(g, 'BOĞAZALTI', 132, 23, 20, '#eafffc', 'center', '#17336a', 0);
});
const column = () => sprite('mm-col', 86, 360, 0, 0, g => {
  R(g, 14, 0, 62, 352, '#4f9aac'); R(g, 14, 0, 14, 352, '#b4eee8'); R(g, 28, 0, 10, 352, '#7cc4ca'); R(g, 60, 0, 16, 352, '#2e6a8e');
  for (let y = 22; y < 340; y += 30) R(g, 14, y, 62, 1.6, 'rgba(14,40,90,.35)');
  R(g, 4, 0, 82, 20, '#24486e', 4); R(g, 4, 20, 82, 4, '#c6f4ec'); R(g, 6, 330, 78, 24, '#24486e', 5); R(g, 8, 332, 74, 3, '#8fd8dc');
  R(g, 14, 196, 62, 26, '#17336a'); label(g, 'PERON 2', 45, 209, 10, '#eafffc', 'center', '#17336a', 0);
});

/* ================= Halka tünel ================= */
const RING_W = 300;
const ringS = () => sprite('mm-ring', RING_W, 340, 0, 0, g => {
  // bu modül y=92..432 arasını kaplar
  R(g, 0, 0, RING_W, 340, lin(g, 0, 0, 0, 340, ['#173258', '#245878', '#1d4664', '#102848']));
  for (let x = 0; x < RING_W; x += 100) { // beton dilimler
    R(g, x, 0, 3, 340, 'rgba(6,14,44,.5)'); R(g, x + 3, 0, 2, 340, 'rgba(140,220,230,.14)');
    for (let y = 40 + (x / 100 % 2) * 50; y < 330; y += 110) { R(g, x + 3, y, 97, 2.4, 'rgba(6,14,44,.45)'); [[14, 12], [84, 12], [14, -10], [84, -10]].forEach(([a, b]) => { F(g, oval(x + a, y + b, 3.4), 'rgba(6,14,44,.5)'); F(g, oval(x + a - .8, y + b - .8, 1.3), 'rgba(160,230,235,.4)'); }); }
  }
  for (let i = 0; i < 90; i++) R(g, hash(i) * RING_W, hash(i + 40) * 340, 1.4 + hash(i + 2) * 2.4, 1.4, i % 2 ? 'rgba(170,235,235,.22)' : 'rgba(4,10,36,.4)');
  F(g, blob([[196, 0], [214, 4], [208, 60], [213, 118], [202, 92], [200, 40]], .7), 'rgba(6,20,50,.32)'); // su izi
  // kalın halka kaburgası
  R(g, 0, 0, 34, 340, '#2c6a86'); R(g, 0, 0, 8, 340, '#56a8b4'); R(g, 26, 0, 8, 340, '#173a5a'); R(g, 34, 0, 8, 340, 'rgba(6,14,44,.35)');
  for (let y = 24; y < 330; y += 58) { F(g, oval(17, y, 4.5), '#12304e'); F(g, oval(16, y - 1, 2), '#8ad8dc'); }
  // kablo tavaları
  [[56, ['#d8784a', '#3fb8b0', '#8a78d0']], [236, ['#e0a840', '#5a86d0', '#c86a9c']]].forEach(([y, cs]) => {
    R(g, 0, y + 22, RING_W, 8, 'rgba(6,14,44,.4)');
    cs.forEach((c, i) => S(g, new Path2D(`M0 ${y + i * 6} Q75 ${y + 9 + i * 7} 150 ${y + i * 6} T${RING_W} ${y + i * 6}`), c, 3.6));
    R(g, 0, y + 17, RING_W, 5, '#7fb0c4'); R(g, 0, y + 17, RING_W, 1.4, '#cff4f4');
    for (let x = 50; x < RING_W; x += 100) { R(g, x, y - 6, 5, 28, '#5a8aa6'); R(g, x, y - 6, 1.6, 28, '#b4e4e8'); }
  });
  // boru
  R(g, 0, 282, RING_W, 16, '#3c7c8c'); R(g, 0, 284, RING_W, 3, '#8fd4d0'); R(g, 0, 294, RING_W, 4, '#1c4260');
  for (let x = 90; x < RING_W; x += 130) { R(g, x, 279, 12, 22, '#56969c', 3); R(g, x + 2, 281, 3, 18, '#aee4dc'); }
  // lamba armatürü
  R(g, 148, 112, 52, 20, '#0e2444', 8); R(g, 152, 116, 44, 12, '#c98a3c', 6);
});
const archS = () => sprite('mm-arch', RING_W * 2, 80, 0, 0, g => { // halka tavanın kavisi
  const w = RING_W * 2, p = new Path2D(`M0 0 H${w} V66 Q${w / 2} -34 0 66 Z`);
  F(g, p, '#0e2044'); S(g, new Path2D(`M0 66 Q${w / 2} -34 ${w} 66`), '#4f94a8', 9); S(g, new Path2D(`M0 74 Q${w / 2} -26 ${w} 74`), 'rgba(6,14,44,.45)', 6);
  for (let k = 1; k < 14; k++) { const q = k / 14; F(g, oval(q * w, 66 - 200 * q * (1 - q), 3), '#0c1c40'); }
});
const nicheS = v => sprite('mm-niche' + v, 120, 100, 0, 0, g => {
  R(g, 4, 6, 108, 86, 'rgba(6,14,44,.45)', 10);
  if (v === 0) { R(g, 0, 0, 108, 86, '#3a7c92', 10); R(g, 6, 6, 96, 74, '#14304e', 7); R(g, 34, 26, 40, 46, '#c8784a', 8); R(g, 38, 30, 32, 5, '#f0b080', 2); limb(g, [[42, 44], [36, 58], [46, 66]], 7, '#1c2a50', '#1c2a50', 0); F(g, oval(58, 54, 9), '#f6e4d0'); label(g, 'ACİL DURUM', 54, 16, 10, '#ffd8a0', 'center', '#14304e', 0); }
  else if (v === 1) { R(g, 0, 10, 108, 60, '#d8e8e4', 8); R(g, 4, 14, 100, 52, '#2a8a78', 6); label(g, '-60 m', 54, 33, 22, '#f2fff8', 'center', '#2a8a78', 0); label(g, 'üstün deniz', 54, 55, 10.5, '#c8ffe8', 'center', '#2a8a78', 0); }
  else { R(g, 0, 8, 112, 66, '#e0b860', 6); R(g, 4, 12, 104, 58, '#2a2c54', 4); label(g, 'PANİK YAPMA', 56, 30, 11.5, '#ffe4a0', 'center', '#2a2c54', 0); label(g, 'BALIKLAR', 56, 47, 11.5, '#ffe4a0', 'center', '#2a2c54', 0); label(g, 'BAKIYOR', 56, 61, 11.5, '#ffe4a0', 'center', '#2a2c54', 0); }
});

/* ================= Cam kesit çerçevesi ================= */
const PANE = 360;
const frameS = () => sprite('mm-pane', PANE, 340, 0, 0, g => {
  // y=92..432
  const top = SEA_TOP - 92, bot = SEA_BOT - 92;
  // cam yansımaları
  [[60, 26], [100, 8], [250, 42]].forEach(([x, w]) => F(g, poly([[x, top], [x + w, top], [x + w - 90, bot], [x - 90, bot]]), 'rgba(200,255,250,.075)'));
  R(g, 0, 0, PANE, top + 4, '#1c4264'); R(g, 0, top - 4, PANE, 8, '#8cc8d4'); R(g, 0, top + 4, PANE, 5, 'rgba(6,16,50,.45)');
  for (let x = 30; x < PANE; x += 60) { F(g, oval(x, top - 14, 4), '#0e2444'); F(g, oval(x - 1, top - 15, 1.6), '#9fe8e4'); }
  R(g, 0, bot, PANE, 340 - bot, '#245674'); R(g, 0, bot - 3, PANE, 8, '#a8e0e0'); R(g, 0, bot + 8, PANE, 5, '#163c5c');
  for (let x = 40; x < PANE - 20; x += 24) R(g, x, bot + 17, 11, 9, '#163c5c', 2);
  // dikme
  R(g, -0, top, 24, bot - top, '#3d7894'); R(g, 0, top, 6, bot - top, '#a8e4e4'); R(g, 17, top, 7, bot - top, '#1d4666'); R(g, 24, top, 7, bot - top, 'rgba(6,16,50,.35)');
  for (let y = top + 14; y < bot - 6; y += 42) { F(g, oval(12, y, 3.6), '#143454'); F(g, oval(11, y - 1, 1.5), '#c8f8f4'); }
  [[24, top + 4, 1], [PANE, top + 4, -1]].forEach(([x, y, d]) => F(g, poly([[x, y], [x + d * 26, y], [x, y + 26]]), '#3d7894'));
  // korkuluk
  for (let x = 90; x < PANE; x += 120) { R(g, x, bot - 34, 6, 36, '#c8eef0'); R(g, x + 4, bot - 34, 2, 36, '#3d7894'); }
  R(g, 0, bot - 38, PANE, 8, '#e4fafa', 4); R(g, 0, bot - 33, PANE, 3, '#5a94ac');
});

/* ================= Bakım alanı ================= */
const yardWall = () => sprite('mm-yardw', 240, 340, 0, 0, g => {
  R(g, 0, 0, 240, 340, '#223a66');
  for (let x = 0; x < 240; x += 30) { R(g, x, 0, 9, 340, '#2c4a78'); R(g, x + 9, 0, 3, 340, '#3c608c'); R(g, x + 24, 0, 6, 340, '#182c54'); }
  R(g, 0, 36, 240, 14, '#142448'); R(g, 0, 36, 240, 3, '#4c74a0'); for (let x = 14; x < 240; x += 40) F(g, oval(x, 44, 3), '#6c98bc');
  R(g, 0, 284, 240, 56, '#1a2e56'); for (let x = 0; x < 260; x += 40) F(g, poly([[x, 286], [x + 20, 286], [x - 4, 310], [x - 24, 310]]), '#a8843c'); R(g, 0, 310, 240, 3, '#0e1c3e');
});
const cutterS = () => sprite('mm-cutter', 240, 240, 120, 120, g => {
  F(g, oval(0, 0, 112), '#9a4c34'); F(g, oval(0, 0, 100), '#d8743c');
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; F(g, poly([[Math.cos(a - .07) * 108, Math.sin(a - .07) * 108], [Math.cos(a) * 119, Math.sin(a) * 119], [Math.cos(a + .07) * 108, Math.sin(a + .07) * 108]]), '#b8ccd8'); }
  for (let i = 0; i < 6; i++) { g.save(); g.rotate(i / 6 * TAU); R(g, 20, -13, 76, 26, '#b85a34', 6); R(g, 22, -11, 72, 5, '#f4a868', 2); for (let x = 34; x < 90; x += 18) { F(g, poly([[x - 6, 3], [x, -7], [x + 6, 3]]), '#e4f0f4'); F(g, oval(x, 7, 3), '#5a2c34'); } F(g, oval(62, 40, 11), '#1c2c54'); S(g, oval(62, 40, 11), '#f4a868', 3); g.restore(); }
  F(g, oval(0, 0, 30), '#8a3c34'); F(g, oval(0, 0, 21), '#f0a04c'); for (let i = 0; i < 8; i++) F(g, oval(Math.cos(i * .785) * 25, Math.sin(i * .785) * 25, 2.6), '#ffe0b0'); F(g, oval(0, 0, 8), '#1c2c54');
});
const rigS = () => sprite('mm-rig', 300, 220, 10, 214, g => {
  F(g, oval(130, -1, 140, 6), 'rgba(4,10,36,.4)');
  R(g, 14, -38, 220, 30, '#1a2448', 15); for (let x = 32; x < 230; x += 32) { F(g, oval(x, -23, 11), '#52708c'); F(g, oval(x, -23, 4), '#c8dce8'); }
  R(g, 30, -96, 130, 58, '#e07c38', 10); R(g, 34, -93, 122, 7, '#ffc078', 3); R(g, 30, -50, 130, 12, '#a84c34', 4);
  R(g, 44, -154, 70, 62, '#e07c38', 12); R(g, 52, -146, 52, 36, '#8ee0e4', 6); F(g, poly([[58, -112], [80, -144], [92, -144], [70, -112]]), 'rgba(255,255,255,.5)'); R(g, 68, -166, 22, 13, '#ffb640', 5);
  limb(g, [[140, -96], [196, -176], [262, -150]], 17, '#e07c38', '#8a3c34', 3); L(g, [[144, -92], [190, -150]], '#c8dce8', 7); F(g, oval(196, -176, 11), '#8a3c34'); F(g, oval(196, -176, 4), '#ffe0b0');
  R(g, 250, -160, 34, 26, '#52708c', 5); F(g, poly([[282, -156], [300, -147], [282, -138]]), '#dceaf0');
  label(g, 'USTA ÇAYDA', 95, -68, 14, '#fff2d0', 'center', '#e07c38', 0);
  for (let x = 120; x < 156; x += 9) R(g, x, -88, 4, 14, '#8a3c34', 2);
});
const boardS = () => sprite('mm-board', 170, 130, 0, 0, g => {
  R(g, 5, 7, 164, 120, 'rgba(4,10,36,.4)', 8); R(g, 0, 0, 162, 118, '#8a6c60', 8); R(g, 6, 6, 150, 106, '#c8a07c', 5);
  for (let x = 14; x < 154; x += 12) for (let y = 14; y < 108; y += 12) F(g, oval(x, y, 1.4), '#8a6458');
  limb(g, [[28, 24], [28, 86]], 8, '#52708c', '#2a3458', 2); S(g, oval(28, 22, 11), '#52708c', 7);
  limb(g, [[62, 34], [62, 92]], 7, '#d8743c', '#2a3458', 2); R(g, 46, 20, 34, 17, '#6a8aa4', 4);
  S(g, oval(112, 40, 22), '#3fb8b0', 6); S(g, oval(112, 40, 14), '#3fb8b0', 5);
  limb(g, [[96, 76], [146, 96]], 6, '#c8dce8', '#2a3458', 2);
  label(g, 'GERİ GETİR', 116, 102, 10, '#4a2448', 'center', '#4a2448', 0);
});
const barrelsS = () => sprite('mm-barrels', 150, 100, 6, 94, g => {
  F(g, oval(68, -1, 74, 5), 'rgba(4,10,36,.4)');
  [[0, '#d8743c'], [44, '#3c8c9c'], [90, '#d8743c']].forEach(([x, c], i) => { const h = i === 1 ? 74 : 62; R(g, x, -h, 42, h, c, 7); R(g, x + 4, -h + 3, 8, h - 6, 'rgba(255,240,220,.35)', 3); R(g, x + 30, -h, 12, h, 'rgba(10,10,50,.28)', 5); [-h + 12, -14].forEach(y => R(g, x - 1, y, 44, 5, '#2a2c54', 2)); F(g, oval(x + 21, -h, 21, 6), '#f4b880'); F(g, oval(x + 21, -h, 15, 4), '#8a4c48'); });
});

/* ================= Kazı vitrini ================= */
const digWall = () => sprite('mm-digw', 240, 340, 0, 0, g => {
  R(g, 0, 0, 240, 340, '#2a2a5a');
  for (let r = 0; r < 9; r++) for (let c = -1; c < 4; c++) { const x = c * 80 + (r % 2) * 40, y = r * 38, k = hash(r * 7 + (c + 3) % 3); R(g, x + 2, y + 2, 76, 34, k > .66 ? '#46427a' : k > .33 ? '#3c3a70' : '#353468', 5); R(g, x + 6, y + 4, 60, 2.4, 'rgba(190,180,240,.3)', 1); R(g, x + 8, y + 30, 68, 3, 'rgba(12,10,44,.4)', 1); }
  R(g, 0, 300, 240, 40, '#232252'); R(g, 0, 300, 240, 4, '#8a7cc0');
});
const amphora = (g, x, y, s, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  [-8, 8].forEach(a => S(g, oval(a, -40, 6, 9), '#b8664c', 3.5));
  const p = blob([[-6, -52], [6, -52], [6, -40], [15, -26], [8, -6], [0, 2], [-8, -6], [-15, -26], [-6, -40]], .6);
  F(g, p, '#d88a58'); g.save(); g.clip(p); R(g, 3, -55, 20, 60, 'rgba(90,30,70,.35)'); R(g, -18, -28, 36, 5, '#8c4448'); R(g, -9, -42, 3, 34, 'rgba(255,230,190,.5)'); g.restore(); R(g, -9, -56, 18, 6, '#f0ac74', 2); g.restore();
};
const caseS = v => sprite('mm-case' + v, v === 1 ? 250 : 500, 260, 0, 0, g => {
  const w = v === 1 ? 240 : 490;
  R(g, 7, 9, w, 244, 'rgba(6,6,30,.45)', 12); R(g, 0, 0, w, 244, '#c09458', 12); R(g, 4, 3, w - 8, 4, '#ffe4a8', 2);
  R(g, 10, 10, w - 20, 196, lin(g, 0, 10, 0, 206, ['#7a4a58', '#b87c58', '#8a5650']), 6);
  [w * .28, w * .72].forEach(x => { F(g, poly([[x - 14, 12], [x + 14, 12], [x + 70, 204], [x - 70, 204]]), 'rgba(255,224,150,.17)'); R(g, x - 16, 10, 32, 7, '#fff0c0', 3); });
  F(g, blob([[14, 204], [w * .2, 172], [w * .45, 188], [w * .7, 170], [w - 14, 186], [w - 14, 206], [14, 206]], .5), '#d8a468');
  for (let i = 0; i < w / 9; i++) R(g, 16 + hash(i + v) * (w - 36), 186 + hash(i * 3 + v) * 18, 3, 2, i % 2 ? '#f4d090' : '#96605c');
  if (v === 0) { // Bizans teknesi: kaburgalar
    for (let i = 0; i < 11; i++) { const x = 66 + i * 34, h = 46 + Math.sin(i / 10 * Math.PI) * 50; S(g, new Path2D(`M${x - 16} ${170 - h * .7} Q${x - 10} 184 ${x + 4} 182 Q${x + 18} 180 ${x + 24} ${170 - h}`), '#5a3048', 9); S(g, new Path2D(`M${x - 16} ${170 - h * .7} Q${x - 10} 182 ${x + 4} 180`), '#a86a58', 3); }
    S(g, new Path2D('M30 100 Q90 196 250 190 Q380 186 452 84'), '#6c3a4c', 13); S(g, new Path2D('M30 97 Q90 192 250 186 Q380 182 452 81'), '#c08460', 4);
    limb(g, [[242, 180], [246, 46]], 8, '#6c3a4c', '#6c3a4c', 0); L(g, [[206, 62], [290, 56]], '#6c3a4c', 6);
    amphora(g, 116, 196, .8, -.5); amphora(g, 396, 198, .9, .3); amphora(g, 440, 196, .62);
    [[180, 196], [320, 194]].forEach(([x, y]) => { F(g, oval(x, y, 9, 5), '#f0c860'); F(g, oval(x + 7, y + 3, 8, 4.5), '#d8a440'); });
  } else if (v === 1) { // kedi heykeli
    R(g, 76, 150, 88, 54, '#d8d0e8', 5); R(g, 70, 144, 100, 12, '#f4eefc', 4); R(g, 144, 156, 20, 48, 'rgba(60,40,110,.25)');
    const st = '#4ea89c', hi = '#9ae8d0', dk = '#2c6c74';
    limb(g, [[140, 138], [166, 130], [156, 102]], 10, st, dk, 2.5);
    F(g, blob([[94, 146], [98, 106], [112, 84], [132, 90], [146, 116], [148, 144]], .7), st);
    F(g, poly([[94, 62], [95, 32], [112, 52]]), st); F(g, poly([[126, 52], [144, 30], [144, 62]]), st); F(g, oval(119, 68, 27, 24), st);
    S(g, new Path2D('M101 56 Q110 46 124 46'), hi, 4); S(g, new Path2D('M104 140 Q104 112 112 98'), hi, 4);
    [108, 130].forEach(x => { F(g, oval(x, 68, 6, 4.4), '#ffd860'); R(g, x - 1, 64, 2.2, 8, '#24304c'); });
    F(g, poly([[115, 76], [123, 76], [119, 81]]), dk); [-1, 1].forEach(d => [78, 84].forEach(y => L(g, [[119 + d * 10, 80], [119 + d * 32, y]], hi, 1.2)));
    R(g, 101, 90, 36, 6, '#f0c050', 3); F(g, oval(119, 99, 5), '#ffe080');
  } else { // mozaik + küpler
    for (let x = 90; x < 400; x += 11) for (let y = 34; y < 150; y += 11) {
      const fish = ((x - 232) / 100) ** 2 + ((y - 92) / 40) ** 2 < 1 || (x > 320 && x < 372 && Math.abs(y - 92) < (x - 316) * .8);
      const eye = Math.hypot(x - 170, y - 82) < 9;
      R(g, x, y, 10, 10, eye ? '#24304c' : fish ? ['#3fb8b0', '#5cd0c0', '#2c8c9c'][(x + y) % 3] : ['#e8d0a8', '#d8b890', '#f4e0bc'][(x * 7 + y) % 3], 2);
    }
    label(g, '?', 122, 94, 30, '#7a3c50', 'center', '#7a3c50', 0);
    amphora(g, 50, 196, 1.25); amphora(g, 448, 198, 1.1, -.15); amphora(g, 414, 202, .7, .9); amphora(g, 80, 202, .7, -1.2);
  }
  // cam ve etiket
  F(g, poly([[40, 10], [90, 10], [20, 206], [10, 206], [10, 90]]), 'rgba(220,240,255,.12)'); L(g, [[w - 80, 16], [w - 130, 150]], 'rgba(255,255,255,.3)', 5);
  S(g, rr(10, 10, w - 20, 196, 6), '#6c4450', 3);
  const txt = ['TEKNE No.7 · O DA GEÇ KALDI', 'KEDİ · MS 600', 'MOZAİK: İLK KPI GRAFİĞİ'][v];
  R(g, w / 2 - (v === 1 ? 70 : 130), 214, v === 1 ? 140 : 260, 22, '#2c2450', 5); label(g, txt, w / 2, 225, 11.5, '#ffe4a8', 'center', '#2c2450', 0);
});

const jarsS = () => sprite('mm-jars', 330, 250, 10, 244, g => { // kazıdan yeni çıkanlar
  F(g, oval(150, -1, 160, 6), 'rgba(6,6,30,.4)');
  R(g, 0, -46, 96, 46, '#8a6448', 5); R(g, 4, -42, 88, 5, '#c09468', 2); label(g, 'KIRILIR', 48, -22, 13, '#3a2448', 'center', '#3a2448', 0);
  amphora(g, 30, -50, .9, -.12); amphora(g, 68, -48, .72, .14); amphora(g, 128, -4, 1.5); amphora(g, 176, -4, 1.1, .2);
  R(g, 196, -168, 112, 76, '#e8d0a0', 6); R(g, 202, -162, 100, 64, '#2c2450', 4); label(g, 'KAZI SÜRÜYOR', 252, -144, 11, '#ffe4a8', 'center', '#2c2450', 0); label(g, 'tahmini bitiş:', 252, -126, 9.5, '#c8f0e8', 'center', '#2c2450', 0); label(g, 'MS 2600', 252, -109, 13, '#ffd27a', 'center', '#2c2450', 0);
  [210, 292].forEach(x => R(g, x, -92, 6, 92, '#8a6448'));
});

/* ================= Tavan, lamba, sınır ayağı ================= */
const ceilS = () => sprite('mm-ceil', 240, 134, 0, 0, g => {
  R(g, 0, 0, 240, 128, lin(g, 0, 0, 0, 128, ['#070d28', '#0f2048', '#1a3a62']));
  for (let x = 0; x < 240; x += 80) { R(g, x, 0, 12, 112, '#14284e'); R(g, x, 0, 3, 112, '#2c5074'); }
  R(g, 0, 46, 240, 13, '#1f4668'); R(g, 0, 48, 240, 3, '#4c90a0'); R(g, 0, 68, 240, 7, '#3a2a60'); R(g, 0, 68, 240, 2, '#7c5ca0');
  for (let x = 30; x < 240; x += 80) R(g, x, 40, 9, 40, '#2c5678', 2);
  R(g, 0, 108, 240, 16, '#24507a'); R(g, 0, 108, 240, 3, '#6cb4c4'); R(g, 0, 124, 240, 4, '#0a1638'); R(g, 0, 128, 240, 6, 'rgba(6,12,40,.35)');
  for (let x = 12; x < 240; x += 30) F(g, oval(x, 117, 2.4), '#0e2448');
});
const coneS = c => sprite('mm-cone' + c, 200, 260, 100, 0, g => {
  F(g, poly([[-20, 0], [20, 0], [96, 256], [-96, 256]]), lin(g, 0, 0, 0, 250, [c + '70', c + '26', c + '00']));
}, .35);
const bulkS = () => sprite('mm-bulk', 120, 440, 60, 0, g => {
  R(g, -40, 0, 80, 432, '#1a3760'); R(g, -40, 0, 12, 432, '#4f94a8'); R(g, -28, 0, 8, 432, '#2c5c7c'); R(g, 26, 0, 14, 432, '#0e2044'); R(g, 40, 0, 10, 432, 'rgba(4,10,36,.35)'); R(g, -48, 0, 8, 432, 'rgba(4,10,36,.2)');
  R(g, -48, 96, 96, 34, '#24507a', 8); R(g, -46, 99, 92, 4, '#8cd4d8', 2);
  for (let y = 154; y < 400; y += 62) { [-14, 14].forEach(x => { F(g, oval(x, y, 5), '#0c1c40'); F(g, oval(x - 1.4, y - 1.4, 2), '#7cc8d0'); }); }
  R(g, -40, 380, 80, 52, '#122850'); for (let i = 0; i < 5; i++) F(g, poly([[-40, 392 + i * 22], [40, 366 + i * 22], [40, 376 + i * 22], [-40, 402 + i * 22]]), 'rgba(232,184,80,.55)'); R(g, -48, 428, 96, 8, '#0c1a3c', 3);
});
const plateS = n => sprite('mm-plate' + n, 130, 30, 65, 15, g => {
  R(g, -58, -12, 116, 24, '#e4f4f2', 5); R(g, -55, -9, 110, 18, '#15315e', 3); label(g, NAMES[n], 0, 0, 11.5, '#eafffc', 'center', '#15315e', 0);
});
const screenS = f => sprite('mm-screen' + f, 130, 84, 0, 0, g => {
  R(g, 0, 0, 124, 78, '#0a0414', 8); R(g, 5, 5, 114, 68, f === 2 ? '#fff0f0' : '#4a0418', 4);
  const c = f === 2 ? '#a00828' : '#ff2448';
  if (f === 1) { label(g, 'MESAİ', 62, 28, 21, c, 'center', c, 0); label(g, 'BİTMEDİ', 62, 54, 19, '#ffb0b8', 'center', c, 0); }
  else { [38, 86].forEach((x, i) => { F(g, poly([[x - 16, 20 + i * 10], [x + 16, 30 - i * 10], [x, 40]]), c); F(g, oval(x, 33, 4), f ? '#fff' : '#ffd0d8'); }); L(g, [[36, 62], [46, 54], [56, 62], [66, 54], [76, 62], [88, 54]], c, 4); }
  for (let y = 8; y < 70; y += 6) R(g, 5, y, 114, 1.4, 'rgba(0,0,0,.35)');
});

/* ================= Zemin ================= */
const floorS = () => sprite('mm-floor', FLOOR_W + 2, 118, 0, 10, g => {
  // yürüme bandı 432..470 (yerel 0..38)
  R(g, 0, 0, FLOOR_W + 2, 40, lin(g, 0, 0, 0, 40, ['#4c7c98', '#76aab8', '#8cc0c4']));
  R(g, 0, -3, FLOOR_W + 2, 5, '#b8ecea'); R(g, 0, 2, FLOOR_W + 2, 4, 'rgba(10,24,64,.35)');
  for (let x = 0; x < FLOOR_W; x += 80) { L(g, [[x + 12, 4], [x, 38]], 'rgba(14,36,84,.45)', 2); L(g, [[x + 14, 5], [x + 2, 38]], 'rgba(200,250,245,.4)', 1.2); }
  for (let i = 0; i < 60; i++) R(g, hash(i) * FLOOR_W, 6 + hash(i + 70) * 30, 2 + hash(i + 3) * 3, 1.4, i % 2 ? 'rgba(225,255,250,.45)' : 'rgba(16,30,80,.3)');
  // sarı hissedilebilir şerit
  R(g, 0, 20, FLOOR_W + 2, 11, '#d8a848'); R(g, 0, 20, FLOOR_W + 2, 2, '#ffe4a0'); R(g, 0, 31, FLOOR_W + 2, 3, 'rgba(10,24,64,.35)');
  for (let x = 4; x < FLOOR_W; x += 16) { R(g, x, 23, 10, 2.4, '#a8743c', 1); R(g, x, 26.5, 10, 1.6, '#ffdc90', 1); }
  // peron kenarı y=470
  R(g, 0, 36, FLOOR_W + 2, 5, '#f0fcf8'); R(g, 0, 41, FLOOR_W + 2, 13, '#3a6488'); R(g, 0, 54, FLOOR_W + 2, 3, '#0c1838');
  for (let x = 6; x < FLOOR_W; x += 40) R(g, x, 44, 24, 6, '#27486e', 2);
  // hat yatağı
  R(g, 0, 57, FLOOR_W + 2, 53, lin(g, 0, 57, 0, 108, ['#0c1434', '#1c2450', '#141a40']));
  for (let i = 0; i < 130; i++) { const k = hash(i + 200); F(g, oval(hash(i) * FLOOR_W, 62 + hash(i + 90) * 44, 2 + k * 3, 1.6 + k * 1.6), ['#3a3c70', '#4c4a80', '#2c305c', '#5c5890'][i % 4]); }
  for (let x = 8; x < FLOOR_W; x += 40) { F(g, poly([[x + 6, 68], [x + 24, 68], [x + 16, 108], [x - 6, 108]]), '#38305c'); R(g, x + 6, 68, 18, 2.4, '#6c5c8c'); }
  [[70, 5], [96, 7]].forEach(([y, h]) => { R(g, 0, y, FLOOR_W + 2, h, '#54749c'); R(g, 0, y, FLOOR_W + 2, 2, '#d8f4fc'); R(g, 0, y + h, FLOOR_W + 2, 3, '#0a1030'); for (let x = 14; x < FLOOR_W; x += 40) R(g, x, y + h - 1, 8, 3, '#8ca8c0'); });
});

/* ================= Çizim ================= */
export function bakeBack() {
  floorS(); ceilS(); tiles(); mapS(); escS(); signS(); benchS(); vendS(); roundelS(); column(); ringS(); archS(); frameS(); bulkS(); coneS('#ffc060'); coneS('#a0fff0');
}

/** Parça içinde tekrar eden modül */
function repeat(sx, step, a, b, pad, fn) { for (let i = Math.floor((a - sx - pad) / step); sx + i * step < b; i++) fn(sx + i * step, i); }

const TOP = { station: 128, tunnel: 92, glass: 104, yard: 104, dig: 112 };
const SEG = {
  station(g, sx, s, a, b, t, W, lit) {
    repeat(sx, 240, a, b, 240, x => put(g, tiles(), x, 120));
    R(g, a, 128, b - a, 292, 'rgba(20,44,100,.13)');
    const vis = (x, w) => x < b && x + w > a;
    // her 760 birimde bir farklı köşe
    const items = [[60, 'poster', 0], [200, 'map'], [640, 'esc'], [1010, 'vend'], [1110, 'round'], [1390, 'poster', 1], [1520, 'map'], [1940, 'vend'], [2040, 'poster', 2]];
    for (const [u, k, v] of items) {
      const x = sx + u; if (!vis(x, 400)) continue;
      if (k === 'map') { put(g, mapS(), x, 206); glow(g, x + 196, 290, 150, TURQ, .12 * lit + .1); }
      else if (k === 'esc') escalator(g, x, 432, t);
      else if (k === 'poster') put(g, posterS(v), x, 222);
      else if (k === 'vend') { put(g, vendS(), x + 10, 432); glow(g, x + 30, 358, 70, '#a0fff0', .22); }
      else put(g, roundelS(), x, 214);
    }
    for (const u of [230, 1140, 1560]) if (vis(sx + u, 200)) put(g, benchS(), sx + u + 10, 434);
    for (const u of [500, 1330, 2210]) { const x = sx + u; if (vis(x - 140, 280)) { put(g, signS(), x, 122); glow(g, x, 179, 90, AMBER, .14 + Math.sin(t * 3) * .03); } }
    for (const u of [930, 1830]) if (vis(sx + u, 90)) put(g, column(), sx + u, 80);
    R(g, a, 128, b - a, 14, 'rgba(8,18,56,.45)');
    repeat(sx, 230, a, b, 180, x => { R(g, x + 30, 128, 140, 13, '#24507a', 5); R(g, x + 36, 134, 128, 6, lit > .5 ? '#eafffa' : '#38587c', 3); if (lit > 0) glow(g, x + 100, 141, 90, '#b8fff4', .42 * lit); });
  },
  tunnel(g, sx, s, a, b, t, W, lit) {
    repeat(sx, RING_W, a, b, RING_W, (x, i) => { put(g, ringS(), x, 92); });
    repeat(sx, RING_W * 2, a, b, RING_W * 2, x => put(g, archS(), x, 92));
    repeat(sx, RING_W, a, b, RING_W, (x, i) => {
      const n = Math.abs(i + Math.floor(s.at / 137));
      if (n % 2 === 0) put(g, nicheS(n / 2 % 3), x + 66, 222);
      const fl = lit * (hash(n * 7) > .7 && Math.sin(t * 19 + n) > .6 ? .3 : 1);
      if (fl > 0) { put(g, coneS('#ffc060'), x + 174, 220, 0, 1, .86, .8 * fl); R(g, x + 153, 209, 42, 10, '#fff0c0', 5); glow(g, x + 174, 214, 52, AMBER, .75 * fl); }
    });
  },
  glass(g, sx, s, a, b, t, W, lit) {
    drawSea(g, sx, s.len, a, b, W, t);
    repeat(sx, PANE, a, b, PANE, x => { put(g, frameS(), x, 92); if (lit > 0) { glow(g, x + 180, 420, 60, TURQ, .3 * lit); R(g, x + 150, 418, 60, 4, lit > .5 ? '#b8fff4' : '#2c5c7c', 2); } });
  },
  yard(g, sx, s, a, b, t, W, lit) {
    repeat(sx, 240, a, b, 240, x => put(g, yardWall(), x, 92));
    const vis = (x0, x1) => sx + x0 < b && sx + x1 > a;
    for (const u of [330, 1400]) if (vis(u - 130, u + 130)) { put(g, cutterS(), sx + u, 286, t * .25 * (u > 900 ? -1 : 1)); R(g, sx + u - 100, 390, 200, 42, '#3c4c78', 6); R(g, sx + u - 100, 390, 200, 5, '#8ca4c8', 2); }
    for (const u of [600, 1640]) if (vis(u, u + 170)) put(g, boardS(), sx + u, 220);
    if (vis(780, 1090)) { put(g, rigS(), sx + 790, 434); if (Math.sin(t * 8) > 0) glow(g, sx + 869, 273, 40, AMBER, .8); if (hash(Math.floor(t * 12)) > .5) for (let i = 0; i < 5; i++) L(g, [[sx + 1090, 287], [sx + 1090 + hash(i + Math.floor(t * 20)) * 34 - 8, 280 + hash(i * 3 + Math.floor(t * 20)) * 36]], '#ffe8a0', 1.6); }
    for (const u of [90, 1120, 1600]) if (vis(u, u + 150)) put(g, barrelsS(), sx + u, 434);
    R(g, a, 142, b - a, 290, 'rgba(14,30,76,.24)'); // makineler geride dursun
    // tavan vinci
    const cx = sx + 1120 + Math.sin(t * .5) * 140;
    if (cx > a - 60 && cx < b + 60) { R(g, cx - 22, 126, 44, 16, '#e07c38', 4); L(g, [[cx, 140], [cx, 214]], '#c8dce8', 2.6); R(g, cx - 34, 214, 68, 12, '#e8b84c', 3); R(g, cx - 28, 226, 56, 30, '#4c6c94', 4); L(g, [[cx - 28, 226], [cx + 28, 256]], '#8cacc8', 3); }
    R(g, a, 134, b - a, 8, '#c8803c'); R(g, a, 134, b - a, 2, '#ffd090');
    repeat(sx, 420, a, b, 120, x => { R(g, x + 60, 158, 40, 12, '#14244c', 5); if (lit > 0) { put(g, coneS('#ffc060'), x + 80, 168, 0, 1, 1, .7 * lit); R(g, x + 64, 166, 32, 6, '#ffe8b0', 3); glow(g, x + 80, 170, 46, AMBER, .7 * lit); } });
  },
  dig(g, sx, s, a, b, t, W, lit) {
    repeat(sx, 240, a, b, 240, x => put(g, digWall(), x, 92));
    for (const [u, v] of [[90, 0], [650, 1], [960, 2]]) {
      const x = sx + u, w = v === 1 ? 250 : 500; if (x > b || x + w < a) continue;
      put(g, caseS(v), x, 166);
      glow(g, x + w * .5, 190, w * .42, '#ffd890', .2 + .12 * lit);
      if (v === 1) { const bl = mod(t + u, 3.4) < .14; if (bl) [108, 130].forEach(e => { R(g, x + e - 7, 229, 14, 9, '#4ea89c'); L(g, [[x + e - 6, 234], [x + e + 6, 234]], '#24304c', 2); }); }
    }
    if (sx + 1500 < b && sx + 1900 > a) put(g, jarsS(), sx + 1530, 434);
    R(g, a, 112, b - a, 318, 'rgba(24,22,70,.18)'); // vitrinler oyun katmanının gerisinde
    repeat(sx, 190, a, b, 60, x => { // kordon
      R(g, x + 20, 414, 7, 26, '#e8c060', 2); F(g, oval(x + 23.5, 413, 6), '#ffe4a0'); R(g, x + 15, 438, 17, 5, '#b88c48', 2);
      S(g, new Path2D(`M${x + 23} 417 Q${x + 118} ${441} ${x + 213} 417`), '#8a5ab0', 5);
    });
  }
};

export function drawBack(g, W, u, t, mood, dark) {
  const lit = dark > 0 ? clamp(1 - dark * 1.4 + (dark < .8 && Math.sin(t * 37) > .3 ? .5 : 0), 0, 1) : 1;
  const off = mod(u * WALL_P, total), borders = [];
  const cu = mod(u * WALL_P, 240); for (let x = -cu; x < W; x += 240) put(g, ceilS(), x, 0);
  for (let base = -off - total; base < W; base += total) for (const s of LIST) {
    const sx = base + s.at, a = Math.max(0, sx), b = Math.min(W, sx + s.len);
    if (sx > -80 && sx < W + 80) borders.push([sx, s.type]);
    if (b <= a) continue;
    g.save(); g.beginPath(); g.rect(a, TOP[s.type], b - a, 454 - TOP[s.type]); g.clip();
    R(g, a, TOP[s.type], b - a, 454 - TOP[s.type], '#173258');
    SEG[s.type](g, sx, s, a, b, t, W, lit);
    g.restore();
  }
  // duvar dibi
  R(g, 0, 420, W, 14, '#1c3e64'); R(g, 0, 420, W, 2.5, '#6cb4c4');
  for (const [x, type] of borders) {
    put(g, bulkS(), x, 0);
    put(g, plateS(type), x + 2, 113);
    const on = lit > .5; F(g, oval(x, 141, 7), on ? '#9affe0' : '#ff2448'); glow(g, x, 141, 24, on ? '#40ffd0' : '#ff2448', .6);
  }
  // boss modu: acil kırmızısı, koyu siyah, titreyen ekranlar
  if (mood > 0) {
    g.save(); g.globalAlpha = mood;
    g.globalCompositeOperation = 'multiply'; R(g, 0, 0, W, 454, '#8a1c3c'); g.globalCompositeOperation = 'source-over'; R(g, 0, 0, W, 454, 'rgba(14,0,10,.34)');
    const mu = u * WALL_P;
    for (let n = Math.floor(mu / 390); n * 390 - mu < W; n++) {
      const x = n * 390 - mu + 90, y = 168 + hash(n) * 80, f = Math.floor(t * 7 + n * 3) % 5;
      put(g, screenS(f < 2 ? 0 : f < 4 ? 1 : (Math.floor(t * 23 + n) % 3 ? 0 : 2)), x, y);
      glow(g, x + 62, y + 39, 96, '#ff1038', .35 + Math.sin(t * 11 + n) * .15);
    }
    for (let n = Math.floor(mu / 300); n * 300 - mu < W + 60; n++) { const x = n * 300 - mu, a = t * 6 + n; glow(g, x, 134, 40, '#ff1038', .9); put(g, coneS('#ffc060'), x, 134, Math.sin(a) * .9, .5, .7, .35); F(g, oval(x, 134, 8, 6), '#ff5068'); }
    g.restore();
  }
  // zemin
  const fu = mod(u, FLOOR_W); for (let x = -fu; x < W; x += FLOOR_W) put(g, floorS(), x, 432);
  // acil şeritleri
  const red = Math.max(dark, mood);
  if (red > 0) {
    g.save(); g.globalAlpha = clamp(red * 1.3, 0, 1);
    R(g, 0, 429, W, 3.5, '#ff3050'); R(g, 0, 469, W, 2.5, '#ff5870');
    for (let x = -mod(u, 90); x < W; x += 90) { glow(g, x, 431, 26, '#ff1038', .8); F(g, poly([[x - 8, 462], [x + 4, 466], [x - 8, 470]]), '#9affc0'); }
    g.restore();
  }
  // yukarıdan damlayan sular
  for (let i = 0; i < 4; i++) {
    const x = mod(hash(i + 60) * 1700 - u * .9, W + 200) - 60, k = mod(t * .7 + hash(i), 1);
    if (k < .72) { const y = 130 + (k / .72) ** 2 * 320; R(g, x, y, 2.4, 9, 'rgba(170,250,245,.75)', 1); }
    else { const q = (k - .72) / .28; S(g, oval(x, 450, 4 + q * 15, 1.5 + q * 3), `rgba(190,255,250,${(.8 * (1 - q)).toFixed(2)})`, 1.6); }
  }
}

/* ================= Ön plan ================= */
const hangS = () => sprite('mm-fhang', 320, 70, 0, 0, g => {
  S(g, new Path2D('M0 -6 Q80 70 170 8 T320 -6'), '#0a1234', 9); S(g, new Path2D('M20 -6 Q130 52 260 -6'), '#141c46', 6);
  R(g, 80, 26, 18, 12, '#0a1234', 3); R(g, 84, 38, 3, 12, '#0a1234'); F(g, oval(92, 34, 3), '#3ff2e0');
});
export function drawFront(g, W, u, t) {
  const a = u * 1.5;
  for (let n = Math.floor(a / 1500) - 1; n * 1500 - a < W + 80; n++) if (hash(n + 4) > .35) put(g, hangS(), n * 1500 + hash(n) * 900 - a, 0, 0, 1, 1, .92);
  // ray kenarında hızla geçen taş ve sinyal kutuları
  const q = u * 1.35;
  for (let n = Math.floor(q / 640) - 1; n * 640 - q < W + 90; n++) {
    const x = n * 640 + hash(n + 2) * 360 - q;
    if (hash(n + 15) > .5) { R(g, x, 516, 44, 30, '#0a1030', 6); R(g, x + 4, 519, 36, 3, '#2c4474'); F(g, oval(x + 12, 530, 3.4), Math.sin(t * 4 + n) > 0 ? '#40ffd0' : '#146c60'); }
    else F(g, blob([[x - 40, 545], [x - 16, 522], [x + 12, 530], [x + 30, 519], [x + 52, 545]], .5), '#0a1030');
  }
}

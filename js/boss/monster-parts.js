// Patron canavarı ortak parçaları: ofis eşyaları, dokunaç, boyun, alttan aydınlatılan insan yüzü.
import { PAL, zoomed, sprite, put, rr, oval, poly, blob, lin, cel, limb, glow, label, clamp, lerp, ease, hash, getRes } from '../gfx.js';
import { drawFace, DEFAULT_FACE } from './face.js';

// Patron canavarı: "orta kademe yönetim hiç insan olmadı". Form 1 hâlâ takım elbiseli, form 2 içinden çıkan uzaylı. Yüz face.js'ten gelir.
// Yerel koordinat: (0,0) göğüs merkezi, boss sola (oyuncuya) bakar. handL = ekranda soldaki zımba, handR = sağdaki kaşe.

export const TAU = Math.PI * 2, HEAD = .72, PIVOT = 110, SIZE = 1, HAND = 1;

export const CYAN = '#6ffcff', MAG = '#ff3db4', ACID = '#8dff6a', GOO = '#1b0a33';

export const SUIT = '#34409a', SUITD = '#232a6e', SUITL = '#5563c4';

export const MOOD = { idle: '#5dffb0', mail: '#ff4a5e', meeting: '#5aa8ff', wall: '#ffe27a', slam: '#ff8a2a', clock: '#ffc928', slime: '#c86aff', windup: '#b9ff6a', rage: '#ff3da8', hurt: '#ffffff', beaten: '#8d86b8', enter: '#5dffb0' };

/* ---------------- Duruş hesabı ---------------- */
export const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);

export const smooth = k => k * k * (3 - 2 * k);

export const EXPR = { idle: 'smug', laugh: 'shout' };

const HEADS = { alien: [-26, -170, 1.6, 2], cable2: [-30, -128, 1, 1], giant: [-60, -74, 2, 2] };
export function headPos(p) { const [x, y, ax, ay] = HEADS[p.v] || [-20, -166, 1, 1]; return { x: x + p.hx * ax + p.nx, y: y + p.hy * ay + p.ny }; }
// ellerin yeri: dev patronda dolap eller ana duruştan büyütülür
export function handPos(p) {
  return p.v === 'giant' ? { lx: -285 + (p.lx + 190) * 1.2, ly: 74 + (p.ly - 36), rx: 136 + (p.rx - 170) * 1.1, ry: 116 + (p.ry - 46) } : p;
}
export const clockPos = p => { const h = handPos(p); return { x: h.rx + 2, y: h.ry - (p.v === 'giant' ? 112 : 52) }; };

/* Büyük durağan katmanlar: aygıt çözünürlüğünde bir kez çizilip döndürmeden, piksele oturtularak kopyalanır (yeniden örneklemeden ~10 kat ucuz).
   base = { a: tuvalin birim başına pikseli, s: hazırlık çözünürlüğü }; base yoksa sıradan put. */
export function crisp(g, base, x, y, key, w, h, ox, oy, draw) {
  const s = sprite(key, w, h, ox, oy, draw, base ? base.s / getRes() : 1);
  if (!base) { put(g, s, x, y); return; }
  const at = g.getTransform().transformPoint({ x, y }), k = base.a / base.s, one = Math.abs(k - 1) < .004;
  g.save();
  if (one) g.setTransform(1, 0, 0, 1, Math.round(at.x - ox * base.s), Math.round(at.y - oy * base.s));
  else g.setTransform(k, 0, 0, k, at.x - ox * base.s * k, at.y - oy * base.s * k);
  g.drawImage(s.img, 0, 0); g.restore();
}

/** Büyük yumuşak parıltı, aygıt çözünürlüğünde hazır (her karede büyütülmez) */
export function halo(g, base, x, y, r, color, alpha) {
  if (!base) { glow(g, x, y, r, color, alpha); return; }
  g.save(); g.globalAlpha *= alpha; crisp(g, base, x, y, 'halo' + r + color, r * 2, r * 2, r, r, q => glow(q, 0, 0, r, color)); g.restore();
}

/* ---------------- Sabit parçalar (bir kez çizilir) ---------------- */
export const fillPath = (g, path, c) => { g.fillStyle = c; g.fill(path); };

export const stroke = (g, pts, w, c) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };

export const TORSO1 = [[-50, -86], [-94, -104], [-138, -84], [-148, -40], [-122, -6], [-90, -2], [-80, 34], [-72, 82], [-30, 96], [30, 96], [72, 82], [86, 30], [102, -4], [138, -14], [170, -56], [162, -112], [112, -132], [62, -100], [0, -76]];

export function note(g, x, y, a) {
  g.save(); g.translate(x, y); g.rotate(a); cel(g, rr(-18, -17, 36, 34, 2), { fill: '#ffe45c', shade: '#f2b81f', lw: 2.5, d: 5 });
  label(g, '18:00?', 0, -5, 10, PAL.ink, 'center', null, 0); label(g, 'YOK!', 0, 8, 12, PAL.redD, 'center', null, 0); g.restore();
}

export const torso = () => sprite('boss-torso', 370, 270, 180, 152, g => {
  const body = blob(TORSO1, .7);
  // dış ışık çizgisi: koyu gökyüzünde silüet ayrışır
  g.lineWidth = 11; g.strokeStyle = lin(g, 0, -130, 0, 100, [CYAN, '#7a7cff', MAG]); g.stroke(body);
  cel(g, body, { fill: SUIT, shade: SUITD, light: SUITL, lw: 4.5, d: 12 });
  g.save(); g.clip(body);
  g.globalAlpha = .38; for (let x = -165; x <= 165; x += 15) stroke(g, [[x, -100], [x * .72, 110]], 1.6, '#cfd6ff'); g.globalAlpha = 1;
  // omuz vatkası dikişleri
  g.setLineDash([5, 5]); stroke(g, [[-124, -12], [-112, -48], [-70, -76]], 2, '#aab4f5'); stroke(g, [[124, -12], [112, -48], [70, -76]], 2, '#aab4f5'); g.setLineDash([]);
  g.restore();
  // gömlek
  cel(g, poly([[-44, -84], [44, -84], [30, -34], [0, -16], [-30, -34]]), { fill: PAL.white, shade: '#cfc4ee', lw: 3, d: 7 });
  for (const s of [-1, 1]) cel(g, poly([[s * 40, -86], [s * 70, -72], [s * 58, -62], [s * 74, -52], [s * 52, -6], [s * 30, -34]]), { fill: '#4450ae', shade: SUITD, light: '#6a78d6', lw: 3.5, d: 6 });
  // göğüs cebi, kalemler ve yapışkan notlar
  [['#ff3d4a', 98, -62, .15], ['#14c8b8', 107, -64, .28], ['#ffc928', 115, -60, .4]].forEach(([c, x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); cel(g, rr(-3.5, -20, 7, 30, 3), { fill: c, lw: 2.2 }); g.restore(); });
  cel(g, rr(88, -52, 38, 26, 4), { fill: '#3f4aa6', shade: SUITD, lw: 3, d: 5 });
  note(g, -106, -44, -.18);
  // gerilen dikişler
  g.setLineDash([3, 6]); stroke(g, [[62, -96], [96, -76], [150, -70]], 2, CYAN); stroke(g, [[-80, 30], [-60, 50], [-66, 74]], 2, CYAN); g.setLineDash([]);
  // kemer ve toka
  cel(g, rr(-70, 66, 140, 17, 5), { fill: '#5a2b1c', shade: '#3a1810', light: '#8a4a30', lw: 3, d: 4 });
  cel(g, rr(-19, 62, 38, 25, 6), { fill: PAL.gold, shade: '#d07a00', light: PAL.goldL, lw: 3, d: 5 }); label(g, '₺', 0, 75, 18, PAL.ink, 'center', null, 0);
});

export const sticky = () => sprite('boss-sticky', 48, 46, 24, 23, g => note(g, 0, 0, 0));

// Fotokopi çenesi: üst kapak ve alt tepsi ayrı parçalar
export const jawTop = two => sprite('boss-jawT' + (two ? 2 : 1), 160, 66, 80, 34, g => {
  cel(g, rr(-66, -26, 132, 42, 12), { fill: '#e8e4fb', shade: '#a99bd8', light: '#ffffff', lw: 4, d: 8 });
  cel(g, rr(-58, -12, 46, 18, 4), { fill: two ? '#ff3da8' : '#2fe6a0', lw: 2.5 }); label(g, two ? 'ACİL!!' : 'KOPYA', -35, -2.5, 11, PAL.ink, 'center', null, 0);
  [['#ff3d4a', 6], ['#ffc928', 22], ['#3ed67a', 38]].forEach(([c, x]) => cel(g, oval(x, -3, 6), { fill: c, lw: 2.2 }));
  for (let x = 49; x <= 57; x += 4) stroke(g, [[x, -10], [x, 4]], 2, '#7a6fae');
  for (let i = 0; i < 8; i++) { const x = -60 + i * 15.2; cel(g, poly([[x, 14], [x + 14, 14], [x + 7, 26 + (i % 3 === (two ? 1 : 0) ? 6 : 0)]]), { fill: PAL.white, shade: '#c9c0ea', lw: 2.5, d: 3 }); }
});

export const jawBot = () => sprite('boss-jawB', 160, 70, 80, 30, g => {
  for (let i = 0; i < 7; i++) { const x = -52 + i * 15.2; cel(g, poly([[x, 0], [x + 14, 0], [x + 7, i % 3 === 1 ? -18 : -12]]), { fill: PAL.white, shade: '#c9c0ea', lw: 2.5, d: 3 }); }
  cel(g, poly([[-64, -2], [64, -2], [56, 24], [-56, 24]]), { fill: '#d3ccf4', shade: '#8f80c4', light: '#ffffff', lw: 4, d: 7 });
  cel(g, rr(-34, 7, 68, 9, 4), { fill: PAL.navyD, lw: 2 });
  cel(g, oval(50, 9, 4), { fill: '#ff8a2a', lw: 2 });
});

export const drawer = () => sprite('boss-drawer', 100, 40, 50, 20, g => {
  for (let i = 0; i < 4; i++) cel(g, rr(-28 + i * 12, -17 + (i % 2) * 3, 15, 14, 2), { fill: ['#ffc928', '#ff6fae', '#ffe9c7', '#3ed67a'][i], lw: 2 });
  cel(g, rr(-42, -10, 84, 25, 5), { fill: '#2fc4c0', shade: '#0b7f90', light: '#8ff3e4', lw: 3.5, d: 6 });
  cel(g, rr(10, -4, 24, 10, 2), { fill: PAL.cream, lw: 2 }); stroke(g, [[14, 1], [29, 1]], 2, '#8a6fb0');
  cel(g, rr(-28, -1, 26, 7, 3), { fill: '#e8e4fb', shade: '#a99bd8', lw: 2.2, d: 3 });
});

export const base = () => sprite('boss-base', 190, 84, 95, 24, g => {
  cel(g, rr(-17, -20, 34, 40, 8), { fill: '#8d86c8', shade: '#554c96', light: '#cfc9f4', lw: 4, d: 8 });
  cel(g, rr(-23, 4, 46, 12, 5), { fill: '#3a2a66', lw: 3 });
  for (const [x, y] of [[-70, 36], [70, 36], [-34, 46], [34, 46], [0, 30]]) {
    limb(g, [[0, 20], [x, y - 8]], 11, '#6c62ac', PAL.ink, 3.5);
    cel(g, oval(x, y + 3, 12, 11), { fill: '#463a7c', shade: '#2b1f55', light: '#8578c4', lw: 3.5, d: 5 }); fillPath(g, oval(x, y + 3, 4), '#cfc9f4');
  }
  cel(g, oval(0, 19, 22, 11), { fill: '#8d86c8', shade: '#554c96', light: '#cfc9f4', lw: 3.5, d: 5 });
});

export const collar = () => sprite('boss-collar', 130, 60, 65, 24, g => {
  for (const s of [-1, 1]) cel(g, poly([[s * 4, 2], [s * 42, -18], [s * 52, 2], [s * 26, 26]]), { fill: PAL.white, shade: '#cfc4ee', lw: 3.5, d: 5 });
  cel(g, poly([[-13, 0], [13, 0], [9, 20], [-9, 20]]), { fill: PAL.red, shade: PAL.redD, light: '#ff8a80', lw: 3.5, d: 5 });
});

// Zımba eli: menteşe (40,0) noktasında, ağız sola bakar
export const stapTop = () => sprite('boss-stapT', 150, 76, 100, 50, g => {
  for (let x = -54; x <= -6; x += 16) cel(g, poly([[x, 0], [x + 10, 0], [x + 5, 13]]), { fill: '#eef3ff', shade: '#9fb0d8', lw: 2.2, d: 2 });
  cel(g, blob([[44, 4], [44, -18], [16, -32], [-36, -28], [-66, -16], [-68, 2], [-20, 3]], .6), { fill: PAL.red, shade: PAL.redD, light: '#ff9a8a', lw: 4, d: 8 });
  stroke(g, [[-50, -20], [-22, -25]], 4, '#ffd9d2');
  cel(g, oval(-28, -13, 11, 10), { fill: PAL.yellow, lw: 3 }); fillPath(g, oval(-31, -12, 4, 6), PAL.ink);
  stroke(g, [[-44, -28], [-14, -19]], 6, PAL.ink);
});

export const stapBot = () => sprite('boss-stapB', 150, 54, 100, 18, g => {
  cel(g, rr(-68, 4, 116, 20, 9), { fill: '#d63050', shade: '#8f1140', light: '#ff7a80', lw: 4, d: 7 });
  cel(g, rr(-62, 1, 56, 8, 3), { fill: '#dfe7ff', shade: '#8e9cc8', lw: 2.5, d: 3 });
  cel(g, oval(40, 4, 10), { fill: '#c9d2f2', shade: '#7e8ab8', light: '#ffffff', lw: 3, d: 4 });
});

export const stamp = () => sprite('boss-stamp', 130, 130, 65, 62, g => {
  cel(g, oval(0, -40, 24, 19), { fill: '#d8813c', shade: '#97491f', light: '#ffc27a', lw: 4, d: 7 });
  cel(g, poly([[-12, -26], [12, -26], [18, 2], [-18, 2]]), { fill: '#b8622c', shade: '#7a3417', light: '#eaa05c', lw: 4, d: 6 });
  cel(g, rr(-46, -2, 92, 32, 9), { fill: '#5b4ab0', shade: '#362a78', light: '#8f80e0', lw: 4, d: 8 });
  cel(g, rr(-42, 30, 84, 12, 4), { fill: PAL.red, shade: PAL.redD, lw: 3.5, d: 4 });
  label(g, 'RET', 0, 14, 22, PAL.white);
  // sapı kavrayan kablo parmaklar
  for (const y of [-20, -10]) limb(g, [[-22, y - 2], [0, y + 5], [22, y - 2]], 6, '#463a7c', PAL.ink, 2.5);
});

export const monitor = () => sprite('boss-monitor', 60, 52, 30, 24, g => {
  cel(g, rr(-23, -18, 46, 34, 7), { fill: '#d3ccf4', shade: '#8f80c4', light: '#ffffff', lw: 3.5, d: 5 });
  cel(g, rr(-17, -13, 34, 23, 3), { fill: PAL.navyD, lw: 2 });
  cel(g, rr(-8, 16, 16, 7, 2), { fill: '#8f80c4', lw: 2.5 });
});

export const sheet = () => sprite('boss-sheet', 34, 40, 17, 20, g => {
  cel(g, poly([[-12, -16], [6, -16], [13, -9], [12, 16], [-13, 15]]), { fill: PAL.white, shade: '#cbbdf0', lw: 2.5, d: 5 });
  for (let y = -8; y <= 8; y += 5.5) stroke(g, [[-7, y], [y > 5 ? 0 : 7, y]], 1.8, '#7f90d8');
});

export const mug = () => sprite('boss-mug', 56, 50, 28, 26, g => {
  limb(g, [[12, -6], [24, 0], [12, 8]], 5, PAL.teal, PAL.ink, 2.5);
  cel(g, rr(-15, -14, 30, 32, 6), { fill: PAL.teal, shade: PAL.tealD, light: '#8ff3e4', lw: 3.5, d: 6 });
  cel(g, oval(0, -13, 14, 4.5), { fill: '#6b3420', lw: 2.5 }); label(g, '#1', 0, 4, 13, PAL.white);
});

export const cactus = () => sprite('boss-cactus', 50, 66, 25, 46, g => {
  limb(g, [[0, 2], [0, -24]], 13, PAL.green, PAL.ink, 3); limb(g, [[-2, -8], [-13, -10], [-13, -20]], 7, PAL.green, PAL.ink, 3); limb(g, [[2, -13], [12, -15], [12, -23]], 7, PAL.green, PAL.ink, 3);
  cel(g, oval(1, -33, 5, 5), { fill: PAL.pink, lw: 2 });
  cel(g, poly([[-14, 0], [14, 0], [10, 17], [-10, 17]]), { fill: PAL.orange, shade: '#cc5418', light: '#ffc27a', lw: 3, d: 5 });
  // korkmuş gözler, büzülmüş ağız, ter damlası
  for (const s of [-1, 1]) { fillPath(g, oval(s * 5, -20, 4.6, 5.4), PAL.white); fillPath(g, oval(s * 5 - 2, -19, 2, 2.4), PAL.ink); stroke(g, [[s * 9, -26], [s * 3, -29]], 1.8, PAL.ink); }
  stroke(g, [[-5, -9], [-2, -11], [1, -9], [4, -11]], 1.8, PAL.ink); cel(g, blob([[11, -40], [15, -32], [11, -29], [8, -33]], .5), { fill: CYAN, lw: 1.6 });
});

/* ---------------- Hareketli parçalar ---------------- */
// Kıvrılan kablo kol: kalın hortum + sarmal telefon kordonu + mavi ağ kablosu
export function arm(g, x0, y0, x1, y1, bend, t, ph) {
  const side = Math.sign(x0), mx = (x0 + x1) / 2 + side * 30 + Math.sin(t * 2.6 + ph) * 7, my = (y0 + y1) / 2 + bend + Math.cos(t * 2.2 + ph) * 9;
  const bz = u => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * y1];
  limb(g, [[x0, y0 + 10], [mx + 6, my + 30 + Math.sin(t * 5 + ph) * 7], [x1, y1 + 8]], 6, PAL.blue, PAL.ink, 2.5);
  limb(g, [[x0, y0], [mx, my], [x1, y1]], 24, '#5a48a8', PAL.ink, 4);
  g.beginPath();
  for (let i = 0; i <= 56; i++) {
    const u = i / 56, [x, y] = bz(u), [ax, ay] = bz(Math.max(0, u - .02)), [cx, cy] = bz(Math.min(1, u + .02)), d = Math.hypot(cx - ax, cy - ay) || 1;
    const o = Math.sin(u * 56) * 14;
    g[i ? 'lineTo' : 'moveTo'](x - (cy - ay) / d * o, y + (cx - ax) / d * o);
  }
  g.lineWidth = 8; g.strokeStyle = PAL.ink; g.stroke(); g.lineWidth = 3.6; g.strokeStyle = '#ffd34d'; g.stroke();
}

export function icon(g, kind, t) {
  if (kind === 'mail') put(g, mailSprite(), 0, 0, Math.sin(t * 20) * .12, .9);
  else if (kind === 'clock') put(g, clockSprite(), 0, 0, Math.sin(t * 34) * .2, .72);
  else put(g, inviteSprite(0), 0, 0, Math.sin(t * 9) * .08, .9);
}

// Sıkışan kâğıt dil (kravat alnındayken)
function paperTongue(g, x, y, len, w) {
  const q = new Path2D();
  q.moveTo(x - 16, y); q.quadraticCurveTo(x - 20 + w, y + len * .7, x - 34 + w * 2, y + len + 14); q.lineTo(x - 22 + w * 2, y + len + 6); q.lineTo(x - 12 + w * 2, y + len + 18); q.lineTo(x + w * 2, y + len + 8); q.lineTo(x + 12 + w * 2, y + len + 20); q.quadraticCurveTo(x + 22 + w, y + len * .5, x + 20, y); q.closePath();
  g.fillStyle = PAL.white; g.fill(q); g.lineWidth = 3.5; g.strokeStyle = PAL.ink; g.stroke(q);
  g.beginPath(); for (let i = 1; i < 4; i++) { g.moveTo(x - 12 + w * i * .4, y + i * len * .27); g.lineTo(x + 10 + w * i * .4, y + i * len * .27 + 2); } g.lineWidth = 2; g.strokeStyle = '#7f90d8'; g.stroke();
}

// Fotokopi ağzı: içi parlar, tarama ışığı gezer, kravat dil gibi sarkar
export function maw(g, p) {
  const top = -10 - p.jaw * 6, bot = 32 + p.jaw * 26, h = bot - top;
  g.fillStyle = PAL.ink; g.fill(rr(-60, top, 120, h + 4, 8));
  g.fillStyle = p.mood; g.globalAlpha = .3 + p.charge * .35; g.fill(rr(-54, top + 4, 108, h - 4, 6)); g.globalAlpha = 1;
  glow(g, 0, (top + bot) / 2 + 4, 66 + p.charge * 36, p.mood, p.name === 'beaten' ? .35 : 1);
  glow(g, 0, (top + bot) / 2 + 4, 30, '#ffffff', p.name === 'beaten' ? .15 : .55);
  const sy = top + 14 + (Math.sin(p.t * (p.two ? 6 : 3.4)) * .5 + .5) * Math.max(0, h - 24);
  g.fillStyle = '#ffffffcc'; g.fillRect(-52, sy, 104, 3);
  // dil: kravat
  const len = 26 + p.jaw * 30, w = Math.sin(p.t * 6.5) * (4 + p.jaw * 5), x = -12, y = bot - 8;
  if (p.v === 'alien' || p.v === 'giant' || p.v === 'cable2') mawEyes(g, p, p.look, top, bot);
  if (p.name === 'slime' && p.charge > 0) for (let i = 0; i < 5; i++) {
    // ağızda kabaran toner baloncukları
    const x = -34 + i * 17, y = (top + bot) / 2 + 14 + Math.sin(p.t * 13 + i * 2) * 5, rad = p.charge * (9 + hash(i) * 8);
    g.fillStyle = GOO; g.fill(oval(x, y, rad)); g.fillStyle = '#e6c8ff'; g.fill(oval(x - rad * .35, y - rad * .35, rad * .2));
  }
  if (p.icon) { g.save(); g.translate(8, (top + bot) / 2 + 5); const s = .5 + p.charge * .6; g.scale(s, s); icon(g, p.icon, p.t); g.restore(); }
  put(g, jawBot(), 0, bot);
  if (p.noTie) { paperTongue(g, x, y, len, w); put(g, jawTop(p.two), 0, top - 12, Math.sin(p.t * 2.3) * .012); drool(g, p, top + 14, bot); return; }
  const tie = new Path2D();
  tie.moveTo(x - 13, y); tie.bezierCurveTo(x - 14, y + len * .5, x - 34 + w, y + len * .6, x - 26 + w * 1.6, y + len);
  tie.lineTo(x - 12 + w * 1.6, y + len + 17); tie.lineTo(x + 2 + w * 1.6, y + len - 2);
  tie.bezierCurveTo(x + w, y + len * .6, x + 15, y + len * .4, x + 13, y); tie.closePath();
  g.fillStyle = PAL.red; g.fill(tie); g.lineWidth = 4; g.strokeStyle = PAL.ink; g.stroke(tie);
  g.beginPath(); g.moveTo(x, y + 4); g.quadraticCurveTo(x - 1 + w * .4, y + len * .6, x - 12 + w * 1.5, y + len + 6); g.lineWidth = 3.5; g.strokeStyle = PAL.redD; g.stroke();
  put(g, jawTop(p.two), 0, top - 12, p.name === 'beaten' ? .09 : Math.sin(p.t * 2.3) * .012);
  drool(g, p, top + 14, bot);
}

// Parıltının içinde kırpışan fazladan gözler
export function mawEyes(g, p, look, top, bot) {
  if (p.name === 'beaten' || bot - top < 30) return;
  const lx = (look?.x ?? -1) * 2.4, ly = (look?.y ?? 0) * 2, mid = (top + bot) / 2 + 4;
  [[-38, -6, 7], [-18, 7, 5], [-4, -8, 4], [14, 5, 8], [34, -7, 5.5], [44, 8, 4], [-46, 10, 3.5]].forEach(([x, y, r], i) => {
    if (i > 4 && !p.two && p.strain < .3) return;
    const open = (p.t * .9 + hash(i) * 5) % (2 + hash(i + 2) * 2) < .14 ? .12 : 1, yy = mid + y * clamp((bot - top) / 56, .7, 1.2);
    g.fillStyle = GOO; g.fill(oval(x, yy, r + 2.5, (r + 2.5) * open + 1)); g.fillStyle = i % 3 ? '#eaffc0' : '#ffe0f4'; g.fill(oval(x, yy, r, r * open));
    if (open > .5) { g.fillStyle = GOO; g.fill(oval(x + lx * r / 7, yy + ly * r / 7, r * .28, r * .72)); }
  });
}

export function drool(g, p, y0, y1) {
  for (let i = 0; i < 3; i++) {
    const u = (p.t * (.45 + i * .12) + hash(i + 4)) % 1, x = [-50, 38, 52][i], len = 10 + u * u * (y1 - y0 + 34), sway = Math.sin(p.t * 3 + i * 2) * 4 * u;
    g.beginPath(); g.moveTo(x - 5, y0); g.quadraticCurveTo(x - 1, y0 + len * .4, x + sway - 1.2, y0 + len); g.lineTo(x + sway + 1.2, y0 + len); g.quadraticCurveTo(x + 1, y0 + len * .4, x + 5, y0);
    g.fillStyle = GOO; g.fill(); g.fill(oval(x + sway, y0 + len + 3, 3 + u * 2.5, 4 + u * 3)); g.fillStyle = MAG; g.fill(oval(x + sway - 1.4, y0 + len + 2, 1.3, 2));
  }
}

export const bitejaw = up => sprite('boss-bite' + up, 70, 48, 50, up ? 34 : 14, g => {
  const d = up ? 1 : -1;
  for (let x = -40; x < -4; x += 9) cel(g, poly([[x, -d], [x + 8, -d], [x + 3, d * 11]]), { fill: '#f4fff0', shade: '#a8d8b0', lw: 1.6, d: 2 });
  cel(g, blob([[16, 2 * d], [10, -16 * d], [-16, -20 * d], [-44, -8 * d], [-42, -d], [-6, -d]], .55), { fill: '#b03a92', shade: '#6a1a68', light: '#ff8ad8', lw: 3, d: 5 });
  if (up) { fillPath(g, oval(-6, -10, 4.5), ACID); fillPath(g, oval(-7, -10, 1.4, 3.6), GOO); }
});

// İkinci çene: ağızdan boğumlu bir sapla fırlar
export function innerJaw(g, p) {
  const e = p.bite; if (e < .03) return;
  const x1 = -26 - e * 118, y1 = 14 + Math.sin(p.t * 19) * 5 * e, snap = .15 + Math.abs(Math.sin(p.t * 15)) * .5;
  for (let i = 0; i <= 6; i++) { const u = i / 6, x = lerp(4, x1 + 10, u), y = lerp(14, y1, u) + Math.sin(u * Math.PI) * 12 * e; g.fillStyle = GOO; g.fill(oval(x, y, 13 - u * 3)); g.fillStyle = i % 2 ? '#b03a92' : '#7c2a88'; g.fill(oval(x, y, 10 - u * 3)); g.fillStyle = '#ff9ade'; g.fill(oval(x - 2, y - 4 + u, 3, 2)); }
  put(g, bitejaw(1), x1, y1 - 2, snap); put(g, bitejaw(0), x1, y1 + 2, -snap);
}

export function steam(g, x, y, t, n, size) {
  g.fillStyle = '#fff6ff';
  for (let i = 0; i < n; i++) {
    const u = (t * .9 + i / n) % 1; g.globalAlpha = (1 - u) * .7;
    g.beginPath(); g.arc(x + Math.sin(u * 7 + i) * 8, y - u * 58, size * (.35 + u * .85), 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}

/* ---------------- Uzaylı parçalar ---------------- */
// Koyu gökyüzünde kaybolmayan kenar: dışta ışık, içte mürekkep
export function hull(g, path, o, y0 = -100, y1 = 120) {
  g.lineWidth = 10; g.strokeStyle = lin(g, 0, y0, 0, y1, [CYAN, '#8a8cff', MAG]); g.stroke(path);
  cel(g, path, { lw: 4, d: 10, ...o });
}

// Klavye plakası
export function keys(g, x, y, a, cols, rows, tint) {
  g.save(); g.translate(x, y); g.rotate(a);
  const w = cols * 13 + 8, h = rows * 12 + 8;
  cel(g, rr(-w / 2, -h / 2, w, h, 7), { fill: tint, shade: GOO, light: '#a99cff', lw: 3, d: 6 });
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (hash(i * 7 + j * 3 + x) < .1) { fillPath(g, rr(-w / 2 + 5 + i * 13, -h / 2 + 5 + j * 12, 10, 9, 2), GOO); continue; }
    cel(g, rr(-w / 2 + 5 + i * 13, -h / 2 + 5 + j * 12, 10.5, 9.5, 2.5), { fill: '#d9d4f6', shade: '#7f74c0', lw: 1.4, d: 2.5 });
  }
  g.restore();
}

// Klasör kapağından kitin plaka
export function binder(g, pts, fill, shade, light, tag) {
  const q = blob(pts, .45); cel(g, q, { fill, shade, light, lw: 3.5, d: 9 });
  const cx = pts.reduce((a, v) => a + v[0], 0) / pts.length, cy = pts.reduce((a, v) => a + v[1], 0) / pts.length;
  if (tag) { cel(g, rr(cx - 17, cy - 7, 34, 14, 3), { fill: PAL.cream, lw: 1.6 }); label(g, tag, cx, cy + 1, 8.5, PAL.ink, 'center', null, 0); }
  for (const dy of [-16, 16]) { fillPath(g, oval(cx + (tag ? 24 : 0), cy + dy, 4.5), GOO); g.lineWidth = 1.8; g.strokeStyle = '#d5dcff'; g.stroke(oval(cx + (tag ? 24 : 0), cy + dy, 5.5)); }
  stroke(g, [[pts[0][0] + 5, pts[0][1] + 7], [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2 + 5]], 2.5, '#ffffffc0');
}

export const thorax = () => sprite('boss-thorax', 280, 250, 140, 120, g => {
  const body = blob([[0, -104], [56, -92], [112, -58], [106, 6], [78, 56], [62, 100], [0, 118], [-62, 100], [-78, 56], [-106, 6], [-112, -58], [-56, -92]], .65);
  hull(g, body, { fill: '#3a2378', shade: '#1f0f4c', light: '#8a6cf0' });
  g.save(); g.clip(body);
  for (let y = -84; y < 120; y += 15) stroke(g, [[-120, y], [0, y + 12], [120, y]], 3, '#1a0b40');
  g.restore();
  for (const s of [-1, 1]) {
    binder(g, [[s * 14, -96], [s * 104, -70], [s * 92, -34], [s * 34, -46]], s < 0 ? '#12a39a' : '#c0334f', s < 0 ? '#0a5f72' : '#7a1650', s < 0 ? '#8affea' : '#ff9a8a', s < 0 ? 'BÜTÇE' : 'İZİNLER');
    keys(g, s * 72, -18, s * -.42, 4, 2, '#4b3a9c');
    binder(g, [[s * 90, 2], [s * 100, 22], [s * 72, 62], [s * 58, 34]], '#8a2f9c', '#4a1668', '#e88aff');
  }
  keys(g, 0, 90, 0, 7, 2, '#53409e');
  // ıslak parlaklık
  for (const [x, y, a, w] of [[-60, -82, -.4, 16], [66, -76, .45, 10], [-88, -2, 1.2, 9], [30, 108, -.15, 14], [-34, -62, -.2, 6]]) fillPath(g, oval(x, y, w, 3, a), '#ffffffb8');
});

export const abdomen = i => sprite('boss-abd' + i, 180, 70, 90, 30, g => {
  const w = 74 - i * 17, q = blob([[-w, -16], [0, -22], [w, -16], [w * .7, 16], [0, 28], [-w * .7, 16]], .6);
  hull(g, q, { fill: ['#4a2c8c', '#5a2e90', '#6e2e8c'][i], shade: '#22104e', light: '#a47cff' }, -24, 28);
  keys(g, 0, 0, 0, 6 - i * 2, 1, '#3c2b86');
  for (const s of [-1, 1]) cel(g, poly([[s * (w - 8), -2], [s * (w + 16), 16], [s * (w - 14), 12]]), { fill: '#c9fbe0', shade: '#58a890', lw: 2.5, d: 3 });
  fillPath(g, oval(-w * .5, -12, 11, 2.6, -.2), '#ffffffb0');
});

// Yarılıp iki yana sarkan takım elbise (eski deri)
export function flapHalf(g) {
  const q = poly([[0, -92], [46, -104], [96, -80], [132, -34], [112, -30], [138, 20], [104, 12], [116, 72], [86, 50], [78, 118], [56, 74], [30, 104], [26, 50], [0, 60], [14, 0]]);
  hull(g, q, { fill: SUIT, shade: SUITD, light: SUITL }, -100, 110);
  g.save(); g.clip(q); g.globalAlpha = .4; for (let x = -10; x < 150; x += 13) stroke(g, [[x, -110], [x + 30, 130]], 1.5, '#cfd6ff'); g.restore();
  // içindeki astar
  cel(g, poly([[6, -74], [38, -52], [24, -28], [44, 6], [22, 16], [30, 46], [6, 48], [16, 0]]), { fill: '#d02a6c', shade: '#7c0f50', light: '#ff7ab0', lw: 2.5, d: 5 });
  g.setLineDash([4, 5]); stroke(g, [[52, -88], [100, -58], [104, -36]], 2, '#aab4f5'); g.setLineDash([]);
  for (const y of [-46, -22]) cel(g, oval(70 + y * .3, y + 30, 7), { fill: PAL.gold, shade: '#d07a00', lw: 2, d: 2 });
}

export const flaps = () => sprite('boss-flaps', 440, 290, 220, 145, g => {
  for (const s of [-1, 1]) { g.save(); g.translate(s * 66, -18); g.scale(s, 1); g.rotate(-.18); g.scale(1.08, 1.06); flapHalf(g); g.restore(); }
});

// Solungaç gibi açılan çekmece
export const gill = () => sprite('boss-gill', 120, 44, 24, 22, g => {
  const q = poly([[-16, -13], [66, -15], [84, -2], [70, 14], [-16, 13]]);
  hull(g, q, { fill: '#27b7bb', shade: '#0a6a84', light: '#9afff0', d: 6 }, -15, 15);
  cel(g, poly([[58, -13], [68, -13], [82, -2], [68, 12], [58, 12]]), { fill: '#168a9c', shade: '#0a4a6c', lw: 2, d: 3 });
  cel(g, rr(18, -6, 30, 12, 2), { fill: PAL.cream, lw: 1.6 }); stroke(g, [[23, -1], [42, -1]], 1.6, '#8a6fb0'); stroke(g, [[23, 3], [36, 3]], 1.6, '#8a6fb0');
  cel(g, rr(52, -5, 7, 11, 2.5), { fill: '#e8e4fb', shade: '#a99bd8', lw: 2 });
  for (let x = -8; x < 16; x += 6) stroke(g, [[x, -9], [x, 9]], 2.4, '#0a4a6c');
});

// Kol boğumu: 0'dan 126'ya uzanır
export const SEG = 126;

export const segm = v => sprite('boss-seg' + v, 164, 66, 18, 33, g => {
  const q = blob([[-6, -10], [30, -21], [88, -16], [SEG + 6, -8], [SEG + 6, 8], [88, 14], [30, 17], [-6, 9]], .5);
  hull(g, q, { fill: v ? '#c0334f' : '#5a3ab0', shade: v ? '#701446' : '#2c1870', light: v ? '#ff9a8a' : '#a98cff', d: 7 }, -20, 18);
  for (let x = 24; x < 110; x += 24) stroke(g, [[x, -17], [x + 9, 0], [x + 2, 14]], 2.4, GOO);
  for (let x = 34; x < 104; x += 22) cel(g, poly([[x, 13], [x + 13, 13], [x + 2, 27]]), { fill: '#e9fff0', shade: '#7ab898', lw: 2.2, d: 2 });
  fillPath(g, oval(44, -13, 17, 2.6, .05), '#ffffffb8');
  cel(g, oval(0, 0, 15), { fill: '#d9d4f6', shade: '#7f74c0', light: '#ffffff', lw: 3.5, d: 5 }); fillPath(g, oval(0, 0, 5), GOO);
});

// Fiş pençesi: +x yönüne bakar
export const plug = () => sprite('boss-plug', 80, 66, 24, 33, g => {
  for (const s of [-1, 1]) hull(g, poly([[12, s * 9], [34, s * 25], [50, s * 14], [38, s * 16], [28, s * 7]]), { fill: '#e9fff0', shade: '#6ab490', d: 3 }, -26, 26);
  hull(g, rr(-14, -14, 34, 28, 7), { fill: '#bfeaf6', shade: '#5f8cc0', light: '#ffffff', d: 7 }, -14, 14);
  for (let y = -8; y <= 8; y += 4) stroke(g, [[20, y], [29, y]], 2.4, PAL.gold);
  fillPath(g, rr(-8, -9, 12, 5, 2), '#ffffff'); fillPath(g, oval(6, 6, 3), ACID);
});

/** Sivrilen dokunaç: kök→uç, dalga kökten uca gecikmeli gider */
export function tentacle(g, x0, y0, cx, cy, x1, y1, w, t, ph, amp, fill = '#4c2f9a', claw = true) {
  const N = 13, pts = [], nrm = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, v = 1 - u, dx = 2 * v * (cx - x0) + 2 * u * (x1 - cx), dy = 2 * v * (cy - y0) + 2 * u * (y1 - cy), d = Math.hypot(dx, dy) || 1;
    const o = Math.sin(t * 3.1 + ph - u * 5.2) * amp * u, nx = -dy / d, ny = dx / d;
    pts.push([v * v * x0 + 2 * u * v * cx + u * u * x1 + nx * o, v * v * y0 + 2 * u * v * cy + u * u * y1 + ny * o]); nrm.push([nx, ny]);
  }
  const half = i => w / 2 * (1 - i / N * .68), path = new Path2D();
  for (let i = 0; i <= N; i++) path[i ? 'lineTo' : 'moveTo'](pts[i][0] + nrm[i][0] * half(i), pts[i][1] + nrm[i][1] * half(i));
  for (let i = N; i >= 0; i--) path.lineTo(pts[i][0] - nrm[i][0] * half(i), pts[i][1] - nrm[i][1] * half(i));
  path.closePath();
  g.lineWidth = 9; g.strokeStyle = ph % 2 > 1 ? MAG : CYAN; g.stroke(path); g.lineWidth = 4.5; g.strokeStyle = GOO; g.stroke(path); g.fillStyle = fill; g.fill(path);
  // damar ve ıslak sırt ışığı
  const line = (side, width, color) => { g.beginPath(); for (let i = 1; i < N - 1; i++) g[i > 1 ? 'lineTo' : 'moveTo'](pts[i][0] + nrm[i][0] * half(i) * side, pts[i][1] + nrm[i][1] * half(i) * side); g.lineWidth = width; g.strokeStyle = color; g.stroke(); };
  line(.45, 2.2, '#c3b4ff');
  g.setLineDash([14, 9]); g.lineDashOffset = -t * 60; line(-.12, 3.2, ph % 2 > 1 ? ACID : '#ff6ad0'); g.setLineDash([]);
  const cups = new Path2D(), dots = new Path2D();
  for (let i = 2; i < N - 2; i += 3) { const x = pts[i][0] - nrm[i][0] * half(i) * .85, y = pts[i][1] - nrm[i][1] * half(i) * .85, rad = 3 + half(i) * .2; cups.moveTo(x + rad, y); cups.arc(x, y, rad, 0, TAU); dots.moveTo(x + rad * .42, y); dots.arc(x, y, rad * .42, 0, TAU); }
  g.fillStyle = '#e6e1ff'; g.fill(cups); g.lineWidth = 2.2; g.strokeStyle = GOO; g.stroke(cups); g.fillStyle = MAG; g.fill(dots);
  if (claw) put(g, plug(), pts[N][0], pts[N][1], Math.atan2(pts[N][1] - pts[N - 2][1], pts[N][0] - pts[N - 2][0]), clamp(w / 34, .7, 1.1));
  return pts[N];
}

// İki boğumlu kol: dirsek hep yukarıda ve dışarıda (peygamberdevesi)
export function mantis(g, sx, sy, hx, hy, out, v, t) {
  const ex = lerp(sx, hx, .34) + out * 34, ey = Math.min(sy, hy) - 44 + Math.sin(t * 4 + out) * 3;
  put(g, segm(v), sx, sy, Math.atan2(ey - sy, ex - sx), clamp(Math.hypot(ex - sx, ey - sy) / SEG, .55, 1.1), 1);
  put(g, segm(v), ex, ey, Math.atan2(hy - ey, hx - ex), clamp(Math.hypot(hx - ex, hy - ey) / SEG, .55, 1.1), .85);
}

export const vertebra = () => sprite('boss-vert', 52, 56, 26, 28, g => {
  hull(g, rr(-8, -18, 16, 36, 6), { fill: '#d9e4ff', shade: '#6a74b8', light: '#ffffff', d: 5 }, -18, 18);
  for (const s of [-1, 1]) cel(g, poly([[-7, s * 15], [7, s * 15], [2, s * 25]]), { fill: '#eef4ff', shade: '#8e9cc8', lw: 2.2, d: 2 });
  stroke(g, [[-3, -10], [-3, 6]], 2.4, '#ffffff'); fillPath(g, oval(2, 0, 2.5, 5), MAG);
});

// Uzun boyun: sarmal telefon kordonu + zımba omurlar
export function neck(g, x0, y0, x1, y1, t) {
  const d = Math.hypot(x1 - x0, y1 - y0); if (d < 22) return;
  const c1x = x0 + 34 + Math.sin(t * 1.9) * 8, c1y = y0 - 34 - Math.min(90, d * .22), c2x = x1 + 30 + Math.min(70, d * .2), c2y = y1 + 36;
  const at = u => { const v = 1 - u; return [v * v * v * x0 + 3 * v * v * u * c1x + 3 * v * u * u * c2x + u * u * u * x1, v * v * v * y0 + 3 * v * v * u * c1y + 3 * v * u * u * c2y + u * u * u * y1]; };
  const path = new Path2D(); path.moveTo(x0, y0); path.bezierCurveTo(c1x, c1y, c2x, c2y, x1, y1);
  g.lineWidth = 30; g.strokeStyle = CYAN; g.stroke(path); g.lineWidth = 25; g.strokeStyle = GOO; g.stroke(path); g.lineWidth = 17; g.strokeStyle = '#6a2f92'; g.stroke(path);
  const n = Math.round(clamp(d / 17, 3, 24));
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, [x, y] = at(u), [ax, ay] = at(Math.min(1, u + .02)); put(g, vertebra(), x, y, Math.atan2(ay - y, ax - x), .95 + .15 * (1 - u)); }
  g.beginPath();
  for (let i = 0, m = n * 5; i <= m; i++) { const u = i / m, [x, y] = at(u), [ax, ay] = at(Math.min(1, u + .01)), a = Math.atan2(ay - y, ax - x) + Math.PI / 2, o = Math.sin(u * n * 5 * 1.25 - t * 7) * 8; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * o, y + Math.sin(a) * o); }
  g.lineWidth = 4; g.strokeStyle = GOO; g.stroke(); g.lineWidth = 1.8; g.strokeStyle = '#ffd34d'; g.stroke();
}

export function stalkEye(g, x0, y0, x, y, p, ph) {
  const w = Math.sin(p.t * 2.3 + ph) * 9, bob = Math.cos(p.t * 1.8 + ph) * 8, path = new Path2D();
  path.moveTo(x0, y0); path.quadraticCurveTo((x0 + x) / 2 + w, Math.min(y0, y) - 26, x + w * .5, y + bob);
  g.lineWidth = 15; g.strokeStyle = CYAN; g.stroke(path); g.lineWidth = 11; g.strokeStyle = GOO; g.stroke(path); g.lineWidth = 5; g.strokeStyle = '#8a58d0'; g.stroke(path);
  const mx = x + w * .5, my = y + bob;
  put(g, monitor(), mx, my, Math.sin(p.t * 3 + ph) * .14);
  if (p.expr === 'hurt' || p.name === 'beaten') { stroke(g, [[mx - 7, my - 7], [mx + 7, my + 5]], 3, PAL.white); stroke(g, [[mx + 7, my - 7], [mx - 7, my + 5]], 3, PAL.white); return; }
  // göz oyuncuyu izler
  const lx = (p.look?.x ?? -1) * 7, ly = (p.look?.y ?? 0) * 4;
  fillPath(g, oval(mx + lx * .5, my - 1, 11, 9), p.mood); fillPath(g, oval(mx + lx, my - 1 + ly, 2.6, 7), GOO); fillPath(g, oval(mx + lx * .5 - 4, my - 5, 2.4), '#ffffff');
}

// Başın arkasındaki taç: kurşun kalemler, ataşlar, ışıklı antenler
export const crown = () => sprite('boss-crown', 280, 220, 140, 150, g => {
  [-2.95, -2.55, -2.12, -1.57, -1.02, -.6, -.2].forEach((a, i) => {
    const len = i % 2 ? 116 : 134; g.save(); g.rotate(a);
    hull(g, poly([[50, -9], [len - 24, -7], [len, 0], [len - 24, 7], [50, 9]]), { fill: i % 2 ? '#c0334f' : '#5a3ab0', shade: GOO, light: '#ff9ade', d: 4 }, -9, 9);
    cel(g, poly([[len - 24, -7], [len, 0], [len - 24, 7]]), { fill: '#ffe2b0', shade: '#d89a60', lw: 2, d: 3 }); fillPath(g, poly([[len - 8, -2.4], [len, 0], [len - 8, 2.4]]), GOO);
    g.restore();
  });
});

export function antennae(g, x, y, t, rot) {
  for (const s of [-1, 1]) {
    const tx = x + s * 92 + Math.sin(t * 2.4 + s) * 10, ty = y - 74 + Math.cos(t * 3.1 + s) * 9, path = new Path2D();
    path.moveTo(x + s * 26, y - 62); path.bezierCurveTo(x + s * 34 + rot * 40, y - 116, tx - s * 14, ty - 30, tx, ty);
    g.lineWidth = 7; g.strokeStyle = GOO; g.stroke(path); g.lineWidth = 2.8; g.strokeStyle = '#d5dcff'; g.stroke(path);
    glow(g, tx, ty, 18, s < 0 ? ACID : MAG); fillPath(g, oval(tx, ty, 5.5), '#ffffff'); g.lineWidth = 2; g.strokeStyle = GOO; g.stroke(oval(tx, ty, 6.5));
  }
}

/* ---------------- İnsan yüzü: alttan aydınlatılır ---------------- */
// yüz ayrı tuvalde tutulur, yalnız görüntüsü değişince (~15 kare/sn) yenilenir
export let headCv = null, headFx = null, headRes = 0, headKey = '', headFace = null, headT = 0;

export function litHead(g, face, opts, x, y, rot, sc, power) {
  const m = g.getTransform(), want = Math.min(4, Math.hypot(m.a, m.b) * sc);
  if (!headCv) headCv = document.createElement('canvas');
  const q = headCv.getContext('2d');
  // uzun saç/örtü için daha geniş kutu
  const long = /long|bob|scarf/.test(face.hair?.style), bw = long ? 420 : 340, bh = long ? 460 : 370, ox = bw / 2, oy = long ? 215 : 182;
  if (Math.abs(want / (headRes || 1) - 1) > .12 || Math.abs(headCv.width - bw * headRes) > 2) { headRes = want; headCv.width = Math.ceil(bw * want); headCv.height = Math.ceil(bh * want); headFx = null; headKey = ''; }
  const key = [opts.expr, opts.from, Math.round((opts.k ?? 1) * 4), Math.round(opts.mouth * 4), Math.round((opts.look?.x ?? 0) * 3), Math.round((opts.look?.y ?? 0) * 3), opts.blink, power.toFixed(1)].join();
  if (key !== headKey || face !== headFace || Math.abs(opts.t - headT) > .06) {
    headKey = key; headFace = face; headT = opts.t;
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, headCv.width, headCv.height); q.setTransform(headRes, 0, 0, headRes, ox * headRes, oy * headRes);
    drawFace(q, face, opts);
    if (!headFx) headFx = [lin(q, 0, 122, 0, 26, ['#ff2fa8b0', '#ff2fa82a', '#ff2fa800']), lin(q, 102, 0, 62, 0, ['#46f4ffd0', '#46f4ff00']), lin(q, 0, -140, 0, -30, ['#1a063a80', '#1a063a00'])];
    q.globalCompositeOperation = 'source-atop'; q.globalAlpha = power;
    for (const f of headFx) { q.fillStyle = f; q.fillRect(-ox, -oy, bw, bh); }
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
    // gözlerde parlayan yansıma
    if (power > .5 && opts.expr !== 'hurt' && opts.expr !== 'beaten' && !opts.blink) {
      const ex = face.eye?.x ?? 37, ey = face.eyeY ?? -4;
      for (const s of [-1, 1]) { const gx = s * ex + (opts.look?.x ?? 0) * 5 - 4, gy = ey - 4; glow(q, gx, gy, 15, CYAN, .8); q.fillStyle = '#ffffff'; q.fill(oval(gx, gy, 3.6)); q.fill(oval(gx + 7, gy + 6, 1.6)); }
    }
  }
  g.save(); g.translate(x, y); if (Math.abs(rot) > .012) g.rotate(rot); g.scale(sc, sc); g.drawImage(headCv, -ox, -oy, headCv.width / headRes, headCv.height / headRes); g.restore();
}

export function head(g, b, p) {
  const t = p.t, h = headPos(p);
  if (p.v === 'alien') { put(g, crown(), h.x, h.y, p.hr * .6 + Math.sin(t * 1.3) * .03, clamp(p.ext, .2, 1.05)); antennae(g, h.x, h.y, t, p.hr); }
  // ifade değişince yumuşak geçiş
  const ex = EXPR[p.expr] || p.expr, m = b.mimic || (b.mimic = { from: ex, to: ex, t0: t });
  if (m.to !== ex) { m.from = m.to; m.to = ex; m.t0 = t; }
  litHead(g, b.face || DEFAULT_FACE, { expr: m.to, from: m.from, k: clamp((t - m.t0) / .16, 0, 1), look: p.look || { x: -.8, y: .2 }, mouth: p.mouth, blink: (t + .7) % 3.4 < .12 ? 1 : 0, t }, h.x, h.y, p.hr, p.hs, p.lit);
}

// Ceketin altında gezinen bir şey
export const lump = () => sprite('boss-lump', 80, 60, 40, 30, g => {
  // yumuşak kabarıklık: altta gölge, üstte ışık, keskin kenar yok
  for (const [dx, dy, rx, ry, c] of [[4, 8, 36, 23, '#0c0636'], [-3, -5, 28, 18, '#6c7ae0']]) {
    g.save(); g.translate(dx, dy); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 2, 0, 0, rx); q.addColorStop(0, c + 'd8'); q.addColorStop(.55, c + '70'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
  }
  g.beginPath(); g.arc(0, 6, 22, Math.PI * .15, Math.PI * .85); g.lineWidth = 2; g.strokeStyle = '#0c0636a0'; g.stroke();
});

export function mugAndCactus(g, p, mx, my, cx, cy) {
  const t = p.t, dead = p.name === 'beaten', scared = dead ? 0 : Math.sin(t * 31) * (.04 + p.charge * .08);
  put(g, cactus(), cx, cy, scared - .16 - p.charge * .3 - (dead ? .9 : 0));
  put(g, mug(), mx, my + (p.name === 'hurt' ? -Math.sin(p.k * Math.PI) * 40 : 0), Math.sin(t * 2.1) * .05 + (p.name === 'hurt' ? Math.sin(p.k * Math.PI) * 2 : dead ? 1.9 : 0));
  if (!dead) steam(g, mx, my - 18, t, 3, 7);
}

export function veins(g, p) {
  const beat = .5 + .5 * Math.sin(p.t * (p.name === 'beaten' ? 1.5 : 5.5)) ** 3, path = new Path2D();
  for (const s of [-1, 1]) for (const v of [[[10, -44], [34, -54], [40, -76], [62, -84]], [[58, 6], [80, 18], [74, 40], [92, 50]], [[30, 56], [48, 66], [40, 86], [54, 100]], [[62, -30], [78, -44], [100, -40]]]) v.forEach(([x, y], i) => path[i ? 'lineTo' : 'moveTo'](s * x, y));
  g.strokeStyle = p.name === 'tentacle' ? ACID : MAG; g.globalAlpha = .3 + beat * .3; g.lineWidth = 7 + beat * 3; g.stroke(path);
  g.globalAlpha = 1; g.strokeStyle = beat > .7 ? '#ffffff' : '#ffc0ee'; g.lineWidth = 2.2; g.stroke(path);
}

export function inkDrips(g, p, spots) {
  g.fillStyle = GOO;
  spots.forEach(([x, y], i) => { const u = (p.t * .7 + hash(i + 11)) % 1; g.fill(oval(x, y + u * u * 80, 3.2 - u, 3 + u * 6)); });
}

// dönen kâğıt girdabı
export function swirl(g, p, front) {
  const t = p.t;
  for (let i = 0; i < 9; i++) {
    const a = t * 1.6 + i * TAU / 9, z = Math.sin(a);
    if ((z > 0) !== front) continue;
    put(g, sheet(), Math.cos(a) * (130 + hash(i) * 36), 116 + z * 24 - hash(i + 3) * 18, a * 1.3 + i, (.85 + z * .18) * Math.cos(t * 5 + i), .9 + z * .18);
  }
}

// patlayan kâğıtlar ve dönüşümde kumaş parçaları (yüzün arkasında kalır)
export function burst(g, p) {
  const n = p.name;
  if (n === 'transform' && p.burst > 0 && p.burst < 1) {
    const u = p.burst;
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, d = 30 + ease(u) * (200 + hash(i) * 190), x = Math.cos(a) * d * 1.1, y = -10 + Math.sin(a) * d * .8 + u * u * 120;
      if (i % 2) put(g, sheet(), x, y, u * 9 + i, 1.1 * Math.cos(u * 11 + i), 1.1, 1 - u * u);
      else { g.save(); g.translate(x, y); g.rotate(u * 7 + i); g.globalAlpha = 1 - u * u; const q = poly([[-18, -9], [6, -16], [20, 2], [2, 6], [-4, 17]]); g.lineWidth = 6; g.strokeStyle = GOO; g.stroke(q); g.fillStyle = i % 4 ? SUIT : SUITL; g.fill(q); g.restore(); }
    }
  } else if (n === 'hurt' || (n === 'rage' && p.k > .35) || (n === 'enter' && p.k < .8)) {
    const u = n === 'rage' ? seg(p.k, .35, 1) : n === 'enter' ? seg(p.k, .1, .8) : p.k;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI * (.02 + hash(i + 9) * .96), d = 40 + ease(u) * (150 + hash(i) * 110);
      put(g, sheet(), Math.cos(a) * d * 1.1, 20 + Math.sin(a) * d * .8 + u * u * 170, u * 9 + i, .9 * Math.cos(u * 12 + i), .9, 1 - u * u);
    }
  }
}

export function hands(g, p) {
  const t = p.t;
  g.save(); g.translate(p.lx, p.ly); g.rotate(p.la); g.scale(HAND, HAND);
  put(g, stapBot(), 0, 6, -p.open * .18);
  put(g, stapTop(), 40, 4, p.open * .72);
  if (p.name === 'mail' && p.k < .63 && p.charge > 0) zoomed(1.15, () => put(g, mailSprite(), -46, -p.open * 26 + 4, Math.sin(t * 24) * .2, p.charge * 1.15));
  g.restore();
  put(g, stamp(), p.rx, p.ry, p.ra, HAND);
}

/* ---------------- Saldırılar ---------------- */
export const mailSprite = () => sprite('boss-mail', 64, 56, 32, 28, g => {
  cel(g, rr(-22, -15, 44, 31, 5), { fill: '#fff6e8', shade: '#d9c4f2', light: '#ffffff', lw: 3.5, d: 6 });
  // testere dişli kapak = ağız
  cel(g, poly([[-20, -13], [20, -13], [13, 0], [9, -5], [4, 7], [0, 0], [-4, 7], [-9, -5], [-13, 0]]), { fill: PAL.red, shade: PAL.redD, lw: 2.8, d: 4 });
  for (const s of [-1, 1]) { fillPath(g, oval(s * 9, -7, 5, 4.5), PAL.white); fillPath(g, oval(s * 9 - 2, -6.5, 2.3), PAL.ink); stroke(g, [[s * 17, -15], [s * 3, -8]], 4, PAL.ink); }
  cel(g, oval(20, -15, 9), { fill: PAL.red, shade: PAL.redD, lw: 2.8, d: 3 }); label(g, '!', 20, -15, 14, PAL.white, 'center', null, 0);
});

export const flapWing = () => sprite('boss-mailwing', 40, 30, 6, 20, g => {
  cel(g, blob([[0, 2], [6, -12], [28, -17], [22, -8], [26, -3], [14, 0], [17, 6]], .4), { fill: PAL.white, shade: '#d9c4f2', lw: 2.8, d: 4 });
});

export const clockSprite = () => sprite('boss-clock', 76, 78, 38, 40, g => {
  for (const s of [-1, 1]) {
    limb(g, [[s * 12, 16], [s * 19, 29]], 6, '#8d86c8', PAL.ink, 3);
    g.save(); g.translate(s * 18, -22); g.rotate(s * .7); cel(g, blob([[-13, 4], [-10, -7], [0, -11], [10, -7], [13, 4]], .6), { fill: PAL.gold, shade: '#d07a00', light: PAL.goldL, lw: 3, d: 4 }); g.restore();
  }
  cel(g, rr(-4, -36, 8, 10, 3), { fill: '#8d86c8', lw: 2.8 });
  cel(g, oval(0, 0, 27), { fill: PAL.red, shade: PAL.redD, light: '#ff9a8a', lw: 4, d: 7 });
  cel(g, oval(0, 0, 20), { fill: PAL.white, shade: '#e3d5f7', lw: 2.5, d: 5 });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; stroke(g, [[Math.cos(a) * 16, Math.sin(a) * 16], [Math.cos(a) * 18, Math.sin(a) * 18]], 1.6, PAL.ink); }
  // 17:55 ve çatık kaşlar
  stroke(g, [[0, 1], [1, 11]], 4, PAL.ink); stroke(g, [[0, 1], [-8.5, -13.5]], 2.6, PAL.redD); fillPath(g, oval(0, 1, 3), PAL.ink);
  for (const s of [-1, 1]) { fillPath(g, oval(s * 8, -2, 3, 3.6), PAL.ink); stroke(g, [[s * 15, -12], [s * 4, -6]], 3.8, PAL.ink); }
  cel(g, rr(-15, 9, 30, 12, 4), { fill: PAL.navyD, lw: 2 }); label(g, '17:55', 0, 15.5, 10.5, '#7dffb0', 'center', null, 0);
});

export const inviteSprite = v => sprite('boss-invite' + v, 64, 58, 32, 30, g => {
  if (v === 0) {
    cel(g, rr(-22, -20, 44, 40, 6), { fill: PAL.white, shade: '#d9c4f2', lw: 3.5, d: 6 });
    cel(g, rr(-22, -20, 44, 13, 5), { fill: PAL.red, shade: PAL.redD, lw: 3, d: 4 });
    for (const x of [-11, 11]) limb(g, [[x, -25], [x, -16]], 4, '#cfc9f4', PAL.ink, 2);
    label(g, '17:59', 0, 6, 15, PAL.ink, 'center', null, 0);
  } else {
    cel(g, blob([[-26, -10], [-14, -21], [16, -21], [27, -8], [20, 9], [-4, 12], [-20, 23], [-16, 9], [-26, 3]], .45), { fill: PAL.yellow, shade: '#f29a12', light: PAL.goldL, lw: 3.5, d: 6 });
    label(g, 'ACİL', 0, -5, 17, PAL.ink, 'center', null, 0);
  }
});

export function warnSign(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const tri = poly([[0, -28], [28, 20], [-28, 20]]);
  g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = PAL.ink; g.stroke(tri); g.fillStyle = PAL.yellow; g.fill(tri); g.lineWidth = 5; g.strokeStyle = PAL.yellow; g.stroke(tri);
  label(g, '!', 0, 4, 34, PAL.ink, 'center', null, 0); g.restore();
}

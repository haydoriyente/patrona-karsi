// 1. bölüm, 2. hal "MESAİ UZADI": uzaylı değil; ceketi atmış, kravatı alnında, tepesi atmış insan ofis canavarı.
import { PAL, sprite, put, rr, oval, poly, blob, lin, cel, limb, glow, label, lerp } from '../gfx.js';
import { DEFAULT_FACE } from './face.js';
import { TAU, CYAN, MAG, ACID, seg, headPos, stroke, note, torso, drawer, base, sheet, maw, tentacle, neck, head, mugAndCactus, swirl, burst } from './monster-parts.js';

const TIE = '#ff3d4a', SHIRT = '#f4efff', SHIRTD = '#b9a8e4';
const skin = b => b.face?.skin || DEFAULT_FACE.skin;

const torso2 = () => sprite('suit2-torso', 340, 230, 170, 112, g => {
  const q = blob([[-44, -84], [-100, -94], [-142, -66], [-136, -26], [-98, -10], [-82, 38], [-76, 86], [-30, 100], [30, 100], [76, 86], [82, 38], [98, -10], [136, -26], [142, -66], [100, -94], [44, -84], [0, -70]], .65);
  g.lineWidth = 11; g.strokeStyle = lin(g, 0, -100, 0, 100, [CYAN, '#7a7cff', MAG]); g.stroke(q);
  cel(g, q, { fill: SHIRT, shade: SHIRTD, light: '#ffffff', lw: 4, d: 13 });
  g.save(); g.clip(q);
  // ter lekeleri ve kırışıklar
  for (const s of [-1, 1]) { g.fillStyle = '#8fd0f4a0'; g.fill(blob([[s * 140, -34], [s * 100, -30], [s * 84, -4], [s * 92, 22], [s * 110, -8]], .8)); }
  g.fillStyle = '#8fd0f480'; g.fill(oval(0, 62, 26, 14));
  for (const pts of [[[-70, 36], [-50, 46], [-66, 60]], [[70, 30], [52, 46], [68, 58]], [[-116, -56], [-96, -40], [-108, -26]], [[112, -60], [94, -42], [104, -30]]]) stroke(g, pts, 2.2, '#9d8ac8');
  g.restore();
  // kırmızı pantolon askıları
  for (const s of [-1, 1]) {
    limb(g, [[s * 76, -90], [s * 72, -20], [s * 56, 74]], 15, TIE, PAL.ink, 2.5);
    g.setLineDash([3, 6]); stroke(g, [[s * 76, -84], [s * 72, -20], [s * 58, 66]], 2, '#ffd0d4'); g.setLineDash([]);
    cel(g, rr(s * 57 - 9, 58, 18, 14, 3), { fill: PAL.gold, shade: '#d07a00', lw: 2.5, d: 4 });
  }
  cel(g, rr(84, -46, 36, 30, 4), { fill: SHIRT, shade: SHIRTD, lw: 2.5, d: 5 });
  [['#2f7bff', 92], ['#14c8b8', 102], ['#ffc928', 112]].forEach(([c, x]) => cel(g, rr(x - 3, -60, 6, 24, 3), { fill: c, lw: 2 }));
  note(g, -108, -44, -.2);
  cel(g, rr(-74, 70, 148, 19, 5), { fill: '#2b2f6e', shade: '#171a4a', light: '#5563c4', lw: 3, d: 4 });
  cel(g, rr(-17, 67, 34, 25, 6), { fill: PAL.gold, shade: '#d07a00', light: PAL.goldL, lw: 3, d: 5 });
});

const collar2 = () => sprite('suit2-collar', 130, 64, 65, 26, g => {
  g.fillStyle = '#ee9468'; g.fill(poly([[-22, -6], [22, -6], [0, 26]]));
  for (const s of [-1, 1]) cel(g, poly([[s * 8, -2], [s * 46, -22], [s * 62, 6], [s * 24, 30]]), { fill: '#ffffff', shade: SHIRTD, lw: 3.5, d: 5 });
});

// alın bandı olmuş kravat: yüz koordinatında, kaşların üstünde
const band = () => sprite('suit2-band', 280, 90, 140, 45, g => {
  const q = new Path2D(); q.moveTo(-94, -14); q.quadraticCurveTo(0, -32, 94, -16); q.lineTo(95, 5); q.quadraticCurveTo(0, -11, -94, 9); q.closePath();
  cel(g, q, { fill: TIE, shade: PAL.redD, light: '#ff8a80', lw: 4.5, d: 6 });
  g.save(); g.clip(q); for (let x = -90; x < 96; x += 24) stroke(g, [[x, 14], [x + 14, -34]], 5, PAL.yellow); g.restore();
  cel(g, blob([[86, -20], [106, -16], [110, 2], [94, 12], [82, -4]], .6), { fill: TIE, shade: PAL.redD, light: '#ff8a80', lw: 4, d: 5 });
});

const can = () => sprite('suit2-can', 96, 150, 48, 76, g => {
  const q = rr(-32, -58, 64, 122, 14);
  g.lineWidth = 9; g.strokeStyle = ACID; g.stroke(q);
  cel(g, q, { fill: '#1f2a78', shade: '#101448', light: '#5a70e0', lw: 4, d: 10 });
  cel(g, rr(-28, -66, 56, 12, 5), { fill: '#e8eeff', shade: '#8e9cc8', light: '#fff', lw: 3, d: 4 }); cel(g, rr(-10, -70, 20, 7, 3), { fill: '#c9d2f2', lw: 2 });
  cel(g, poly([[6, -44], [-20, 6], [-3, 6], [-10, 40], [22, -10], [4, -10], [18, -44]]), { fill: ACID, shade: '#3ec06a', light: '#f0ffc8', lw: 3, d: 4 });
  label(g, 'GAZ+', 0, 48, 20, PAL.yellow);
  stroke(g, [[-23, -44], [-23, 30]], 4, '#ffffffa0');
});

const fist = (c, key) => sprite('suit2-fist' + key, 70, 70, 35, 35, g => {
  cel(g, blob([[-20, -20], [14, -23], [24, -6], [22, 18], [-4, 25], [-24, 12]], .7), { fill: c, shade: '#c87850', light: '#ffd8b8', lw: 3.5, d: 7 });
  for (let i = 0; i < 4; i++) cel(g, rr(-28, -19 + i * 11, 26, 11, 5), { fill: c, shade: '#c87850', lw: 2.5, d: 3 });
});

const cradle = () => sprite('suit2-phone', 110, 80, 55, 40, g => {
  const q = poly([[-40, -14], [34, -20], [44, 20], [-46, 22]]);
  g.lineWidth = 8; g.strokeStyle = CYAN; g.stroke(q); cel(g, q, { fill: '#4a3c96', shade: '#2a2068', light: '#9a8ae8', lw: 4, d: 8 });
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) cel(g, rr(-28 + i * 12, -6 + j * 9, 9, 7, 2), { fill: '#e8e4fb', lw: 1.5 });
  cel(g, rr(10, -12, 24, 14, 3), { fill: '#2fe6a0', lw: 2 }); label(g, '99+', 22, -4, 9, PAL.ink, 'center', null, 0);
  cel(g, oval(22, 12, 5), { fill: TIE, lw: 2 });
});
const handset = () => sprite('suit2-handset', 120, 56, 60, 28, g => {
  const q = blob([[-46, -10], [-26, -16], [-14, -5], [14, -5], [26, -16], [46, -10], [44, 14], [24, 16], [16, 7], [-16, 7], [-24, 16], [-44, 14]], .45);
  g.lineWidth = 8; g.strokeStyle = MAG; g.stroke(q); cel(g, q, { fill: '#5a48a8', shade: '#2a2068', light: '#b0a0f8', lw: 4, d: 6 });
});

// sarmal telefon kordonu
function coil(g, pts, n, amp) {
  const [[x0, y0], [cx, cy], [x1, y1]] = pts;
  g.beginPath();
  for (let i = 0; i <= n * 6; i++) {
    const u = i / (n * 6), v = 1 - u, x = v * v * x0 + 2 * u * v * cx + u * u * x1, y = v * v * y0 + 2 * u * v * cy + u * u * y1;
    const dx = v * (cx - x0) + u * (x1 - cx), dy = v * (cy - y0) + u * (y1 - cy), d = Math.hypot(dx, dy) || 1, o = Math.sin(u * n * TAU) * amp;
    g[i ? 'lineTo' : 'moveTo'](x - dy / d * o, y + dx / d * o);
  }
  g.lineWidth = 7.5; g.strokeStyle = PAL.ink; g.stroke(); g.lineWidth = 3; g.strokeStyle = PAL.yellow; g.stroke();
}

// kıvrık gömlek kollu, pazulu kol
function beefArm(g, sx, sy, hx, hy, out, c, flex) {
  const ex = lerp(sx, hx, .28) + out * 50, ey = lerp(sy, hy, .28) + 34;
  limb(g, [[sx, sy], [lerp(sx, ex, .5) + out * 8, lerp(sy, ey, .5) - 6], [ex, ey]], 40 + flex * 6, SHIRT, PAL.ink, 4);
  limb(g, [[ex, ey], [lerp(ex, hx, .45), lerp(ey, hy, .5) + 14], [hx, hy]], 30, c, PAL.ink, 4);
  // kıllar ve parlama
  const a = Math.atan2(hy - ey, hx - ex), mx = lerp(ex, hx, .5), my = lerp(ey, hy, .5) + 7;
  g.beginPath(); for (let i = -2; i <= 2; i++) { const x = mx + Math.cos(a) * i * 9, y = my + Math.sin(a) * i * 9; g.moveTo(x, y); g.lineTo(x - 3, y + 8); } g.lineWidth = 1.6; g.strokeStyle = '#6a4030'; g.stroke();
  g.beginPath(); g.moveTo(lerp(ex, hx, .25), lerp(ey, hy, .25) - 4); g.lineTo(lerp(ex, hx, .7), lerp(ey, hy, .7) - 5); g.lineWidth = 3.5; g.strokeStyle = '#ffe0c8'; g.stroke();
  // kıvrılmış kol ağzı
  g.save(); g.translate(ex, ey); g.rotate(a); cel(g, rr(-10, -23, 24, 46, 8), { fill: '#ffffff', shade: SHIRTD, lw: 3.5, d: 6 }); stroke(g, [[-1, -18], [-1, 18]], 2, '#9d8ac8'); g.restore();
}

// kulaklardan fışkıran buhar
function earSteam(g, h, t, power) {
  if (power <= 0) return;
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const u = (t * 2.2 + i / 5) % 1, x = h.x + s * (70 + u * 76), y = h.y + 8 - u * u * 62 + Math.sin(i * 3 + t * 9) * 4;
    g.globalAlpha = (1 - u * u) * power; g.beginPath(); g.arc(x, y, 6 + u * 15, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#c9b8ff'; g.stroke();
  }
  g.globalAlpha = 1;
}

function headband(g, h, p) {
  const t = p.t, flap = Math.sin(t * 11) * .22;
  g.save(); g.translate(h.x, h.y); g.rotate(p.hr); g.scale(p.hs, p.hs);
  for (const [a, len] of [[.15 + flap, 84], [.62 - flap * .7, 66]]) {
    g.save(); g.translate(98, -66); g.rotate(a);
    const q = poly([[0, -8], [len - 16, -15], [len + 6, 0], [len - 16, 13], [0, 8]]); g.lineWidth = 9; g.strokeStyle = PAL.ink; g.stroke(q); g.fillStyle = TIE; g.fill(q);
    stroke(g, [[len * .4, -10], [len * .56, 9]], 5, PAL.yellow); g.restore();
  }
  put(g, band(), 0, -66);
  g.restore();
}

export function suit2Body(g, b, p) {
  const t = p.t, dead = p.name === 'beaten', tr = p.name === 'transform', c = skin(b);
  const rattle = dead ? 0 : Math.sin(t * 47) * (1.2 + p.charge * 3);
  glow(g, 20, -60, 118, '#ff5a3a', dead ? .1 : .4 + Math.sin(t * 8) * .12);
  swirl(g, p, false);
  put(g, base(), 0, 100, Math.sin(t * 2.6) * .07 - p.rot * .6);
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) put(g, drawer(), s * (62 + (dead ? 30 : Math.abs(Math.sin(t * 6 + i * 2 + s)) * 18)), 32 + i * 27, dead ? s * .2 : 0, -s, 1);
  put(g, torso2(), 0, 0, 0, 1 + Math.sin(t * 4.6) * .016, 1 - Math.sin(t * 4.6) * .012);
  // aşırı ısınan fotokopi: titrer, duman ve kâğıt kusar
  g.save(); g.translate(rattle, rattle * .4); maw(g, p); g.restore();
  if (!dead) {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = (t * 1.3 + i / 4 + s * .2) % 1; g.globalAlpha = (1 - u) * .6; g.fillStyle = i % 2 ? '#8a70a8' : '#b8a0c8'; g.beginPath(); g.arc(s * (62 + u * 30) + rattle, -12 - u * 46, 5 + u * 13, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1; put(g, sheet(), -50 - u * 120, 50 + u * u * 150 - u * 50, u * 11 + i, .9 * Math.cos(u * 9 + i), .9, 1 - u * u); }
    glow(g, 0, 20, 46, '#ff8a2a', .55 + Math.sin(t * 17) * .2);
  }
  mugAndCactus(g, p, 112, -108, -108, -108);
  burst(g, p);
  const h = headPos(p);
  neck(g, -8, -74, h.x + 8 - p.hr * 50, h.y + 62, t);
  head(g, b, p);
  headband(g, h, p);
  earSteam(g, h, t, dead ? 0 : p.name === 'rage' || tr ? 1 : .55 + p.charge * .45);
  put(g, collar2(), -10 + p.hx * .4, -68, p.hr * .25);

  // sol kol: dev enerji içeceği
  const flex = Math.max(0, Math.sin(t * 5));
  beefArm(g, -112, -56, p.lx + 40, p.ly + 12, -1, c, flex);
  g.save(); g.translate(p.lx + 8, p.ly); g.rotate(-p.la * .7 - .12);
  put(g, can(), 0, 0); put(g, fist(c, 'l' + c), 30, 14, .1);
  g.restore();
  // sağ kol: ahize zincirli nunçaku telefon
  const spin = t * (p.charge > .1 ? 17 : 9), rad = dead ? 10 : 66, hx = p.rx - 6, hy = p.ry - 4;
  const ox = dead ? hx - 10 : hx + Math.cos(spin) * rad, oy = dead ? hy + 60 : hy - 16 + Math.sin(spin) * rad * .72;
  beefArm(g, 114, -58, hx, hy, 1, c, 1 - flex);
  if (!dead) {
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(hx, hy - 16, rad, rad * .72, 0, spin - .5 - i * .55, spin - i * .55); g.lineWidth = 9 - i * 2.5; g.strokeStyle = '#ffffff'; g.globalAlpha = .5 - i * .14; g.stroke(); }
    g.globalAlpha = 1;
  }
  coil(g, [[hx, hy], [(hx + ox) / 2 - Math.sin(spin) * 16, (hy + oy) / 2 + 20], [ox, oy]], 9, 7);
  put(g, handset(), hx, hy, -.5 + Math.sin(spin) * .25);
  put(g, fist(c, 'r' + c), hx + 4, hy + 4, 2.6);
  put(g, cradle(), ox, oy, dead ? .5 : spin * .5);
  swirl(g, p, true);

  if (tr) {
    // ceket fırlayıp gider
    const u = seg(p.k, .52, .86);
    if (u < 1) { const x = -u * 330, y = -40 - Math.sin(u * 2.4) * 190; g.save(); g.globalAlpha = 1 - u * u; g.translate(x, y); g.rotate(-u * 7); g.scale(1 - u * .3, 1 - u * .3); put(g, torso(), 0, 0); g.restore(); }
    // yarım saniyelik ipucu: gömleğin altına kaçan bir dokunaç
    const peek = Math.sin(seg(p.k, .74, .99) * Math.PI);
    if (peek > .02) tentacle(g, 30, 74, 70 + peek * 60, 130, 40 + peek * 130, 90 + Math.sin(t * 25) * 8, 24, t * 4, 1, 12, '#6a2f92', false);
  }
}

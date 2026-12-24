// Patron canavarı: fotokopi ağızlı, çekmece kaburgalı, kablo kollu ofis devi. Yüz face.js'ten gelir.
// Yerel koordinat: (0,0) göğüs merkezi, boss sola (oyuncuya) bakar. handL = ekranda soldaki zımba, handR = sağdaki kaşe.
import { PAL, sprite, put, cel, limb, glow, label, rr, oval, poly, blob, lin, clamp, lerp, ease, back, hash, getRes, FONT } from '../gfx.js';
import { drawFace, DEFAULT_FACE } from './face.js';

const TAU = Math.PI * 2, HEAD = .72, PIVOT = 110, SIZE = .92, HAND = .92;
const SUIT = '#34409a', SUITD = '#232a6e', SUITL = '#5563c4';
const MOOD = { idle: '#5dffb0', mail: '#ff4a5e', meeting: '#5aa8ff', clock: '#ffc928', windup: '#b9ff6a', rage: '#ff3da8', hurt: '#ffffff', beaten: '#8d86b8', enter: '#5dffb0' };

/* ---------------- Duruş hesabı ---------------- */
const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);
const smooth = k => k * k * (3 - 2 * k);
const KEYS = ['x', 'y', 'rot', 'sx', 'sy', 'lx', 'ly', 'la', 'open', 'rx', 'ry', 'ra', 'jaw', 'hx', 'hy', 'hr', 'dr'];
function mix(p, key, w) { for (const n of KEYS) if (n in key) p[n] = lerp(p[n], key[n], w); }

// Saldırı duruşları: a = hazırlık (geri yaylanma), r = boşalma
const ATK = {
  mail: {
    a: { x: 26, rot: .1, lx: -170, ly: -112, la: .55, open: .95, rx: 140, ry: 76, jaw: .15, hx: 8, hr: .08, sx: .96, sy: 1.04 },
    r: { x: -34, rot: -.13, lx: -222, ly: 8, la: -.12, open: 0, rx: 196, ry: -16, jaw: 1, hx: -14, hr: -.07, sx: 1.08, sy: .93 }
  },
  meeting: {
    a: { y: -24, lx: -200, ly: -106, la: .95, open: .7, rx: 196, ry: -104, ra: -.5, jaw: .35, sx: .92, sy: 1.1, hy: -8, dr: .2 },
    r: { y: 16, lx: -224, ly: 22, la: -.25, open: .25, rx: 206, ry: 18, ra: .35, jaw: 1, sx: 1.12, sy: .88, hy: 8, dr: 1 }
  },
  clock: {
    a: { x: 8, rot: .09, lx: -150, ly: 64, la: -.35, open: .15, rx: 172, ry: -118, ra: -.3, jaw: .2, hr: .11, sy: 1.04, dr: .5 },
    r: { x: -24, rot: -.14, lx: -192, ly: -34, la: .2, open: .5, rx: 154, ry: 100, ra: .15, jaw: .9, hr: -.08, sx: 1.07, sy: .94 }
  }
};

function pose(b) {
  const t = b.t || 0, k = clamp(b.k ?? 0, 0, 1), name = b.pose || 'idle', two = b.form === 2;
  const sp = two ? 1.55 : 1, br = Math.sin(t * 2.3 * sp);
  const p = {
    x: Math.sin(t * .9) * 5, y: Math.sin(t * 1.7 * sp) * 7, rot: Math.sin(t * .9 + 1) * .018,
    sx: 1 - br * .012, sy: 1 + br * .016,
    lx: -190 + Math.sin(t * 1.9 * sp) * 9, ly: 36 + Math.sin(t * 2.3 * sp + 1) * 13, la: Math.sin(t * 1.6 + .5) * .09,
    open: .2 + Math.max(0, Math.sin(t * 3.1 * sp)) * .2,
    rx: 176 + Math.sin(t * 1.7 * sp + 2) * 8, ry: 46 + Math.sin(t * 2.1 * sp + 3) * 14, ra: Math.sin(t * 1.4 + 2) * .1,
    jaw: .22 + br * .08, hx: Math.sin(t * .9 - .6) * 3, hy: br * -2.5, hr: Math.sin(t * 1.1) * .025,
    dr: two ? Math.abs(Math.sin(t * 4.2)) : .35 + Math.sin(t * 1.3) * .25,
    expr: two ? 'angry' : 'idle', mouth: 0, mood: two ? MOOD.rage : MOOD.idle, icon: null, charge: 0, shake: 0, k, t, name, two
  };
  const atk = ATK[name];
  if (atk) {
    const a = smooth(seg(k, 0, .42)), r = seg(k, .6, .76), rec = smooth(seg(k, .82, 1));
    mix(p, atk.a, a * (1 - seg(k, .6, .66)));
    if (r > 0) mix(p, atk.r, back(r) * (1 - rec));
    p.charge = a * (1 - seg(k, .62, .74));
    p.shake = p.charge * seg(k, .25, .6) * 3;
    p.mood = MOOD[name]; p.icon = k < .66 ? name : null;
    p.expr = k < .6 ? 'angry' : k < .9 ? 'laugh' : p.expr; p.mouth = k > .6 && k < .9 ? 1 : 0;
  } else if (name === 'windup') {
    const a = smooth(seg(k, 0, .7)), r = seg(k, .75, 1);
    mix(p, { y: 22, sx: 1.1, sy: .88, lx: -134, ly: -10, la: .6, open: .8, rx: 134, ry: 4, ra: -.4, jaw: 0, hy: 8, dr: 0 }, a * (1 - r));
    p.charge = a * (1 - r); p.shake = p.charge * 3; p.mood = MOOD.windup; p.expr = 'angry';
  } else if (name === 'hurt') {
    const w = k < .18 ? ease(k / .18) : 1 - smooth(seg(k, .18, 1)), wob = Math.sin(k * 26) * (1 - k);
    mix(p, { x: 40, rot: .17, sx: 1.1, sy: .9, lx: -192, ly: -90, la: .9, open: 1, rx: 204, ry: -74, ra: .7, jaw: 1, hx: 14, hy: 6, hr: .22, dr: 1 }, w);
    p.x += wob * 9; p.hr += wob * .08;
    if (k < .8) { p.expr = 'hurt'; p.mood = MOOD.hurt; }
  } else if (name === 'rage') {
    const gather = smooth(seg(k, 0, .3)), burst = seg(k, .35, .5), rec = smooth(seg(k, .85, 1));
    mix(p, { y: 30, sx: 1.12, sy: .84, lx: -128, ly: 40, rx: 128, ry: 50, open: 0, jaw: 0, hy: 10, dr: 0 }, gather * (1 - seg(k, .3, .38)));
    if (burst > 0) mix(p, { y: -26, sx: .95, sy: 1.08, lx: -212, ly: -108, la: .8, open: 1, rx: 204, ry: -112, ra: -.6, jaw: 1, hy: -10, hr: -.1, dr: 1 }, back(burst) * (1 - rec));
    p.shake = (k > .12 && k < .85 ? 5 : 0); p.mood = MOOD.rage; p.expr = 'angry'; p.mouth = burst * (1 - rec); p.charge = gather * (1 - rec);
  } else if (name === 'enter') {
    const up = back(seg(k, 0, .55)), unf = back(seg(k, .35, .7)), roar = seg(k, .68, .76) * (1 - seg(k, .9, 1));
    const curl = { lx: -108, ly: 56, la: -.8, open: 0, rx: 108, ry: 64, ra: .6, jaw: 0, dr: 0 };
    mix(p, curl, 1 - unf);
    p.y += (1 - up) * 430; const st = Math.sin(seg(k, 0, .55) * Math.PI);
    p.sx *= 1 - st * .12; p.sy *= 1 + st * .16;
    mix(p, { sx: 1.07, sy: .95, lx: -214, ly: -86, la: .5, open: 1, rx: 204, ry: -90, jaw: 1, hr: -.08, dr: 1 }, roar);
    p.shake = roar * 4; p.mouth = roar; p.expr = roar > .2 ? 'laugh' : 'angry';
  } else if (name === 'beaten') {
    const d = smooth(seg(k, 0, .6)), bounce = Math.abs(Math.sin(seg(k, .3, .9) * Math.PI * 2)) * (1 - k) * 14;
    mix(p, { x: 26, y: 40, rot: .13, sx: 1.08, sy: .9, lx: -176, ly: 126, la: -.4, open: .9, rx: 168, ry: 132, ra: .9, jaw: .85, hx: 10, hy: 12, hr: .24, dr: 1 }, d);
    p.y -= bounce; p.expr = 'beaten'; p.mood = MOOD.beaten;
  }
  if (p.shake) { p.x += Math.sin(t * 61) * p.shake; p.y += Math.cos(t * 73) * p.shake * .6; }
  return p;
}

const EXPR = { idle: 'smug', laugh: 'shout' };
function toWorld(b, p, x, y) {
  const s = (b.scale ?? 1) * SIZE, c = Math.cos(p.rot), n = Math.sin(p.rot), u = x * p.sx, v = (y - PIVOT) * p.sy;
  return { x: b.x + s * (p.x + u * c - v * n), y: b.y + s * (p.y + PIVOT + u * n + v * c) };
}
const headPos = p => ({ x: -6 + p.hx, y: -150 + p.hy });
const clockPos = p => ({ x: p.rx + 2, y: p.ry - 52 });

/** Saldırıların doğacağı dünya konumları */
export function anchors(b) {
  const p = pose(b), h = headPos(p), c = clockPos(p);
  return { mouth: toWorld(b, p, h.x - 8, h.y + 40), chest: toWorld(b, p, -30, 6), handL: toWorld(b, p, p.lx - 34, p.ly), handR: toWorld(b, p, p.rx, p.ry + 8), clock: toWorld(b, p, c.x, c.y) };
}
/** Vurulabilir bölgeler: kafa, gövde, taban, öndeki el */
export function hitbox(b) {
  const p = pose(b), h = headPos(p), s = (b.scale ?? 1) * SIZE;
  const box = (x, y, w, ht) => { const c = toWorld(b, p, x, y); return { x: c.x - w * s / 2, y: c.y - ht * s / 2, w: w * s, h: ht * s }; };
  return [box(h.x, h.y, 112, 140), box(0, 2, 196, 160), box(0, 116, 110, 56), box(p.lx, p.ly, 84, 54)];
}

/* ---------------- Sabit parçalar (bir kez çizilir) ---------------- */
const fillPath = (g, path, c) => { g.fillStyle = c; g.fill(path); };
const stroke = (g, pts, w, c) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };

const TORSO1 = [[-50, -86], [-96, -80], [-138, -60], [-146, -28], [-122, -6], [-90, -2], [-80, 34], [-72, 82], [-30, 96], [30, 96], [72, 82], [80, 34], [90, -2], [122, -6], [146, -28], [138, -60], [96, -80], [50, -86], [0, -76]];
const TORSO2 = [[-50, -86], [-88, -92], [-104, -76], [-148, -74], [-132, -52], [-156, -30], [-124, -26], [-126, 0], [-94, -8], [-80, 34], [-86, 62], [-68, 62], [-70, 100], [-44, 80], [-28, 104], [0, 84], [24, 106], [46, 82], [72, 98], [68, 62], [88, 58], [80, 34], [94, -8], [128, 2], [124, -28], [154, -34], [132, -52], [148, -76], [106, -76], [90, -94], [50, -86], [0, -76]];

const torso = two => sprite('boss-torso' + (two ? 2 : 1), 340, 230, 170, 110, g => {
  const body = two ? poly(TORSO2) : blob(TORSO1, .7);
  cel(g, body, { fill: SUIT, shade: SUITD, light: SUITL, lw: 4.5, d: 12 });
  g.save(); g.clip(body);
  g.globalAlpha = .38; for (let x = -165; x <= 165; x += 15) stroke(g, [[x, -100], [x * .72, 110]], 1.6, '#cfd6ff'); g.globalAlpha = 1;
  // omuz vatkası dikişleri
  g.setLineDash([5, 5]); stroke(g, [[-124, -12], [-112, -48], [-70, -76]], 2, '#aab4f5'); stroke(g, [[124, -12], [112, -48], [70, -76]], 2, '#aab4f5'); g.setLineDash([]);
  g.restore();
  // gömlek
  cel(g, poly([[-44, -84], [44, -84], [30, -34], [0, -16], [-30, -34]]), { fill: PAL.white, shade: '#cfc4ee', lw: 3, d: 7 });
  for (const s of [-1, 1]) cel(g, poly([[s * 40, -86], [s * 70, -72], [s * 58, -62], [s * 74, -52], [s * 52, -6], [s * 30, -34]]), { fill: '#4450ae', shade: SUITD, light: '#6a78d6', lw: 3.5, d: 6 });
  if (two) {
    // yarılan kumaşın altından taşan kızıl iç ışık, kaburga telleri
    for (const pts of [
      [[-128, -62], [-104, -50], [-112, -40], [-86, -26], [-92, -14], [-64, 8], [-90, -4], [-88, -18], [-118, -26], [-106, -36], [-136, -48]],
      [[132, -60], [104, -52], [116, -38], [84, -30], [96, -18], [62, 10], [94, -6], [86, -18], [122, -20], [110, -36], [140, -44]],
      [[-76, 30], [-52, 52], [-62, 58], [-30, 92], [-58, 76], [-54, 68], [-78, 62]],
      [[76, 24], [54, 50], [66, 56], [34, 94], [62, 78], [58, 68], [80, 58]]]) {
      const tear = poly(pts);
      cel(g, tear, { fill: '#ff2f6e', shade: '#a80f55', light: '#ff9a3a', lw: 4, d: 7 });
      stroke(g, [pts[1], pts[3], pts[5]], 3, '#ffe27a');
    }
    // sarkan kumaş parçaları
    for (const s of [-1, 1]) {
      cel(g, poly([[s * 110, -38], [s * 90, -28], [s * 112, -6]]), { fill: SUITL, shade: SUITD, lw: 3, d: 5 });
      cel(g, poly([[s * 60, 56], [s * 46, 52], [s * 42, 80]]), { fill: SUITL, shade: SUITD, lw: 3, d: 4 });
    }
  } else {
    // göğüs cebi, kalemler ve yapışkan notlar
    [['#ff3d4a', 92, -52, .15], ['#14c8b8', 101, -54, .28], ['#ffc928', 109, -50, .4]].forEach(([c, x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); cel(g, rr(-3.5, -20, 7, 30, 3), { fill: c, lw: 2.2 }); g.restore(); });
    cel(g, rr(82, -42, 38, 26, 4), { fill: '#3f4aa6', shade: SUITD, lw: 3, d: 5 });
    g.save(); g.translate(-104, -36); g.rotate(-.18); cel(g, rr(-17, -16, 34, 32, 2), { fill: '#ffe45c', shade: '#f2b81f', lw: 2.5, d: 5 }); label(g, '18:00?', 0, -4, 10, PAL.ink, 'center', null, 0); label(g, 'YOK!', 0, 8, 11, PAL.redD, 'center', null, 0); g.restore();
  }
  // kemer ve toka
  cel(g, rr(-70, 66, 140, 17, 5), { fill: '#5a2b1c', shade: '#3a1810', light: '#8a4a30', lw: 3, d: 4 });
  cel(g, rr(-19, 62, 38, 25, 6), { fill: PAL.gold, shade: '#d07a00', light: PAL.goldL, lw: 3, d: 5 }); label(g, '₺', 0, 75, 18, PAL.ink, 'center', null, 0);
});

// Fotokopi çenesi: üst kapak ve alt tepsi ayrı parçalar
const jawTop = two => sprite('boss-jawT' + (two ? 2 : 1), 160, 66, 80, 34, g => {
  cel(g, rr(-66, -26, 132, 42, 12), { fill: '#e8e4fb', shade: '#a99bd8', light: '#ffffff', lw: 4, d: 8 });
  cel(g, rr(-58, -12, 46, 18, 4), { fill: two ? '#ff3da8' : '#2fe6a0', lw: 2.5 }); label(g, two ? 'ACİL!!' : 'KOPYA', -35, -2.5, 11, PAL.ink, 'center', null, 0);
  [['#ff3d4a', 6], ['#ffc928', 22], ['#3ed67a', 38]].forEach(([c, x]) => cel(g, oval(x, -3, 6), { fill: c, lw: 2.2 }));
  for (let x = 49; x <= 57; x += 4) stroke(g, [[x, -10], [x, 4]], 2, '#7a6fae');
  for (let i = 0; i < 8; i++) { const x = -60 + i * 15.2; cel(g, poly([[x, 14], [x + 14, 14], [x + 7, 26 + (i % 3 === (two ? 1 : 0) ? 6 : 0)]]), { fill: PAL.white, shade: '#c9c0ea', lw: 2.5, d: 3 }); }
});
const jawBot = () => sprite('boss-jawB', 160, 70, 80, 30, g => {
  for (let i = 0; i < 7; i++) { const x = -52 + i * 15.2; cel(g, poly([[x, 0], [x + 14, 0], [x + 7, i % 3 === 1 ? -18 : -12]]), { fill: PAL.white, shade: '#c9c0ea', lw: 2.5, d: 3 }); }
  cel(g, poly([[-64, -2], [64, -2], [56, 24], [-56, 24]]), { fill: '#d3ccf4', shade: '#8f80c4', light: '#ffffff', lw: 4, d: 7 });
  cel(g, rr(-34, 7, 68, 9, 4), { fill: PAL.navyD, lw: 2 });
  cel(g, oval(50, 9, 4), { fill: '#ff8a2a', lw: 2 });
});

const drawer = () => sprite('boss-drawer', 100, 40, 50, 20, g => {
  for (let i = 0; i < 4; i++) cel(g, rr(-28 + i * 12, -17 + (i % 2) * 3, 15, 14, 2), { fill: ['#ffc928', '#ff6fae', '#ffe9c7', '#3ed67a'][i], lw: 2 });
  cel(g, rr(-42, -10, 84, 25, 5), { fill: '#2fc4c0', shade: '#0b7f90', light: '#8ff3e4', lw: 3.5, d: 6 });
  cel(g, rr(10, -4, 24, 10, 2), { fill: PAL.cream, lw: 2 }); stroke(g, [[14, 1], [29, 1]], 2, '#8a6fb0');
  cel(g, rr(-28, -1, 26, 7, 3), { fill: '#e8e4fb', shade: '#a99bd8', lw: 2.2, d: 3 });
});

const base = () => sprite('boss-base', 190, 84, 95, 24, g => {
  cel(g, rr(-17, -20, 34, 40, 8), { fill: '#8d86c8', shade: '#554c96', light: '#cfc9f4', lw: 4, d: 8 });
  cel(g, rr(-23, 4, 46, 12, 5), { fill: '#3a2a66', lw: 3 });
  for (const [x, y] of [[-70, 36], [70, 36], [-34, 46], [34, 46], [0, 30]]) {
    limb(g, [[0, 20], [x, y - 8]], 11, '#6c62ac', PAL.ink, 3.5);
    cel(g, oval(x, y + 3, 12, 11), { fill: '#463a7c', shade: '#2b1f55', light: '#8578c4', lw: 3.5, d: 5 }); fillPath(g, oval(x, y + 3, 4), '#cfc9f4');
  }
  cel(g, oval(0, 19, 22, 11), { fill: '#8d86c8', shade: '#554c96', light: '#cfc9f4', lw: 3.5, d: 5 });
});

const collar = () => sprite('boss-collar', 130, 60, 65, 24, g => {
  for (const s of [-1, 1]) cel(g, poly([[s * 4, 2], [s * 42, -18], [s * 52, 2], [s * 26, 26]]), { fill: PAL.white, shade: '#cfc4ee', lw: 3.5, d: 5 });
  cel(g, poly([[-13, 0], [13, 0], [9, 20], [-9, 20]]), { fill: PAL.red, shade: PAL.redD, light: '#ff8a80', lw: 3.5, d: 5 });
});

// Zımba eli: menteşe (40,0) noktasında, ağız sola bakar
const stapTop = () => sprite('boss-stapT', 150, 76, 100, 50, g => {
  for (let x = -54; x <= -6; x += 16) cel(g, poly([[x, 0], [x + 10, 0], [x + 5, 13]]), { fill: '#eef3ff', shade: '#9fb0d8', lw: 2.2, d: 2 });
  cel(g, blob([[44, 4], [44, -18], [16, -32], [-36, -28], [-66, -16], [-68, 2], [-20, 3]], .6), { fill: PAL.red, shade: PAL.redD, light: '#ff9a8a', lw: 4, d: 8 });
  stroke(g, [[-50, -20], [-22, -25]], 4, '#ffd9d2');
  cel(g, oval(-28, -13, 11, 10), { fill: PAL.yellow, lw: 3 }); fillPath(g, oval(-31, -12, 4, 6), PAL.ink);
  stroke(g, [[-44, -28], [-14, -19]], 6, PAL.ink);
});
const stapBot = () => sprite('boss-stapB', 150, 54, 100, 18, g => {
  cel(g, rr(-68, 4, 116, 20, 9), { fill: '#d63050', shade: '#8f1140', light: '#ff7a80', lw: 4, d: 7 });
  cel(g, rr(-62, 1, 56, 8, 3), { fill: '#dfe7ff', shade: '#8e9cc8', lw: 2.5, d: 3 });
  cel(g, oval(40, 4, 10), { fill: '#c9d2f2', shade: '#7e8ab8', light: '#ffffff', lw: 3, d: 4 });
});
const stamp = () => sprite('boss-stamp', 130, 130, 65, 62, g => {
  cel(g, oval(0, -40, 24, 19), { fill: '#d8813c', shade: '#97491f', light: '#ffc27a', lw: 4, d: 7 });
  cel(g, poly([[-12, -26], [12, -26], [18, 2], [-18, 2]]), { fill: '#b8622c', shade: '#7a3417', light: '#eaa05c', lw: 4, d: 6 });
  cel(g, rr(-46, -2, 92, 32, 9), { fill: '#5b4ab0', shade: '#362a78', light: '#8f80e0', lw: 4, d: 8 });
  cel(g, rr(-42, 30, 84, 12, 4), { fill: PAL.red, shade: PAL.redD, lw: 3.5, d: 4 });
  label(g, 'RET', 0, 14, 22, PAL.white);
  // sapı kavrayan kablo parmaklar
  for (const y of [-20, -10]) limb(g, [[-22, y - 2], [0, y + 5], [22, y - 2]], 6, '#463a7c', PAL.ink, 2.5);
});

const monitor = () => sprite('boss-monitor', 60, 52, 30, 24, g => {
  cel(g, rr(-23, -18, 46, 34, 7), { fill: '#d3ccf4', shade: '#8f80c4', light: '#ffffff', lw: 3.5, d: 5 });
  cel(g, rr(-17, -13, 34, 23, 3), { fill: PAL.navyD, lw: 2 });
  cel(g, rr(-8, 16, 16, 7, 2), { fill: '#8f80c4', lw: 2.5 });
});
const wing = () => sprite('boss-wing', 210, 140, 16, 96, g => {
  // sürekli form kâğıdı: delikli kenarlar ve yeşil çizgiler
  [[-.62, 176], [-.3, 164], [.02, 138], [.34, 106]].forEach(([a, len], i) => {
    g.save(); g.rotate(a);
    const q = poly([[0, -13], [len - 12, -19], [len, -8], [len - 10, -1], [len + 2, 8], [len - 14, 17], [0, 12]]);
    cel(g, q, { fill: i % 2 ? '#fff6e8' : PAL.white, shade: '#cbbdf0', lw: 3.5, d: 8 });
    for (let x = 30; x < len - 24; x += 22) fillPath(g, rr(x, -9, 11, 15, 1), '#bff0d4');
    for (let x = 18; x < len - 14; x += 12) { fillPath(g, oval(x, -13.5 - x / len * 4, 2), '#8a6fb0'); fillPath(g, oval(x, 11 + x / len * 3, 2), '#8a6fb0'); }
    g.restore();
  });
});
const sheet = () => sprite('boss-sheet', 34, 40, 17, 20, g => {
  cel(g, poly([[-12, -16], [6, -16], [13, -9], [12, 16], [-13, 15]]), { fill: PAL.white, shade: '#cbbdf0', lw: 2.5, d: 5 });
  for (let y = -8; y <= 8; y += 5.5) stroke(g, [[-7, y], [y > 5 ? 0 : 7, y]], 1.8, '#7f90d8');
});
const mug = () => sprite('boss-mug', 56, 50, 28, 26, g => {
  limb(g, [[12, -6], [24, 0], [12, 8]], 5, PAL.teal, PAL.ink, 2.5);
  cel(g, rr(-15, -14, 30, 32, 6), { fill: PAL.teal, shade: PAL.tealD, light: '#8ff3e4', lw: 3.5, d: 6 });
  cel(g, oval(0, -13, 14, 4.5), { fill: '#6b3420', lw: 2.5 }); label(g, '#1', 0, 4, 13, PAL.white);
});
const cactus = () => sprite('boss-cactus', 50, 60, 25, 40, g => {
  limb(g, [[0, 2], [0, -24]], 13, PAL.green, PAL.ink, 3); limb(g, [[-2, -8], [-13, -10], [-13, -20]], 7, PAL.green, PAL.ink, 3); limb(g, [[2, -13], [12, -15], [12, -23]], 7, PAL.green, PAL.ink, 3);
  cel(g, oval(1, -33, 5, 5), { fill: PAL.pink, lw: 2 });
  cel(g, poly([[-14, 0], [14, 0], [10, 17], [-10, 17]]), { fill: PAL.orange, shade: '#cc5418', light: '#ffc27a', lw: 3, d: 5 });
});

/* ---------------- Hareketli parçalar ---------------- */
// Kıvrılan kablo kol: kalın hortum + sarmal telefon kordonu + mavi ağ kablosu
function arm(g, x0, y0, x1, y1, bend, t, ph) {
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
  return bz(.5);
}

function icon(g, kind, t) {
  if (kind === 'mail') put(g, mailSprite(), 0, 0, Math.sin(t * 20) * .12, .9);
  else if (kind === 'clock') put(g, clockSprite(), 0, 0, Math.sin(t * 34) * .2, .72);
  else put(g, inviteSprite(0), 0, 0, Math.sin(t * 9) * .08, .9);
}

// Fotokopi ağzı: içi parlar, tarama ışığı gezer, kravat dil gibi sarkar
function maw(g, p) {
  const top = -10 - p.jaw * 6, bot = 32 + p.jaw * 26, h = bot - top;
  g.fillStyle = PAL.ink; g.fill(rr(-60, top, 120, h + 4, 8));
  g.fillStyle = p.mood; g.globalAlpha = .3 + p.charge * .35; g.fill(rr(-54, top + 4, 108, h - 4, 6)); g.globalAlpha = 1;
  glow(g, 0, (top + bot) / 2 + 4, 66 + p.charge * 36, p.mood, p.name === 'beaten' ? .35 : 1);
  glow(g, 0, (top + bot) / 2 + 4, 30, '#ffffff', p.name === 'beaten' ? .15 : .55);
  const sy = top + 14 + (Math.sin(p.t * (p.two ? 6 : 3.4)) * .5 + .5) * Math.max(0, h - 24);
  g.fillStyle = '#ffffffcc'; g.fillRect(-52, sy, 104, 3);
  // dil: kravat
  const len = 26 + p.jaw * 30, w = Math.sin(p.t * 6.5) * (4 + p.jaw * 5), x = -12, y = bot - 8;
  if (p.icon) { g.save(); g.translate(8, (top + bot) / 2 + 5); const s = .5 + p.charge * .6; g.scale(s, s); icon(g, p.icon, p.t); g.restore(); }
  put(g, jawBot(), 0, bot);
  const tie = new Path2D();
  tie.moveTo(x - 13, y); tie.bezierCurveTo(x - 14, y + len * .5, x - 34 + w, y + len * .6, x - 26 + w * 1.6, y + len);
  tie.lineTo(x - 12 + w * 1.6, y + len + 17); tie.lineTo(x + 2 + w * 1.6, y + len - 2);
  tie.bezierCurveTo(x + w, y + len * .6, x + 15, y + len * .4, x + 13, y); tie.closePath();
  g.fillStyle = PAL.red; g.fill(tie); g.lineWidth = 4; g.strokeStyle = PAL.ink; g.stroke(tie);
  g.beginPath(); g.moveTo(x, y + 4); g.quadraticCurveTo(x - 1 + w * .4, y + len * .6, x - 12 + w * 1.5, y + len + 6); g.lineWidth = 3.5; g.strokeStyle = PAL.redD; g.stroke();
  put(g, jawTop(p.two), 0, top - 12, p.name === 'beaten' ? .09 : Math.sin(p.t * 2.3) * .012);
}

function monitorEye(g, x, y, p, ph) {
  put(g, monitor(), x, y, Math.sin(p.t * 3 + ph) * .14);
  const lx = Math.sin(p.t * 1.7 + ph) * 4 - 3;
  if (p.name === 'beaten' || p.expr === 'hurt') { stroke(g, [[x - 7, y - 7], [x + 7, y + 5]], 3, PAL.white); stroke(g, [[x + 7, y - 7], [x - 7, y + 5]], 3, PAL.white); return; }
  fillPath(g, oval(x + lx, y - 1, 9, 8), p.mood); fillPath(g, oval(x + lx * 1.5, y - 1, 3, 6), PAL.ink);
  stroke(g, p.expr === 'laugh' ? [[x - 14, y - 10], [x, y - 13], [x + 14, y - 10]] : [[x - 14, y - 12], [x + lx, y - 6], [x + 14, y - 12]], 3.5, PAL.white);
}

function steam(g, x, y, t, n, size) {
  g.fillStyle = '#fff6ff';
  for (let i = 0; i < n; i++) {
    const u = (t * .9 + i / n) % 1; g.globalAlpha = (1 - u) * .7;
    g.beginPath(); g.arc(x + Math.sin(u * 7 + i) * 8, y - u * 58, size * (.35 + u * .85), 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}

function body(g, b, p) {
  const t = p.t, two = p.two, dead = p.name === 'beaten';
  if (two) {
    glow(g, 0, 0, 215, '#ff2f8e', dead ? .25 : .55 + Math.sin(t * 6) * .12);
    const f = dead ? .9 : Math.sin(t * 5.2) * .16 - p.charge * .3;
    for (const s of [-1, 1]) put(g, wing(), s * 70, -34, s * f, s * (dead ? .8 : 1), 1);
  }
  // dönen kâğıt girdabı (arka)
  const swirl = front => {
    for (let i = 0; i < 9; i++) {
      const a = t * (two ? 2.9 : 1.6) + i * TAU / 9, z = Math.sin(a);
      if ((z > 0) !== front) continue;
      put(g, sheet(), Math.cos(a) * (126 + hash(i) * 36), 116 + z * 24 - hash(i + 3) * 18, a * 1.3 + i, (.85 + z * .18) * Math.cos(t * 5 + i), .9 + z * .18);
    }
  };
  swirl(false);
  put(g, base(), 0, 100, Math.sin(t * 1.7) * .05 - p.rot * .6);
  // çekmece kaburgalar
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const slam = two ? Math.abs(Math.sin(t * 5 + i * 1.9 + s)) ** 3 : .5 + .5 * Math.sin(t * 1.8 - i * 1.3 + s);
    const out = 56 + (dead ? 34 : slam * 16 + p.dr * 20) - i * 4;
    put(g, drawer(), s * out, 8 + i * 25 + (dead ? i * 5 : 0), dead ? s * (.1 + i * .08) : 0, -s, 1);
  }
  const eL = arm(g, -116, -42, p.lx + 28, p.ly + 6, -34 + Math.max(0, p.ly - 60) * .3, t, 0);
  const eR = arm(g, 116, -42, p.rx, p.ry - 20, -42 + Math.max(0, p.ry - 60) * .3, t, 2.4);
  put(g, torso(two), 0, 0);
  // omuz süsleri
  if (!two) put(g, cactus(), -106, -88, Math.sin(t * 2.7) * .09 - p.rot * 2 - (dead ? .9 : 0));
  put(g, mug(), 108, -88 + (p.name === 'hurt' ? -Math.sin(p.k * Math.PI) * 40 : 0), Math.sin(t * 2.1) * .05 + (p.name === 'hurt' ? Math.sin(p.k * Math.PI) * 2 : dead ? 1.9 : 0));
  if (!dead) { steam(g, 108, -106, t, two ? 7 : 3, two ? 14 : 7); if (two) steam(g, -108, -82, t + .4, 7, 14); }
  maw(g, p);
  if ((b.hp ?? 1) < .25 && !dead) {
    g.fillStyle = '#6b4a9a';
    for (let i = 0; i < 8; i++) { const u = (t * .8 + i / 8) % 1, s = i % 2 ? 1 : -1; g.globalAlpha = (1 - u) * .6; g.beginPath(); g.arc(s * (70 + u * 46), 40 - u * 120, 6 + u * 16, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  }
  if (p.name === 'hurt' || (p.name === 'rage' && p.k > .35) || (p.name === 'enter' && p.k < .8)) {
    // patlayan kâğıtlar
    const u = p.name === 'rage' ? seg(p.k, .35, 1) : p.name === 'enter' ? seg(p.k, .1, .8) : p.k;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI * (.02 + hash(i + 9) * .96), d = 40 + ease(u) * (150 + hash(i) * 110);
      put(g, sheet(), Math.cos(a) * d * 1.1, 20 + Math.sin(a) * d * .8 + u * u * 170, u * 9 + i, .9 * Math.cos(u * 12 + i), .9, 1 - u * u);
    }
  }
  if (p.charge > .1 && p.name !== 'rage') {
    // göğse çekilen enerji zerreleri
    g.fillStyle = p.mood; g.strokeStyle = PAL.white;
    for (let i = 0; i < 10; i++) {
      const u = (t * 1.8 + hash(i)) % 1, a = i * 2.4, d = (1 - u) * 130 + 20;
      g.globalAlpha = p.charge * u; g.beginPath(); g.arc(Math.cos(a) * d, 8 + Math.sin(a) * d * .8, 3 + u * 4, 0, TAU); g.fill(); g.lineWidth = 2; g.stroke();
    }
    g.globalAlpha = 1;
  }
  // kafa
  const h = headPos(p);
  g.save(); g.translate(h.x, h.y); g.rotate(p.hr); g.scale(HEAD, HEAD);
  // ifade değişince yumuşak geçiş
  const ex = EXPR[p.expr] || p.expr, m = b.mimic || (b.mimic = { from: ex, to: ex, t0: t });
  if (m.to !== ex) { m.from = m.to; m.to = ex; m.t0 = t; }
  drawFace(g, b.face || DEFAULT_FACE, { expr: m.to, from: m.from, k: clamp((t - m.t0) / .16, 0, 1), look: b.look || { x: -.8, y: .2 }, mouth: p.mouth, blink: (t + .7) % 3.4 < .12 ? 1 : 0, t });
  g.restore();
  put(g, collar(), -5 + p.hx * .4, -68, p.hr * .25);
  if (two) { monitorEye(g, eL[0], eL[1] - 4, p, 0); monitorEye(g, eR[0], eR[1] - 4, p, 2); }
  // zımba
  g.save(); g.translate(p.lx, p.ly); g.rotate(p.la); g.scale(HAND, HAND);
  put(g, stapBot(), 0, 6, -p.open * .18);
  put(g, stapTop(), 40, 4, p.open * .72);
  if (p.name === 'mail' && p.k < .63 && p.charge > 0) put(g, mailSprite(), -46, -p.open * 26 + 4, Math.sin(t * 24) * .2, p.charge * 1.15);
  g.restore();
  put(g, stamp(), p.rx, p.ry, p.ra, HAND);
  if (p.name === 'meeting' && p.charge > 0) {
    // iki elde biriken toplantı davetleri
    for (const [x, y, s] of [[p.lx - 6, p.ly - 46, -1], [p.rx + 4, p.ry - 58, 1]]) {
      glow(g, x, y, 56 * p.charge, MOOD.meeting);
      put(g, inviteSprite(s > 0 ? 1 : 0), x, y, Math.sin(t * 8 + s) * .2, p.charge * 1.2);
    }
  }
  if (p.name === 'clock' && p.k < .66 && p.charge > 0) {
    const c = clockPos(p);
    glow(g, c.x, c.y, 62 * p.charge, MOOD.clock);
    put(g, clockSprite(), c.x, c.y, Math.sin(t * 38) * .22 * p.charge, p.charge * 1.3);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(c.x, c.y, 44 + i * 9 + Math.sin(t * 30) * 2, (s > 0 ? -.5 : Math.PI - .5), (s > 0 ? .2 : Math.PI + .2)); g.lineWidth = 4; g.strokeStyle = PAL.goldL; g.stroke(); }
  }
  swirl(true);
  if (dead && p.k > .25) {
    // baş üstünde dönen yıldız ve ataşlar
    for (let i = 0; i < 5; i++) {
      const a = t * 3.4 + i * TAU / 5, x = h.x + Math.cos(a) * 70, y = h.y - 80 + Math.sin(a) * 17;
      const star = []; for (let j = 0; j < 10; j++) { const r = j % 2 ? 5 : 12, q = j * Math.PI / 5 + a; star.push([x + Math.cos(q) * r, y + Math.sin(q) * r]); }
      const s = poly(star); g.fillStyle = i % 2 ? PAL.goldL : PAL.gold; g.fill(s); g.lineWidth = 2.5; g.strokeStyle = PAL.ink; g.stroke(s);
    }
  }
}

function transform(g, b, p) {
  g.translate(b.x, b.y); const s = (b.scale ?? 1) * SIZE; g.scale(s, s);
  g.translate(p.x, p.y + PIVOT); g.rotate(p.rot); g.scale(p.sx, p.sy); g.translate(0, -PIVOT);
}

let flashCv = null;
export function drawBoss(g, b) {
  const p = pose(b), f = clamp(b.flash || 0, 0, 1);
  g.save(); g.lineJoin = g.lineCap = 'round';
  if (f <= .01) { transform(g, b, p); body(g, b, p); g.restore(); return; }
  // beyaz çakma: ayrı tuvale çiz, yalnız boyalı pikselleri ağart
  const r = getRes() * (b.scale ?? 1) * SIZE * .6, W = 660, Ht = 640, ox = 330, oy = 360;
  if (!flashCv) flashCv = document.createElement('canvas');
  const cw = Math.ceil(W * r), ch = Math.ceil(Ht * r);
  if (flashCv.width !== cw || flashCv.height !== ch) { flashCv.width = cw; flashCv.height = ch; }
  const q = flashCv.getContext('2d');
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, cw, ch); q.setTransform(r, 0, 0, r, ox * r, oy * r); q.lineJoin = q.lineCap = 'round';
  body(q, b, p);
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = f * .85; q.fillStyle = '#fff'; q.fillRect(0, 0, cw, ch);
  q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  transform(g, b, p); g.drawImage(flashCv, -ox, -oy, W, Ht); g.restore();
}

/* ---------------- Saldırılar ---------------- */
const mailSprite = () => sprite('boss-mail', 64, 56, 32, 28, g => {
  cel(g, rr(-22, -15, 44, 31, 5), { fill: '#fff6e8', shade: '#d9c4f2', light: '#ffffff', lw: 3.5, d: 6 });
  // testere dişli kapak = ağız
  cel(g, poly([[-20, -13], [20, -13], [13, 0], [9, -5], [4, 7], [0, 0], [-4, 7], [-9, -5], [-13, 0]]), { fill: PAL.red, shade: PAL.redD, lw: 2.8, d: 4 });
  for (const s of [-1, 1]) { fillPath(g, oval(s * 9, -7, 5, 4.5), PAL.white); fillPath(g, oval(s * 9 - 2, -6.5, 2.3), PAL.ink); stroke(g, [[s * 17, -15], [s * 3, -8]], 4, PAL.ink); }
  cel(g, oval(20, -15, 9), { fill: PAL.red, shade: PAL.redD, lw: 2.8, d: 3 }); label(g, '!', 20, -15, 14, PAL.white, 'center', null, 0);
});
const flapWing = () => sprite('boss-mailwing', 40, 30, 6, 20, g => {
  cel(g, blob([[0, 2], [6, -12], [28, -17], [22, -8], [26, -3], [14, 0], [17, 6]], .4), { fill: PAL.white, shade: '#d9c4f2', lw: 2.8, d: 4 });
});
const clockSprite = () => sprite('boss-clock', 76, 78, 38, 40, g => {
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
const inviteSprite = v => sprite('boss-invite' + v, 64, 58, 32, 30, g => {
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
const beamTile = () => sprite('boss-beam', 130, 72, 0, 36, g => {
  g.fillStyle = lin(g, 0, -34, 0, 34, ['#ff2f6e', '#ff5aa8', '#8a3cf0', '#ff5aa8', '#ff2f6e']); g.fillRect(0, -32, 130, 64);
  for (const y of [-32, 23]) {
    g.save(); g.beginPath(); g.rect(0, y, 130, 9); g.clip(); g.fillStyle = PAL.yellow; g.fillRect(0, y, 130, 9);
    for (let x = -26; x < 150; x += 26) fillPath(g, poly([[x, y + 9], [x + 9, y], [x + 22, y], [x + 13, y + 9]]), PAL.ink);
    g.restore();
  }
  for (const y of [-33, 33, -22.5, 22.5]) stroke(g, [[-4, y], [134, y]], Math.abs(y) > 30 ? 4 : 2.5, PAL.ink);
});
const ballSprite = () => sprite('boss-paper', 46, 46, 23, 23, g => {
  cel(g, poly([[-16, -7], [-9, -17], [1, -13], [10, -18], [17, -6], [13, 1], [18, 10], [6, 17], [-3, 13], [-13, 16], [-18, 5], [-13, 0]]), { fill: PAL.white, shade: '#b9a8e8', light: '#ffffff', lw: 3.5, d: 7 });
  stroke(g, [[-9, -17], [-4, -4], [-13, 0]], 2, '#9a88cc'); stroke(g, [[-4, -4], [8, -2], [10, -18]], 2, '#9a88cc'); stroke(g, [[8, -2], [3, 8], [6, 17]], 2, '#9a88cc'); stroke(g, [[-13, 8], [3, 8]], 1.8, PAL.red);
});

function warnSign(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const tri = poly([[0, -28], [28, 20], [-28, 20]]);
  g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = PAL.ink; g.stroke(tri); g.fillStyle = PAL.yellow; g.fill(tri); g.lineWidth = 5; g.strokeStyle = PAL.yellow; g.stroke(tri);
  label(g, '!', 0, 4, 34, PAL.ink, 'center', null, 0); g.restore();
}

export function drawAttack(g, a, t) {
  const W = a.W || 960;
  g.save(); g.lineJoin = g.lineCap = 'round';
  if (a.kind === 'meeting-warn') {
    const k = clamp(a.k ?? 0, 0, 1), pulse = .5 + .5 * Math.sin(t * (10 + k * 22));
    g.fillStyle = '#ff2f6e'; g.globalAlpha = .08 + k * .2 + pulse * .08; g.fillRect(0, a.y - 32, W, 64);
    g.globalAlpha = .45 + pulse * .55; g.setLineDash([26, 14]); g.lineDashOffset = t * 160;
    stroke(g, [[0, a.y], [W, a.y]], 7 + k * 3, PAL.ink); stroke(g, [[0, a.y], [W, a.y]], 3 + k * 3, pulse > .5 ? PAL.yellow : '#ff2f6e');
    g.setLineDash([]); g.globalAlpha = 1;
    warnSign(g, W - 52, a.y, (.8 + pulse * .22) * Math.min(1, .4 + k * 4));
    label(g, 'TOPLANTI!', W - 92, a.y - 20, 22, PAL.yellow, 'right');
  } else if (a.kind === 'meeting') {
    const th = a.k === undefined ? 1 : clamp(Math.min(.3 + a.k * 7, .2 + (1 - a.k) * 8), 0, 1);
    for (let x = 0; x < W; x += 240) glow(g, x + 120 - (t * 600) % 240, a.y, 90 * th, '#ff3da8', .5);
    g.translate(0, a.y); g.scale(1, th * (1 + Math.sin(t * 34) * .035));
    const tile = beamTile();
    for (let x = -((t * 520) % 130); x < W; x += 130) g.drawImage(tile.img, x, -36, 131, 72);
    for (let i = 0, n = Math.ceil((W + 90) / 74); i < n; i++) {
      const x = W + 45 - ((t * 760 + i * 74) % (n * 74));
      put(g, inviteSprite(i % 2), x, Math.sin(t * 11 + i * 1.7) * 6, Math.sin(t * 7 + i) * .22, .82);
    }
    g.fillStyle = '#ffffffd0'; for (let i = 0; i < 12; i++) g.fillRect(W - ((t * (900 + hash(i) * 500) + hash(i + 5) * W) % (W + 90)), -20 + hash(i + 2) * 40, 34 + hash(i) * 40, 2.5);
  } else {
    const vx = a.vx || 0, vy = a.vy || 0, v = Math.hypot(vx, vy) || 1, ux = vx / v, uy = vy / v;
    g.translate(a.x, a.y);
    // hız izleri
    if (v > 40) for (let i = -1; i <= 1; i++) {
      const ox = -uy * i * 12, oy = ux * i * 12, s = 24, e = 46 + (i ? 0 : 16) + Math.sin(t * 30 + i) * 6;
      stroke(g, [[ox - ux * s, oy - uy * s], [ox - ux * e, oy - uy * e]], i ? 4 : 6, a.kind === 'paper' ? '#ffffffb0' : '#ff3d6ec0');
    }
    if (a.kind === 'mail') {
      glow(g, 0, 0, 40, '#ff3d4a', .8);
      g.rotate(clamp(Math.atan2(vy, -Math.abs(vx) || -1) - Math.PI, -TAU, 0) * -0 + clamp(uy, -1, 1) * (vx <= 0 ? -.5 : .5) + Math.sin(t * 18) * .08);
      const f = Math.sin(t * 26) * .55;
      for (const s of [-1, 1]) put(g, flapWing(), s * 19, -2, s * f, s, 1);
      const bite = 1 + Math.sin(t * 22) * .08; put(g, mailSprite(), 0, 0, 0, 1 / bite, bite);
    } else if (a.kind === 'clock') {
      glow(g, 0, 0, 52, '#ff8a2a', .75 + Math.sin(t * 16) * .2);
      const hop = 1 + Math.abs(Math.sin(t * 13)) * .1;
      put(g, clockSprite(), 0, 0, Math.sin(t * 34) * .2 + ux * .18, 2 - hop, hop);
    } else if (a.kind === 'paper') {
      glow(g, 0, 0, 30, '#ff3d6e', .6);
      put(g, ballSprite(), 0, 0, a.rot ?? t * 9);
    }
  }
  g.restore();
}

/* ---------------- Tanıtım kartı (1,8 sn) ---------------- */
export function drawIntroCard(g, W, k, face, t) {
  k = clamp(k, 0, 1);
  if (k <= 0 || k >= 1) return;
  const inn = back(seg(k, 0, .2)), out = seg(k, .86, 1) ** 2, pop = back(seg(k, .16, .34)), sub = back(seg(k, .28, .46));
  const cut = W * .47, H = 540;
  g.save(); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = PAL.ink; g.globalAlpha = .75 * Math.min(1, k * 8) * (1 - out); g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  // sol yarı: yakın plan yüz (yukarıdan kayar)
  g.save(); g.translate(-(1 - inn) * W * .6 - out * W * .75, 0);
  const left = poly([[-60, 0], [cut + 70, 0], [cut - 70, H], [-60, H]]);
  g.clip(left); g.fillStyle = PAL.orange; g.fill(left);
  const fx = cut * .5, fy = 262;
  g.fillStyle = PAL.yellow; g.beginPath();
  for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + t * .5; g.moveTo(fx, fy); g.arc(fx, fy, 900, a, a + TAU / 36); } g.fill();
  glow(g, fx, fy - 30, 300, '#fff08a');
  g.save(); g.translate(fx, fy + 6); const z = 1.66 + k * .22; g.scale(z, z);
  // yaka ve takım omuzları
  cel(g, blob([[-44, 80], [-108, 104], [-124, 180], [124, 180], [108, 104], [44, 80], [0, 92]], .5), { fill: SUIT, shade: SUITD, light: SUITL, lw: 2.2, d: 8 });
  drawFace(g, face || DEFAULT_FACE, { expr: k > .55 ? 'shout' : 'angry', look: { x: 0, y: 0 }, mouth: k > .55 ? 1 : 0, blink: 0, t });
  put(g, collar(), 0, 108, 0, 1.05);
  g.restore(); g.restore();
  // sağ yarı: başlık
  g.save(); g.translate((1 - inn) * W * .6 + out * W * .75, 0);
  const right = poly([[cut + 70, 0], [W + 60, 0], [W + 60, H], [cut - 70, H]]);
  g.save(); g.clip(right);
  g.fillStyle = lin(g, 0, 0, 0, H, ['#ff2f6e', '#c81d8f', '#5a22c0']); g.fill(right);
  for (let i = 0; i < 34; i++) {
    const y = hash(i) * H, len = 80 + hash(i + 1) * 220, x = W + 200 - ((t * (900 + hash(i + 2) * 900) + hash(i + 3) * 2000) % (W - cut + 500));
    g.globalAlpha = .18 + hash(i + 4) * .4; g.fillStyle = i % 3 ? '#fff' : PAL.yellow;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y - 3); g.lineTo(x + len, y + 3); g.fill();
  }
  g.globalAlpha = 1;
  g.restore(); g.restore();
  // çapraz şerit
  g.save(); g.translate(-(1 - inn) * W * .6 - out * W * .75, 0);
  stroke(g, [[cut + 76, -10], [cut - 76, H + 10]], 30, PAL.ink); stroke(g, [[cut + 76, -10], [cut - 76, H + 10]], 18, PAL.white); stroke(g, [[cut + 76, -10], [cut - 76, H + 10]], 6, PAL.yellow);
  g.restore();
  const tx = (cut + W) / 2 + out * W * .8, room = W - cut - 80;
  if (pop > 0 && k > .16) {
    g.save(); g.translate(tx, 214); g.rotate(-.075); const s = lerp(2.6, 1, pop) * (1 + Math.sin(t * 9) * .012); g.scale(s, s);
    const size = Math.min(140, room / 4);
    label(g, 'PATRON', 6, 9, size, PAL.ink, 'center', PAL.ink, size * .24);
    label(g, 'PATRON', 0, 0, size, PAL.yellow, 'center', PAL.ink, size * .17);
    g.restore();
  }
  if (sub > 0 && k > .28) {
    g.save(); g.translate(tx + (1 - sub) * 400, 350); g.rotate(-.075);
    const line = 'Mesai bitmeden çıkamazsın!';
    g.font = `38px ${FONT}`;
    const w = g.measureText(line).width + 44, s = Math.min(1, room / w); g.scale(s, s);
    cel(g, poly([[-w / 2 - 8, -27], [w / 2 + 12, -29], [w / 2 - 6, 27], [-w / 2 - 16, 24]]), { fill: PAL.white, shade: '#d9c4f2', lw: 5, d: 7 });
    label(g, line, 0, 0, 38, PAL.ink, 'center', null, 0);
    g.restore();
  }
  if (pop > 0 && k > .2) {
    [[mailSprite(), -.36, 84, 1.5], [clockSprite(), .37, 96, 1.25], [mailSprite(), .34, 456, 1.1], [inviteSprite(1), -.34, 462, 1.3]].forEach(([s, dx, y, z], i) =>
      put(g, s, tx + dx * room, y + Math.sin(t * 7 + i * 2) * 9, Math.sin(t * 9 + i) * .2, z * pop));
  }
  const flash = 1 - Math.abs(k - .19) / .05;
  if (flash > 0) { g.globalAlpha = flash * .7; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }
  g.restore();
}

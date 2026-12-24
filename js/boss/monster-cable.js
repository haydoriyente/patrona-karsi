// 3. bölüm, karanlık tünel: 1. hal yarı dönüşmüş, raylı koltuk bojisinde; 2. hal duvarlara tutunan dokunaçlar.
import { PAL, sprite, put, rr, oval, poly, cel, limb, glow, clamp, lerp, hash } from '../gfx.js';
import { TAU, CYAN, MAG, ACID, GOO, SUIT, SUITD, SUITL, headPos, stroke, torso, drawer, collar, monitor, maw, tentacle, neck, stalkEye, head, mugAndCactus, burst, hands, halo } from './monster-parts.js';

const SCREEN = ['#5dffd8', '#7ab8ff', '#ff8ae0'];

// raylı boji: iki teker takımı, koltuk mili ve kısa ray
const bogie = () => sprite('cable-bogie', 250, 80, 125, 20, g => {
  for (let x = -112; x <= 104; x += 27) cel(g, rr(x, 44, 14, 12, 2), { fill: '#4a3468', shade: GOO, lw: 2, d: 3 });
  cel(g, rr(-120, 37, 240, 10, 3), { fill: '#c9d8ff', shade: '#5a68a8', light: '#ffffff', lw: 3, d: 4 });
  cel(g, rr(-14, -16, 28, 34, 6), { fill: '#8d86c8', shade: '#554c96', light: '#cfc9f4', lw: 3.5, d: 6 });
  const q = poly([[-92, -2], [92, -2], [78, 24], [-78, 24]]); g.lineWidth = 9; g.strokeStyle = CYAN; g.stroke(q);
  cel(g, q, { fill: '#43388c', shade: '#231c5c', light: '#8a7ce0', lw: 4, d: 7 });
  for (let x = -54; x <= 54; x += 18) cel(g, rr(x - 6, 6, 12, 9, 2), { fill: PAL.yellow, shade: '#d07a00', lw: 2, d: 3 });
});
const wheel = () => sprite('cable-wheel', 56, 56, 28, 28, g => {
  cel(g, oval(0, 0, 23), { fill: '#d9e4ff', shade: '#6a74b8', light: '#ffffff', lw: 4, d: 6 }); cel(g, oval(0, 0, 16), { fill: '#43388c', shade: GOO, lw: 2.5, d: 4 });
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4; stroke(g, [[0, 0], [Math.cos(a) * 15, Math.sin(a) * 15]], 4, '#d9e4ff'); }
  cel(g, oval(0, 0, 6), { fill: PAL.gold, lw: 2 });
});
// yırtık kol ağzı
const cuff = () => sprite('cable-cuff', 70, 70, 35, 35, g => {
  const q = poly([[-24, -20], [4, -24], [24, -18], [12, -9], [28, -1], [13, 6], [26, 17], [2, 22], [-24, 18]]);
  g.lineWidth = 9; g.strokeStyle = CYAN; g.stroke(q); cel(g, q, { fill: SUIT, shade: SUITD, light: SUITL, lw: 4, d: 7 });
  stroke(g, [[-10, -18], [-10, 18]], 2, '#aab4f5');
});

function bolt(g, x0, y0, x1, y1, t, w = 3, color = CYAN) {
  const seed = Math.floor(t * 17);
  g.beginPath(); g.moveTo(x0, y0);
  for (let i = 1; i < 6; i++) { const u = i / 6, o = (hash(seed + i * 7) - .5) * 30; g.lineTo(lerp(x0, x1, u) + o, lerp(y0, y1, u) + (hash(seed * 3 + i) - .5) * 30); }
  g.lineTo(x1, y1);
  g.lineWidth = w * 3; g.strokeStyle = color; g.globalAlpha = .35; g.stroke(); g.globalAlpha = 1; g.lineWidth = w; g.strokeStyle = '#ffffff'; g.stroke();
}
function sparks(g, x, y, t, n, dir) {
  const seed = Math.floor(t * 14);
  g.beginPath();
  for (let i = 0; i < n; i++) { const a = dir + (hash(seed + i) - .5) * 2.4, d = 10 + hash(seed * 5 + i) * 38; g.moveTo(x + Math.cos(a) * d * .35, y + Math.sin(a) * d * .35); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  g.lineWidth = 3; g.strokeStyle = '#fff6b0'; g.stroke();
}

// kablo ucundaki ekran: kayan satırlar
function screen(g, x, y, p, i, sc) {
  const col = SCREEN[i % 3];
  g.save(); g.translate(x, y); g.rotate(Math.sin(p.t * 2 + i * 2) * .14); g.scale(sc, sc);
  put(g, monitor(), 0, 0);
  g.fillStyle = col; g.fillRect(-15, -11, 30, 19); g.fillStyle = GOO;
  if (p.expr === 'hurt' || p.name === 'beaten') for (let j = 0; j < 8; j++) g.fillRect(-15 + hash(j + Math.floor(p.t * 20)) * 24, -11 + j * 2.4, 7, 2);
  else { g.fill(oval((p.look?.x ?? -1) * 5, -2 + (p.look?.y ?? 0) * 3, 4, 7)); for (let j = 0; j < 3; j++) g.fillRect(-13, -9 + ((j * 7 + p.t * 16) % 18), 8 + hash(j + i) * 8, 1.6); }
  g.restore();
}

const bursts = (g, sx, sy, hx, hy, t, ph) => {
  // koldan fışkıran kablo demeti
  for (let i = 0; i < 3; i++) {
    const spread = (i - 1) * 46, mx = lerp(sx, hx, .5) + Math.sign(sx) * 18, my = lerp(sy, hy, .5) + spread - 14;
    tentacle(g, sx, sy, mx, my, lerp(sx, hx, .72 + (i === 1 ? .2 : 0)), lerp(sy, hy, .72) + spread * .8, 17, t * 1.4, ph + i * 2.1, 9, ['#3c2286', '#2a5ab0', '#6a2f92'][i], i !== 1);
  }
};

const wirePos = p => Math.max(p.top + 14, -252);

export function cableBody(g, b, p) {
  const t = p.t, dead = p.name === 'beaten', wy = wirePos(p), ride = dead ? 0 : Math.sin(t * 21) * 1.2;
  glow(g, 20, -60, 118, '#35d8ff', .3);
  // katener teli ve pantograf
  stroke(g, [[-250, wy], [260, wy]], 6, PAL.ink); stroke(g, [[-250, wy - 1], [260, wy - 1]], 2.5, '#ffd9a0');
  const kx = 112 + Math.sin(t * 3) * 4;
  limb(g, [[72, -50], [148, -140], [kx, wy + 9]], 8, '#8d86c8', PAL.ink, 3, false);
  cel(g, rr(kx - 30, wy + 3, 60, 9, 4), { fill: PAL.red, shade: PAL.redD, lw: 3, d: 3 });
  // boji
  g.save(); g.translate(0, ride);
  put(g, bogie(), 0, 104);
  for (const x of [-92, -48, 48, 92]) put(g, wheel(), x, 128, -t * 14 + x);
  g.restore();
  put(g, torso(), 0, 0);
  maw(g, p);
  mugAndCactus(g, p, 122, -134, -112, -110);
  burst(g, p);
  const h = headPos(p);
  neck(g, -8, -78, h.x + 8 - p.hr * 50, h.y + 62, t);
  head(g, b, p);
  put(g, collar(), -10 + p.hx * .4, -68, p.hr * .25);
  stalkEye(g, -96, -82, -168, -150 + Math.sin(t * 2) * 6, p, 0);
  stalkEye(g, 120, -104, 190, -156, p, 2.4);
  // kollar: kablo demetleri, boşta sallanan uçlar
  for (const [x, y, s, i] of [[-126, -44, -1, 0], [132, -66, 1, 1], [-126, -44, -1, 2], [132, -66, 1, 3]]) {
    const sw = dead ? 0 : Math.sin(t * 3 + i * 1.7) * 18, low = i < 2;
    tentacle(g, x, y, x + s * (80 + (low ? 0 : 20)), y + (low ? 20 : -84), x + s * (low ? 108 : 84) + sw, y + (low ? 118 : -96 - sw), 18, t * 1.6, i * 1.9, 12, i % 2 ? '#2a5ab0' : '#6a2f92');
  }
  bursts(g, -124, -44, p.lx + 30, p.ly + 4, t, 0);
  bursts(g, 130, -66, p.rx - 4, p.ry - 22, t, 3.1);
  put(g, cuff(), -126, -44, Math.atan2(p.ly + 44, p.lx + 126));
  put(g, cuff(), 132, -66, Math.atan2(p.ry + 40, p.rx - 132));
  hands(g, p);
  cableLights(g, p);
}

function walls(p) {
  const top = p.top - 6, fl = p.floor;
  return [[-60, -60, -170, -200, -214, top], [30, -76, -10, -230, 96, top], [78, -40, 190, -170, 246, top + 30], [-50, 66, -200, 90, -170, fl], [52, 72, 30, 180, 108, fl], [86, 20, 190, 40, 250, fl - 60]];
}

export function cable2Body(g, b, p) {
  const t = p.t, dead = p.name === 'beaten', e = clamp(p.ext, .06, 1.08), W = walls(p);
  halo(g, p.base, 0, -30, 130, '#35d8ff', .32);
  // duvara, tavana, zemine tutunan dokunaçlar
  W.forEach(([x0, y0, cx, cy, x1, y1], i) => {
    const droop = dead ? .55 : 0, sway = Math.sin(t * 2.2 + i * 1.9) * 10;
    const tx = lerp(x0, x1, e), ty = lerp(lerp(y0, y1, e), p.floor, droop);
    if (e > .9 && !dead) { halo(g, p.base, x1, y1, 30, ACID, .7); g.beginPath(); for (let j = 0; j < 5; j++) { const a = j * 1.3 + i; g.moveTo(x1, y1); g.lineTo(x1 + Math.cos(a) * (20 + hash(i + j) * 18), y1 + Math.sin(a) * (20 + hash(j) * 14)); } g.lineWidth = 3; g.strokeStyle = '#eaffd0'; g.stroke(); }
    tentacle(g, x0, y0, lerp(x0, cx, e) + sway, lerp(y0, cy, e), tx, ty, i % 2 ? 30 : 36, t * (dead ? .3 : 1), i * 1.7, dead ? 3 : 11, i % 2 ? '#2a4aa8' : '#4c2f9a');
  });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(g, drawer(), s * (58 + p.dr * 22 + Math.sin(t * 3 - i) * 8), 16 + i * 26, 0, -s, 1);
  put(g, torso(), 0, 14);
  g.save(); g.translate(0, 14); maw(g, p); g.restore();
  mugAndCactus(g, p, 122, -120, -112, -96);
  burst(g, p);
  const h = headPos(p);
  // başın etrafında ışık veren ekranlar
  halo(g, p.base, h.x - 80, h.y + 20, 70, SCREEN[0], .6); halo(g, p.base, h.x + 84, h.y, 70, SCREEN[2], .6);
  for (const [dx, dy, i] of screens(p)) limb(g, [[h.x * .3, -70], [h.x + dx * .9, h.y + dy + 56], [h.x + dx, h.y + dy]], 7, '#3c2286', CYAN, 1.6);
  neck(g, -6, -60, h.x + 8 - p.hr * 50, h.y + 62, t);
  head(g, b, p);
  put(g, collar(), -10 + p.hx * .4, -54, p.hr * .25);
  screens(p).forEach(([dx, dy, i]) => screen(g, h.x + dx, h.y + dy, p, i, 1.08));
  bursts(g, -124, -30, p.lx + 30, p.ly + 4, t, 0);
  bursts(g, 130, -52, p.rx - 4, p.ry - 22, t, 3.1);
  hands(g, p);
  cableLights(g, p);
}

const screens = p => [[-112, -44, 0], [-108, 46, 1], [106, -62, 2], [122, 26, 0]].map(([x, y, i]) => [x + Math.sin(p.t * 1.6 + x) * 6, y + Math.cos(p.t * 2.1 + y) * 7, i]);

/** Kendi ışıkları: gözler, ağız, ekranlar, kıvılcım. Karanlığın üstüne de çizilebilir. */
export function cableLights(g, p) {
  const t = p.t; if (p.name === 'beaten') return;
  const two = p.v === 'cable2', my = two ? 34 : 20;
  glow(g, 0, my, 54 + p.charge * 30, p.mood, .65);
  const h = headPos(p);
  if (two) {
    for (const [dx, dy, i] of screens(p)) halo(g, p.base, h.x + dx, h.y + dy, 30, SCREEN[i % 3], .6);
    const W = walls(p);
    if (p.ext > .9) for (let i = 0; i < W.length; i++) { const [x0, y0, cx, cy, x1, y1] = W[i], u = (t * .9 + i * .17) % 1, v = 1 - u; glow(g, v * v * x0 + 2 * u * v * cx + u * u * x1, v * v * y0 + 2 * u * v * cy + u * u * y1, 17, i % 2 ? CYAN : MAG); }
  } else {
    const wy = wirePos(p), kx = 112 + Math.sin(t * 3) * 4;
    glow(g, kx, wy, 44 + Math.sin(t * 43) * 12, '#bff4ff', .9);
    bolt(g, kx - 26, wy, kx + 30, wy - 4, t, 2.5);
    sparks(g, kx, wy + 2, t, 6, Math.PI / 2);
    for (const x of [-92, 92]) sparks(g, x, 142, t + x, 4, x < 0 ? -2.7 : -.4);
    for (const [x, y] of [[-168, -150], [190, -156]]) glow(g, x, y, 30, p.mood, .8);
  }
  // elden ele atlayan ark
  if (p.charge > .25 || p.name === 'transform') bolt(g, p.lx + 40, p.ly - 20, p.rx - 40, p.ry - 30, t, 3, MAG);
}

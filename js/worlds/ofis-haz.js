// Ofis engelleri, platformlar, uyarı rozetleri ve kırık parçalar.
import { PAL, sprite, put, rr, oval, poly, blob, cel, limb, glow, label, clamp, hash, zoomed } from '../gfx.js';
import { HAZARDS as STREET, wireHits, drawWarn as streetWarn } from '../street-props.js';
import { drawDebris as streetDebris } from '../street-fx.js';
import { icedCup } from '../drinks.js';

const TAU = Math.PI * 2, INK = PAL.ink;
const DR = '#ff2448', DRD = '#b80f4e', DRL = '#ff7a8c', MG = '#ff2e9a', MGD = '#b3147a', MGL = '#ff86c8', WY = '#fff6c8', YL = '#ffd21e';
const F = (g, p, c) => { g.fillStyle = c; g.fill(p); };
const S = (g, p, c = INK, w = 3.5) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
const R = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; if (r) g.fill(rr(x, y, w, h, r)); else g.fillRect(x, y, w, h); };
const line = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); return p; };
const red = (g, p, o) => cel(g, p, { fill: DR, shade: DRD, light: DRL, lw: 4, ...o });
function stripes(g, path, a = YL, b = DR, step = 12, lw = 3.5) {
  g.save(); g.clip(path); g.fillStyle = a; g.fillRect(-400, -400, 800, 1200);
  g.fillStyle = b; for (let x = -416; x < 1000; x += step * 2) g.fill(poly([[x, -100], [x + step, -100], [x + step - 700, 600], [x - 700, 600]])); g.restore(); S(g, path, INK, lw);
}
const aura = (g, x, y, r, t, c = '#ff2e6a') => glow(g, x, y, r, c, .38 + Math.sin(t * 7) * .14);
const ground = (g, x, rx) => F(g, oval(x, 470, rx, 5.5), 'rgba(40,5,80,.34)');
const rivet = (g, x, y) => { F(g, oval(x, y, 2.4), INK); F(g, oval(x - .6, y - .6, .9), '#ffe8c0'); };
/** Kızgın göz çifti */
function eyes(g, x, y, r, gap) {
  for (const d of [-1, 1]) { const ex = x + d * gap; F(g, oval(ex, y, r), '#fff27a'); S(g, oval(ex, y, r), INK, 2.5); F(g, oval(ex - r * .28, y + r * .2, r * .44), DR); F(g, oval(ex - r * .34, y + r * .14, r * .2), INK); limb(g, [[ex - d * -r * 1.2, y - r * 1.5], [ex - d * r * 1.1, y - r * .5]], 3.4, INK, INK, 0); }
}
const paperPiece = (g, x, y, a, s = 1) => { g.save(); g.translate(x, y); g.rotate(a); const p = rr(-8 * s, -10 * s, 16 * s, 20 * s, 1.5); F(g, p, '#fffaf2'); S(g, p, INK, 1.8); R(g, -5 * s, -5 * s, 10 * s, 1.6, '#8a70b8'); R(g, -5 * s, -1, 10 * s, 1.6, '#8a70b8'); R(g, -5 * s, 4 * s, 6 * s, 1.6, DR); g.restore(); };

/* ---------- Turnike ---------- */
const COL = 480;
const gateCol = () => sprite('of-h-gate', 106, COL, 8, 0, g => {
  const body = rr(10, -12, 70, COL + 24, 4);
  cel(g, body, { fill: '#d5d8f4', shade: '#8d86c4', light: '#fff', lw: 4, d: 14 });
  stripes(g, rr(10, -12, 15, COL + 24, 2), YL, INK, 9, 3); stripes(g, rr(65, -12, 15, COL + 24, 2), DR, WY, 9, 3);
  for (let y = 18; y < COL; y += 58) {
    R(g, 28, y, 34, 2.4, '#8d86c4'); R(g, 28, y + 2.4, 34, 1.4, '#fff'); [30, 60].forEach(x => rivet(g, x, y + 9));
    cel(g, rr(31, y + 16, 28, 30, 7), { fill: '#4b2c78', shade: '#321a58', light: '#8a68c4', lw: 3, d: 5 });
    S(g, oval(45, y + 31, 8), '#7af6ff', 2); F(g, oval(45, y + 31, 3), '#7af6ff');
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(34, y + 26); g.lineTo(42, y + 19); g.stroke();
  }
});
// geçide bakan uç: kart okuyucu kafası
const gateHead = () => sprite('of-h-ghead', 120, 76, 60, 38, g => {
  red(g, rr(-49, -30, 98, 60, 15), { d: 10 }); stripes(g, rr(-49, -30, 98, 13, 6), YL, INK, 8, 3);
  stripes(g, rr(-49, 17, 98, 13, 6), YL, INK, 8, 3);
  cel(g, rr(-36, -15, 72, 30, 7), { fill: '#2b1a50', light: '#5c4290', lw: 3 });
  label(g, 'KART!', 9, 0, 14, '#ff6a80', 'center', INK, 0);
  [-43, 43].forEach(x => rivet(g, x, 0));
});
function gate(g, o, t) {
  const top = o.gy - o.gh / 2, bot = o.gy + o.gh / 2, s = gateCol(), k = s.img.width / s.w;
  const seg = (y, h) => { if (h > 1) g.drawImage(s.img, 0, 0, s.img.width, Math.min(COL, h) * k, o.x - 8, y, s.w, Math.min(COL, h)); };
  aura(g, o.x + 45, top, 80, t); aura(g, o.x + 45, bot, 80, t);
  seg(0, top); seg(bot, 470 - bot); if (470 - bot > 8) ground(g, o.x + 45, 52);
  const on = Math.sin(t * 9) > 0;
  [top - 30, bot + 30].forEach(y => {
    put(g, gateHead(), o.x + 45, y);
    glow(g, o.x + 19, y, 18, '#ff2e4a', on ? 1 : .35); F(g, oval(o.x + 19, y, 6), on ? '#ff5a6a' : '#8a1438'); S(g, oval(o.x + 19, y, 6), INK, 2);
  });
  // açık geçit: yeşil oklar
  for (let i = 0; i < 3; i++) { const a = (t * 2.4 + i / 3) % 1, x = o.x + 78 - a * 66; g.globalAlpha = Math.sin(a * Math.PI); limb(g, [[x + 8, o.gy - 12], [x - 4, o.gy], [x + 8, o.gy + 12]], 4.5, '#5cff9a', INK, 2, false); g.globalAlpha = 1; }
  // kapak çubukları
  [top + 4, bot - 4].forEach(y => { R(g, o.x + 8, y - 3, 74, 6, 'rgba(255,60,100,.5)', 3); R(g, o.x + 12, y - 1, 66, 2, '#fff', 1); });
}

/* ---------- Cinli yazıcı ---------- */
const printerS = () => sprite('of-h-printer', 150, 170, 15, 15, g => {
  // üst kapak (ağız gibi açık)
  cel(g, poly([[18, 16], [104, -4], [114, 14], [28, 34]]), { fill: '#c9c4ec', shade: '#8d80c0', light: '#fff', lw: 4 }); R(g, 46, 14, 40, 5, '#4b2c78', 2);
  cel(g, rr(8, 30, 104, 58, 12), { fill: '#eae6fb', shade: '#a89ad6', light: '#fff', lw: 4, d: 10 });
  cel(g, rr(4, 84, 112, 52, 9), { fill: '#b9b0e4', shade: '#7a6cb4', light: '#e0dcf8', lw: 4, d: 8 });
  // ağız: kâğıt dişler
  const mouth = blob([[14, 62], [40, 56], [82, 56], [108, 62], [98, 84], [60, 92], [24, 84]], .5);
  cel(g, mouth, { fill: '#4a0a4a', lw: 4 }); g.save(); g.clip(mouth);
  F(g, oval(60, 92, 30, 14), MG);
  for (let x = 16; x < 108; x += 13) { F(g, poly([[x, 54], [x + 12, 54], [x + 6, 70]]), '#fff'); S(g, poly([[x, 54], [x + 12, 54], [x + 6, 70]]), INK, 1.6); F(g, poly([[x + 6, 94], [x + 18, 94], [x + 12, 79]]), '#fff'); S(g, poly([[x + 6, 94], [x + 18, 94], [x + 12, 79]]), INK, 1.6); }
  g.restore(); S(g, mouth, INK, 4);
  // çekmeceler, kablo, uyarı şeridi
  stripes(g, rr(12, 98, 96, 12, 4), YL, DR, 9, 3); cel(g, rr(20, 114, 80, 15, 4), { fill: '#eae6fb', lw: 2.5 }); R(g, 46, 119, 28, 5, '#4b2c78', 2);
  [16, 92].forEach(x => cel(g, rr(x, 134, 14, 7, 3), { fill: '#4b2c78', lw: 3 }));
  limb(g, [[112, 112], [132, 122], [124, 140]], 5, '#4b2c78', INK, 2);
  red(g, rr(88, 34, 20, 10, 3), { lw: 2 }); F(g, oval(20, 40, 3.4), '#3ed67a');
});
function printer(g, o, t) {
  const sh = Math.sin(t * 41 + o.seed) * 2.2, x = o.x + sh, y = o.y + Math.abs(Math.sin(t * 23)) * -2;
  ground(g, o.x + 60, 66); aura(g, o.x + 60, o.y + 70, 100, t, '#ff2ec0');
  put(g, printerS(), x, y);
  eyes(g, x + 58, y + 44, 10, 21);
  // fırlayan sayfalar
  for (let i = 0; i < 4; i++) { const a = (t * 1.2 + i / 4 + o.seed) % 1; g.globalAlpha = clamp((1 - a) * 2.5, 0, 1); paperPiece(g, x + 40 - a * 30 + i * 14, y + 8 - Math.sin(a * Math.PI * .8) * 62, a * 7 + i, .85); g.globalAlpha = 1; }
  for (let i = 0; i < 3; i++) { const a = (t * .9 + i / 3) % 1; F(g, oval(x + 92 + a * 18, y + 6 - a * 40, 4 + a * 8), `rgba(150,110,190,${(.7 * (1 - a)).toFixed(2)})`); }
}

/* ---------- Kâğıt uçak ---------- */
const planeS = () => sprite('of-h-plane', 76, 54, 8, 12, g => {
  cel(g, poly([[-2, 14], [52, -3], [40, 13]]), { fill: '#e4dcf8', shade: '#b0a0dc', lw: 3.5 });
  cel(g, poly([[-2, 14], [54, 16], [34, 31]]), { fill: '#fffaf2', shade: '#cdbbe8', light: '#fff', lw: 3.5 });
  cel(g, poly([[18, 17], [46, 20], [26, 32]]), { fill: '#c4b4e8', lw: 2.5 });
  limb(g, [[22, 8], [42, 3]], 4, DR, DR, 0); limb(g, [[34, 24], [45, 19]], 3, DR, DR, 0);
  F(g, oval(19, 15.5, 4), YL); S(g, oval(19, 15.5, 4), INK, 1.5); F(g, oval(18, 16, 1.8), DR); limb(g, [[11, 9], [25, 13]], 2.6, INK, INK, 0);
});
function plane(g, o, t) {
  const b = Math.sin(t * 9 + o.seed) * 2.5;
  aura(g, o.x + 24, o.y + 13 + b, 44, t);
  for (let i = 0; i < 3; i++) { const a = (t * 3 + i / 3) % 1; R(g, o.x + 50 + a * 40, o.y + 2 + i * 10 + b, 22 * (1 - a), 2.6, 'rgba(255,255,255,.85)', 2); }
  put(g, planeS(), o.x, o.y + b, Math.sin(t * 9 + o.seed + 1) * .05);
}

/* ---------- Kaçak sandalye ---------- */
const chairS = () => sprite('of-h-chair', 130, 140, 16, 12, g => {
  // ayak ve gövde
  limb(g, [[45, 82], [45, 105]], 9, '#c9c4ec', INK, 3.5);
  [[[45, 100], [14, 112]], [[45, 100], [76, 112]], [[45, 100], [45, 114]]].forEach(p => limb(g, p, 7, '#4b2c78', INK, 3.5));
  limb(g, [[62, 74], [76, 62], [76, 40]], 8, '#4b2c78', INK, 3.5, false);
  red(g, blob([[54, -2], [80, 2], [88, 30], [84, 58], [62, 60], [56, 30]], .6), { d: 9 });
  stripes(g, rr(60, 8, 22, 9, 4), YL, INK, 6, 2.5);
  red(g, rr(10, 64, 68, 20, 10), { d: 7 }); R(g, 16, 68, 52, 3, '#ffb0b8', 2);
  limb(g, [[58, 66], [52, 46], [28, 46]], 7, '#4b2c78', INK, 3.5, false); cel(g, rr(20, 40, 24, 9, 4), { fill: '#7c55ac', lw: 3 });
});
function chairWheel(g, x, y, a) { cel(g, oval(x, y, 9), { fill: '#4b2c78', light: '#7c55ac', lw: 3.5 }); F(g, oval(x, y, 4), YL); limb(g, [[x, y], [x + Math.cos(a) * 6, y + Math.sin(a) * 6]], 2, INK, INK, 0); }
function chair(g, o, t) {
  const hop = -Math.abs(Math.sin(t * 17 + o.seed)) * 3, x = o.x, y = o.y + hop;
  ground(g, x + 45, 46); aura(g, x + 45, y + 55, 78, t);
  for (let i = 0; i < 4; i++) { const a = (t * 2.6 + i / 4) % 1; R(g, x + 86 + a * 46, o.y + 30 + i * 20, 30 * (1 - a), 3, 'rgba(255,255,255,.8)', 2); }
  put(g, chairS(), x, y);
  eyes(g, x + 70, y + 32, 7, 9);
  [14, 45, 76].forEach((a, i) => chairWheel(g, x + a, o.y + 111 - (i === 1 ? 0 : 2), -t * 22 + i));
  for (let i = 0; i < 4; i++) { const a = (t * 1.5 + i / 4) % 1; g.globalAlpha = clamp((1 - a) * 2, 0, 1); paperPiece(g, x + 30 + a * 90 + i * 6, y + 56 - Math.sin(a * Math.PI) * (50 + i * 8), a * 9 + i, .7); g.globalAlpha = 1; }
}

/* ---------- Tavandan sallanan: floresan sırası / avize ---------- */
const AMP = .14, PIV = 80;
const lightsS = () => sprite('of-h-lights', 180, 190, 90, 4, g => {
  [-52, 52].forEach(x => { limb(g, [[x, 0], [x, 100]], 4, '#c9c4ec', INK, 2.5); for (let y = 8; y < 96; y += 14) S(g, oval(x, y, 3.4, 6), INK, 2); });
  red(g, rr(-75, 96, 150, 40, 10), { d: 9 }); stripes(g, rr(-75, 96, 150, 13, 5), YL, INK, 8, 3);
  [-66, 66].forEach(x => rivet(g, x, 124));
  cel(g, rr(-66, 134, 132, 18, 8), { fill: '#eaffff', shade: '#9fe8ff', light: '#fff', lw: 4 });
  R(g, -54, 140, 30, 4, '#fff', 2);
  S(g, line([[-8, 134], [4, 142], [-4, 146], [8, 152]]), INK, 2.4);
  // kopan floresan tüpü
  g.save(); g.translate(38, 160); g.rotate(.5); cel(g, rr(-28, -6, 56, 12, 6), { fill: '#eaffff', shade: '#9fe8ff', lw: 3.5 }); cel(g, rr(-32, -6, 9, 12, 3), { fill: YL, lw: 2.5 }); g.restore();
  limb(g, [[-40, 150], [-50, 166], [-42, 178]], 3, YL, INK, 2);
});
const chandS = () => sprite('of-h-chand', 180, 200, 90, 4, g => {
  limb(g, [[0, 0], [0, 70]], 6, YL, INK, 3); for (let y = 8; y < 66; y += 15) S(g, oval(0, y, 6, 8), INK, 2.4);
  [[-68, 122], [-38, 142], [38, 142], [68, 122]].forEach(([x, y]) => { limb(g, [[0, 100], [x * .55, y + 26], [x, y]], 8, '#ffb000', INK, 3.5); red(g, rr(x - 12, y - 8, 24, 13, 5), { lw: 3 }); cel(g, rr(x - 5, y - 30, 10, 24, 3), { fill: WY, shade: YL, lw: 3, d: 3 }); });
  cel(g, blob([[0, 62], [20, 84], [14, 116], [24, 134], [0, 156], [-24, 134], [-14, 116], [-20, 84]], .6), { fill: '#ffc928', shade: '#d8761a', light: WY, lw: 4, d: 8 });
  cel(g, rr(-22, 78, 44, 9, 4.5), { fill: '#fff08a', shade: '#d8761a', lw: 3, d: 3 }); cel(g, rr(-25, 120, 50, 10, 5), { fill: '#fff08a', shade: '#d8761a', lw: 3, d: 3 }); [-14, 0, 14].forEach(x => rivet(g, x, 125));
  [-52, -24, 0, 24, 52].forEach((x, i) => { const y = 150 - Math.abs(x) * .22; limb(g, [[x, y - 6], [x, y + 8]], 1.6, INK, INK, 0); cel(g, poly([[x, y + 6], [x + 8, y + 17], [x, y + 34 - (i % 2) * 6], [x - 8, y + 17]]), { fill: MG, shade: MGD, light: MGL, lw: 3, d: 4 }); });
});
function hangHits(o) {
  const a = (o.k || 0) * AMP, s = Math.sin(a), c = Math.cos(a), top = PIV;
  const at = (lx, ly) => [top + lx * c - ly * s, lx * s + ly * c];
  const box = (lx, ly, w, h) => { const [x, y] = at(lx, ly); return { x: x - w / 2, y: y - h / 2, w, h }; };
  const chain = [20, 48, 76].map(y => { const [x, yy] = at(0, y); return { x, y: yy, r: 10 }; });
  return o.b ? [box(0, 108, 58, 90), box(-52, 122, 44, 44), box(52, 122, 44, 44), box(0, 164, 76, 30), ...chain]
    : [box(-25, 126, 100, 58), box(50, 126, 48, 58), box(34, 164, 46, 26), ...[20, 50, 80].flatMap(y => [-52, 52].map(x => { const [px, py] = at(x, y); return { x: px, y: py, r: 6 }; }))];
}
function hanging(g, o, t) {
  const a = (o.k || 0) * AMP, px = o.x + PIV, fl = Math.sin(t * 29 + o.seed) + Math.sin(t * 8) > -.5;
  g.save(); g.translate(px, o.y); g.rotate(a);
  aura(g, 0, 130, 105, t, o.b ? '#ff2e9a' : '#ff2e6a');
  if (o.y > 3) for (const x of o.b ? [0] : [-52, 52]) { R(g, x - 4, -o.y - 20, 8, o.y + 24, INK); R(g, x - 1.5, -o.y - 20, 3, o.y + 24, o.b ? YL : '#c9c4ec'); }
  put(g, o.b ? chandS() : lightsS(), 0, 0);
  if (o.b) eyes(g, 0, 103, 6.5, 8.5);
  if (o.b) for (const [x, y] of [[-68, 122], [-38, 142], [38, 142], [68, 122]]) { const f = Math.sin(t * 15 + x) * 2; glow(g, x, y - 38, 20, '#ffb040', .9); F(g, blob([[x - 4, y - 32], [x + f, y - 48], [x + 4, y - 32]], .8), '#ffe25a'); }
  else {
    if (fl) glow(g, 0, 144, 80, '#aef4ff', .75);
    for (let i = 0; i < 7; i++) { const k = (t * 1.6 + hash(i)) % 1; R(g, 4 + (hash(i + 3) - .5) * 90 * k, 146 + k * k * 90, 2.6, 6 * (1 - k) + 2, k < .5 ? '#fff8b0' : YL); }
  }
  g.restore();
}

/* ---------- Ağ kablosu (elektrik arklı) ---------- */
const plugS = () => sprite('of-h-plug', 56, 44, 28, 22, g => {
  red(g, rr(-18, -12, 26, 24, 5), {}); cel(g, rr(5, -9, 16, 18, 3), { fill: '#eaf6ff', shade: '#a8c4e8', lw: 3 }); for (let y = -5; y < 8; y += 4) R(g, 11, y, 9, 1.8, YL);
  stripes(g, rr(-13, -12, 9, 24, 2), YL, INK, 5, 2);
});
function cable(g, o, t) {
  const len = o.len || 200, a = o.ang || 0, dx = Math.cos(a) * len, dy = Math.sin(a) * len;
  const x0 = o.x + Math.max(0, -dx), y0 = o.y + Math.max(0, -dy), x1 = x0 + dx, y1 = y0 + dy;
  const drop = (x, y, s) => { const p = new Path2D(); p.moveTo(x, y); p.bezierCurveTo(x + s * 46, y - 30, x - s * 30, y - 120, x + s * 20 + Math.sin(t * 3 + s) * 8, -12); S(g, p, INK, 10); S(g, p, s > 0 ? '#2f9bff' : '#14c8b8', 5); };
  drop(x0, y0, -1); drop(x1, y1, 1);
  STREET.wires.draw(g, o, t);
  put(g, plugS(), x0, y0, a); put(g, plugS(), x1, y1, a + Math.PI);
}

/* ---------- Devrilen dosya dolabı ---------- */
const cabinetS = () => sprite('of-h-cab', 150, 260, 36, 18, g => {
  red(g, rr(4, 30, 92, 198, 8), { d: 12 });
  for (let i = 0; i < 4; i++) {
    const y = 36 + i * 47, out = [0, 18, 0, 11][i];
    if (out) { cel(g, rr(12 - out, y + 4, 80, 34, 3), { fill: '#8a1446', lw: 3 }); [0, 1, 2, 3, 4].forEach(j => cel(g, rr(18 - out + j * 13, y - 3 - (j % 2) * 4, 12, 20, 2), { fill: ['#ffd21e', '#fffaf2', '#7af6ff'][j % 3], lw: 2 })); }
    cel(g, rr(10 - out, y + 10, 80, 34, 5), { fill: '#ff4a62', shade: DRD, light: DRL, lw: 3.5, d: 6 });
    cel(g, rr(36 - out, y + 16, 28, 10, 2), { fill: WY, lw: 2 }); label(g, ['ACİL', 'BÜTÇE', 'İZİNLER', 'ZAM?'][i], 50 - out, y + 21.5, 7, INK, 'center', INK, 0);
    cel(g, rr(38 - out, y + 31, 24, 7, 3.5), { fill: '#c9c4ec', lw: 2.5 });
  }
  stripes(g, rr(4, 28, 92, 11, 4), YL, INK, 8, 3);
  // tepedeki klasör kulesi
  [[10, 12, MG, -.04], [22, -3, '#2f9bff', .1], [8, -14, YL, -.12]].forEach(([x, y, c, a]) => { g.save(); g.translate(x + 34, y + 8); g.rotate(a); cel(g, rr(-32, -8, 66, 15, 3), { fill: c, shade: 'rgba(60,10,90,.3)', lw: 3 }); R(g, -24, -7, 10, 13, WY); g.restore(); });
});
const tiltOf = o => (o.k || 0) * .55;
function cabinetHits(o) {
  const a = -tiltOf(o), s = Math.sin(a), c = Math.cos(a), px = a ? 4 : 0;
  const at = (lx, ly, r) => ({ x: px + (lx - 4) * c - (ly - 228) * s, y: 228 + (lx - 4) * s + (ly - 228) * c, r });
  return [at(52, 190, 40), at(50, 122, 42), at(50, 60, 40), at(46, 10, 24), at(40, 218, 16), at(76, 218, 16)];
}
function cabinet(g, o, t) {
  const a = -tiltOf(o), j = (o.k || 0) > .02 ? Math.sin(t * 34) * .012 : Math.sin(t * 5 + o.seed) * .006;
  ground(g, o.x + 46 - (o.k || 0) * 34, 58 + (o.k || 0) * 20); aura(g, o.x + 50 - (o.k || 0) * 50, o.y + 110, 115, t);
  g.save(); g.translate(o.x + 4, o.y + 228); g.rotate(a + j); put(g, cabinetS(), -4, -228); g.restore();
  for (let i = 0; i < 4; i++) { const k = (t * .8 + i / 4 + o.seed) % 1; g.globalAlpha = clamp((1 - k) * 3, 0, 1); paperPiece(g, o.x + 4 - k * 36 - i * 6, o.y + 60 + i * 24 + k * k * 90, k * 6 + i, .85); g.globalAlpha = 1; }
}

/* ---------- Damacana gayzeri ---------- */
const SH = 290;
const coolerS = () => sprite('of-h-cooler', 110, 130, 15, 34, g => {
  cel(g, rr(8, 30, 64, 62, 10), { fill: '#f0ecff', shade: '#a89ad6', light: '#fff', lw: 4, d: 9 });
  cel(g, rr(16, 40, 48, 24, 6), { fill: '#4b2c78', lw: 3 }); eyes(g, 40, 54, 6, 11);
  red(g, rr(14, 68, 20, 11, 4), { lw: 2.5 }); cel(g, rr(46, 68, 20, 11, 4), { fill: '#2f9bff', lw: 2.5 });
  stripes(g, rr(8, 80, 64, 12, 4), YL, DR, 8, 3);
  // patlak damacana
  cel(g, poly([[18, 32], [14, -4], [24, 6], [32, -14], [40, 2], [50, -18], [56, 4], [66, -8], [62, 32]]), { fill: '#7fdcff', shade: '#3a9ae0', light: '#e8fbff', lw: 4 });
});
function geyserHits(o) {
  const h = SH * (o.k || 0), base = { x: 8, y: SH - 90, w: 64, h: 90 };
  return h > 100 ? [base, { x: 24, y: SH - h + 22, w: 32, h: h - 110 }, { x: 40, y: SH - h + 24, r: 24 }] : [base];
}
function cooler(g, o, t) {
  const h = SH * (o.k || 0), base = o.y + SH, tip = base - Math.max(h, 96);
  ground(g, o.x + 40, 46); aura(g, o.x + 40, base - 50, 70, t);
  if (h > 100) {
    const y0 = base - 92, w = i => 17 + Math.sin(i * 1.9 - t * 22) * 4;
    const L = [], Rr = []; for (let i = 0; i <= 8; i++) { const y = y0 + (tip + 22 - y0) * i / 8; L.push([o.x + 40 - w(i), y]); Rr.unshift([o.x + 40 + w(i + 3), y]); }
    glow(g, o.x + 40, tip + 30, 60, '#4ad8ff', .7);
    const col = blob([...L, ...Rr], .7); S(g, col, INK, 8); F(g, col, '#4ac8ff'); g.save(); g.clip(col);
    R(g, o.x + 29, tip, 9, y0 - tip, '#c8f6ff'); R(g, o.x + 48, tip, 7, y0 - tip, '#2a84e0');
    for (let i = 0; i < 9; i++) { const k = (t * 2.8 + i / 9) % 1; R(g, o.x + 26 + hash(i) * 28, y0 - k * (y0 - tip), 3, 14, '#fff', 2); } g.restore();
    const cap = blob([[-30, 20], [-34, 2], [-18, -4], [-12, -16], [6, -12], [22, -16], [26, -2], [36, 8], [26, 22], [10, 14], [-6, 22]].map(([a, b]) => [o.x + 40 + a + Math.sin(t * 13 + a) * 2, tip + b]), .7);
    S(g, cap, INK, 8); F(g, cap, '#e8fbff'); F(g, oval(o.x + 46, tip + 8, 14, 8), '#8fe0ff');
    for (let i = 0; i < 9; i++) { const k = (t * 1.7 + i / 9) % 1, d = i % 2 ? 1 : -1, x = o.x + 40 + d * (14 + k * (24 + i * 3)), y = tip + 4 - Math.sin(k * 2.6) * 26 + k * k * 46; const p = oval(x, y, 4.5 * (1 - k) + 2, 6 * (1 - k) + 2); S(g, p, INK, 3); F(g, p, '#8fe8ff'); }
  }
  put(g, coolerS(), o.x, base - 92 + (h > 100 ? Math.sin(t * 40) * 1.5 : 0));
  if (h <= 100) for (let i = 0; i < 3; i++) { const k = (t * 2 + i / 3) % 1; S(g, oval(o.x + 26 + i * 14, base - 106 - k * 26, 3 + i), `rgba(190,245,255,${(1 - k).toFixed(2)})`, 2); }
}

/* ---------- Uçan kahve kupası ---------- */
const mugS = () => sprite('of-h-mug', 90, 80, 14, 16, g => {
  S(g, oval(42, 26, 10, 11), INK, 13); S(g, oval(42, 26, 10, 11), DR, 6);
  red(g, blob([[6, 8], [40, 8], [39, 38], [32, 45], [14, 45], [7, 38]], .3), { d: 7 });
  R(g, 9, 22, 28, 12, WY, 3); label(g, 'PATRON', 23, 28, 6.4, DRD, 'center', INK, 0);
  cel(g, oval(23, 9, 17, 6), { fill: '#6a2a14', lw: 3.5 });
});
function mug(g, o, t) {
  const rot = -.35 + Math.sin(t * 6 + o.seed) * .18;
  aura(g, o.x + 25, o.y + 23, 46, t);
  for (let i = 0; i < 6; i++) { const k = (t * 2.2 + i / 6) % 1, x = o.x + 34 + k * 56, y = o.y + 2 + Math.sin(i * 2) * 9 + k * k * 30, p = oval(x, y, 6 * (1 - k) + 1.6); S(g, p, INK, 2.6); F(g, p, i % 2 ? '#a8581e' : '#d8903c'); }
  g.save(); g.translate(o.x + 25, o.y + 23); g.rotate(rot); put(g, mugS(), -25, -23);
  const s = Math.sin(t * 17) * 2;
  cel(g, blob([[-18, -15], [-12, -27 - s], [-4, -17], [6, -31 + s], [12, -16], [26, -22 - s], [18, -10], [-4, -11]], .6), { fill: '#8a4418', shade: '#5a2408', light: '#d8903c', lw: 3, d: 3 });
  g.restore();
}

/* ---------- Tablo ---------- */
const hz = (w, h, place, hits, draw) => ({ w, h, place, hits, draw, hitsFor: () => hits });
export const HAZARDS = {
  turnike: { w: 90, h: 470, place: 'floor', draw: gate, hitsFor: o => [{ x: 6, y: 0, w: 78, h: Math.max(0, o.gy - o.gh / 2) }, { x: 6, y: o.gy + o.gh / 2, w: 78, h: Math.max(0, 470 - o.gy - o.gh / 2) }] },
  yazici: hz(120, 140, 'floor', [{ x: 8, y: 30, w: 104, h: 106 }, { x: 24, y: 4, w: 82, h: 28 }], printer),
  kagit: hz(50, 26, 'air', [{ x: 4, y: 7, w: 42, h: 17 }], plane),
  sandalye: hz(90, 120, 'floor', [{ x: 12, y: 60, w: 68, h: 56 }, { x: 54, y: 4, w: 32, h: 56 }, { x: 20, y: 40, w: 30, h: 20 }], chair),
  avize: { w: 160, h: 190, place: 'hang', draw: hanging, hitsFor: hangHits },
  kablo: { w: 200, h: 200, place: 'air', draw: cable, hitsFor: wireHits },
  dosya: { w: 110, h: 230, place: 'floor', draw: cabinet, hitsFor: cabinetHits },
  sebil: { w: 80, h: SH, place: 'floor', draw: cooler, hitsFor: geyserHits },
  kupa: hz(50, 46, 'air', [{ x: 4, y: 6, w: 42, h: 38 }], mug),
  kargo: STREET.courier
};

/* ---------- Platformlar ---------- */
const tableS = () => sprite('of-p-table', 460, 150, 20, 30, g => { // 0 = üst yüzey
  for (const x of [46, 350]) { cel(g, rr(x, 16, 24, 92, 5), { fill: '#8a5a58', shade: '#5c3450', light: '#c08a7a', lw: 3 }); cel(g, rr(x - 14, 100, 52, 11, 5), { fill: '#c9c4ec', shade: '#8d80c0', lw: 3 }); }
  limb(g, [[70, 78], [350, 78]], 8, '#8d80c0', INK, 2.5);
  limb(g, [[120, 26], [128, 58], [150, 74]], 3, '#4b2c78', '#4b2c78', 0); limb(g, [[292, 26], [280, 62], [300, 76]], 3, '#14c8b8', '#14c8b8', 0);
  // masa üstü: dizüstü, sandviç, konferans örümceği, buzlu kahve
  for (const [x, f] of [[46, 1], [326, -1]]) { g.save(); g.translate(x, 0); g.scale(f, 1); cel(g, poly([[0, -28], [32, -28], [38, 1], [6, 1]]), { fill: '#c9c4ec', shade: '#8d80c0', light: '#fff', lw: 2.5 }); F(g, oval(18, -13, 4), '#7af6ff'); R(g, 6, -1, 50, 4, '#8d80c0', 2); g.restore(); }
  for (const x of [112, 142]) { cel(g, poly([[x, 1], [x + 28, 1], [x + 8, -14]]), { fill: '#ffd590', shade: '#d89048', lw: 2.5, d: 3 }); R(g, x + 6, -4, 18, 3, '#6fd06a'); R(g, x + 8, -1.6, 17, 2, '#ff6a6a'); }
  [[-30, 3], [0, 4], [30, 3]].forEach(([d, y]) => limb(g, [[210, -7], [210 + d, y]], 6, '#4b2c78', INK, 2)); cel(g, oval(210, -7, 17, 7), { fill: '#6a4ca0', light: '#9a7cd0', lw: 2.5 }); F(g, oval(210, -9, 3.4), '#3ed67a');
  g.save(); g.translate(266, -12); g.scale(.55, .55); icedCup(g, 'americano'); g.restore(); g.save(); g.translate(394, -10); g.scale(.5, .5); icedCup(g, 'matcha'); g.restore();
  // tabla
  cel(g, rr(0, 0, 420, 26, 9), { fill: '#e8a86c', shade: '#b4704c', light: '#ffd8a0', lw: 4, d: 7 });
  R(g, 8, 3, 404, 3.4, '#fff0c8', 2);
  for (let x = 30; x < 400; x += 46) limb(g, [[x, 13 + hash(x) * 5], [x + 20 + hash(x + 1) * 12, 14 + hash(x + 2) * 4]], 1.4, '#b4704c', '#b4704c', 0);
  cel(g, rr(168, 30, 84, 20, 5), { fill: '#fff6e8', lw: 2.5 }); label(g, 'TOPLANTI-3', 210, 40.5, 10, '#6a2a68', 'center', INK, 0);
});
const cupboardS = () => sprite('of-p-cup', 270, 180, 15, 34, g => {
  cel(g, rr(6, 8, 228, 112, 7), { fill: '#7fd0bc', shade: '#4a9a94', light: '#c4f4e0', lw: 4, d: 10 });
  for (let i = 0; i < 3; i++) { const x = 14 + i * 72; cel(g, rr(x, 30, 68, 80, 5), { fill: '#a8e4cc', shade: '#68b4a4', light: '#dcfff0', lw: 2.5, d: 5 }); cel(g, rr(x + (i === 0 ? 54 : 8), 62, 6, 20, 3), { fill: '#fff6e8', lw: 2 }); }
  cel(g, rr(100, 40, 40, 17, 3), { fill: '#fff6e8', lw: 2 }); label(g, 'ARŞİV', 120, 49, 9, '#3a5a68', 'center', INK, 0);
  [[30, '#ffd21e'], [183, '#ff8f7e']].forEach(([x, c]) => { g.save(); g.translate(x, 96); g.rotate(-.1); cel(g, rr(-10, -10, 22, 20, 3), { fill: c, lw: 2 }); R(g, -6, -4, 13, 1.8, INK); R(g, -6, 2, 9, 1.8, INK); g.restore(); });
  [14, 204].forEach(x => cel(g, rr(x, 118, 22, 12, 4), { fill: '#4b6a8a', lw: 3 }));
  // üstündekiler
  for (const [x, w, c] of [[24, 34, '#ff8f7e'], [28, 28, '#8f9ae0']].map((v, i) => [v[0], v[1], v[2]])) cel(g, rr(x, x === 24 ? -8 : -15, w, 8, 2), { fill: c, lw: 2.5 });
  cel(g, poly([[182, 1], [204, 1], [200, -16], [186, -16]]), { fill: '#ffc94a', shade: '#d88a2a', lw: 2.5 }); for (let i = 0; i < 5; i++) limb(g, [[193, -16], [180 + i * 7, -26 - (i % 2) * 6]], 4, '#4fb287', INK, 1.5);
  cel(g, rr(0, 0, 240, 17, 6), { fill: '#fff6e8', shade: '#d4bcd8', light: '#fff', lw: 4, d: 5 });
});
export const PLATFORMS = {
  masa: { w: 420, h: 110, draw: (g, o) => { F(g, oval(o.x + 210, o.y + 112, 205, 7), 'rgba(40,5,80,.26)'); put(g, tableS(), o.x, o.y); } },
  dolap: { w: 240, h: 130, draw: (g, o) => { F(g, oval(o.x + 120, o.y + 131, 124, 7), 'rgba(40,5,80,.3)'); put(g, cupboardS(), o.x, o.y); } }
};

/* ---------- Uyarı rozetleri ---------- */
const warnS = kind => sprite('of-warn' + kind, 100, 80, 50, 40, g => {
  cel(g, poly([[-26, -13], [-46, 0], [-26, 13]]), { fill: DR, lw: 4 });
  red(g, oval(0, 0, 29), { d: 7 }); stripes(g, oval(0, 0, 23), YL, WY, 7, 3);
  if (kind === 'kagit') { cel(g, poly([[-20, 2], [17, -15], [9, 1]]), { fill: '#e4dcf8', lw: 3 }); cel(g, poly([[-20, 2], [18, 3], [5, 15]]), { fill: '#fff', shade: '#cdbbe8', lw: 3 }); }
  else if (kind === 'kupa') { S(g, oval(10, 2, 7, 8), INK, 9); S(g, oval(10, 2, 7, 8), MG, 4); cel(g, rr(-15, -8, 24, 24, 5), { fill: MG, shade: MGD, light: MGL, lw: 3 }); cel(g, blob([[-15, -9], [-9, -19], [-3, -11], [4, -20], [10, -8]], .6), { fill: '#8a4418', lw: 2.5 }); }
  else { red(g, rr(2, -18, 13, 24, 6), { fill: '#4b2c78', shade: '#321a58', light: '#8a68c4', lw: 2.5 }); cel(g, rr(-15, 0, 28, 9, 4), { fill: '#4b2c78', lw: 2.5 }); limb(g, [[-2, 8], [-2, 14]], 4, '#4b2c78', INK, 2); limb(g, [[-13, 17], [-2, 13], [10, 17]], 3, '#4b2c78', INK, 2, false); [-13, 10].forEach(x => F(g, oval(x, 18, 3), INK)); }
});
export function drawWarn(g, x, y, k, t, kind) {
  if (kind === 'kargo' || !['sandalye', 'kagit', 'kupa'].includes(kind)) return streetWarn(g, x, y, k, t, 'courier');
  k = clamp(k, 0, 1);
  const rate = 7 + k * 20, p = Math.abs(Math.sin(t * rate)), s = 1 + p * (.1 + k * .14);
  glow(g, x, y, 56 + p * 16, '#ff1f4f', .55 + k * .35);
  zoomed(1.25, () => put(g, warnS(kind), x, y, Math.sin(t * rate * 2) * .06 * k, s));
  cel(g, oval(x + 21 * s, y - 21 * s, 10 * s), { fill: p > .5 ? '#fff27a' : '#fff', lw: 3, d: 3 });
  label(g, '!', x + 21 * s, y - 21 * s, 17 * s, DR, 'center', INK, 0);
}

/* ---------- Kırık parçalar ---------- */
const C = (g, p, fill, shade, lw = 3) => cel(g, p, { fill, shade, light: 'rgba(255,255,255,.55)', lw, d: 4 });
const sheetBit = g => paperPiece(g, 0, 0, .2, 1.3);
const metal = g => C(g, poly([[-16, -7], [10, -10], [16, 4], [2, 9], [-13, 6]]), '#d5d8f4', '#8d86c4');
const stripBit = g => stripes(g, poly([[-17, -7], [15, -9], [19, 6], [-13, 8]]), YL, DR, 7, 3);
const panel = c => g => C(g, blob([[-15, -11], [9, -13], [16, 8], [2, 3], [-14, 12]], .2), c, 'rgba(70,0,90,.35)');
const wheelBit = g => { C(g, oval(0, 0, 10), '#4b2c78'); F(g, oval(0, 0, 4), YL); };
const bolt = g => { C(g, poly([[-3, -15], [9, -15], [2, -3], [10, -3], [-7, 16], [-2, 2], [-10, 2]]), YL, '#ff8a2a', 2.5); };
const glassBit = c => g => C(g, poly([[-10, 9], [-3, -13], [11, 3]]), c, 'rgba(40,60,160,.3)', 2.5);
const drop = c => g => { const p = blob([[0, -13], [7, 2], [4, 10], [-4, 10], [-7, 2]], .7); C(g, p, c, 'rgba(20,40,120,.3)'); };
const gear = g => { C(g, poly(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, r = i % 4 < 2 ? 12 : 8; return [Math.cos(a) * r, Math.sin(a) * r]; })), '#c9c4ec', '#8d80c0', 2.5); F(g, oval(0, 0, 3), INK); };
const cord = g => { limb(g, [[-16, 7], [0, -10], [16, 4]], 6, '#2f9bff', INK, 2.5); limb(g, [[16, 4], [21, 9]], 4, YL, INK, 1.5); };
const PIECES = {
  turnike: [metal, stripBit, panel(DR), metal, bolt, stripBit, panel('#4b2c78'), gear],
  yazici: [sheetBit, panel('#eae6fb'), sheetBit, gear, sheetBit, panel('#b9b0e4'), sheetBit, bolt],
  kagit: [sheetBit, glassBit('#fffaf2'), glassBit('#e4dcf8'), sheetBit, glassBit('#fffaf2'), sheetBit, glassBit('#e4dcf8'), glassBit('#fff')],
  sandalye: [wheelBit, panel(DR), sheetBit, wheelBit, panel(DR), metal, wheelBit, sheetBit],
  avize: [glassBit('#cfe4ff'), stripBit, glassBit(MG), bolt, glassBit('#eaffff'), panel(YL), glassBit('#cfe4ff'), metal],
  kablo: [cord, bolt, metal, cord, bolt, cord, metal, bolt],
  dosya: [panel(DR), sheetBit, panel(YL), sheetBit, panel('#2f9bff'), sheetBit, panel(DR), sheetBit],
  sebil: [drop('#7fdcff'), panel('#f0ecff'), drop('#4ac8ff'), glassBit('#7fdcff'), drop('#e8fbff'), panel(YL), drop('#7fdcff'), glassBit('#c8f6ff')],
  kupa: [panel(DR), drop('#a8581e'), panel(DR), drop('#8a4418'), glassBit(WY), drop('#d8903c'), panel(DR), drop('#a8581e')]
};
const piece = (kind, i) => sprite(`of-db-${kind}-${i}`, 60, 56, 30, 28, PIECES[kind][i]);
export function drawDebris(g, d) {
  if (d.kind === 'kargo') return streetDebris(g, { ...d, kind: 'courier' });
  if (!PIECES[d.kind]) return;
  put(g, piece(d.kind, (d.i | 0) % 8), d.x, d.y, d.rot || 0, 1, 1, clamp((1 - (d.k || 0)) * 3, 0, 1));
}

export function bakeHazards() {
  gateCol(); gateHead(); printerS(); planeS(); chairS(); lightsS(); chandS(); plugS(); cabinetS(); coolerS(); mugS(); tableS(); cupboardS();
  zoomed(1.25, () => ['sandalye', 'kagit', 'kupa'].forEach(warnS));
}

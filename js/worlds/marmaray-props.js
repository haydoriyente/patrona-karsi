// Tünel engelleri, bakım vagonu platformu, uyarı rozetleri ve kırık parçalar.
import { PAL, sprite, put, rr, oval, poly, blob, lin, limb, glow, label, clamp, hash, zoomed } from '../gfx.js';
import { HAZARDS as STREET } from '../street-props.js';
import { drawDebris as streetDebris } from '../street-fx.js';
import { TAU, INK, F, S, R, L, C, mod, path, stripes, rivet, shade, spark, bolt, aura, DR, DRD, DRL, MG, MGD, WY, YL, AMBER, TURQ } from './marmaray-kit.js';

const red = (g, p, lw = 4, d = 7) => C(g, p, DR, DRD, DRL, lw, d);
const steel = (g, p, lw = 3.5, d = 5) => C(g, p, '#c8d8ee', '#7c88bc', '#fff', lw, d);

/* ---------- Tren ---------- */
function face(g, x, y, k) { // penceredeki yolcular
  const skin = ['#ffc196', '#d8926c', '#ffd8b4'][k % 3], shirt = ['#7a3cf0', '#14c8b8', '#ff8a2a', '#2f7bff', '#3ed67a'][k % 5];
  C(g, blob([[x - 20, y + 34], [x - 14, y + 12], [x + 14, y + 12], [x + 20, y + 34]], .5), shirt, null, null, 2.5);
  C(g, oval(x, y, 13.5, 14), skin, null, null, 2.5);
  F(g, blob([[x - 14, y - 2], [x - 12, y - 14], [x + 4, y - 18], [x + 15, y - 8], [x + 4, y - 9], [x - 8, y - 6]], .7), ['#5a2b1c', '#2b1240', '#c87a3c', '#d8d0e0'][k % 4]);
  const mood = k % 5, eye = (dx, r = 4) => { F(g, oval(x + dx, y - 1, r), '#fff'); S(g, oval(x + dx, y - 1, r), INK, 1.4); F(g, oval(x + dx - 1.4, y - 1, 1.8), INK); };
  if (mood === 1) { [-6, 5].forEach(d => L(g, [[x + d - 3.4, y], [x + d + 3.4, y]], INK, 2)); F(g, oval(x - 1, y + 8, 2.6, 2), '#7a2448'); label(g, 'z', x + 19, y - 17, 11, '#fff', 'center', INK, 3); }
  else { eye(-6, mood === 0 ? 5 : 4); eye(5, mood === 0 ? 4.4 : 3.6); C(g, oval(x - 1, y + 7.5, mood === 0 ? 4 : 5.5, mood === 0 ? 5 : 2.4), '#7a2448', null, null, 1.6); }
  if (mood === 2) { R(g, x - 26, y + 6, 11, 18, INK, 3); R(g, x - 24, y + 9, 7, 11, TURQ, 1); }
  if (mood === 3) { limb(g, [[x + 12, y + 20], [x + 24, y - 4]], 6, skin, INK, 2.2); C(g, oval(x + 25, y - 8, 6, 7), skin, null, null, 2.2); }
  if (mood === 4) { C(g, oval(x + 17, y + 18, 9, 8), '#e8944c', null, null, 2); C(g, poly([[x + 9, y + 14], [x + 10, y + 3], [x + 16, y + 11]]), '#e8944c', null, null, 2); C(g, poly([[x + 19, y + 11], [x + 26, y + 4], [x + 26, y + 15]]), '#e8944c', null, null, 2); [14, 21].forEach(d => F(g, oval(x + d, y + 17, 1.6, 2), INK)); }
}
const trainS = () => sprite('mm-h-train', 930, 214, 15, 12, g => {
  const body = blob([[4, 118], [12, 70], [46, 22], [96, 8], [130, 8], [880, 8], [900, 20], [900, 162], [884, 176], [46, 176], [12, 166]], .16);
  red(g, body, 5.5, 13);
  g.save(); g.clip(body);
  R(g, 0, 128, 910, 20, WY); R(g, 0, 148, 910, 8, YL); R(g, 0, 124, 910, 4, DRD);
  stripes(g, rr(0, 156, 910, 24, 0), YL, INK, 13, 0);
  R(g, 96, 16, 800, 6, 'rgba(255,255,255,.55)', 3);
  g.restore(); S(g, body, INK, 5.5);
  // tavan donanımı
  [180, 470, 760].forEach(x => { C(g, rr(x, -4, 90, 15, 5), '#8c7cc0', '#5c4c90', '#c8bcf0', 3.5, 4); for (let i = 12; i < 80; i += 11) R(g, x + i, 1, 4, 6, INK, 1); });
  // burun camı: makinist
  const front = blob([[22, 98], [30, 62], [58, 28], [96, 24], [98, 100]], .2);
  C(g, front, '#9ff4ff', '#56bce8', '#fff', 4, 9);
  g.save(); g.clip(front); face(g, 72, 66, 0); C(g, rr(56, 42, 34, 12, 5), '#2c3478', null, null, 2.5); R(g, 62, 45, 10, 4, YL); F(g, poly([[30, 80], [60, 26], [74, 26], [34, 96]]), 'rgba(255,255,255,.6)'); g.restore(); S(g, front, INK, 4);
  L(g, [[30, 98], [66, 74]], INK, 3);
  // pencereler, kapılar, yolcular
  let k = 1;
  for (let x = 118; x < 860; x += 82) {
    const door = (x - 118) / 82 % 3 === 2, w = door ? 62 : 68, h = door ? 96 : 66;
    if (door) { C(g, rr(x, 22, 70, 146, 9), '#e01c48', DRD, DRL, 3.5, 6); L(g, [[x + 35, 24], [x + 35, 166]], INK, 3); }
    const wx = door ? x + 6 : x, wy = door ? 34 : 34, p = rr(wx, wy, door ? 58 : w, door ? 68 : h, 12);
    F(g, p, lin(g, 0, wy, 0, wy + h, ['#fff2b0', '#ffd870', '#ffb860']));
    g.save(); g.clip(p); face(g, wx + (door ? 29 : 30 + (k % 3) * 4), 68 + (k % 2) * 5, k++); if (!door) { R(g, x, 34, w, 7, 'rgba(120,40,100,.3)'); L(g, [[x + 6, 46], [x + w - 6, 46]], '#c8d0f0', 3); } F(g, poly([[wx, wy + 30], [wx + 24, wy], [wx + 34, wy], [wx, wy + 44]]), 'rgba(255,255,255,.55)'); g.restore();
    S(g, p, INK, 4); if (door) L(g, [[x + 35, 34], [x + 35, 102]], INK, 3);
  }
  // hedef tabelası
  C(g, rr(100, 108, 126, 18, 5), '#1d1f57', null, null, 3); label(g, 'SON DURAK: MESAİ', 163, 117.5, 10.5, AMBER, 'center', INK, 0);
  for (let x = 118; x < 890; x += 41) rivet(g, x, 114 + (x < 240 ? 30 : 0), 2.6);
  // farlar
  [[20, 130], [26, 154]].forEach(([x, y], i) => { C(g, oval(x, y, 12 - i * 2, 12 - i * 2), '#fffbe0', YL, '#fff', 3.5, 4); });
  // bogiler
  C(g, rr(40, 174, 846, 8, 4), '#4b2c78', null, '#7c55ac', 3);
  for (const x of [90, 140, 320, 370, 560, 610, 790, 840]) { C(g, oval(x, 184, 13), '#5c4c90', '#3a2a6c', '#a898d8', 3.5, 4); F(g, oval(x, 184, 4.5), YL); }
});
const beamS = () => sprite('mm-h-beam', 270, 190, 260, 95, g => {
  F(g, poly([[0, -14], [-256, -92], [-256, 92], [0, 26]]), lin(g, 0, 0, -256, 0, ['rgba(255,252,200,.85)', 'rgba(255,232,140,.3)', 'rgba(255,220,120,0)']));
  F(g, poly([[0, -6], [-220, -34], [-220, 30], [0, 14]]), lin(g, 0, 0, -220, 0, ['rgba(255,255,240,.7)', 'rgba(255,250,200,0)']));
}, .5);
function train(g, o, t) {
  const x = o.x, y = o.y + Math.sin(t * 31) * 1.2;
  put(g, beamS(), x + 22, y + 140);
  aura(g, x + 120, y + 100, 170, t);
  // hız izleri
  for (let i = 0; i < 9; i++) { const k = mod(t * 2.6 + i * .37, 1); R(g, x + 890 + k * 190, y + 14 + i * 19, 90 * (1 - k) + 12, 3.6, `rgba(255,255,255,${(.75 * (1 - k)).toFixed(2)})`, 2); }
  put(g, trainS(), x, y);
  glow(g, x + 20, y + 130, 52, '#fff6a0', .95); spark(g, x + 16, y + 130, 17 + Math.sin(t * 25) * 5, '#fff', '#ffb000');
  for (let i = 0; i < 4; i++) { const k = mod(t * 5 + i / 4, 1); spark(g, x + 100 + i * 235 + k * 60, y + 192 - k * 10, 6 * (1 - k) + 2, YL); }
}

/* ---------- Kopuk tünel lambası ---------- */
const lampS = () => sprite('mm-h-lamp', 150, 190, 15, 10, g => {
  g.save(); g.translate(60, 70); g.rotate(-.16);
  stripes(g, rr(-56, -20, 112, 34, 9), YL, DR, 13, 4.5);
  red(g, blob([[-50, 12], [50, 12], [38, 46], [-38, 46]], .25), 4.5);
  C(g, blob([[-36, 40], [36, 40], [26, 62], [0, 70], [-26, 62]], .7), '#fff6a8', '#ffb83c', '#fff', 4);
  L(g, [[-10, 44], [2, 54], [-6, 58], [8, 68]], INK, 2.5); L(g, [[14, 44], [20, 56]], INK, 2);
  [-22, 0, 22].forEach(x => S(g, new Path2D(`M${x} 40 Q${x * 1.25} 66 ${x * .5} 72`), INK, 3.5));
  [-44, 44].forEach(x => rivet(g, x, -3, 3.4)); g.restore();
  // yandaki küçük lamba
  g.save(); g.translate(88, 144); g.rotate(.55);
  red(g, rr(-24, -16, 48, 20, 7)); C(g, blob([[-20, 2], [20, 2], [13, 24], [-13, 24]], .7), '#fff6a8', '#ffb83c', '#fff', 3.5);
  g.restore();
});
function lamp(g, o, t) {
  const sw = Math.sin(t * 2.4 + (o.seed || 0)) * .045, f = Math.floor(t * 16) + Math.floor((o.seed || 0) * 7);
  g.save(); g.translate(o.x + 60, o.y); g.rotate(sw); g.translate(-60, 0);
  aura(g, 60, 90, 110, t);
  const up = -o.y - 20;
  [[[24, 62], [14, up]], [[96, 46], [108, up]]].forEach(p => { L(g, p, INK, 8); L(g, p, '#c8d8ee', 3.4); });
  S(g, new Path2D(`M60 52 C40 ${up * .5} 86 ${up * .5} 66 ${up}`), INK, 8); S(g, new Path2D(`M60 52 C40 ${up * .5} 86 ${up * .5} 66 ${up}`), MG, 3.4);
  limb(g, [[78, 96], [104, 118], [92, 140]], 6, MG, INK, 3);
  limb(g, [[40, 116], [22, 150], [34, 176]], 5, YL, INK, 3);
  put(g, lampS(), 0, 0);
  glow(g, 62, 122, 56, '#fff2a0', hash(f) > .25 ? .85 : .2);
  for (const [x, y, i] of [[34, 178, 1], [66, 140, 2], [96, 184, 3]]) {
    if (hash(f + i * 9) > .3) { spark(g, x, y, 9 + hash(f + i) * 8); bolt(g, x, y, x + hash(f + i + 3) * 50 - 25, y + hash(f + i + 4) * 36 - 8, 8, f + i, 1.5); }
    for (let j = 0; j < 4; j++) { const k = mod(t * 1.4 + hash(i * 7 + j), 1), vx = (hash(j + i * 5) - .5) * 80; R(g, x + vx * k, y + 70 * k * k - 8 * k, 3, 3 + 5 * k, `rgba(255,236,130,${(1 - k).toFixed(2)})`); }
  }
  g.restore();
}

/* ---------- Bakım arabası: matkap ve çakar ---------- */
const cartS = () => sprite('mm-h-cart', 190, 160, 24, 16, g => {
  C(g, rr(8, 76, 134, 34, 9), '#ff8a2a', '#d0482a', '#ffc478', 4.5, 9);
  stripes(g, rr(12, 100, 126, 15, 4), YL, INK, 9, 3.5);
  red(g, rr(78, 34, 62, 46, 10)); C(g, rr(88, 42, 34, 20, 5), '#9ff4ff', '#56bce8', '#fff', 3);
  label(g, 'BAKIM', 75, 90, 14, WY, 'center', INK, 3);
  [20, 60, 90, 130].forEach(x => rivet(g, x, 82));
  C(g, rr(104, 24, 24, 12, 4), '#4b2c78', null, '#7c55ac', 3);
  // matkap kolu
  limb(g, [[76, 70], [58, 40], [40, 46]], 13, '#c8d8ee', INK, 4, false);
  C(g, oval(58, 40, 9), YL, '#e8961a', null, 3); red(g, rr(26, 30, 30, 32, 7), 4);
  L(g, [[134, 76], [150, 46], [140, 34]], INK, 9); L(g, [[134, 76], [150, 46], [140, 34]], '#c8d8ee', 4);
});
const bitS = f => sprite('mm-h-bit' + f, 56, 44, 44, 22, g => {
  const p = poly([[0, -15], [-12, -12], [-40, 0], [-12, 12], [0, 15]]);
  steel(g, p, 3.5, 5); g.save(); g.clip(p); for (let x = -46; x < 8; x += 12) L(g, [[x + f * 3, -18], [x + 10 + f * 3, 18]], '#5c4c90', 4); g.restore(); S(g, p, INK, 3.5);
});
const wheel = (g, x, y, r, a) => {
  C(g, oval(x, y, r), '#4b2c78', null, '#7c55ac', 4); C(g, oval(x, y, r * .58), '#c8d8ee', '#7c88bc', null, 2.5);
  for (let i = 0; i < 3; i++) L(g, [[x, y], [x + Math.cos(a + i * TAU / 3) * r * .55, y + Math.sin(a + i * TAU / 3) * r * .55]], INK, 2.5);
  F(g, oval(x, y, 3), DR);
};
function cart(g, o, t) {
  const x = o.x, y = o.y + Math.sin(t * 40) * .7;
  shade(g, x + 70, o.y + 129, 84);
  aura(g, x + 70, y + 80, 105, t);
  put(g, cartS(), x, y);
  put(g, bitS(Math.floor(t * 24) % 4), x + 28, y + 46);
  for (let i = 0; i < 5; i++) { const k = mod(t * 3 + i / 5, 1); L(g, [[x - 12 - k * 16, y + 46 + (hash(i) - .5) * 50 * k], [x - 18 - k * 24, y + 46 + (hash(i) - .5) * 70 * k + k * 8]], i % 2 ? WY : '#ff9a1f', 2.6); }
  spark(g, x - 12, y + 46, 8 + Math.sin(t * 33) * 3);
  // dönen çakar
  const a = t * 9, bx = x + 116, by = y + 18, s = Math.sin(a);
  g.globalAlpha = .5; F(g, poly([[bx, by], [bx + s * 66, by - 14 - Math.abs(s) * 6], [bx + s * 66, by + 16 + Math.abs(s) * 6]]), '#ff9a3c'); g.globalAlpha = 1;
  glow(g, bx, by, 34, '#ff7a20', .9);
  C(g, blob([[bx - 11, y + 26], [bx - 9, y + 10], [bx, y + 4], [bx + 9, y + 10], [bx + 11, y + 26]], .5), '#ffb020', '#e05a14', '#fff0a0', 3.5);
  F(g, oval(bx + s * 5, by - 2, 3, 5), '#fff');
  wheel(g, x + 36, o.y + 115, 15, -t * 8); wheel(g, x + 114, o.y + 115, 15, -t * 8);
}

/* ---------- Peron kapısı ---------- */
const doorS = () => sprite('mm-h-door', 110, 480, 10, 5, g => {
  steel(g, rr(2, 0, 86, 470, 4), 4.5, 9);
  stripes(g, rr(4, 0, 16, 470, 0), YL, DR, 11, 3); stripes(g, rr(70, 0, 16, 470, 0), YL, DR, 11, 3);
  for (let y = 12; y < 460; y += 92) {
    const p = rr(27, y, 36, 70, 8); C(g, p, '#8fe8f4', '#4a9cd0', '#e4ffff', 3, 6);
    F(g, poly([[30, y + 40], [52, y + 4], [60, y + 4], [30, y + 54]]), 'rgba(255,255,255,.65)');
    red(g, rr(22, y + 76, 46, 11, 3), 2.5, 3); [30, 60].forEach(x => rivet(g, x, y + 81, 2));
  }
});
const doorHits = o => {
  const top = o.gy - o.gh / 2, bot = o.gy + o.gh / 2;
  return [{ x: 8, y: 0, w: 74, h: Math.max(0, top) }, { x: 8, y: bot, w: 74, h: Math.max(0, 470 - bot) }];
};
function door(g, o, t) {
  const x = o.x, top = o.y + o.gy - o.gh / 2, bot = o.y + o.gy + o.gh / 2, pulse = .7 + Math.sin(t * 9) * .3;
  shade(g, x + 45, o.y + 470, 62);
  const part = (y0, y1, dy) => {
    if (y1 - y0 < 2) return;
    aura(g, x + 45, (y0 + y1) / 2, Math.min(130, (y1 - y0) * .7 + 40), t);
    g.save(); g.beginPath(); g.rect(x - 8, y0, 106, y1 - y0); g.clip(); put(g, doorS(), x, dy); g.restore();
    R(g, x + 2, y0 < top - 2 ? y0 : y1 - 4, 86, 4, INK);
  };
  part(o.y, top, top - 470); part(bot, o.y + 470, bot);
  // açıklığın kenarları: başlık, ışık çubukları
  for (const [y, d] of [[top, -1], [bot, 1]]) {
    if ((d < 0 && top <= o.y + 4) || (d > 0 && bot >= o.y + 466)) continue;
    stripes(g, rr(x - 7, d < 0 ? y - 26 : y, 104, 26, 8), YL, DR, 12, 4.5);
    const ly = y + d * 13;
    C(g, rr(x + 8, ly - 7, 74, 14, 7), '#1d1f57', null, null, 3);
    glow(g, x + 45, y - d * 2, 46, '#30ff90', .5 * pulse);
    R(g, x + 13, ly - 3.5, 64, 7, '#5cff9c', 3); R(g, x + 17, ly - 2.5, 56, 2, '#eaffee', 1);
    [x + 1, x + 89].forEach(a => { F(g, oval(a, ly, 6.5), INK); F(g, oval(a, ly, 4), Math.sin(t * 9 + d) > 0 ? '#ff5468' : '#8a1030'); glow(g, a, ly, 18, '#ff2448', Math.sin(t * 9 + d) > 0 ? .8 : .2); });
  }
  // açıklığı gösteren kayan oklar
  for (let i = 0; i < 3; i++) { const k = mod(t * 1.4 + i / 3, 1), ax = x + 96 - k * 100; g.globalAlpha = Math.sin(k * Math.PI) * .8; L(g, [[ax + 8, o.y + o.gy - 9], [ax, o.y + o.gy], [ax + 8, o.y + o.gy + 9]], '#9affc0', 4); g.globalAlpha = 1; }
}

/* ---------- Duvardan fışkıran su ---------- */
const burstBase = () => sprite('mm-h-pipe', 140, 70, 35, 50, g => {
  F(g, oval(35, -2, 62, 9), '#2bd8e8'); F(g, oval(28, -4, 38, 4), '#c8fcff');
  stripes(g, rr(-6, -22, 82, 22, 8), YL, DR, 11, 4);
  red(g, rr(10, -36, 50, 18, 5), 4, 4); [16, 54].forEach(x => rivet(g, x, -27, 2.6));
  steel(g, poly([[14, -36], [23, -48], [28, -36]]), 3, 3); steel(g, poly([[44, -36], [50, -47], [58, -36]]), 3, 3);
  C(g, oval(72, -30, 12), MG, MGD, '#ff86c8', 3.5, 4); [0, 1, 2].forEach(i => L(g, [[72 + Math.cos(i * 2.1) * 11, -30 + Math.sin(i * 2.1) * 11], [72 - Math.cos(i * 2.1) * 11, -30 - Math.sin(i * 2.1) * 11]], INK, 2.5));
});
const leakHits = o => { const h = 300 * clamp(o.k || 0, 0, 1); return h < 24 ? [] : [{ x: 14, y: 300 - h, w: 42, h }]; };
function leak(g, o, t) {
  const x = o.x + 35, base = o.y + 300, k = clamp(o.k || 0, 0, 1), h = 300 * k;
  aura(g, x, base - 24 - h * .4, 60 + h * .28, t);
  if (h > 8) {
    const top = base - h, wob = y => Math.sin(y * .07 - t * 22) * 3.5 + Math.sin(y * .023 + t * 9) * 2.5;
    const col = w => { const p = new Path2D(), n = Math.max(2, Math.ceil(h / 26)); for (let i = 0; i <= n; i++) { const y = base - 30 - (h - 30) * i / n; const q = [x - w * (1 - i / n * .12) + wob(y), y]; i ? p.lineTo(...q) : p.moveTo(...q); } for (let i = n; i >= 0; i--) { const y = base - 30 - (h - 30) * i / n; p.lineTo(x + w * (1 - i / n * .12) + wob(y + 40), y); } p.closePath(); return p; };
    if (h > 40) { const p = col(21); F(g, p, '#22c4ec'); S(g, p, INK, 4.5); F(g, col(13), '#8ef4ff'); F(g, col(5), '#fff'); }
    for (let i = 0; i < 6; i++) { const q = mod(t * 2.4 + i / 6, 1); R(g, x - 15 + (i % 3) * 12, base - 30 - q * (h - 30), 4.5, 18, 'rgba(255,255,255,.85)', 2); }
    // tepe köpüğü ve damlalar
    for (const [dx, dy, r] of [[-17, 6, 13], [16, 5, 14], [0, -4, 18], [-6, 10, 10], [9, 12, 9]]) C(g, oval(x + dx + Math.sin(t * 17 + dx) * 2, top + dy + Math.cos(t * 15 + dy) * 2, r * clamp(k * 2.4, .3, 1)), '#f0feff', '#8cd8f4', null, 3, 4);
    for (let i = 0; i < 9; i++) { const q = mod(t * 1.7 + hash(i), 1), vx = (i % 2 ? 1 : -1) * (14 + hash(i + 2) * 40); C(g, oval(x + vx * q, top - 30 * q + 110 * q * q, 3.6, 5), '#8ef4ff', null, null, 1.8); }
  } else { // uyarı: damlalar ve titreme
    for (let i = 0; i < 4; i++) { const q = mod(t * 2.6 + i / 4, 1); C(g, oval(x + (i - 1.5) * 11, base - 36 - Math.sin(q * Math.PI) * 26, 3.6, 4.4), '#8ef4ff', null, null, 1.8); }
    spark(g, x, base - 56 + Math.sin(t * 30) * 3, 9, '#fff', DR);
  }
  put(g, burstBase(), o.x + Math.sin(t * 43) * k * 1.6, base);
}

/* ---------- Kulaklıklı yarasa ---------- */
const BN = 8;
const batS = f => sprite('mm-h-bat' + f, 130, 110, 65, 55, g => {
  const u = Math.sin(f / BN * TAU);
  for (const d of [-1, 1]) {
    const tipx = d * 50, tipy = -12 - u * 26;
    const w = blob([[d * 10, -6], [d * 30, tipy - 6], [tipx, tipy], [d * 40, tipy + 13], [d * 36, 4 - u * 8], [d * 24, 2], [d * 20, 13], [d * 9, 9]], .18);
    C(g, w, '#8a3cc8', '#56208c', '#c480f0', 4, 6); L(g, [[d * 12, -4], [d * 30, tipy - 2], [d * 36, 3 - u * 8]], INK, 2); L(g, [[d * 30, tipy - 2], [d * 22, 1]], INK, 1.6);
  }
  C(g, poly([[-16, -8], [-17, -30], [-3, -17]]), '#8a3cc8', '#56208c', null, 3.5); C(g, poly([[3, -17], [17, -30], [16, -8]]), '#8a3cc8', '#56208c', null, 3.5);
  C(g, oval(0, 0, 19, 18), '#a04ce0', '#6428a0', '#d498ff', 4, 6);
  [-8, 6].forEach(x => { F(g, oval(x, -3, 6.4, 6.4), '#fff'); S(g, oval(x, -3, 6.4), INK, 2); F(g, oval(x - 2, -2, 3.2), DR); });
  L(g, [[-17, -13], [-2, -7]], INK, 3.6); L(g, [[1, -7], [15, -12]], INK, 3.6);
  C(g, blob([[-10, 7], [6, 7], [0, 14], [-6, 13]], .5), '#4a0c40', null, null, 2.5); F(g, poly([[-8, 7], [-5, 7], [-6.5, 12]]), '#fff'); F(g, poly([[1, 7], [4, 7], [2.5, 12]]), '#fff');
  // kulaklık ve mikrofon
  const band = new Path2D(); band.arc(0, -2, 22, Math.PI * 1.12, Math.PI * 1.88); S(g, band, INK, 8); S(g, band, YL, 3.6);
  C(g, rr(15, -10, 12, 18, 5), DR, DRD, DRL, 3, 4);
  L(g, [[21, 6], [12, 17], [-8, 17]], INK, 6); L(g, [[21, 6], [12, 17], [-8, 17]], YL, 2.4); C(g, oval(-11, 16, 5, 4), INK, null, null, 2);
});
function bat(g, o, t) {
  const f = Math.floor(mod(t * 24 + (o.seed || 0), BN)), x = o.x + 35, y = o.y + 26 + Math.sin(t * 9 + (o.seed || 0)) * 3;
  aura(g, x, y, 66, t);
  put(g, batS(f), x, y);
  for (let i = 0; i < 2; i++) { const k = mod(t * 1.8 + i / 2, 1), a = new Path2D(); a.arc(x - 16, y + 10, 8 + k * 20, Math.PI * .72, Math.PI * 1.22); g.globalAlpha = 1 - k; S(g, a, '#ff8ad8', 2.6); g.globalAlpha = 1; }
}

/* ---------- Tablo ---------- */
const hz = (w, h, place, light, hits, draw) => ({ w, h, place, light, hits, draw, hitsFor: () => hits });
export const HAZARDS = {
  tren: hz(900, 190, 'air', 260, [{ x: 14, y: 56, w: 60, h: 118 }, { x: 56, y: 14, w: 840, h: 168 }], train),
  lamba: hz(120, 210, 'hang', 150, [{ x: 8, y: 38, w: 104, h: 96 }, { x: 62, y: 130, w: 50, h: 46 }, { x: 40, y: 0, w: 40, h: 40 }], lamp),
  vagon: hz(150, 130, 'floor', 120, [{ x: 10, y: 74, w: 132, h: 56 }, { x: 78, y: 26, w: 60, h: 48 }, { x: 0, y: 32, w: 62, h: 34 }], cart),
  kapi: { w: 90, h: 470, place: 'floor', light: 140, hitsFor: doorHits, draw: door },
  sizinti: { w: 70, h: 300, place: 'floor', light: 110, hitsFor: leakHits, draw: leak },
  yarasa: hz(70, 50, 'air', 90, [{ x: 14, y: 10, w: 44, h: 34 }], bat),
  wires: { ...STREET.wires, light: 170 }
};

/* ---------- Bakım vagonu (üstünde koşulur) ---------- */
const flatS = () => sprite('mm-pf-flat', 420, 116, 20, 16, g => {
  C(g, rr(0, 0, 380, 22, 6), '#3fd8cc', '#1c8c9c', '#b8fff0', 4, 6);
  for (let x = 12; x < 370; x += 24) L(g, [[x, 8], [x + 10, 16]], '#178090', 2.6);
  R(g, 4, 2, 372, 4, '#eafff8', 2);
  C(g, rr(8, 22, 364, 30, 5), '#3a58a8', '#24347c', '#6c94e0', 4, 8);
  stripes(g, rr(14, 26, 84, 20, 3), YL, INK, 9, 3); stripes(g, rr(282, 26, 84, 20, 3), YL, INK, 9, 3);
  label(g, 'BAKIM VAGONU 34', 190, 37, 14, WY, 'center', INK, 3);
  for (let x = 108; x < 280; x += 40) rivet(g, x, 49, 2.4);
  [[34, 134], [246, 346]].forEach(([a, b]) => C(g, rr(a, 52, b - a, 13, 5), '#4b2c78', null, '#7c55ac', 3.5));
  [[-12, 26], [380, 26]].forEach(([x, y]) => C(g, rr(x, y, 12, 18, 4), '#c8d8ee', '#7c88bc', '#fff', 3, 3));
});
function flat(g, o, t) {
  shade(g, o.x + 190, o.y + 91, 196, .3);
  put(g, flatS(), o.x, o.y);
  for (const x of [58, 112, 268, 322]) wheel(g, o.x + x, o.y + 69, 21, -t * 14);
  for (const x of [6, 374]) glow(g, o.x + x, o.y + 45, 18, '#ffc040', .5 + Math.sin(t * 7 + x) * .4);
}
export const PLATFORMS = { bakim: { w: 380, h: 90, draw: flat } };

/* ---------- Uyarılar ---------- */
const badge = kind => sprite('mm-warn' + kind, 100, 80, 50, 40, g => {
  C(g, poly([[-26, -13], [-46, 0], [-26, 13]]), DR, null, null, 4);
  red(g, oval(0, 0, 29)); stripes(g, oval(0, 0, 23), YL, WY, 7, 3);
  if (kind === 'tren') {
    C(g, rr(-14, -18, 28, 31, 9), DR, DRD, DRL, 3, 4); C(g, rr(-10, -13, 20, 12, 4), '#9ff4ff', null, null, 2);
    [-7, 7].forEach(x => C(g, oval(x, 6, 3.4), '#fffbe0', null, null, 1.6));
    L(g, [[-8, 13], [-13, 20]], INK, 3.4); L(g, [[8, 13], [13, 20]], INK, 3.4); L(g, [[-11, 18], [11, 18]], INK, 2.6);
  } else {
    C(g, blob([[0, -6], [8, -13], [20, -8], [15, -2], [17, 6], [9, 3], [5, 10], [0, 7], [-5, 10], [-9, 3], [-17, 6], [-15, -2], [-20, -8], [-8, -13]], .2), '#8a3cc8', '#56208c', null, 2.8, 3);
    [-4, 4].forEach(x => F(g, oval(x, -1, 2.6), DR)); const a = new Path2D(); a.arc(0, -3, 11, Math.PI * 1.1, Math.PI * 1.9); S(g, a, INK, 3);
  }
});
const bandS = () => sprite('mm-warnband', 300, 190, 300, 95, g => {
  g.save(); g.beginPath(); g.rect(-300, -95, 300, 190); g.clip();
  g.fillStyle = lin(g, -300, 0, 0, 0, ['rgba(255,36,72,0)', 'rgba(255,36,72,.42)', 'rgba(255,36,72,.75)']); g.fillRect(-300, -95, 300, 190);
  for (let x = -280; x < 60; x += 46) F(g, poly([[x, -95], [x + 20, -95], [x - 30, 0], [x + 20, 95], [x, 95], [x - 50, 0]]), `rgba(255,224,90,${(.1 + (x + 280) / 800).toFixed(2)})`);
  g.restore();
  for (const y of [-95, 82]) { g.save(); g.beginPath(); g.rect(-190, y, 190, 13); g.clip(); stripes(g, rr(-190, y, 200, 13, 0), YL, DR, 11, 0); g.restore(); L(g, [[-190, y], [0, y]], INK, 3); L(g, [[-190, y + 13], [0, y + 13]], INK, 3); }
});
export function drawWarn(g, x, y, k, t, kind = 'tren') {
  k = clamp(k, 0, 1);
  const rate = 7 + k * 20, p = Math.abs(Math.sin(t * rate)), s = 1 + p * (.1 + k * .14);
  if (kind === 'tren') { // şerit: ekranın sağ kenarına kadar
    put(g, bandS(), x + 70, y, 0, .8 + k * .4, 1, .55 + p * .45);
    R(g, x + 58, y - 95, 14, 190, p > .5 ? '#fff27a' : DR);
  }
  glow(g, x, y, 60 + p * 16, '#ff1f4f', .55 + k * .35);
  zoomed(1.3, () => put(g, badge(kind), x, y, Math.sin(t * rate * 2) * .06 * k, s * (kind === 'tren' ? 1.18 : 1)));
  C(g, oval(x + 23 * s, y - 24 * s, 10.5 * s), p > .5 ? '#fff27a' : '#fff', null, null, 3);
  label(g, '!', x + 23 * s, y - 24 * s, 17 * s, DR, 'center', INK, 0);
}

/* ---------- Kırık parçalar ---------- */
const plate = (c, d) => g => { const p = poly([[-17, -9], [8, -12], [17, -2], [10, 11], [-14, 8]]); C(g, p, c, d, 'rgba(255,255,255,.5)', 3, 4); rivet(g, -8, 0); rivet(g, 7, 1); };
const stripe = g => stripes(g, poly([[-18, -7], [14, -8], [19, 0], [13, 8], [-16, 7]]), YL, DR, 7, 3);
const glassP = g => { C(g, poly([[-12, 10], [-3, -14], [13, 3]]), '#9ff4ff', '#56bce8', null, 2.5, 4); L(g, [[-5, 4], [0, -6]], '#fff', 2); };
const wheelP = g => wheel(g, 0, 0, 12, 1);
const boltP = g => { C(g, rr(-4, -10, 8, 20, 3), '#c8d8ee', '#7c88bc', null, 2.5, 3); C(g, rr(-8, -14, 16, 8, 3), '#c8d8ee', '#7c88bc', null, 2.5, 3); };
const bulbP = g => { glow(g, 0, 0, 22, '#ffe14a', .8); C(g, oval(0, -2, 10, 11), '#fff6a8', '#ffb83c', null, 3, 4); C(g, rr(-7, 7, 14, 8, 2), '#4b2c78', null, null, 2.5); };
const dropP = g => { C(g, blob([[0, -15], [9, 3], [0, 12], [-9, 3]], .7), '#8ef4ff', '#22c4ec', '#fff', 3, 4); };
const wingP = g => C(g, blob([[-18, 4], [-6, -12], [17, -8], [8, -1], [12, 9], [-2, 4], [-8, 12]], .25), '#8a3cc8', '#56208c', null, 3, 4);
const phonesP = g => { const a = new Path2D(); a.arc(0, 4, 13, Math.PI, 0); S(g, a, INK, 8); S(g, a, YL, 3.5); [-13, 13].forEach(x => C(g, rr(x - 5, 0, 10, 14, 4), DR, DRD, null, 2.5, 3)); };
const PIECES = {
  tren: [plate(DR, DRD), stripe, glassP, wheelP, plate(WY, '#d8b870'), bulbP, plate(DR, DRD), boltP],
  lamba: [bulbP, stripe, glassP, plate(DR, DRD), bulbP, boltP, glassP, stripe],
  vagon: [wheelP, plate('#ff8a2a', '#d0482a'), stripe, boltP, plate(DR, DRD), bulbP, wheelP, boltP],
  kapi: [stripe, glassP, plate('#c8d8ee', '#7c88bc'), glassP, stripe, boltP, glassP, plate(DR, DRD)],
  sizinti: [dropP, plate(DR, DRD), dropP, stripe, dropP, boltP, dropP, dropP],
  yarasa: [wingP, phonesP, wingP, wingP, phonesP, wingP, wingP, wingP]
};
const piece = (kind, i) => sprite(`mm-db-${kind}-${i}`, 60, 56, 30, 28, PIECES[kind][i]);
export function drawDebris(g, d) {
  if (!PIECES[d.kind]) { streetDebris(g, d); return; }
  put(g, piece(d.kind, (d.i | 0) % 8), d.x, d.y, d.rot || 0, 1, 1, clamp((1 - (d.k || 0)) * 3, 0, 1));
}

export function bakeProps() {
  trainS(); beamS(); lampS(); cartS(); doorS(); burstBase(); flatS();
  for (let i = 0; i < BN; i++) batS(i);
  zoomed(1.3, () => { badge('tren'); badge('yarasa'); }); bandS();
}

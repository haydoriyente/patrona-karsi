// Sokak engelleri, toplananlar, uyarı rozeti ve uçan dolmuş.
import { DRINKS } from './drinks.js';
import { PAL, sprite, put, rr, oval, poly, blob, cel, limb, glow, label, clamp, hash, zoomed } from './gfx.js';

const TAU = Math.PI * 2, INK = PAL.ink;
// ortak tehlike dili: sıcak kırmızı/macenta + beyaz-sarı şerit + kalın kontur
const DR = '#ff2448', DRD = '#b80f4e', DRL = '#ff7a8c', MG = '#ff2e9a', MGD = '#b3147a', MGL = '#ff86c8', WY = '#fff6c8', YL = '#ffd21e';
const red = (g, p, o) => cel(g, p, { fill: DR, shade: DRD, light: DRL, lw: 4, ...o });
const F = (g, p, c) => { g.fillStyle = c; g.fill(p); };
const R = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; if (r) g.fill(rr(x, y, w, h, r)); else g.fillRect(x, y, w, h); };
const S = (g, p, c = INK, w = 3.5) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
const line = (pts) => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); return p; };
/** Şekli çapraz uyarı şeritleriyle doldurur */
function stripes(g, path, a = YL, b = DR, step = 16, lw = 4) {
  g.save(); g.clip(path); g.fillStyle = a; g.fillRect(-400, -400, 800, 800);
  g.fillStyle = b; for (let x = -416; x < 1200; x += step * 2) g.fill(poly([[x, -400], [x + step, -400], [x + step - 800, 400], [x - 800, 400]]));
  g.restore(); S(g, path, INK, lw);
}
const aura = (g, x, y, r, t, c = '#ff2e6a') => glow(g, x, y, r, c, .38 + Math.sin(t * 7) * .14);
const spark = (g, x, y, s, c = WY, edge = c === '#ffffff' ? '#ff9a00' : MG) => {
  const p = poly([[x - s, y], [x - s * .25, y - s * .25], [x, y - s], [x + s * .25, y - s * .25], [x + s, y], [x + s * .25, y + s * .25], [x, y + s], [x - s * .25, y + s * .25]]);
  F(g, p, c); S(g, p, edge, 1.4);
};
/** Yüzey dokusu: çizikler, perçinler ve güneş tarafında sıcak kenar ışığı */
function wear(g, x, y, w, h, seed) {
  for (let i = 0; i < w * h / 190; i++) { const a = x + 3 + hash(seed + i) * (w - 9), b = y + 3 + hash(seed + i * 2.3) * (h - 7); S(g, line([[a, b], [a + 2 + hash(i) * 4, b - 1 - hash(i + 4) * 2]]), i % 2 ? 'rgba(255,240,210,.7)' : 'rgba(90,10,80,.35)', 1); }
}
const rivet = (g, x, y) => { F(g, oval(x, y, 2.6), INK); F(g, oval(x - .7, y - .7, 1), '#ffe8c0'); };
const rimLight = (g, pts, w = 1.6) => S(g, line(pts), 'rgba(255,214,150,.95)', w);
const ground = (g, x, y, rx) => { F(g, oval(x, y, rx, 5), 'rgba(70,20,110,.24)'); F(g, oval(x, y, rx * .7, 3), 'rgba(70,20,110,.22)'); };
/** Zikzak elektrik; her karede yeri değişir */
function bolt(g, x0, y0, x1, y1, jit, seed, w = 3) {
  const n = 7, pts = [[x0, y0]], nx = -(y1 - y0), ny = x1 - x0, len = Math.hypot(nx, ny) || 1;
  for (let i = 1; i < n; i++) { const k = i / n, j = (hash(seed + i * 3.7) - .5) * jit * 2; pts.push([x0 + (x1 - x0) * k + nx / len * j, y0 + (y1 - y0) * k + ny / len * j]); }
  pts.push([x1, y1]);
  const p = line(pts); g.lineCap = g.lineJoin = 'round';
  S(g, p, MG, w * 2.6); S(g, p, YL, w * 1.4); S(g, p, '#ffffff', w * .6);
}

/* ---------- Yol çalışması bariyeri ---------- */
const barrierS = () => sprite('h-barrier', 120, 170, 10, 14, g => {
  [[18, 40], [82, 40]].forEach(([x, y]) => { red(g, rr(x - 6, y, 12, 104, 4), { d: 4 }); });
  [[4, 140], [68, 140]].forEach(([x, y]) => cel(g, rr(x, y - 2, 28, 12, 5), { fill: '#4b2c78', light: '#7c55ac', lw: 4 }));
  [[2, 54, 34], [4, 100, 32]].forEach(([x, y, h]) => { stripes(g, rr(x, y, 96, h, 7), WY, DR, 15); R(g, x + 5, y + 4, 84, 3.5, 'rgba(255,255,255,.85)', 2); [x + 8, x + 88].forEach(a => { rivet(g, a, y + h / 2); }); wear(g, x, y, 96, h, y); rimLight(g, [[x + 2.6, y + h - 8], [x + 2.6, y + 7]]); R(g, x + 5, y + h - 5, 86, 2.4, 'rgba(120,0,90,.3)'); });
  // etiket ve sıçrayan çamur
  g.save(); g.translate(52, 117); g.rotate(-.08); cel(g, rr(-23, -8, 46, 15, 3), { fill: YL, lw: 2 }); label(g, 'DİKKAT', 0, 0, 9.5, INK, 'center', INK, 0); g.restore();
  [[16, 128], [22, 124], [86, 126], [80, 130], [14, 84]].forEach(([x, y], i) => F(g, oval(x, y, 2.6 - i * .3), '#7a3c70'));
  // koni
  const cone = blob([[30, 46], [44, 10], [50, 5], [56, 10], [70, 46]], .35);
  cel(g, cone, { fill: '#ff5a1f', shade: '#d22a3c', light: '#ffa066', lw: 4 });
  g.save(); g.clip(cone); R(g, 20, 22, 60, 9, WY); g.restore(); S(g, cone, INK, 4);
  cel(g, rr(24, 43, 52, 11, 4), { fill: DR, shade: DRD, lw: 4 });
  // lamba gövdesi
  cel(g, rr(70, 36, 22, 18, 4), { fill: '#4b2c78', light: '#7c55ac', lw: 3.5 });
});
function barrier(g, o, t) {
  const ph = (t * 1.5 + (o.seed || 0)) % 1, on = ph < .12 || (ph > .2 && ph < .32); // çift çakan lamba
  ground(g, o.x + 50, o.y + 150, 58);
  aura(g, o.x + 50, o.y + 90, 90, t);
  put(g, barrierS(), o.x, o.y);
  if (on) {
    glow(g, o.x + 81, o.y + 26, 58, '#ffe14a', .95); glow(g, o.x + 50, o.y + 148, 70, '#ffc83a', .3);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; S(g, line([[o.x + 81 + Math.cos(a) * 17, o.y + 27 + Math.sin(a) * 17], [o.x + 81 + Math.cos(a) * 28, o.y + 27 + Math.sin(a) * 28]]), '#fff6b0', 3); }
  }
  cel(g, oval(o.x + 81, o.y + 27, 11, 12), { fill: on ? '#fff27a' : '#ff9a1f', shade: on ? YL : '#d9581f', lw: 3.5, d: 4 });
  F(g, oval(o.x + 77, o.y + 22, 3.5, 3), '#fff');
}

/* ---------- İskele ve boya kovası ---------- */
const scaffoldS = () => sprite('h-scaffold', 130, 250, 15, 14, g => {
  [[10, 36], [84, 36]].forEach(([x, y]) => { red(g, rr(x - 2, y, 12, 196, 5), { d: 4 }); for (let k = 62; k < 220; k += 48) { cel(g, rr(x - 5, k, 18, 9, 3), { fill: YL, shade: '#e8961a', lw: 3 }); rivet(g, x + 4, k + 4.5); } rimLight(g, [[x + .5, y + 8], [x + .5, y + 188]]); wear(g, x - 2, y + 4, 12, 188, x); });
  for (let y = 84; y < 210; y += 74) { [[[18, y], [86, y + 62]], [[86, y], [18, y + 62]]].forEach(p => limb(g, p, 5, MG, INK, 3)); }
  [72, 146].forEach(y => { stripes(g, rr(0, y, 100, 17, 4), YL, DR, 11); R(g, 4, y + 3, 92, 2.6, '#fff', 1); [7, 93].forEach(x => rivet(g, x, y + 9)); wear(g, 0, y, 100, 17, y); R(g, 2, y + 19, 96, 4, 'rgba(70,0,100,.25)'); });
  // ikaz levhası
  cel(g, poly([[49, 92], [66, 122], [32, 122]]), { fill: YL, shade: '#f09a1a', lw: 3.5, d: 4 }); label(g, '!', 49, 112, 19, INK, 'center', INK, 0);
  stripes(g, rr(1, 212, 98, 13, 4), YL, DR, 11);
  [[10, 223], [84, 223]].forEach(([x, y]) => cel(g, rr(x - 7, y - 3, 24, 10, 4), { fill: '#4b2c78', light: '#7c55ac', lw: 3.5 }));
  stripes(g, rr(0, 34, 100, 14, 4), YL, DR, 11);
  // devrilmek üzere olan macenta boya kovası
  g.save(); g.translate(60, 20); g.rotate(.26);
  S(g, line([[-18, -10], [-6, -27], [14, -26], [20, -10]]), INK, 3);
  cel(g, poly([[-19, -12], [21, -12], [17, 18], [-15, 18]]), { fill: '#f4eefa', shade: '#c3aede', light: '#fff', lw: 4 });
  cel(g, oval(1, -12, 21, 7), { fill: MG, light: MGL, lw: 3.5 });
  R(g, -14, 0, 30, 8, DR, 3); g.restore();
  cel(g, blob([[70, 17], [86, 19], [94, 34], [93, 66], [87, 70], [84, 52], [78, 48], [76, 58], [70, 56], [72, 36]], .7), { fill: MG, shade: MGD, light: MGL, lw: 3.5, d: 4 });
});
function scaffold(g, o, t) {
  ground(g, o.x + 50, o.y + 230, 60);
  aura(g, o.x + 50, o.y + 130, 115, t);
  put(g, scaffoldS(), o.x, o.y);
  for (let i = 0; i < 2; i++) { // damlayan boya
    const k = (t * 1.1 + i * .5 + (o.seed || 0)) % 1;
    cel(g, oval(o.x + 89 - i * 13, o.y + 70 - i * 14 + k * k * (150 - i * 20), 4.5, 5 + k * 4), { fill: MG, lw: 2.5 });
    if (k > .86) for (const d of [-1, 1]) F(g, oval(o.x + 89 - i * 13 + d * (k - .86) * 90, o.y + 226 - (k - .86) * 40, 2.6), MG);
  }
}

/* ---------- Devrilmiş simit arabası ---------- */
const simitRing = (g, x, y, r, rot = 0) => {
  const p = oval(x, y, r, r * .86, rot);
  S(g, p, INK, r * .62 + 5); S(g, p, '#e8861f', r * .62);
  S(g, oval(x - 1, y - 1.5, r, r * .86, rot), '#ffb43c', r * .24);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + rot; R(g, x + Math.cos(a) * r - 1, y + Math.sin(a) * r * .86 - 1, 2.6, 1.8, WY); }
};
const kioskS = () => sprite('h-kiosk', 160, 160, 15, 15, g => {
  g.save(); g.translate(68, 72); g.rotate(-.3);
  // tente
  const aw = blob([[-58, -36], [-42, -58], [42, -58], [58, -36], [40, -28], [20, -36], [0, -28], [-20, -36], [-40, -28]], .35);
  [-44, 42].forEach(x => limb(g, [[x, -36], [x, -4]], 6, '#f4d8ff', INK, 3));
  stripes(g, aw, WY, DR, 13);
  // cam dolap
  cel(g, rr(-48, -26, 96, 34, 6), { fill: '#bdf0ff', shade: '#83bfe8', light: '#fff', lw: 4 });
  [[-28, -6], [-5, -13], [19, -5], [34, -15]].forEach(([x, y], i) => simitRing(g, x, y, 10, i));
  F(g, poly([[-42, -22], [-26, -22], [-42, -2]]), 'rgba(255,255,255,.7)');
  red(g, rr(-55, 6, 110, 38, 9), { d: 8 }); wear(g, -55, 6, 110, 38, 5); [-49, 49].forEach(x => { rivet(g, x, 12); rivet(g, x, 38); }); rimLight(g, [[-51, 34], [-51, 13], [-44, 9], [40, 9]]);
  R(g, -48, 11, 82, 20, WY, 6); label(g, 'SİMİT', -8, 22, 19, DR, 'center', INK, 3);
  limb(g, [[52, 14], [72, 2], [76, -12]], 7, YL, INK, 3.5);
  g.restore();
  // yerdeki simitler
  simitRing(g, 108, 116, 12, .5); simitRing(g, 14, 118, 11, 2);
});
function wheel(g, x, y, r, a) {
  cel(g, oval(x, y, r), { fill: '#4b2c78', light: '#7c55ac', lw: 4 });
  cel(g, oval(x, y, r * .62), { fill: YL, shade: '#e8961a', lw: 2.5, d: 4 });
  for (let i = 0; i < 4; i++) S(g, line([[x, y], [x + Math.cos(a + i * TAU / 4) * r * .6, y + Math.sin(a + i * TAU / 4) * r * .6]]), INK, 2.5);
  F(g, oval(x, y, 3.5), DR);
}
function kiosk(g, o, t) {
  ground(g, o.x + 66, o.y + 129, 70);
  aura(g, o.x + 65, o.y + 75, 95, t);
  put(g, kioskS(), o.x, o.y);
  wheel(g, o.x + 38, o.y + 114, 15, t * 2); wheel(g, o.x + 106, o.y + 88, 15, t * 6);
  for (let i = 0; i < 2; i++) { const k = (t * .9 + i * .5) % 1; simitRing(g, o.x + 98 + i * 14 + k * 8, o.y + 26 - Math.sin(k * Math.PI) * 16 + i * 20, 8, t * 5 + i * 2); }
  // yerde sekerek yuvarlanan simitler
  for (let i = 0; i < 3; i++) {
    const k = (t * .55 + i / 3 + (o.seed || 0)) % 1, x = o.x + 10 - k * 46 - i * 3, y = o.y + 121 - Math.abs(Math.sin(k * 9)) * 14 * (1 - k);
    g.globalAlpha = clamp((1 - k) * 3, 0, 1); simitRing(g, x, y, 8, -k * 16); g.globalAlpha = 1;
  }
}

/* ---------- Çamaşır ipi ---------- */
const laundryS = () => sprite('h-laundry', 180, 215, 15, 15, g => {
  // çarşaf
  const sheet = blob([[14, 34], [96, 38], [100, 100], [106, 168], [86, 180], [62, 169], [38, 182], [10, 170], [18, 100]], .45);
  stripes(g, sheet, DR, MG, 19, 4.5);
  g.save(); g.clip(sheet);
  R(g, -10, 66, 140, 12, WY); R(g, -10, 82, 140, 5, YL); R(g, -10, 134, 140, 5, YL); R(g, -10, 143, 140, 12, WY);
  [30, 60, 84].forEach((x, i) => F(g, blob([[x - 5, 40], [x + 3, 100], [x - 2 + i * 3, 190], [x + 12, 190], [x + 8, 100], [x + 6, 40]], .5), 'rgba(120,0,90,.22)'));
  g.restore(); S(g, sheet, INK, 4.5);
  // ıslak don paçalı
  const pant = blob([[98, 40], [144, 38], [148, 90], [146, 146], [130, 148], [123, 90], [116, 150], [99, 146], [101, 90]], .3);
  cel(g, pant, { fill: MG, shade: MGD, light: MGL, lw: 4.5, d: 9 });
  R(g, 101, 46, 42, 9, WY, 3); [110, 134].forEach(y => { R(g, 102, y, 13, 5, YL); R(g, 131, y - 3, 14, 5, YL); });
  F(g, oval(112, 70, 6), WY); F(g, oval(132, 78, 4), WY);
  // dikiş, kırışık, yama
  g.setLineDash([4, 4]); S(g, line([[20, 162], [40, 172], [62, 161], [86, 170], [99, 161]]), 'rgba(255,246,200,.85)', 1.4); g.setLineDash([]);
  [[[26, 44], [34, 62], [30, 90]], [[70, 48], [66, 70]], [[84, 92], [90, 120]]].forEach(p => S(g, line(p), 'rgba(120,0,90,.45)', 1.8));
  g.save(); g.translate(40, 112); g.rotate(-.12); cel(g, rr(-11, -10, 22, 20, 4), { fill: YL, lw: 2 }); g.setLineDash([3, 3]); S(g, rr(-8, -7, 16, 14, 2), INK, 1); g.setLineDash([]); g.restore();
  rimLight(g, [[17, 162], [20, 104], [16, 40]]);
  // ip ve mandallar
  S(g, line([[0, 4], [3, 30], [75, 40], [147, 30], [150, 4]]), INK, 7); S(g, line([[0, 4], [3, 30], [75, 40], [147, 30], [150, 4]]), WY, 2.8);
  [[20, 31], [88, 35], [104, 34], [138, 29]].forEach(([x, y]) => { cel(g, rr(x - 5, y - 8, 10, 24, 3), { fill: YL, shade: '#e8961a', lw: 3, d: 3 }); R(g, x - 4, y + 2, 8, 3, INK); });
});
function laundry(g, o, t) {
  const sw = Math.sin(t * 2.6 + (o.seed || 0) * 9) * .032;
  aura(g, o.x + 75, o.y + 105, 115, t);
  // ip yukarıdan gelir
  if (o.y > 4) [o.x, o.x + 150].forEach(x => { S(g, line([[x, o.y + 6], [x, 0]]), INK, 6); S(g, line([[x, o.y + 6], [x, 0]]), WY, 2.4); });
  g.save(); g.translate(o.x + 75, o.y + 34); g.transform(1, 0, sw * 2.2, 1 + sw * .4, 0, 0); put(g, laundryS(), -75, -34); g.restore();
  for (let i = 0; i < 4; i++) {
    const k = (t * 1.3 + i * .27) % 1, x = o.x + [24, 62, 108, 138][i];
    F(g, oval(x, o.y + 170 - (i > 1 ? 24 : 0) + k * 34, 3, 5), `rgba(150,235,255,${(1 - k).toFixed(2)})`);
  }
}

/* ---------- Kırık neon tabela ---------- */
const signS = () => sprite('h-sign', 150, 270, 15, 20, g => {
  [[26, 0, 34, 46], [96, -4, 82, 56]].forEach(([x0, y0, x1, y1]) => { S(g, line([[x0, y0], [x1, y1]]), INK, 8); g.setLineDash([7, 5]); S(g, line([[x0, y0], [x1, y1]]), '#c9b4ee', 3.5); g.setLineDash([]); });
  g.save(); g.translate(60, 134); g.rotate(.09);
  const body = poly([[-42, -92], [42, -92], [42, 70], [20, 62], [8, 88], [-10, 70], [-42, 84]]);
  stripes(g, body, YL, DR, 14, 5);
  cel(g, poly([[-31, -82], [31, -82], [31, 58], [18, 52], [8, 70], [-8, 56], [-31, 68]]), { fill: '#4a0f62', shade: '#2b1240', lw: 3.5 });
  ['B', 'Ü', 'F', 'E'].forEach((c, i) => label(g, c, i === 2 ? 3 : 0, -62 + i * 34, 33, i === 2 ? '#8a5a9c' : '#ff9ad0', 'center', i === 2 ? INK : '#ff2e9a', 6));
  S(g, line([[-30, -20], [-6, -6], [-14, 6], [10, 22]]), '#fff', 2);
  red(g, rr(-48, -102, 96, 16, 6), {}); [-40, -20, 0, 20, 40].forEach(x => rivet(g, x, -94)); rimLight(g, [[-39, 78], [-39, -86]]);
  [-36, 36].forEach(x => [-70, -30, 10, 46].forEach(y => { F(g, oval(x, y, 3.4), '#fff6c8'); F(g, oval(x, y, 1.6), '#ff8a2a'); }));
  g.restore();
  limb(g, [[92, 206], [110, 222], [98, 240]], 4, DR, INK, 3); limb(g, [[80, 210], [82, 232], [68, 244]], 4, YL, INK, 3);
});
function sign(g, o, t) {
  const fl = Math.sin(t * 23) + Math.sin(t * 7.3) > -.4;
  aura(g, o.x + 60, o.y + 120, 120, t, '#ff2e9a');
  if (o.y > 4) [o.x + 26, o.x + 96].forEach(x => { S(g, line([[x, o.y + 2], [x, 0]]), INK, 8); S(g, line([[x, o.y + 2], [x, 0]]), '#c9b4ee', 3.5); });
  put(g, signS(), o.x, o.y);
  if (fl) { glow(g, o.x + 66, o.y + 76, 30, '#ff7ac8', .55); glow(g, o.x + 58, o.y + 145, 30, '#ff7ac8', .5); }
  const f = Math.floor(t * 14);
  for (let i = 0; i < 2; i++) {
    const x = o.x + (i ? 68 : 98), y = o.y + (i ? 222 : 216);
    for (let j = 0; j < 9; j++) { // yağan kıvılcımlar
      const k = (t * 1.5 + hash(j * 3 + i) ) % 1, vx = (hash(j + i * 7) - .5) * 110, px = x + vx * k, py = y - 30 * k + 190 * k * k;
      S(g, line([[px, py], [px - vx * .06, py - (-30 + 380 * k) * .03]]), j % 3 ? `rgba(255,236,120,${(1 - k).toFixed(2)})` : `rgba(255,255,255,${(1 - k).toFixed(2)})`, 2.6 * (1 - k) + .8);
    }
    if (hash(f + i * 5) > .35) { spark(g, x + hash(f + i) * 14 - 7, y + hash(f + i + 2) * 14 - 4, 8 + hash(f + i + 3) * 7); bolt(g, x, y - 8, x + hash(f + i + 9) * 40 - 20, y + 10, 6, f + i, 1.6); }
  }
}

/* ---------- Kopuk elektrik teli ---------- */
function wireEnds(o) {
  const len = o.len || 200, a = o.ang || 0, dx = Math.cos(a) * len, dy = Math.sin(a) * len;
  const x0 = dx < 0 ? -dx : 0, y0 = dy < 0 ? -dy : 0;
  return [x0, y0, x0 + dx, y0 + dy, Math.abs(dx), Math.abs(dy), len];
}
/** Telin sınırlayıcı kutusu; (o.x,o.y) bu kutunun sol üstüdür */
export function wireBox(o) { const e = wireEnds(o); return { w: e[4], h: e[5] }; }
/** (o.x,o.y)'ye göre çarpışma daireleri */
export function wireHits(o) {
  const [x0, y0, x1, y1, , , len] = wireEnds(o), n = Math.ceil(len / 24);
  return Array.from({ length: n + 1 }, (_, i) => ({ x: x0 + (x1 - x0) * i / n, y: y0 + (y1 - y0) * i / n, r: i === 0 || i === n ? 15 : 10 }));
}
const insulator = () => sprite('h-insul', 60, 60, 30, 30, g => {
  red(g, oval(0, 0, 18), { d: 6 });
  stripes(g, oval(0, 0, 12), YL, INK, 5, 2.5);
  cel(g, oval(0, 0, 6.5), { fill: '#c9f6ff', light: '#fff', lw: 2.5 });
});
function wires(g, o, t) {
  const [a, b, c, d] = wireEnds(o), x0 = o.x + a, y0 = o.y + b, x1 = o.x + c, y1 = o.y + d, f = Math.floor(t * 18) + (o.seed || 0) * 99;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, near = clamp(1 - (470 - my) / 520, .15, 1), pulse = .7 + hash(f + 3) * .3;
  g.save(); g.translate(mx, 473); g.scale(1, .16); glow(g, 0, 0, 70 + Math.abs(x1 - x0) * .5, '#ff58d8', near * pulse); glow(g, 0, 0, 40 + Math.abs(x1 - x0) * .3, '#fff0a0', near * pulse); g.restore();
  for (let i = 0; i <= 3; i++) glow(g, x0 + (x1 - x0) * i / 3, y0 + (y1 - y0) * i / 3, 46, '#ff2ec0', .5 + hash(f + i) * .25);
  bolt(g, x0, y0, x1, y1, 13, f, 5); bolt(g, x0, y0, x1, y1, 22, f + 50, 1.8);
  for (let i = 0; i < 4; i++) { // dallanan yaylar
    const s = f + i * 17, k = .12 + hash(s) * .76, bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k, a = Math.atan2(y1 - y0, x1 - x0) + (hash(s + 1) > .5 ? 1 : -1) * (.7 + hash(s + 2)), l = 16 + hash(s + 4) * 26;
    const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l;
    bolt(g, bx, by, ex, ey, 7, s, 1.4); bolt(g, (bx + ex) / 2, (by + ey) / 2, ex + Math.cos(a + 1) * l * .5, ey + Math.sin(a + 1) * l * .5, 4, s + 9, .9);
  }
  [[x0, y0], [x1, y1]].forEach(([x, y], i) => {
    put(g, insulator(), x, y, t * (i ? -3 : 3));
    spark(g, x + hash(f + i * 9) * 36 - 18, y + hash(f + i * 9 + 1) * 36 - 18, 6 + hash(f + i) * 6);
  });
}

/* ---------- Kargo dronu (bölüm 1'de 'courier', diğer bölümlerde 'kargo') ---------- */
const droneS = () => sprite('h-drone', 140, 80, 15, 14, g => {
  // arkadaki iki motor kolu
  [[30, 18], [80, 18]].forEach(([x, y]) => { limb(g, [[55, 28], [x, y]], 5, '#8a6ab8', INK, 3); cel(g, rr(x - 6, y - 7, 12, 11, 4), { fill: '#8a6ab8', shade: '#5c4290', lw: 3, d: 3 }); });
  // koli askısı
  S(g, line([[42, 38], [39, 48]]), INK, 2.5); S(g, line([[68, 38], [71, 48]]), INK, 2.5);
  // ön motor kolları
  [[8, 24], [102, 24]].forEach(([x, y]) => { limb(g, [[55, 32], [x, y]], 8, '#4b2c78', INK, 3.5); cel(g, rr(x - 8, y - 9, 16, 17, 5), { fill: DR, shade: DRD, light: DRL, lw: 3.5, d: 4 }); R(g, x - 7, y - 2, 14, 4, WY); });
  // gövde: kızgın zırhlı kabuk
  const body = blob([[20, 27], [34, 14], [66, 12], [88, 20], [92, 33], [78, 43], [36, 44], [22, 38]], .55);
  stripes(g, body, MG, DR, 11, 4);
  g.save(); g.clip(body); F(g, rr(20, 34, 76, 14, 2), 'rgba(90,0,90,.35)'); R(g, 30, 16, 52, 3.5, 'rgba(255,255,255,.65)', 2); g.restore(); S(g, body, INK, 4);
  R(g, 54, 22, 35, 10, WY, 3); label(g, 'KARGO', 71.5, 27.5, 7.2, DR, 'center', INK, 0);
  // anten
  S(g, line([[70, 13], [76, 2]]), INK, 2.5); F(g, oval(76, 2, 3.2), YL); S(g, oval(76, 2, 3.2), INK, 1.6);
  // tek kızgın kamera gözü
  cel(g, oval(32, 30, 15, 15), { fill: '#e9e2f8', shade: '#a995d2', light: '#fff', lw: 4, d: 4 });
  F(g, oval(30, 31, 10), INK); F(g, oval(29, 31, 7), DR); F(g, oval(28, 31, 3.6), YL); F(g, oval(26, 28, 2.2), '#fff');
  cel(g, poly([[13, 15], [49, 25], [47, 31], [15, 23]]), { fill: '#4b2c78', light: '#7c55ac', lw: 3, d: 3 });
});
const parcelS = () => sprite('h-parcel', 70, 40, 35, 6, g => {
  cel(g, rr(-23, 0, 46, 25, 3), { fill: '#e0a866', shade: '#b0743e', light: '#ffd9a0', lw: 3.5, d: 5 });
  R(g, -4, 1.5, 8, 22, '#f6d79a'); R(g, -20, 7, 40, 11, WY, 2); label(g, 'HIZLI KARGO', 0, 13, 6.4, DR, 'center', INK, 0);
  S(g, line([[-18, 22], [-14, 20], [-11, 23]]), '#8a5a30', 1.4);
});
function rotor(g, x, y, t, phase, a) {
  g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.ellipse(x, y, 19, 4, 0, 0, TAU); g.fill();
  const w = 19 * Math.max(.2, Math.abs(Math.cos(t * 41 + phase)));
  S(g, line([[x - w, y], [x + w, y]]), INK, 5); S(g, line([[x - w + 1, y], [x + w - 1, y]]), '#e9e2f8', 2);
  F(g, oval(x, y, 2.8), YL);
}
/** Kargo dronu: (o.x,o.y) sol üst, ~110x70, sağdan sola uçar */
export function drawDrone(g, o, t) {
  const s = (o.seed || 0) * 9, x = o.x + Math.sin(t * 47 + s) * .8, y = o.y + Math.sin(t * 9 + s) * 2.5;
  aura(g, x + 55, y + 36, 78, t);
  rotor(g, x + 30, y + 8, t, 1.3, .3); rotor(g, x + 80, y + 8, t, 2.9, .3);
  put(g, droneS(), x, y);
  put(g, parcelS(), x + 55, y + 46, Math.sin(t * 6 + s) * .12);
  rotor(g, x + 8, y + 13, t, 0, .5); rotor(g, x + 102, y + 13, t, 2, .5);
  if (Math.sin(t * 14 + s) > .2) glow(g, x + 28, y + 31, 16, '#ffd21e', .9);
  for (let i = 0; i < 3; i++) { const k = (t * 3 + i / 3) % 1; R(g, x + 112 + k * 54, y + 18 + i * 15, 24 * (1 - k), 2.6, 'rgba(255,255,255,.8)', 2); } // vızıltı izi
}

/* ---------- Kızgın martı ---------- */
const gullS = f => sprite('h-gull' + f, 130, 120, 28, 45, g => {
  const u = Math.sin(f / 8 * TAU);
  // kanat: omuzdan geriye açılır, ucu koyu
  const wing = (x, y, c, k) => {
    const tx = x + 40 * k, ty = y - 6 - u * 32 * k;
    const p = blob([[x - 9, y], [x + 4, (y + ty) / 2 - 6], [tx, ty], [tx - 3, ty + 9], [tx - 12, ty + 9], [tx - 11, ty + 17], [x + 12, y + 7]], .4);
    cel(g, p, { fill: c, shade: '#8f7cc0', lw: 3.5, d: 4 });
    g.save(); g.clip(p); F(g, oval(tx, ty + 3, 13 * k, 11 * k), '#4b2c78'); g.restore(); S(g, p, INK, 3.5);
  };
  wing(30, 22, '#b9a8e0', .85);
  cel(g, poly([[50, 28], [72, 22], [67, 32], [74, 40], [52, 42]]), { fill: '#d8ccf0', lw: 3.5 });
  cel(g, blob([[8, 18], [24, 8], [42, 20], [62, 33], [48, 47], [24, 46], [12, 36]], .8), { fill: PAL.white, shade: '#cdbbe8', lw: 4, d: 7 });
  // çalıntı simit gagada
  cel(g, blob([[4, 27], [-8, 30], [-11, 35], [-3, 33], [8, 32]], .5), { fill: '#ffb000', shade: '#e8701a', lw: 3, d: 3 });
  simitRing(g, -6, 39, 9.5, .3);
  cel(g, blob([[14, 20], [0, 22], [-13, 29], [-9, 32], [2, 29], [15, 29]], .4), { fill: '#ffc928', shade: '#ff8a2a', lw: 3, d: 3 });
  // kırmızı kafa bandı
  const band = blob([[11, 15], [22, 9], [35, 14], [34, 20], [22, 15], [12, 21]], .5);
  cel(g, band, { fill: DR, shade: DRD, lw: 2.5, d: 3 });
  limb(g, [[34, 17], [41, 13 + u * 2], [48, 16 - u * 3]], 4, DR, INK, 2.5);
  // kızgın göz
  F(g, oval(20, 23, 7), '#fff'); S(g, oval(20, 23, 7), INK, 2); F(g, oval(18, 24.5, 3.6), DR); F(g, oval(17.5, 24.5, 1.8), INK);
  S(g, line([[10, 14], [29, 22]]), INK, 5);
  wing(41, 31, PAL.white, .95);
});
function gull(g, o, t) {
  const f = Math.floor((t * 22 + (o.seed || 0) * 8) % 8);
  aura(g, o.x + 32, o.y + 30, 58, t);
  put(g, gullS(f), o.x, o.y);
  for (let i = 0; i < 2; i++) { const k = (t * 3 + i * .5) % 1; R(g, o.x + 68 + k * 34, o.y + 22 + i * 18, 20 * (1 - k), 2.6, 'rgba(255,255,255,.8)', 2); }
}

/* ---------- Vinç kancası ve sandık ---------- */
const PIVX = 55, ROPE = 148;
const crateS = () => sprite('h-crate', 140, 130, 70, 30, g => {
  // kanca
  S(g, poly([[0, -2], [-36, 30], [36, 30]]), INK, 7); S(g, poly([[0, -2], [-36, 30], [36, 30]]), '#c9b4ee', 3);
  cel(g, rr(-11, -24, 22, 22, 6), { fill: YL, shade: '#e8961a', light: WY, lw: 3.5, d: 5 });
  S(g, line([[0, -4], [0, 5], [7, 9], [10, 2]]), INK, 6);
  red(g, rr(-45, 28, 90, 66, 8), { d: 10 }); [50, 64].forEach(y => { R(g, -42, y, 84, 1.8, 'rgba(90,0,70,.5)'); R(g, -42, y + 2, 84, 1.2, 'rgba(255,190,170,.6)'); }); wear(g, -45, 40, 90, 40, 11); [-38, 38].forEach(x => { rivet(g, x, 48); rivet(g, x, 76); });
  stripes(g, rr(-45, 28, 90, 13, 5), YL, INK, 8, 3.5); stripes(g, rr(-45, 81, 90, 13, 5), YL, INK, 8, 3.5);
  S(g, line([[-38, 45], [38, 78]]), INK, 10); S(g, line([[-38, 45], [38, 78]]), '#ff8a2a', 5);
  cel(g, poly([[0, 46], [19, 76], [-19, 76]]), { fill: YL, shade: '#f09a1a', lw: 3.5, d: 4 }); label(g, '!', 0, 67, 21, INK, 'center', INK, 0);
});
function craneHitsFor(o) {
  const a = o.k || 0, s = Math.sin(a), c = Math.cos(a);
  const at = d => ({ x: PIVX - s * d, y: c * d });
  const box = at(ROPE + 61), hook = at(ROPE - 8);
  return [{ x: box.x - 38, y: box.y - 27, w: 76, h: 54 }, { x: hook.x - 9, y: hook.y - 16, w: 18, h: 32 }, { x: at(ROPE * .5).x - 4, y: at(ROPE * .5).y - 40, w: 8, h: 80 }];
}
function crane(g, o, t) {
  const a = o.k || 0, px = o.x + PIVX;
  g.save(); g.translate(px, o.y); g.rotate(a);
  aura(g, 0, ROPE + 60, 90, t);
  const top = -(o.y + 30) / Math.max(.5, Math.cos(a));
  S(g, line([[0, top], [0, ROPE - 20]]), INK, 10); S(g, line([[0, top], [0, ROPE - 20]]), YL, 5);
  g.setLineDash([9, 11]); S(g, line([[0, top], [0, ROPE - 20]]), DR, 5); g.setLineDash([]);
  put(g, crateS(), 0, ROPE);
  g.restore();
}

/* ---------- Tablo ---------- */
const hz = (w, h, place, hits, draw, extra) => ({ w, h, place, hits, draw, hitsFor: () => hits, ...extra });
export const DRONE = hz(110, 70, 'air', [{ x: 16, y: 14, w: 76, h: 30 }, { x: 36, y: 44, w: 38, h: 22 }], drawDrone);
export const HAZARDS = {
  barrier: hz(100, 150, 'floor', [{ x: 8, y: 52, w: 84, h: 94 }, { x: 32, y: 14, w: 36, h: 38 }], barrier),
  scaffold: hz(100, 230, 'floor', [{ x: 8, y: 38, w: 84, h: 188 }, { x: 42, y: 8, w: 38, h: 30 }], scaffold),
  kiosk: hz(130, 130, 'floor', [{ x: 14, y: 46, w: 100, h: 80 }, { x: 30, y: 18, w: 66, h: 28 }], kiosk),
  laundry: hz(150, 190, 'hang', [{ x: 14, y: 30, w: 86, h: 142 }, { x: 100, y: 30, w: 42, h: 114 }], laundry),
  sign: hz(120, 230, 'hang', [{ x: 20, y: 40, w: 76, h: 166 }, { x: 44, y: 0, w: 34, h: 40 }], sign),
  wires: hz(200, 200, 'air', [], wires, { hitsFor: wireHits }),
  courier: DRONE,
  gull: hz(70, 55, 'air', [{ x: 4, y: 14, w: 54, h: 30 }], gull),
  crane: hz(110, 248, 'hang', [], crane, { hitsFor: craneHitsFor })
};
HAZARDS.crane.hits = craneHitsFor({ k: 0 });

/* ---------- Uyarı rozeti ---------- */
const warnS = kind => sprite('warn' + kind, 100, 80, 50, 40, g => {
  cel(g, poly([[-26, -13], [-46, 0], [-26, 13]]), { fill: DR, lw: 4 }); // yön: sola bakan ok
  red(g, oval(0, 0, 29), { d: 7 });
  stripes(g, oval(0, 0, 23), YL, WY, 7, 3);
  if (kind === 'gull') {
    cel(g, blob([[-19, -10], [-6, -6], [0, 2], [8, -9], [20, -13], [14, 1], [5, 11], [-6, 10], [-11, 1]], .5), { fill: '#fff', shade: '#cdbbe8', lw: 3, d: 3 });
    F(g, poly([[-8, 4], [-20, 8], [-7, 10]]), '#ff8a2a'); F(g, oval(-3, 5, 1.8), INK); S(g, line([[-8, 0], [1, 3]]), INK, 2);
  } else {
    limb(g, [[-15, -5], [15, -5]], 3, '#4b2c78', INK, 1.5);
    [-15, 15].forEach(x => { cel(g, oval(x, -9, 9, 2.6), { fill: '#e9e2f8', lw: 2 }); F(g, rr(x - 2.5, -9, 5, 6, 1.5), INK); });
    cel(g, blob([[-11, -6], [0, -10], [11, -6], [8, 4], [-8, 4]], .5), { fill: MG, shade: MGD, lw: 2.5, d: 3 });
    F(g, oval(-3, -3, 5), '#fff'); F(g, oval(-4, -2.5, 2.8), DR); S(g, line([[-10, -10], [3, -5]]), INK, 2.6);
    cel(g, rr(-8, 6, 16, 11, 2), { fill: '#e0a866', shade: '#b0743e', lw: 2, d: 3 }); R(g, -1.5, 7, 3, 9, '#f6d79a');
  }
});
export function drawWarn(g, x, y, k, t, kind = 'courier') {
  k = clamp(k, 0, 1);
  const rate = 7 + k * 20, p = Math.abs(Math.sin(t * rate)), s = 1 + p * (.1 + k * .14);
  glow(g, x, y, 56 + p * 16, '#ff1f4f', .55 + k * .35);
  zoomed(1.25, () => put(g, warnS(kind), x, y, Math.sin(t * rate * 2) * .06 * k, s));
  cel(g, oval(x + 21 * s, y - 21 * s, 10 * s), { fill: p > .5 ? '#fff27a' : '#fff', lw: 3, d: 3 });
  label(g, '!', x + 21 * s, y - 21 * s, 17 * s, DR, 'center', INK, 0);
}

/* ================= Toplananlar ================= */
function halo(g, x, y, t, c, r = 34) {
  glow(g, x, y, r, c, .7 + Math.sin(t * 4 + x * .05) * .15);
  const k = (t * 1.3 + x * .013) % 1;
  if (k < .5) { const s = Math.sin(k * TAU) * 5.5; F(g, poly([[x + 17, y - 17 - s], [x + 18.5, y - 18.5], [x + 17 + s, y - 17], [x + 18.5, y - 15.5], [x + 17, y - 17 + s], [x + 15.5, y - 15.5], [x + 17 - s, y - 17], [x + 15.5, y - 18.5]]), '#fff'); }
}
const COIN_N = 12;
const coinS = f => sprite('coin' + f, 44, 44, 22, 22, g => {
  const a = f / COIN_N * Math.PI, sx = Math.max(.2, Math.abs(Math.cos(a))), edge = Math.sin(a) * 4.5 * (a < Math.PI / 2 ? 1 : -1);
  cel(g, oval(edge * .6, 0, 17 * sx, 17), { fill: '#d86a00', lw: 4 });
  g.translate(-edge * .4, 0); g.scale(sx, 1);
  const face = oval(0, 0, 17, 17);
  cel(g, face, { fill: '#ffe24a', shade: '#ff9a00', light: '#fffbd0', lw: 0, d: 4 });
  cel(g, oval(0, 0, 12.4), { fill: '#ffbc00', line: '#c86a00', lw: 1.6 });
  S(g, oval(0, 0, 14.6), '#fff6a8', 1.2);
  const emblem = f < COIN_N / 2 // ince belli bardak ve vapur
    ? blob([[-6, -9], [6, -9], [3, -2], [6, 4], [3, 8], [-3, 8], [-6, 4], [-3, -2]], .55)
    : poly([[-9, 1], [-4, 1], [-4, -3], [0, -3], [0, -8], [3, -8], [3, -3], [6, -3], [6, 1], [9, 1], [6, 7], [-6, 7]]);
  g.translate(.8, 1); F(g, emblem, '#b85a00'); g.translate(-.8, -1); F(g, emblem, '#fffbe0');
  // yüzeyi boydan boya geçen parıltı
  g.save(); g.clip(face); g.translate(-30 + (f % 6) * 12, 0); g.rotate(.5);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-3.5, -30, 7, 60); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(6, -30, 2.5, 60); g.restore();
  S(g, face, INK, 3);
});
const item = (key, draw) => sprite('pk-' + key, 60, 60, 30, 30, draw);
const C = (g, p, fill, shade, light, lw = 3.2) => cel(g, p, { fill, shade, light, lw, d: 5 });
const ART = {
  ...DRINKS,
  tea: g => {
    C(g, oval(0, 17, 19, 6), '#ff5a5a', '#c81d45', '#ff9a8a');
    const glass = blob([[-12, -17], [12, -17], [7, -4], [13, 7], [8, 16], [-8, 16], [-13, 7], [-7, -4]], .5);
    C(g, glass, '#d8fbff', null, null);
    g.save(); g.clip(glass); R(g, -20, -10, 40, 30, '#e8420c'); R(g, 3, -10, 20, 30, '#b8240c'); R(g, -20, -12, 40, 4, '#ff9a3a'); R(g, -9, -8, 4, 22, 'rgba(255,255,255,.65)', 2); g.restore();
    S(g, glass, INK, 3.2); R(g, -11, -18, 22, 3.5, '#ffd21e', 1);
  },
  coffee: g => {
    C(g, oval(0, 14, 21, 7), '#14c8b8', '#0b8d95', '#8ff5e4');
    S(g, oval(13, 1, 7, 6.5), INK, 9); S(g, oval(13, 1, 7, 6.5), '#14c8b8', 3.5);
    const cup = blob([[-15, -9], [13, -9], [10, 8], [4, 14], [-6, 14], [-12, 8]], .45);
    C(g, cup, '#fffaf2', '#cdbbe8', '#fff'); g.save(); g.clip(cup); R(g, -20, -2, 40, 8, '#14c8b8'); for (let x = -12; x < 14; x += 7) F(g, oval(x, 2, 2), '#ffd21e'); g.restore(); S(g, cup, INK, 3.2);
    C(g, oval(-1, -9, 14, 5), '#7a3a1c', null, null, 3); F(g, oval(-4, -10, 7, 2.4), '#e0a060'); F(g, oval(3, -8.5, 2.5, 1.2), '#f4c890');
  },
  stapler: g => {
    g.rotate(-.12);
    C(g, rr(-22, 7, 44, 10, 5), '#4a3f9e', '#2b2070', '#7a6cd0');
    R(g, -18, 3, 34, 5, '#dfe8ff', 2);
    C(g, blob([[-21, 4], [-20, -10], [0, -16], [23, -8], [22, 0], [2, -2]], .5), '#14c8b8', '#0b8d95', '#9ffff0');
    C(g, oval(-16, 1, 6), '#ffd21e', '#e8961a', null, 3); F(g, oval(-16, 1, 2), INK); S(g, line([[-8, -10], [12, -9]]), '#e8fffb', 2.4);
  },
  folder: g => {
    C(g, poly([[-20, -16], [-6, -16], [-2, -11], [20, -11], [20, 15], [-20, 15]]), '#1f9fd0', '#1567a8', '#7adcf5');
    R(g, -15, -9, 30, 14, '#fff', 2);
    C(g, rr(-21, -4, 42, 22, 4), '#35c8ee', '#1b88c8', '#a8efff');
    C(g, blob([[0, -2], [11, 2], [9, 11], [0, 17], [-9, 11], [-11, 2]], .35), '#fff', '#c8d8f8', null, 2.8);
    S(g, line([[-5, 6], [-1, 10], [6, 2]]), '#1c9d63', 3.6);
  },
  magnet: g => {
    g.rotate(.5);
    const u = new Path2D(); u.moveTo(-18, 12); u.lineTo(-18, -2); u.arc(0, -2, 18, Math.PI, 0); u.lineTo(18, 12); u.lineTo(7, 12); u.lineTo(7, -2); u.arc(0, -2, 7, 0, Math.PI, true); u.lineTo(-7, 12); u.closePath();
    C(g, u, '#7a3cf0', '#4c1fb0', '#b890ff');
    [-18, 7].forEach(x => C(g, rr(x, 7, 11, 11, 2), '#f4f8ff', '#b8c4e8', null, 3));
    [[-12, 22], [13, 22]].forEach(([x, y]) => S(g, line([[x - 3, y], [x + 1, y + 3], [x - 1, y + 3], [x + 3, y + 6]]), '#fff08a', 2.4));
  },
  turbo: g => {
    S(g, rr(-7, -12, 14, 10, 4), INK, 7); S(g, rr(-7, -12, 14, 10, 4), '#ffd21e', 2.5);
    C(g, rr(-16, -6, 32, 23, 5), '#ff8a2a', '#d8521a', '#ffc070');
    R(g, -15, 1, 30, 4, '#b8401a'); C(g, rr(-4, -1, 8, 8, 2), '#ffd21e', null, '#fff08a', 2.2);
    F(g, poly([[2, 7], [-6, 13], [-1, 13], [-4, 17], [6, 10], [1, 10]]), '#fff08a');
  },
  simit: g => { simitRing(g, 0, 0, 14.5, .2); }
};
const wingS = () => sprite('pk-wing', 40, 34, 34, 22, g => {
  C(g, blob([[0, 2], [-10, -14], [-30, -18], [-24, -9], [-31, -6], [-21, -1], [-25, 4], [-8, 7]], .4), '#fffaf2', '#cdbbe8', null, 2.8);
});
const HALO = { latte: '#ffcf8a', americano: '#ff9a4a', matcha: '#b6ff6a', tea: '#ffb04a', coffee: '#4af0dc', stapler: '#4af0dc', folder: '#5ac8ff', magnet: '#b06aff', turbo: '#ffe14a', simit: '#ffc23a' };
export const PICKUPS = {
  coin: { w: 34, h: 34, r: 17, draw(g, x, y, t) { glow(g, x, y, 27, '#ffd94a', .65); const f = Math.floor((t * 15 + x * .012) % COIN_N + COIN_N) % COIN_N; put(g, coinS(f), x, y);
    if (f === 1 || f === 2) spark(g, x + 11, y - 11, f === 1 ? 7 : 5, '#ffffff'); } }
};
for (const key of Object.keys(ART)) PICKUPS[key] = {
  w: 46, h: 46, r: 24,
  draw(g, x, y, t) {
    const by = y + Math.sin(t * 3.4 + x * .02) * 3.5, s = 1 + Math.sin(t * 6.8 + x * .02) * .04;
    halo(g, x, by, t, HALO[key], 40);
    g.save(); g.translate(x, by); S(g, oval(0, 0, 26), 'rgba(255,255,255,.85)', 2.2); F(g, oval(0, 0, 26), 'rgba(255,250,230,.3)'); g.restore();
    if (key === 'turbo') { const f = Math.sin(t * 16) * .35; put(g, wingS(), x - 12, by, f); put(g, wingS(), x + 12, by, -f, -1, 1); }
    put(g, item(key, ART[key]), x, by, Math.sin(t * 2.6 + x * .02) * .08, s);
    if (key === 'tea' || key === 'coffee') for (let i = 0; i < 2; i++) {
      const k = (t * .8 + i * .5) % 1, sx = x - 5 + i * 10, sy = by - 18 - k * 13;
      g.strokeStyle = `rgba(255,255,255,${(.9 * (1 - k)).toFixed(2)})`; g.lineWidth = 2.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(sx, sy + 5); g.quadraticCurveTo(sx + 5 * Math.sin(t * 4 + i), sy, sx, sy - 6); g.stroke();
    }
  }
};

/* ================= Uçan dolmuş ================= */
const dolmusS = () => sprite('dolmus', 220, 160, 110, 90, g => {
  const body = blob([[-94, -8], [-88, -40], [-66, -48], [44, -48], [68, -40], [78, -12], [95, -2], [95, 30], [82, 40], [-84, 40], [-95, 28]], .25);
  cel(g, body, { fill: '#ffd21e', shade: '#f09414', light: '#fff38a', lw: 4.5, d: 10 });
  g.save(); g.clip(body); R(g, -100, 8, 200, 17, '#2f7bff'); R(g, -100, 25, 200, 4, '#1f49c9'); R(g, -100, 4, 200, 4, '#fff');
  for (let x = -90; x < 92; x += 14) F(g, poly([[x, 16.5], [x + 4, 12], [x + 8, 16.5], [x + 4, 21]]), '#fff08a'); g.restore();
  S(g, body, INK, 4.5);
  // pencereler
  const win = (p) => cel(g, p, { fill: '#8fe4ff', shade: '#55b0ee', lw: 3.5, d: 6 });
  [-84, -52, -20].forEach(x => win(rr(x, -38, 27, 30, 6)));
  const front = blob([[15, -39], [56, -39], [68, -12], [68, -6], [15, -6]], .15); win(front);
  // şoför silueti
  g.save(); g.clip(front);
  F(g, oval(32, -21, 11, 12), '#5a2f78'); F(g, rr(20, -12, 26, 14, 6), '#5a2f78'); F(g, blob([[21, -25], [29, -36], [44, -28], [36, -28]], .6), '#3c1a58'); F(g, poly([[34, -10], [39, -10], [37, 0]]), '#ff3d4a');
  // tüylü direksiyon kılıfı
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; F(g, oval(55 + Math.cos(a) * 9, -8 + Math.sin(a) * 9, 4), i % 2 ? '#ff6fae' : '#ff9ac8'); }
  S(g, oval(55, -8, 8), '#b3147a', 2); g.restore();
  S(g, front, INK, 3.5);
  [-80, -48, -16].forEach(x => F(g, poly([[x, -34], [x + 9, -34], [x, -21]]), 'rgba(255,255,255,.75)'));
  F(g, poly([[50, -36], [55, -36], [66, -12], [62, -12]]), 'rgba(255,255,255,.75)');
  // ön tabela, far, tampon, kapı
  cel(g, rr(-42, -62, 64, 17, 6), { fill: '#fffaf2', lw: 3.5 }); label(g, 'MESAİ', -10, -53, 13, '#c81d45', 'center', INK, 0);
  cel(g, oval(87, 11, 7, 9), { fill: '#fffbe0', shade: '#ffd21e', lw: 3, d: 4 });
  R(g, -93, 3, 8, 11, '#ff3d4a', 3);
  cel(g, rr(64, 33, 36, 11, 5), { fill: '#dcd6f4', shade: '#9a8cc8', lw: 3.5, d: 4 }); cel(g, rr(-100, 33, 30, 11, 5), { fill: '#dcd6f4', shade: '#9a8cc8', lw: 3.5, d: 4 });
  S(g, line([[13, -40], [13, 36]]), INK, 2.5); R(g, 18, 0, 10, 3.5, INK, 1);
  cel(g, poly([[70, -38], [81, -42], [83, -28], [76, -26]]), { fill: '#2f7bff', lw: 3 });
});
function propeller(g, x, y, t) {
  R(g, x - 3.5, y - 16, 7, 18, INK); R(g, x - 1.5, y - 15, 3, 16, '#dcd6f4');
  g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(x, y - 17, 58, 7, 0, 0, TAU); g.fill();
  const c = Math.cos(t * 34), w = 56 * Math.max(.2, Math.abs(c));
  cel(g, oval(x - w / 2, y - 17, w / 2, 6), { fill: '#ff3d4a', light: '#ff9a9a', lw: 3 }); cel(g, oval(x + w / 2, y - 17, w / 2, 6), { fill: '#14c8b8', light: '#9ffff0', lw: 3 });
  cel(g, oval(x, y - 17, 7), { fill: '#ffd21e', lw: 3 });
}
export function drawVehicle(g, v) {
  const t = v.t || 0, k = v.k ?? 1;
  if (k < .2 && Math.sin(t * 22) < -.3) return; // süre biterken yanıp söner
  g.save(); g.translate(v.x, v.y + Math.sin(t * 6) * 2.5); g.rotate(clamp((v.vy || 0) * .00035, -.2, .2));
  glow(g, 0, 8, 130, '#ffe86a', .38);
  // egzoz ve roket ağzı
  for (let i = 0; i < 4; i++) { const p = (t * 2.6 + i / 4) % 1; g.fillStyle = `rgba(255,255,255,${(.85 * (1 - p)).toFixed(2)})`; g.beginPath(); g.arc(-106 - p * 60, 27 + Math.sin(i * 3 + t * 9) * 5 * p, 6 + p * 12, 0, TAU); g.fill(); }
  propeller(g, -48, -46, t);
  put(g, dolmusS(), 0, 0);
  // püsküllü perdeler
  [-84, -52, -20].forEach((x, i) => {
    const sw = Math.sin(t * 7 + i) * 2.5;
    R(g, x + 1.5, -37, 24, 7, '#ff3d7a', 2);
    for (let j = 0; j < 4; j++) { S(g, line([[x + 5 + j * 6, -31], [x + 5 + j * 6 + sw, -25]]), '#ff3d7a', 2); F(g, oval(x + 5 + j * 6 + sw, -24, 2.3), '#fff08a'); }
  });
  // nazar boncuğu
  const bx = 49 + Math.sin(t * 5) * 4;
  S(g, line([[49, -39], [bx, -28]]), INK, 1.4);
  [[6, '#1f49c9'], [4, '#fff'], [2.6, '#4ad0ff'], [1.2, INK]].forEach(([r, c]) => F(g, oval(bx, -24, r), c));
  // tekerlekler yerine iniş jetleri
  [-56, 52].forEach(x => {
    const f = Math.sin(t * 36 + x) * 4;
    glow(g, x, 52, 24, '#4af0ff', .8);
    F(g, blob([[x - 10, 45], [x + 10, 45], [x, 66 + f]], .5), '#7af6ff'); F(g, blob([[x - 5, 45], [x + 5, 45], [x, 57 + f * .6]], .5), '#fff');
    wheel(g, x, 40, 13, t * 9);
  });
  g.restore();
}

export function bakeProps() {
  barrierS(); scaffoldS(); kioskS(); laundryS(); signS(); insulator(); droneS(); parcelS(); crateS(); dolmusS(); wingS();
  zoomed(1.25, () => { warnS('courier'); warnS('gull'); });
  for (let i = 0; i < 8; i++) gullS(i);
  for (let i = 0; i < COIN_N; i++) coinS(i);
  for (const k of Object.keys(ART)) item(k, ART[k]);
}

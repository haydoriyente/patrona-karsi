// Köprü bölümü engelleri, platformları, kırık parçaları ve uyarı rozetleri.
import { PAL, sprite, put, rr, oval, poly, blob, cel, limb, glow, label, clamp, hash, zoomed } from '../gfx.js';
import { HAZARDS as STREET, DRONE, drawWarn as streetWarn, wireHits } from '../street-props.js';
import { drawDebris as streetDebris } from '../street-fx.js';
import { TAU, F, S, R, L, line, mod } from './kopru-kit.js';

const INK = PAL.ink;
const DR = '#ff2448', DRD = '#b80f4e', DRL = '#ff7a8c', MG = '#ff2e9a', MGD = '#b3147a', MGL = '#ff86c8', WY = '#fff6c8', YL = '#ffd21e';
const C = (g, p, fill, shade, light, lw = 4, d = 6) => cel(g, p, { fill, shade, light, lw, d });
const red = (g, p, lw = 4, d = 6) => C(g, p, DR, DRD, DRL, lw, d);
const metal = (g, p, lw = 4, d = 6) => C(g, p, '#dfe4f8', '#9aa4d0', '#ffffff', lw, d);
/** Sarı-kırmızı çapraz uyarı şeridi */
function stripes(g, p, a = YL, b = DR, step = 13, lw = 3.5) {
  g.save(); g.clip(p); g.fillStyle = a; g.fillRect(-700, -700, 1400, 1400);
  g.fillStyle = b; for (let x = -720; x < 1400; x += step * 2) g.fill(poly([[x, -700], [x + step, -700], [x + step - 1400, 700], [x - 1400, 700]]));
  g.restore(); S(g, p, INK, lw);
}
const rivet = (g, x, y) => { F(g, oval(x, y, 2.6), INK); F(g, oval(x - .7, y - .7, 1), '#fff2d0'); };
const aura = (g, x, y, r, t, c = '#ff2e6a') => glow(g, x, y, r, c, .36 + Math.sin(t * 7) * .14);
const shadow = (g, x, y, rx) => { F(g, oval(x, y, rx, 5), 'rgba(70,20,110,.24)'); F(g, oval(x, y, rx * .7, 3), 'rgba(70,20,110,.22)'); };

/* ================= Turnike: açıklıktan geçilen tam boy sütun ================= */
const gateTop = () => sprite('kopru-hz-gtop', 120, 480, 60, 470, g => { // 0,0 = alt kenarın ortası
  stripes(g, rr(-32, -470, 64, 440, 5), MG, DR, 22, 4);
  metal(g, rr(-17, -470, 34, 412, 5));
  for (let y = -450; y < -80; y += 54) { R(g, -13, y, 26, 2, '#8a92c0'); R(g, -13, y + 2, 26, 1.4, '#fff'); [-11, 11].forEach(x => rivet(g, x, y + 12)); }
  for (let y = -424; y < -110; y += 108) { cel(g, rr(-12, y, 24, 42, 5), { fill: '#3a2a68', lw: 2.5 }); F(g, poly([[-8, y + 12], [0, y + 22], [8, y + 12], [8, y + 20], [0, y + 30], [-8, y + 20]]), YL); }
  // kayar cam kanadın yuvası
  red(g, rr(-44, -66, 88, 44, 9)); R(g, -38, -60, 76, 4, 'rgba(255,255,255,.5)', 2);
  cel(g, rr(-22, -54, 44, 24, 6), { fill: '#2b1240', lw: 3 });
  stripes(g, rr(-40, -23, 80, 20, 5), YL, INK, 9, 3.5);
});
const gateBot = () => sprite('kopru-hz-gbot', 130, 480, 65, 10, g => { // 0,0 = üst kenarın ortası
  stripes(g, rr(-40, 3, 80, 20, 5), YL, INK, 9, 3.5);
  stripes(g, rr(-36, 22, 72, 450, 6), MG, DR, 22, 4);
  metal(g, rr(-23, 30, 46, 440, 6));
  red(g, rr(-33, 26, 66, 30, 7));
  // kart okuyucu
  cel(g, rr(-21, 64, 42, 46, 7), { fill: '#3a2a68', light: '#6a52a8', lw: 3 }); C(g, oval(0, 82, 12), '#8ff4ff', '#48c0dc', '#fff', 2.5, 4);
  [5, 9].forEach(r => S(g, (() => { const p = new Path2D(); p.arc(-3, 82, r, -.7, .7); return p; })(), '#2b4a7c', 1.8));
  label(g, 'BİP', 0, 102, 9, '#fff6c8', 'center', INK, 0);
  for (let y = 128; y < 440; y += 56) { R(g, -22, y, 44, 2, '#8a92c0'); R(g, -22, y + 2, 44, 1.4, '#fff'); [-20, 20].forEach(x => rivet(g, x, y + 14)); }
});
/** Üç kollu turnike göbeği */
function tripod(g, x, y, a) {
  for (let i = 0; i < 3; i++) { const q = a + i * TAU / 3, ex = x + Math.cos(q) * 30, ey = y + Math.sin(q) * 12; limb(g, [[x, y], [ex, ey]], 7, '#eef2ff', INK, 3); F(g, oval(ex, ey, 4), DR); }
  C(g, oval(x, y, 9), YL, '#e8961a', WY, 3, 3);
}
function turnike(g, o, t) {
  const gy = o.gy ?? 240, gh = o.gh ?? 210, top = gy - gh / 2, bot = gy + gh / 2, x = o.x + 45, open = Math.sin(t * 3 + (o.seed || 0)) * .5 + .5;
  glow(g, x, top - 30, 80, '#ff2e6a', .4); glow(g, x, bot + 40, 80, '#ff2e6a', .4);
  // açıklığı çerçeveleyen ışık
  g.fillStyle = `rgba(150,255,190,${(.1 + .06 * Math.sin(t * 8)).toFixed(2)})`; g.fillRect(o.x + 8, top, 74, gh);
  put(g, gateTop(), x, top); put(g, gateBot(), x, bot);
  // kanatlar açıklığın kenarında titrer
  const w = 9 + open * 7;
  [top, bot - w].forEach(y => { g.fillStyle = 'rgba(190,240,255,.75)'; g.fillRect(x - 30, y, 60, w); S(g, rr(x - 30, y, 60, w, 3), INK, 2.5); R(g, x - 24, y + 2, 20, 2, '#fff'); });
  tripod(g, x, bot + 140, t * 2.4 + (o.seed || 0));
  const on = Math.sin(t * 6 + (o.seed || 0) * 3) > 0, c = on ? '#3eff8a' : '#ff3048';
  glow(g, x, top - 42, 30, c, .95); cel(g, oval(x, top - 42, 9), { fill: c, light: '#fff', lw: 3, d: 3 });
  const beep = (t * 1.6 + (o.seed || 0)) % 1;
  if (beep < .4) label(g, on ? 'BİP!' : 'DIIT', o.x - 14, top - 46 - beep * 24, 15, c, 'center', INK, 4);
}
const gateHits = o => {
  const gy = o.gy ?? 240, gh = o.gh ?? 210, y0 = o.y || 0, top = gy - gh / 2 - y0, bot = gy + gh / 2 - y0;
  return [{ x: 8, y: 0, w: 74, h: Math.max(0, top - 4) }, { x: 8, y: bot + 4, w: 74, h: Math.max(0, 470 - y0 - bot - 4) }];
};

/* ================= Koni yığını ve ok levhası ================= */
const cone = (g, x, y, k) => {
  g.save(); g.translate(x, y); g.scale(k, k);
  const p = blob([[-19, 0], [-6, -48], [0, -54], [6, -48], [19, 0]], .25);
  C(g, p, '#ff5a1f', '#d2233c', '#ffa066'); g.save(); g.clip(p); R(g, -30, -36, 60, 9, WY); R(g, -30, -17, 60, 7, WY); g.restore(); S(g, p, INK, 4);
  red(g, rr(-24, -5, 48, 10, 4), 3.5, 4); g.restore();
};
const bariyerS = () => sprite('kopru-hz-bariyer', 130, 160, 10, 12, g => {
  [30, 74].forEach(x => { metal(g, rr(x, 52, 9, 80, 4), 3.5, 3); });
  stripes(g, rr(4, 2, 102, 62, 9), YL, DR, 13, 4.5);
  cel(g, rr(14, 11, 82, 44, 6), { fill: '#2b1240', light: '#4a2a68', lw: 2.5 });
  [[10, 8], [100, 8], [10, 58], [100, 58]].forEach(([x, y]) => rivet(g, x, y));
  cone(g, 22, 140, 1); cone(g, 56, 140, 1.22); cone(g, 90, 140, .98);
});
function bariyer(g, o, t) {
  shadow(g, o.x + 55, o.y + 141, 58); aura(g, o.x + 55, o.y + 80, 95, t);
  put(g, bariyerS(), o.x, o.y);
  const k = Math.floor(t * 6 + (o.seed || 0)) % 4; // sırayla yanan yukarı oklar
  for (let i = 0; i < 3; i++) {
    const x = o.x + 33 + i * 22, on = k > i, y = o.y + 33;
    if (on) glow(g, x, y, 17, '#ffb000', .9);
    S(g, line([[x - 8, y + 2], [x, y - 8], [x + 8, y + 2]]), on ? '#fff27a' : '#8a5a50', 4.5); S(g, line([[x - 8, y + 13], [x, y + 3], [x + 8, y + 13]]), on ? '#ffc21e' : '#6a3a50', 4.5);
  }
  const on = (t * 2.4 + (o.seed || 0)) % 1 < .5;
  [8, 102].forEach((x, i) => { const lit = on === !i; if (lit) glow(g, o.x + x, o.y, 22, '#ffd21e', .95); C(g, oval(o.x + x, o.y + 1, 7.5), lit ? '#fff27a' : '#ff8a1f', '#d9581f', null, 3, 3); });
}

/* ================= Gevşek otoyol tabelası ================= */
const tabelaS = () => sprite('kopru-hz-tabela', 200, 130, 100, 60, g => {
  stripes(g, rr(-82, -50, 164, 104, 12), YL, DR, 13, 4.5);
  cel(g, rr(-69, -38, 138, 80, 8), { fill: MG, shade: MGD, light: MGL, lw: 3 });
  label(g, 'KÖPRÜ', 0, -20, 25, '#fff', 'center', INK, 5); label(g, '2 SAAT ↑', 0, 10, 23, WY, 'center', INK, 5); label(g, '(iyimser tahmin)', 0, 32, 9.5, '#ffe4f2', 'center', INK, 0);
  [[-75, -43], [75, -43], [-75, 47], [75, 47]].forEach(([x, y]) => rivet(g, x, y));
  L(g, [[44, -38], [52, -22], [46, -14], [62, 2]], '#fff', 2); [-56, 56].forEach(x => C(g, rr(x - 7, -58, 14, 16, 4), '#dfe4f8', '#9aa4d0', '#fff', 3, 3));
});
function chain(g, x0, y0, x1, y1) { const p = line([[x0, y0], [x1, y1]]); S(g, p, INK, 8); g.setLineDash([8, 5]); S(g, p, '#e8ecff', 3.6); g.setLineDash([]); }
function tabela(g, o, t) {
  const sw = Math.sin(t * 2.4 + (o.seed || 0) * 7) * .035, cx = o.x + 85, cy = o.y + 120, a = .07 + sw;
  const at = (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  aura(g, cx, cy, 130, t);
  chain(g, o.x + 29, 0, ...at(-56, -54));
  // kopan zincir sallanır, kıvılcım saçar
  const [bx, by] = at(56, -54), ex = o.x + 150 + Math.sin(t * 3.1) * 14, ey = o.y + 42 + Math.cos(t * 3.1) * 5;
  chain(g, o.x + 142, 0, ex, ey);
  put(g, tabelaS(), cx, cy, a);
  chain(g, bx, by, bx + 8 + Math.sin(t * 4) * 5, by - 24);
  if (hash(Math.floor(t * 9)) > .5) for (let i = 0; i < 5; i++) { const q = hash(Math.floor(t * 9) + i) * TAU; S(g, line([[ex, ey], [ex + Math.cos(q) * 14, ey + Math.sin(q) * 14]]), i % 2 ? WY : '#ffb000', 2.4); }
}

/* ================= Otopark kolu ================= */
const ARM = 172, hinge = { x: 60, y: 180 };
const levyeA = o => clamp(o.k ?? 0, -1, 1) * .95;
const armS = () => sprite('kopru-hz-arm', 70, 220, 35, 196, g => { // 0,0 = mafsal, kol yukarı
  stripes(g, rr(-12, -ARM, 24, ARM + 8, 10), WY, DR, 12, 4.5);
  R(g, -7, -ARM + 6, 3.5, ARM - 14, 'rgba(255,255,255,.75)', 2);
  C(g, oval(0, -ARM, 15), YL, '#e8961a', WY, 4, 4); label(g, 'P', 0, -ARM, 17, INK, 'center', INK, 0);
});
const boothS = () => sprite('kopru-hz-booth', 110, 90, 55, 70, g => { // 0,0 = zemin ortası
  red(g, rr(-32, -52, 64, 50, 9)); stripes(g, rr(-40, -12, 80, 13, 4), YL, INK, 9, 3.5);
  cel(g, rr(-22, -46, 44, 16, 4), { fill: '#2b1240', lw: 2.5 }); label(g, 'DUR', 0, -38, 11, '#ff6a80', 'center', INK, 0);
  [-24, 24].forEach(x => rivet(g, x, -20));
});
function levye(g, o, t) {
  const a = levyeA(o), hx = o.x + hinge.x, hy = o.y + hinge.y;
  shadow(g, hx, o.y + 201, 46); aura(g, hx + Math.sin(a) * 100, hy - Math.cos(a) * 100, 100, t);
  // hareket izi
  g.strokeStyle = 'rgba(255,60,120,.22)'; g.lineWidth = 14; g.beginPath(); g.arc(hx, hy, ARM - 10, -Math.PI / 2 - .98, -Math.PI / 2 + .98); g.setLineDash([3, 12]); g.lineWidth = 6; g.stroke(); g.setLineDash([]);
  put(g, armS(), hx, hy, a);
  put(g, boothS(), hx, o.y + 200);
  C(g, oval(hx, hy, 11), '#dfe4f8', '#9aa4d0', '#fff', 3.5, 4); F(g, oval(hx, hy, 4), INK);
  const on = Math.sin(t * 10) > 0; if (on) glow(g, hx + Math.sin(a) * ARM, hy - Math.cos(a) * ARM, 34, '#ffd21e', .9);
}
const levyeHits = o => {
  const a = levyeA(o);
  return [...[28, 52, 76, 100, 124, 148, 170].map(d => ({ x: hinge.x + Math.sin(a) * d, y: hinge.y - Math.cos(a) * d, r: 11 })), { x: hinge.x - 28, y: 152, w: 56, h: 46 }];
};

/* ================= Seken boş lastik ================= */
const tyreS = () => sprite('kopru-hz-tyre', 90, 90, 45, 45, g => {
  C(g, oval(0, 0, 31), '#4a2c70', '#2b1240', '#8a66b8', 4.5, 7);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; S(g, line([[Math.cos(a) * 25, Math.sin(a) * 25], [Math.cos(a + .14) * 31, Math.sin(a + .14) * 31]]), '#1c0a30', 3.5); }
  stripes(g, oval(0, 0, 20), YL, DR, 6, 3);
  metal(g, oval(0, 0, 11), 3, 3); for (let i = 0; i < 5; i++) F(g, oval(Math.cos(i * TAU / 5) * 7, Math.sin(i * TAU / 5) * 7, 1.8), INK);
});
function tanker(g, o, t) {
  const x = o.x + 32, y = o.y + 32, s = o.seed || 0;
  aura(g, x, y, 62, t);
  for (let i = 0; i < 3; i++) { const k = (t * 3 + i / 3) % 1; R(g, x + 30 + k * 40, y - 18 + i * 18, 26 * (1 - k), 3, 'rgba(255,255,255,.85)', 2); }
  put(g, tyreS(), x, y, -t * 9 - s);
  // yüzü dönmez: kapaklı sinirli gözler, sıkılmış dişler
  [-1, 1].forEach(d => { const e = oval(x + d * 8, y - 2, 6, 5.5); F(g, e, '#ffe9a0'); g.save(); g.clip(e); F(g, poly([[x + d * 15, y - 9], [x + d * 1, y - 9], [x + d * 1, y - 1], [x + d * 15, y - 6]]), '#4a2c70'); g.restore(); S(g, e, INK, 2); F(g, oval(x + d * 7 - 1.5, y, 2.4), INK); S(g, line([[x + d * 16, y - 10], [x + d * 2, y - 2]]), INK, 4); });
  C(g, rr(x - 9, y + 6, 18, 8, 3), '#fff', null, null, 2.2); S(g, line([[x - 9, y + 10], [x - 4.5, y + 8], [x, y + 11], [x + 4.5, y + 8], [x + 9, y + 10]]), INK, 1.6);
  S(g, oval(x, y, 33), 'rgba(255,60,110,.85)', 2.5);
}

/* ================= Akbil hırsızı martı ================= */
const gullS = f => sprite('kopru-hz-gull' + f, 130, 120, 28, 45, g => {
  const s = Math.sin(f / 8 * TAU), u = s < 0 ? s * .5 : s; // aşağı vuruş kısa: kanat incelmesin
  const wing = (x, y, c, k) => {
    const tx = x + 38 * k, ty = y - 7 - u * 31 * k;
    const p = blob([[x - 9, y], [x + 4, (y + ty) / 2 - 7], [tx, ty], [tx - 3, ty + 10], [tx - 12, ty + 9], [tx - 11, ty + 18], [x + 12, y + 7]], .4);
    C(g, p, c, '#8f7cc0', null, 3.5, 4); g.save(); g.clip(p); F(g, oval(tx, ty + 3, 13 * k, 11 * k), DR); g.restore(); S(g, p, INK, 3.5);
  };
  wing(30, 22, '#c4b4e8', .85);
  C(g, poly([[50, 28], [72, 22], [66, 33], [74, 40], [52, 42]]), '#d8ccf0', null, null, 3.5);
  C(g, blob([[8, 18], [24, 8], [42, 20], [62, 33], [48, 47], [24, 46], [12, 36]], .8), PAL.white, '#cdbbe8', null, 4, 7);
  // gagada çalıntı ulaşım kartı
  g.save(); g.translate(-7, 33); g.rotate(-.3); C(g, rr(-9, -7, 19, 14, 3), '#4ad0ff', '#1f8ac8', '#c8f4ff', 2.5, 3); R(g, -6, -3, 6, 5, YL, 1); g.restore();
  C(g, blob([[14, 20], [0, 22], [-11, 29], [-7, 32], [3, 29], [15, 29]], .4), '#ffc928', '#ff8a2a', null, 3, 3);
  // atkı ve kızgın göz
  const fl = Math.sin(f / 8 * TAU * 2) * 3;
  limb(g, [[29, 38], [44, 50 + fl], [58, 46 - fl]], 6, DR, INK, 2.5);
  stripes(g, blob([[18, 34], [30, 38], [38, 32], [40, 40], [28, 46], [17, 40]], .5), WY, DR, 4, 2.5);
  F(g, oval(21, 23, 7.5), '#fff'); S(g, oval(21, 23, 7.5), INK, 2); F(g, oval(19, 24.5, 3.8), DR); F(g, oval(18.5, 24.5, 1.8), INK);
  S(g, line([[10, 13], [30, 22]]), INK, 5.5);
  wing(41, 31, PAL.white, .95);
});
function marti(g, o, t) {
  const f = Math.floor((t * 22 + (o.seed || 0) * 8) % 8);
  aura(g, o.x + 32, o.y + 30, 58, t);
  put(g, gullS(f), o.x, o.y);
  for (let i = 0; i < 2; i++) { const k = (t * 3 + i * .5) % 1; R(g, o.x + 70 + k * 34, o.y + 20 + i * 20, 20 * (1 - k), 2.6, 'rgba(255,255,255,.85)', 2); }
}

const hz = (w, h, place, hits, draw, hitsFor) => ({ w, h, place, hits, draw, hitsFor: hitsFor || (() => hits) });
export const HAZARDS = {
  turnike: hz(90, 470, 'floor', [], turnike, gateHits),
  bariyer: hz(110, 140, 'floor', [{ x: 10, y: 6, w: 90, h: 56 }, { x: 10, y: 76, w: 90, h: 62 }], bariyer),
  tabela: hz(170, 180, 'hang', [{ x: 10, y: 74, w: 150, h: 92 }, { x: 22, y: 0, w: 14, h: 74 }], tabela),
  levye: hz(120, 200, 'floor', [], levye, levyeHits),
  tanker: hz(64, 64, 'air', [{ x: 32, y: 32, r: 27 }], tanker),
  marti: hz(70, 55, 'air', [{ x: 4, y: 14, w: 54, h: 30 }], marti),
  kargo: DRONE,
  drone: DRONE,
  wires: STREET.wires
};
HAZARDS.turnike.hits = gateHits({});
HAZARDS.levye.hits = levyeHits({ k: 0 });
export { wireHits };

/* ================= Platformlar ================= */
const RIMK = 'rgba(255,240,190,.9)';
/** Çatı: üzerinde koşulabileceğini söyleyen krem şerit ve oklar */
function roof(g, x, w) {
  C(g, rr(x, 0, w, 13, 5), '#fff6dc', '#e8c890', '#fff', 3.5, 4);
  for (let k = x + 16; k < x + w - 14; k += 26) S(g, line([[k, 3.5], [k + 6, 6.5], [k, 9.5]]), '#0fa89c', 2.8);
}
/** Ön yüz tamponu: çarpılır */
const bumper = (g, x, y, w, h) => stripes(g, rr(x, y, w, h, 6), YL, INK, 7, 3.5);
function face(g, x, y, i, squash) { // cama yapışmış yolcu
  const skin = ['#ffc196', '#ee9468', '#f8b088', '#d88a68'][i % 4], shirt = ['#5a6cb0', '#c86488', '#3a9c94', '#e0a040', '#8a68b8'][i % 5];
  F(g, rr(x - 11, y + 7, 22, 16, [9, 9, 0, 0]), shirt);
  F(g, oval(x, y, squash ? 11 : 9, squash ? 8.5 : 9.5), skin);
  const h = new Path2D(); h.ellipse(x, y - 3, squash ? 11 : 9.5, 8, 0, Math.PI, TAU); F(g, h, ['#4a2438', '#8a4a28', '#2e1c48', '#d8b060'][(i + 1) % 4]);
  if (squash) { F(g, oval(x - 4, y, 1.6), INK); F(g, oval(x + 4, y, 1.6), INK); F(g, oval(x, y + 4, 4, 2.4), 'rgba(255,120,130,.75)'); R(g, x - 3, y + 5.6, 6, 1.4, INK); }
  else { L(g, [[x - 5, y], [x - 2, y + 1]], INK, 1.6); L(g, [[x + 2, y + 1], [x + 5, y]], INK, 1.6); L(g, [[x - 2, y + 5], [x + 3, y + 5]], INK, 1.4); }
  if (i % 4 === 1) { F(g, oval(x + 10, y + 9, 3.6), skin); R(g, x + 7, y + 8, 5, 9, shirt); }
}
function windowRow(g, x, w, y, h, seed) {
  const p = rr(x, y, w, h, 8); C(g, p, '#8fdcf8', '#56a8e0', null, 3.5, 6);
  g.save(); g.clip(p);
  for (let k = x + 13, i = seed; k < x + w; k += 23, i++) face(g, k + hash(i) * 4, y + h * .5 + hash(i + 3) * 8, i, hash(i + 7) > .55);
  F(g, poly([[x + w * .12, y + h], [x + w * .12 + h * .8, y], [x + w * .12 + h * .8 + 12, y], [x + w * .12 + 12, y + h]]), 'rgba(255,255,255,.32)'); F(g, poly([[x + w * .5, y + h], [x + w * .5 + h * .8, y], [x + w * .5 + h * .8 + 5, y], [x + w * .5 + 5, y + h]]), 'rgba(255,255,255,.3)');
  g.restore(); S(g, p, INK, 3.5);
}
function wheel(g, x, y, r, a) {
  C(g, oval(x, y, r), '#46286c', '#2b1240', '#7c55ac', 4, 5);
  metal(g, oval(x, y, r * .55), 2.5, 3);
  for (let i = 0; i < 5; i++) { const q = a + i * TAU / 5; F(g, oval(x + Math.cos(q) * r * .34, y + Math.sin(q) * r * .34, 2.2), INK); }
  F(g, oval(x, y, 3.4), DR);
}
const arches = (g, xs, y, r) => xs.forEach(x => { const p = new Path2D(); p.arc(x, y, r + 5, Math.PI, 0); F(g, p, '#3a2258'); S(g, p, INK, 3); });

const busS = () => sprite('kopru-pf-metrobus', 600, 170, 20, 6, g => { // 0,0 = o.x, o.y
  const seg = (x, w, r) => {
    const p = rr(x, 4, w, 126, r); C(g, p, '#f2f0f6', '#b8b0d4', '#ffffff', 4.5, 10);
    g.save(); g.clip(p); R(g, x, 80, w, 26, '#d8485c'); R(g, x, 80, w, 3, '#ff8a90'); R(g, x, 106, w, 5, '#ffb43c'); R(g, x, 111, w, 20, '#a49cc0'); g.restore(); S(g, p, INK, 4.5);
  };
  // körük
  C(g, rr(286, 16, 46, 108, 4), '#6e608c', '#4a3c68', '#9a8cb8', 3.5, 5); for (let x = 292; x < 330; x += 7) { L(g, [[x, 18], [x, 122]], INK, 2); L(g, [[x + 2, 20], [x + 2, 120]], '#a89cc4', 1.2); }
  seg(2, 290, [20, 6, 6, 10]); seg(326, 232, [6, 20, 10, 6]);
  // şoför camı (sol uç)
  const cab = blob([[10, 20], [52, 20], [54, 74], [8, 74], [6, 44]], .12); C(g, cab, '#8fdcf8', '#56a8e0', null, 3.5, 6);
  g.save(); g.clip(cab); F(g, rr(20, 58, 30, 20, 8), '#3f4a8c'); F(g, oval(36, 46, 11, 12), '#f0aa80'); R(g, 24, 32, 25, 9, '#3f4a8c', 4); R(g, 20, 39, 16, 3.5, INK, 2); F(g, oval(30, 46, 2), INK); L(g, [[27, 54], [35, 52]], INK, 2); S(g, oval(20, 66, 4, 13, -.3), INK, 4); F(g, poly([[12, 74], [30, 20], [38, 20], [20, 74]]), 'rgba(255,255,255,.3)'); g.restore(); S(g, cab, INK, 3.5);
  windowRow(g, 62, 96, 22, 52, 0); windowRow(g, 212, 70, 22, 52, 9); windowRow(g, 334, 122, 22, 52, 17); windowRow(g, 508, 42, 22, 52, 31);
  // kapılar: sıkışan çanta ve kravat
  [[164, 0], [462, 1]].forEach(([x, i]) => {
    C(g, rr(x, 20, 42, 108, 6), '#c8c0e0', '#9a90c0', '#fff', 3.5, 5);
    [x + 4, x + 23].forEach(k => { const p = rr(k, 26, 15, 94, 4); F(g, p, '#8fdcf8'); g.save(); g.clip(p); face(g, k + 8, 50 + i * 8, i * 3 + k, true); F(g, poly([[k, 120], [k + 15, 80], [k + 15, 92], [k, 132]]), 'rgba(255,255,255,.35)'); g.restore(); S(g, p, INK, 2.5); });
    L(g, [[x + 21, 22], [x + 21, 126]], INK, 3);
    if (i) C(g, poly([[x + 19, 74], [x + 25, 74], [x + 29, 104], [x + 22, 112], [x + 17, 102]]), '#e8487c', null, null, 2.5); else C(g, rr(x + 16, 88, 17, 15, 4), '#c88040', '#96582c', null, 2.5, 3);
  });
  label(g, 'BİNMEYEN KALMASIN', 108, 93, 10.5, '#fff', 'center', INK, 0); label(g, '34M · KÖPRÜ ÜSTÜ', 394, 93, 11.5, '#fff', 'center', INK, 0);
  arches(g, [86, 244, 386, 512], 128, 20);
  bumper(g, -2, 98, 16, 34); C(g, oval(8, 88, 6, 8), '#fffbe0', YL, null, 3, 3);
  R(g, 552, 84, 7, 14, '#ff3048', 3); C(g, rr(-8, 20, 9, 22, 3), '#46286c', null, '#7c55ac', 3, 3);
  [[60, 119], [176, 116], [300, 119]].forEach(([x, y]) => rivet(g, x, y));
  roof(g, 0, 560); L(g, [[6, 17], [280, 17]], RIMK, 2);
});
const truckS = () => sprite('kopru-pf-kamyonet', 260, 140, 14, 8, g => {
  // kasa ve karpuzlar
  const melon = (x, y, r, i) => { const p = oval(x, y, r * 1.12, r, hash(i) * .8 - .4); C(g, p, '#2fb45c', '#127a54', '#8ff09a', 3, 5); g.save(); g.clip(p); for (let k = -1; k <= 1; k++) S(g, line([[x + k * r * .7, y - r], [x + k * r * .7 + 3, y - r * .3], [x + k * r * .7 - 2, y + r * .3], [x + k * r * .7 + 1, y + r]]), '#0c5c48', 3); g.restore(); S(g, p, INK, 3); };
  for (let i = 0; i < 6; i++) melon(94 + i * 24, 52 + hash(i + 2) * 4, 15, i);
  for (let i = 0; i < 5; i++) melon(106 + i * 25, 28 + hash(i + 9) * 3, 15, i + 8);
  // kesik karpuz
  const slice = new Path2D(); slice.arc(210, 27, 15, 0, Math.PI); slice.closePath(); C(g, slice, '#ff4a5c', null, null, 3); [202, 210, 218].forEach((x, i) => F(g, oval(x, 32 + (i % 2) * 3, 1.6, 2.4), INK));
  C(g, rr(76, 56, 154, 44, 5), '#e8a050', '#b8702c', '#ffd08a', 4, 8); [68, 82].forEach(y => { R(g, 80, y, 146, 2.4, 'rgba(110,50,30,.55)'); R(g, 80, y + 2.4, 146, 1.4, RIMK); }); [86, 150, 218].forEach(x => { R(g, x - 4, 58, 8, 40, '#c87c38'); rivet(g, x, 64); rivet(g, x, 92); });
  C(g, rr(96, 66, 112, 22, 4), '#fff6dc', '#e8c890', null, 2.5, 3); label(g, 'KARPUZ 5₺/KG', 152, 77, 11.5, '#c81d45', 'center', INK, 0);
  C(g, rr(10, 96, 216, 16, 5), '#3f9cc8', '#2a6ca0', '#8ad8f0', 4, 5);
  // kabin
  const cab = blob([[6, 112], [6, 66], [18, 60], [28, 16], [40, 8], [76, 8], [82, 18], [82, 112]], .12); C(g, cab, '#3fc0d8', '#2286b0', '#a8f0ff', 4.5, 9);
  const win = blob([[34, 18], [70, 18], [70, 56], [24, 56]], .12); C(g, win, '#bdf0ff', '#7cc4ec', null, 3, 5);
  g.save(); g.clip(win); F(g, rr(38, 44, 30, 18, 8), '#e8e4f4'); F(g, oval(52, 34, 11, 12), '#ee9c70'); F(g, blob([[40, 30], [50, 18], [64, 26], [52, 26]], .6), '#3c2040'); F(g, oval(47, 34, 2), INK); L(g, [[41, 42], [50, 39], [56, 43]], '#3c2040', 4); F(g, poly([[24, 56], [44, 18], [50, 18], [30, 56]]), 'rgba(255,255,255,.4)'); g.restore(); S(g, win, INK, 3);
  L(g, [[76, 60], [76, 108]], INK, 2); R(g, 62, 68, 11, 4, INK, 2); C(g, oval(10, 78, 5.5, 8), '#fffbe0', YL, null, 3, 3);
  bumper(g, -2, 90, 22, 22);
  arches(g, [44, 186], 112, 18);
  roof(g, 28, 56); roof(g, 90, 140); L(g, [[30, 20], [26, 40]], RIMK, 2);
});
const cityS = () => sprite('kopru-pf-otobus', 370, 180, 20, 6, g => {
  const p = rr(2, 4, 326, 142, [22, 16, 9, 12]); C(g, p, '#16b4a4', '#0b7c8c', '#8ff4dc', 4.5, 11);
  g.save(); g.clip(p); R(g, 0, 96, 330, 50, '#2c6ab8'); R(g, 0, 93, 330, 6, '#fff6dc'); for (let x = 70; x < 330; x += 22) F(g, poly([[x, 104], [x + 9, 104], [x - 3, 122], [x - 12, 122]]), 'rgba(255,255,255,.16)'); g.restore(); S(g, p, INK, 4.5);
  cel(g, rr(64, 18, 196, 20, 5), { fill: '#2b1240', lw: 3 }); label(g, '34 MESAİ → ANADOLU', 162, 29, 12, '#ffd21e', 'center', INK, 0);
  const cab = blob([[10, 18], [54, 18], [56, 90], [8, 90], [6, 44]], .12); C(g, cab, '#8fdcf8', '#56a8e0', null, 3.5, 6);
  g.save(); g.clip(cab); F(g, rr(20, 70, 32, 24, 9), '#46386a'); F(g, oval(38, 58, 11, 12), '#ffc196'); F(g, blob([[26, 52], [38, 42], [51, 50], [40, 49]], .6), '#8a4a28'); F(g, oval(32, 58, 2), INK); F(g, oval(30, 68, 3, 4), '#7a2448'); S(g, oval(20, 80, 4, 13, -.3), INK, 4); F(g, poly([[12, 90], [34, 18], [42, 18], [20, 90]]), 'rgba(255,255,255,.3)'); g.restore(); S(g, cab, INK, 3.5);
  windowRow(g, 64, 96, 44, 46, 41); windowRow(g, 214, 106, 44, 46, 52);
  C(g, rr(166, 42, 42, 102, 6), '#d8f4f0', '#9accd0', '#fff', 3.5, 5); [170, 189].forEach(k => { C(g, rr(k, 48, 15, 88, 4), '#8fdcf8', '#56a8e0', null, 2.5, 4); R(g, k + 3, 52, 2.4, 60, 'rgba(255,255,255,.6)'); }); L(g, [[187, 44], [187, 142]], INK, 3);
  label(g, 'KAPIYA YASLANMA', 266, 110, 9.5, '#fff', 'center', INK, 0);
  arches(g, [84, 270], 144, 20);
  bumper(g, -2, 112, 18, 36); C(g, oval(9, 101, 6, 8), '#fffbe0', YL, null, 3, 3); R(g, 321, 100, 7, 14, '#ff3048', 3); C(g, rr(-9, 22, 9, 22, 3), '#46286c', null, '#7c55ac', 3, 3);
  roof(g, 0, 330); L(g, [[8, 17], [60, 17]], RIMK, 2);
});

/** Ortak platform çizimi: gölge, egzoz, gövde (hafif sallanır), tekerlekler */
function vehicle(g, o, t, body, w, h, wheels, r) {
  const s = o.seed || 0;
  F(g, oval(o.x + w / 2, o.y + h, w * .52, 7), 'rgba(50,20,90,.3)');
  for (let i = 0; i < 3; i++) { const k = (t * 1.7 + i / 3 + s) % 1; g.fillStyle = `rgba(230,225,250,${(.65 * (1 - k)).toFixed(2)})`; g.beginPath(); g.arc(o.x + w + 8 + k * 46, o.y + h - 26 - k * 20, 6 + k * 14, 0, TAU); g.fill(); }
  put(g, body(), o.x, o.y);
  wheels.forEach(x => wheel(g, o.x + x, o.y + h - r, r, -t * 8));
}
export const PLATFORMS = {
  metrobus: { w: 560, h: 150, draw(g, o, t) {
    vehicle(g, o, t, busS, 560, 150, [86, 244, 386, 512], 20);
    const k = mod(t * .4 + (o.seed || 0), 1); if (k < .35) label(g, 'İTMEYİN!', o.x + 366, o.y + 46 - k * 12, 12, '#fff', 'center', INK, 4);
  } },
  kamyonet: { w: 230, h: 120, draw(g, o, t) { vehicle(g, o, t, truckS, 230, 120, [44, 186], 18); } },
  otobus: { w: 330, h: 165, draw(g, o, t) { vehicle(g, o, t, cityS, 330, 165, [84, 270], 20); } }
};

/* ================= Kırık parçalar ================= */
const plank = (g, a, b, w = 34, h = 14) => stripes(g, poly([[-w / 2, -h / 2], [w / 2 - 4, -h / 2], [w / 2 + 4, 0], [w / 2 - 2, h / 2], [-w / 2 + 3, h / 2], [-w / 2 - 3, 0]]), a, b, 6, 3);
const tube = g => { limb(g, [[-17, 0], [17, 0]], 7, '#dfe4f8', INK, 2.5); C(g, rr(-6, -6, 11, 12, 2), DR, DRD, null, 2.5, 3); };
const glass = g => { C(g, poly([[-13, 9], [-4, -13], [12, -3], [5, 11]]), '#bdf0ff', '#7cc4ec', '#fff', 2.5, 3); };
const panel = (g, c, s) => { C(g, poly([[-15, -10], [6, -13], [15, -2], [8, 4], [13, 12], [-13, 10]]), c, s, null, 3, 4); };
const link = g => { S(g, rr(-13, -6, 17, 12, 6), INK, 7); S(g, rr(-13, -6, 17, 12, 6), '#e8ecff', 3); S(g, rr(0, -5, 15, 11, 5), INK, 7); S(g, rr(0, -5, 15, 11, 5), '#e8ecff', 3); };
const lampBit = (g, c) => { glow(g, 0, 0, 20, c, .85); C(g, oval(0, -1, 10), c, null, '#fff', 3, 3); C(g, rr(-9, 6, 18, 8, 2), '#4b2c78', null, null, 2.5); };
const coneBit = g => cone(g, 0, 14, .55);
const card = g => { C(g, rr(-11, -8, 22, 16, 3), '#4ad0ff', '#1f8ac8', '#c8f4ff', 2.5, 3); R(g, -7, -3, 7, 6, YL, 1); };
const nut = g => { metal(g, poly([[-9, -5], [0, -11], [9, -5], [9, 5], [0, 11], [-9, 5]]), 3, 3); F(g, oval(0, 0, 4), INK); };
const rubber = g => { const p = new Path2D(); p.arc(0, 8, 17, Math.PI * 1.15, Math.PI * 1.85); S(g, p, INK, 14); S(g, p, '#4a2c70', 8); };
const feather = g => { C(g, blob([[-16, 2], [-4, -7], [15, -5], [6, 4], [-6, 6]], .8), '#fffaf2', '#cdbbe8', null, 2.5, 3); L(g, [[-15, 2], [0, -1], [12, -4]], '#8f7cc0', 1.4); };
const red1 = g => plank(g, YL, DR), red2 = g => plank(g, MG, DR, 24);
const PIECES = {
  turnike: [tube, red1, glass, g => lampBit(g, '#3eff8a'), g => panel(g, '#dfe4f8', '#9aa4d0'), tube, glass, red2],
  bariyer: [coneBit, red1, coneBit, g => lampBit(g, '#ffd21e'), g => panel(g, '#2b1240', '#1c0a30'), red2, coneBit, tube],
  tabela: [g => panel(g, MG, MGD), red1, link, nut, g => panel(g, DR, DRD), link, red2, nut],
  levye: [g => plank(g, WY, DR, 40), g => plank(g, WY, DR), nut, g => lampBit(g, '#ffd21e'), g => plank(g, WY, DR, 26), g => panel(g, DR, DRD), tube, nut],
  tanker: [rubber, nut, rubber, g => metal(g, oval(0, 0, 11), 3, 4), rubber, nut, g => plank(g, YL, DR, 18, 10), rubber],
  marti: [feather, feather, card, feather, feather, g => plank(g, WY, DR, 26, 9), feather, feather]
};
const piece = (kind, i) => sprite(`kopru-db-${kind}-${i}`, 64, 60, 32, 30, PIECES[kind][i]);
export function drawDebris(g, d) {
  if (d.kind === 'drone' || d.kind === 'kargo') return streetDebris(g, { ...d, kind: 'courier' });
  if (!PIECES[d.kind]) return streetDebris(g, d);
  put(g, piece(d.kind, (d.i | 0) % 8), d.x, d.y, d.rot || 0, 1, 1, clamp((1 - (d.k || 0)) * 3, 0, 1));
}

/* ================= Uyarı ================= */
const warnS = () => sprite('kopru-warn-tanker', 100, 80, 50, 40, g => {
  C(g, poly([[-26, -13], [-46, 0], [-26, 13]]), DR, DRD, null, 4, 3);
  red(g, oval(0, 0, 29), 4, 7); stripes(g, oval(0, 0, 23), YL, WY, 7, 3);
  C(g, oval(0, 0, 17), '#4a2c70', '#2b1240', '#8a66b8', 3, 4); metal(g, oval(0, 0, 7), 2.5, 2);
  [-19, -23].forEach((y, i) => L(g, [[10 + i * 4, y + 6], [20 + i * 2, y + 10]], INK, 2));
});
export function drawWarn(g, x, y, k, t, kind) {
  if (kind !== 'tanker') return streetWarn(g, x, y, k, t, kind === 'marti' || kind === 'gull' ? 'gull' : 'courier');
  k = clamp(k, 0, 1);
  const rate = 7 + k * 20, p = Math.abs(Math.sin(t * rate)), s = 1 + p * (.1 + k * .14);
  glow(g, x, y, 56 + p * 16, '#ff1f4f', .55 + k * .35);
  zoomed(1.25, () => put(g, warnS(), x, y, Math.sin(t * rate * 2) * .06 * k, s));
  C(g, oval(x + 21 * s, y - 21 * s, 10 * s), p > .5 ? '#fff27a' : '#fff', null, null, 3, 3);
  label(g, '!', x + 21 * s, y - 21 * s, 17 * s, DR, 'center', INK, 0);
}

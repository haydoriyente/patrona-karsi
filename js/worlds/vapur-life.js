// Deniz insanları (kayıkçı, yüzücü, flamingolu hanım, mini kaptan, kasadaki kedi) ve platformlar (vapur güvertesi, sal).
import { icedCup } from '../drinks.js';
import { PAL, sprite, put, rr, oval, poly, blob, limb, hash, label } from '../gfx.js';
import { TAU, INK, CORAL, CORALD, CORALL, WHITE, F, S, R, L, svg, C, foam, miniGull } from './vapur-kit.js';

const PL = '#45286a', SK = PAL.skin, SKD = PAL.skinD, N = 4;
const P = (g, p, fill, shade, light, lw = 2.6, d = 5) => C(g, p, fill, shade, light, lw, d, PL);
export const PEOPLE = ['kayikci', 'yuzucu', 'flamingo', 'kaptan', 'kedi'];

/* ---------- Ortak parçalar ---------- */
function head(g, x, y, panic, r = 12) {
  P(g, oval(x, y, r, r * 1.04), SK, SKD, '#ffdcbc');
  P(g, oval(x - r * .5, y + 2, 3.2, 4), SK, SKD, null, 1.5, 2);
  if (panic) {
    [[x + 2, 4.4], [x + 10, 3.8]].forEach(([a, q]) => { F(g, oval(a, y - 2, q), '#fff'); S(g, oval(a, y - 2, q), PL, 1.3); F(g, oval(a + .6, y - 1.4, 1.4), PL); });
    P(g, oval(x + 7, y + 7, 3.6, 4.4), '#7a2448', null, null, 1.5);
    F(g, svg(`M${x - 14} ${y - 12} q5 5 1 8 q-5 -2 -1 -8 Z`), '#a8e8ff');
  } else {
    [x + 3, x + 9].forEach(a => { F(g, oval(a, y - 2, 1.7, 2.3), PL); F(g, oval(a - .5, y - 2.8, .7), '#fff'); });
    L(g, [[x + 3, y + 5], [x + 7, y + 7], [x + 11, y + 5]], PL, 1.5);
    F(g, oval(x + 1, y + 4, 2.6, 1.6), 'rgba(240,100,120,.45)');
  }
  P(g, oval(x + r, y + 1.5, 3.2, 2.8), SK, SKD, null, 1.4, 1.5);
}
const arm = (g, pts, c) => { limb(g, pts, 6.6, c, PL, 2.2, false); const e = pts.at(-1); P(g, oval(e[0], e[1], 4.2), SK, SKD, null, 1.7, 1.5); };
const water = (g, w) => { F(g, oval(0, 1, w, 6), 'rgba(16,100,160,.4)'); S(g, oval(0, 2, w + 8, 8), 'rgba(240,255,255,.8)', 2); };
const lap = (g, w) => foam(g, [[-w, 0, 5], [-w + 8, 2, 3.4], [w - 6, 1, 4], [w + 1, -1, 5.4]], 1.4, '#2f6f9f');

/* ---------- Kişiler: k = -1..1 salınım ---------- */
const DRAW = {
  kayikci(g, k, panic) {
    water(g, 44);
    if (!panic) { L(g, [[4, -40], [30, -66], [54, -70]], '#8a5a3c', 3); L(g, [[54, -70], [56 + k * 3, -6]], 'rgba(60,90,140,.7)', 1); }
    P(g, blob([[-14, -18], [-11, -44], [4, -48], [13, -40], [12, -18]], .5), '#4a6ab0', '#34488a', '#8fb0f0');
    R(g, -12, -34, 23, 3.4, WHITE);
    head(g, 0, -58, panic);
    P(g, svg('M-13 -63 Q-9 -76 5 -73 Q13 -70 13 -65 L20 -63 Q12 -60 -13 -63 Z'), '#8a7a9c', '#665680', '#c0b4d0');
    L(g, [[3, -50], [8, -52], [14, -49]], '#c8c0d4', 3.4);
    if (panic) { arm(g, [[-7, -40], [-20, -48 - k * 4], [-24, -64]], '#4a6ab0'); arm(g, [[7, -40], [20, -46 + k * 4], [28, -62]], '#4a6ab0'); }
    else arm(g, [[2, -40], [10, -30], [22, -40 + k]], '#4a6ab0');
    const hull = svg('M-48 -24 Q0 -12 50 -28 Q44 -2 24 3 L-24 3 Q-44 -2 -48 -24 Z');
    P(g, hull, CORAL, CORALD, CORALL, 3, 7);
    g.save(); g.clip(hull); S(g, svg('M-50 -19 Q0 -7 52 -23'), WHITE, 4.4); S(g, svg('M-44 -7 Q0 1 46 -11'), '#f4c860', 2.4); g.restore(); S(g, hull, PL, 3);
    label(g, 'NAZAR', 2, -6, 8, WHITE, 'center', PL, 2);
    lap(g, 40);
  },
  yuzucu(g, k, panic) {
    water(g, 34);
    const up = panic ? 1 : 0;
    // uzaktaki kol ve ayak sıçratması
    for (let i = 0; i < 3; i++) F(g, oval(-36 - i * 6, -6 - Math.abs(Math.sin(k * 2 + i)) * 12, 3.4 - i * .7), '#f2feff');
    arm(g, up ? [[-10, -20], [-24, -38], [-22 + k * 4, -62]] : [[-8, -18], [-22, -34 - k * 8], [-30, -12 + k * 6]], SK);
    P(g, blob([[-17, 2], [-15, -22], [0, -29], [16, -20], [18, 2]], .7), SK, SKD, '#ffdcbc');
    R(g, -15, -13, 31, 5, CORAL); R(g, -15, -5, 31, 5, WHITE);
    [[-3, -19], [1, -16], [5, -20]].forEach(([x, y]) => L(g, [[x, y], [x + 1, y + 3]], '#6a3a30', 1.2));
    head(g, 0, -42, panic, 14);
    L(g, [[-11, -52], [-4, -56]], '#5a2b1c', 2.4); F(g, svg('M-12 -46 Q-14 -54 -6 -55 Q-12 -50 -12 -46 Z'), '#5a2b1c');
    // gür bıyık
    P(g, svg(`M9 -40 C3 -36 -5 -35 -8 ${-41 + k} C-6 -30 6 -30 10 -36 C14 -30 24 -32 25 ${-40 - k} C20 -35 15 -37 9 -40 Z`), '#4a2418', null, null, 1.8);
    // maske ve şnorkel
    P(g, rr(-1, -52, 17, 11, 5), 'rgba(140,235,255,.55)', null, 'rgba(255,255,255,.8)', 2.4, 3);
    limb(g, [[-4, -36], [-13, -40], [-14, -68]], 4.6, '#ffc928', PL, 2); P(g, rr(-19, -74, 10, 8, 3), CORAL, CORALD, null, 1.8, 2);
    if (up) arm(g, [[11, -20], [26, -38], [24 - k * 4, -62]], SK); else arm(g, [[10, -18], [26, -22 + k * 8], [34, -8 - k * 6]], SK);
    foam(g, [[-24, 1, 6], [-13, 3, 7], [0, 4, 6], [13, 3, 7.5], [25, 1, 5]], 1.5, '#2f6f9f');
  },
  flamingo(g, k, panic) {
    water(g, 46);
    const pk = '#ff86b8', pkd = '#e0528c', pkl = '#ffc0dc';
    // boyun ve baş
    limb(g, [[26, -16], [48, -36], [34, -52]], 11, pk, PL, 2.8);
    P(g, oval(36, -56, 11, 10), pk, pkd, pkl);
    P(g, svg('M45 -59 Q58 -58 55 -44 Q50 -50 44 -50 Z'), WHITE, '#d8c8e8', null, 2.2, 3); F(g, svg('M55 -52 Q57 -46 55 -44 Q53 -48 50 -49 Z'), PL);
    F(g, oval(38, -59, 2, 2.6), PL); F(g, oval(37.4, -60, .8), '#fff');
    P(g, svg('M-34 -18 L-52 -34 Q-40 -30 -34 -32 L-28 -22 Z'), pk, pkd, pkl, 2.6, 3);
    // hanım: şapka, güneş gözlüğü, soğuk matcha
    limb(g, [[0, -20], [16, -30], [30, -12 + k]], 7, SK, PL, 2.2, false); P(g, oval(31, -11 + k, 5, 3.4), CORAL, null, null, 1.6);
    P(g, blob([[-20, -16], [-17, -46], [-4, -49], [4, -40], [3, -16]], .5), '#18bfb4', '#0e8a96', '#8ff0e0');
    [[-11, -36], [-3, -26], [-13, -22]].forEach(([x, y]) => F(g, oval(x, y, 2.4), WHITE));
    P(g, blob([[-20, -54], [-14, -68], [-2, -66], [-10, -52], [-16, -38], [-22, -42]], .7), '#8a3a2c', '#5c2430', '#c06a50', 2.2, 3);
    head(g, -5, -58, panic);
    P(g, oval(-5, -70, 23, 6, -.08), '#ffe08a', '#e8a84c', '#fff4c0', 2.6, 3); P(g, svg('M-17 -71 Q-16 -86 -4 -85 Q9 -84 8 -72 Z'), '#ffe08a', '#e8a84c', '#fff4c0'); R(g, -16, -76, 23, 4.4, CORAL);
    if (!panic) { P(g, rr(0, -64, 7.6, 6.4, 3), INK, null, null, 1.2, 2); P(g, rr(8.6, -64, 7, 6.4, 3), INK, null, null, 1.2, 2); L(g, [[1.4, -62.6], [4, -62.6]], '#fff', 1.2); }
    if (panic) { arm(g, [[-13, -40], [-28, -48 + k * 4], [-30, -68]], SK); arm(g, [[0, -40], [14, -50 - k * 4], [16, -70]], SK); }
    else { arm(g, [[-4, -40], [4, -28], [15, -36 + k]], SK); g.save(); g.translate(18, -40 + k); g.scale(.46, .46); icedCup(g, 'matcha'); g.restore(); }
    // simit
    const ring = blob([[-40, -12], [-28, -24], [0, -22], [28, -24], [42, -12], [30, 3], [0, 6], [-28, 3]], .9);
    P(g, ring, pk, pkd, pkl, 3, 8); F(g, oval(-22, -15, 9, 3.4, -.3), 'rgba(255,255,255,.7)');
    P(g, svg('M-22 -12 Q-6 -24 14 -14 Q4 -2 -22 -12 Z'), '#f06aa4', '#d0447e', null, 2.2, 3);
    lap(g, 36);
  },
  kaptan(g, k, panic) {
    water(g, 34);
    R(g, 12, -62, 7, 22, PL); R(g, 13.4, -60, 4.4, 20, '#f4c860'); R(g, 13.4, -58, 4.4, 5, CORAL);
    for (let i = 0; i < 3; i++) { const q = (i + (k + 1) / 2) / 3; F(g, oval(14 - q * 20, -68 - q * 20, 3.6 + q * 5), `rgba(255,255,255,${(.95 - q * .6).toFixed(2)})`); }
    P(g, blob([[-19, -18], [-16, -44], [-2, -48], [8, -40], [7, -18]], .5), '#34407c', '#232a5c', '#6a7cc0');
    [-34, -27].forEach(y => F(g, oval(1, y, 2), '#ffd21e'));
    head(g, -6, -58, panic);
    P(g, svg('M-16 -55 Q-18 -38 -4 -40 Q8 -38 9 -50 Q2 -46 -3 -50 Q-8 -46 -16 -55 Z'), WHITE, '#cdbbe8', null, 2, 3);
    P(g, svg('M-20 -67 Q-20 -82 -5 -81 Q10 -82 10 -68 Z'), WHITE, '#cdbbe8', null, 2.4, 3); P(g, rr(-19, -70, 28, 7, 3), '#34407c', null, null, 2, 2); F(g, oval(-1, -67, 3), '#ffd21e'); F(g, svg('M6 -66 Q16 -66 17 -61 L6 -63 Z'), PL);
    if (panic) { arm(g, [[-12, -40], [-26, -48 + k * 4], [-28, -66]], '#34407c'); arm(g, [[2, -40], [16, -44 - k * 4], [24, -60]], '#34407c'); }
    else { g.save(); g.translate(22, -32); g.rotate(k * .5); S(g, oval(0, 0, 9), PL, 6); S(g, oval(0, 0, 9), '#d8905c', 2.6); for (let i = 0; i < 6; i++) L(g, [[0, 0], [Math.cos(i * TAU / 6) * 13, Math.sin(i * TAU / 6) * 13]], PL, 2.4); g.restore(); arm(g, [[-2, -40], [6, -28], [18, -34 + k * 3]], '#34407c'); }
    const hull = svg('M-36 -24 L32 -24 Q44 -26 44 -16 Q38 2 20 3 L-24 3 Q-36 -4 -36 -24 Z');
    P(g, hull, WHITE, '#c9bce8', '#fff', 3, 7);
    g.save(); g.clip(hull); R(g, -44, -9, 96, 14, CORAL); R(g, -44, -12, 96, 2.6, '#34407c'); g.restore(); S(g, hull, PL, 3);
    [-22, -6, 10].forEach(x => { F(g, oval(x, -17, 4), '#7fd0e8'); S(g, oval(x, -17, 4), PL, 1.6); });
    lap(g, 34);
  },
  kedi(g, k, panic) {
    water(g, 32);
    const c = '#f39a48', d = '#c0643a', y = panic ? -52 : -40;
    limb(g, panic ? [[-14, -38], [-28, -50], [-22, -74]] : [[-14, -34], [-30, -36 + k * 5], [-24, -56 + k * 3]], panic ? 11 : 6.6, c, PL, 2.4);
    if (panic) [-12, -4, 6, 14].forEach(x => limb(g, [[x * .7, y + 4], [x + (x < 0 ? -5 : 5), -26]], 5.4, c, PL, 2.2));
    const body = blob([[-20, y + 6], [-13, y - 14], [4, y - 14], [15, y - 4], [14, y + 10], [-12, y + 12]], .8);
    P(g, body, c, d, '#ffc888');
    g.save(); g.clip(body); [-12, -3].forEach(x => F(g, poly([[x, y - 20], [x + 5, y - 20], [x, y]]), d)); F(g, oval(9, y + 8, 9, 10), '#ffe8cc'); g.restore(); S(g, body, PL, 2.6);
    const hy = y - 18;
    [[-2, -16], [17, -15]].forEach(([x, q]) => P(g, poly([[x - 2, hy - 3], [x + 2, hy + q], [x + 10, hy - 6]]), c, d, null, 2.4, 3));
    P(g, oval(9, hy, 14, 12.6), c, d, '#ffc888');
    F(g, oval(15, hy + 5, 8, 5.6), '#ffe8cc');
    [6, 16].forEach(x => { if (panic) { F(g, oval(x, hy - 3, 4.6), '#fff'); S(g, oval(x, hy - 3, 4.6), PL, 1.3); F(g, oval(x + .4, hy - 3, 1.3), PL); } else { F(g, oval(x, hy - 2, 2.8, 3.2), '#b8e060'); F(g, oval(x, hy - 2, 1, 2.8), PL); } });
    F(g, poly([[13, hy + 2], [18, hy + 2], [15.5, hy + 5]]), '#c85874');
    if (panic) P(g, oval(15, hy + 9, 3, 3.4), '#7a2448', null, null, 1.2);
    [-1, 4].forEach(a => L(g, [[18, hy + 5 + a * .4], [28, hy + 3 + a]], PL, .9));
    if (!panic) [2, 12].forEach(x => P(g, oval(x, -28, 5, 3.6), '#ffe8cc', null, null, 1.6, 2));
    // tahta kasa
    P(g, rr(-26, -26, 50, 30, 4), '#d8a060', '#a86c48', '#f8cc88', 3, 6);
    [-17, -6].forEach(y => L(g, [[-24, y], [22, y]], PL, 1.6)); [-19, 17].forEach(x => { R(g, x - 3, -25, 6, 28, '#b87848'); F(g, oval(x, -21, 1.4), PL); F(g, oval(x, -1, 1.4), PL); });
    label(g, 'HAMSİ', -1, -11, 9, '#6a2c48', 'center', '#6a2c48', 0);
    lap(g, 28);
  }
};
const frameS = (kind, panic, f) => sprite(`vapur-pp-${kind}-${panic ? 'p' : 'w'}${f}`, 140, 115, 66, 100, g => DRAW[kind](g, Math.sin(f / N * TAU), panic));
/* köpüğe bulanmış: sadece tekne tabanı ve gözler seçilir */
const foamS = kind => sprite('vapur-pp-foam' + kind, 140, 115, 66, 100, g => {
  water(g, 42);
  if (kind === 'flamingo') { limb(g, [[26, -16], [48, -36], [34, -54]], 11, '#ff86b8', PL, 2.8); P(g, oval(36, -58, 11, 10), '#ff86b8', '#e0528c', null); F(g, oval(38, -61, 2, 2.6), PL); }
  if (kind !== 'yuzucu') P(g, svg('M-40 -20 Q0 -10 40 -22 Q34 0 18 3 L-20 3 Q-36 -2 -40 -20 Z'), kind === 'kedi' ? '#d8a060' : kind === 'kaptan' ? WHITE : kind === 'flamingo' ? '#ff86b8' : CORAL, 'rgba(70,20,110,.3)', null, 3, 7);
  g.save(); g.translate(0, -24); g.scale(.82, .84); g.translate(0, 20);
  foam(g, [[-24, -22, 12], [22, -22, 11], [-6, -30, 21], [10, -26, 17], [-8, -52, 13], [9, -50, 12], [1, -68, 16], [-10, -76, 8], [11, -78, 8]], 2.4, PL);
  foam(g, [[-28, -40, 7], [28, -46, 6]], 1.8, PL);
  if (kind === 'kaptan') { P(g, svg('M-14 -82 Q-14 -96 1 -95 Q16 -96 16 -82 Z'), WHITE, '#cdbbe8', null); P(g, rr(-13, -85, 28, 6, 3), '#34407c', null, null, 2, 2); }
  if (kind === 'flamingo') { P(g, oval(1, -82, 23, 6, -.15), '#ffe08a', '#e8a84c', null, 2.6, 3); R(g, -10, -92, 23, 8, '#ffe08a', 4); }
  if (kind === 'kedi') [[-13, -76], [15, -78]].forEach(([x, y]) => P(g, poly([[x - 7, y + 4], [x + Math.sign(x) * 3, y - 12], [x + 7, y + 3]]), '#f39a48', '#c0643a', null, 2.4, 3));
  if (kind === 'yuzucu') { limb(g, [[-10, -70], [-12, -94]], 4.6, '#ffc928', PL, 2); P(g, rr(-17, -100, 10, 8, 3), CORAL, CORALD, null, 1.8, 2); }
  g.restore();
  if (kind === 'kayikci') { L(g, [[20, -26], [48, -74]], '#8a5a3c', 3); label(g, 'NAZAR', 0, -6, 8, WHITE, 'center', PL, 2); }
});

/** p = {kind, x, y (su hattı), dir, state:'walk'|'panic'|'foamed', st, seed} */
export function drawPerson(g, p, t) {
  const kind = DRAW[p.kind] ? p.kind : PEOPLE[0], dir = p.dir < 0 ? -1 : 1, seed = p.seed || 0, st = p.st || 0, state = p.state || 'walk';
  const bob = Math.sin(t * 3 + seed) * 2.6, tilt = Math.sin(t * 2.2 + seed) * .06;
  if (state === 'foamed') {
    const j = Math.exp(-st * 3) * Math.sin(st * 22) * .2;
    put(g, foamS(kind), p.x, p.y + bob, tilt, dir * (1 - j * .7), 1 + j);
    const ey = p.y + bob - 62 * (1 + j), blink = (t + seed * 3) % 2.3 < .14;
    for (const s of [-1, 1]) {
      const x = p.x + s * 6 + dir * 3;
      if (blink) L(g, [[x - 3.4, ey], [x + 3.4, ey]], PL, 2);
      else { F(g, oval(x, ey, 4.6, 5.2), '#fff'); S(g, oval(x, ey, 4.6, 5.2), PL, 1.6); F(g, oval(x + Math.sin(t * 2 + seed) * 1.6, ey + .6, 2.2), PL); }
    }
    F(g, oval(p.x + dir * 3, ey + 11, 2.6, 3.2), '#7a2448');
    return;
  }
  const panic = state === 'panic', f = Math.floor((t * (panic ? 13 : 4.5) + seed * 7) % N + N) % N;
  put(g, frameS(kind, panic, f), p.x, p.y + bob * (panic ? 1.8 : 1), tilt * (panic ? 2.4 : 1), dir, 1);
  // iz / çırpınma köpükleri
  for (let i = 0; i < 3; i++) {
    const a = (t * (panic ? 3.4 : 1.2) + i / 3 + seed) % 1;
    if (panic) F(g, oval(p.x + (i - 1) * 34 + Math.sin(i * 9) * 6, p.y - Math.sin(a * Math.PI) * 26, 3.4 * (1 - a) + 1), '#f2feff');
    else S(g, oval(p.x - dir * (48 + a * 26), p.y + 3, 6 + a * 8, 2 + a * 2), `rgba(240,255,255,${(.8 * (1 - a)).toFixed(2)})`, 1.8);
  }
}

/* ================= Platform: şehir hatları vapuru ================= */
const GW = 700, BK = '#2c2a54', YE = '#ffc83a';
function sitter(g, x, y, c, i, kind) { // bankta oturan yolcu; y = güverte zemini
  P(g, blob([[x - 9, y - 9], [x - 8, y - 28], [x + 6, y - 29], [x + 10, y - 9]], .5), c, 'rgba(70,20,110,.3)', 'rgba(255,255,255,.4)', 2, 4);
  limb(g, [[x + 2, y - 10], [x + 15, y - 11], [x + 15, y - 1]], 5.4, '#5a6298', PL, 1.8, false);
  P(g, oval(x, y - 36, 8, 8.6), SK, SKD, null, 1.8, 3);
  P(g, svg(`M${x - 9} ${y - 35} Q${x - 10} ${y - 48} ${x + 2} ${y - 46} Q${x + 10} ${y - 44} ${x + 8} ${y - 39} Q${x - 2} ${y - 42} ${x - 4} ${y - 33} Z`), ['#4a2a30', '#8a4a2c', '#d8c8d8', '#2e1c34'][i % 4], null, null, 1.6);
  F(g, oval(x + 4, y - 36, 1.3, 1.8), PL); L(g, [[x + 3, y - 31], [x + 7, y - 31.6]], PL, 1.1);
  if (kind === 'tea') { limb(g, [[x + 2, y - 23], [x + 8, y - 17], [x + 15, y - 22]], 4, c, PL, 1.6, false); const gl = svg(`M${x + 12} ${y - 30} h7 q-3 5 0 10 h-7 q3 -5 0 -10 Z`); F(g, gl, '#e0602a'); S(g, gl, PL, 1.2); R(g, x + 11, y - 20, 9, 2, YE); }
  else if (kind === 'paper') { P(g, poly([[x + 5, y - 30], [x + 20, y - 27], [x + 19, y - 12], [x + 5, y - 15]]), '#f4eee4', null, null, 1.5, 2); for (let k = 0; k < 4; k++) L(g, [[x + 8, y - 26 + k * 3], [x + 17, y - 24 + k * 3]], '#8a86a8', .9); }
}
const ferryS = () => sprite('vapur-pl-ferry', GW + 60, 290, 30, 110, g => {
  // baca (uzak uçta, koşu hattının arkasında)
  const fx = GW - 112;
  L(g, [[fx - 36, 0], [fx - 10, -84]], BK, 1.6); L(g, [[fx + 84, 0], [fx + 56, -84]], BK, 1.6);
  const fun = poly([[fx, 4], [fx + 6, -84], [fx + 48, -84], [fx + 54, 4]]);
  P(g, fun, YE, '#e89020', '#ffe890', 3.5, 12);
  g.save(); g.clip(fun); R(g, fx - 10, -90, 80, 24, BK); R(g, fx - 10, -66, 80, 5, WHITE); R(g, fx - 10, -48, 80, 8, CORAL); g.restore(); S(g, fun, PL, 3.5);
  P(g, rr(fx + 3, -90, 48, 9, 3), BK, null, '#5a58a0', 3, 3);
  // direk ve flama
  L(g, [[GW - 30, 0], [GW - 30, -74]], PL, 5); L(g, [[GW - 30, 0], [GW - 30, -74]], WHITE, 2.2);
  P(g, svg(`M${GW - 28} -72 q14 -4 28 2 q-14 3 -28 12 Z`), DRF, CORALD, null, 2, 3);
  // havalandırma ağızları
  [70, 96].forEach(x => { limb(g, [[x, 4], [x, -20], [x + 12, -24]], 9, WHITE, PL, 2.6); F(g, oval(x + 14, -24.6, 4, 6, .2), CORALD); });
  // gövde (siyah tekne)
  const hull = svg(`M-6 104 L${GW + 8} 104 Q${GW + 10} 150 ${GW - 24} 178 L48 178 Q4 156 -6 104 Z`);
  P(g, hull, BK, '#1d1a40', '#55528c', 4, 12);
  g.save(); g.clip(hull); R(g, -20, 110, GW + 50, 5, YE); R(g, -20, 134, GW + 50, 14, CORALD); R(g, -20, 148, GW + 50, 40, '#8a2448'); R(g, -20, 133, GW + 50, 2, WHITE);
  for (let x = 30; x < GW; x += 9) F(g, oval(x, 106.6, 1.2), '#8a88c0'); g.restore(); S(g, hull, PL, 4);
  label(g, 'NAZLI MARTI', 250, 124, 13, WHITE, 'center', BK, 3);
  [90, 130, 430, 500, 570, 640].forEach(x => { F(g, oval(x, 124, 7), YE); F(g, oval(x, 124, 4.8), '#7fd0e8'); F(g, oval(x - 1.6, 122.4, 1.6), '#fff'); });
  // alt salon pencereleri
  P(g, rr(6, 72, GW - 12, 34, 4), WHITE, '#d4c4ec', null, 3.5, 6);
  for (let i = 0; i < 17; i++) {
    const x = 18 + i * 39.6;
    P(g, rr(x, 78, 30, 23, [9, 9, 2, 2]), '#5a74b8', '#46589c', null, 2, 4);
    if (i % 3 !== 1) { const c = ['#ff8a78', '#58c0a8', '#f4c860', '#a890e0'][i % 4]; const hx = x + 11 + hash(i) * 8, hair = ['#5a2b3c', '#c8743c', '#e4d8e8', '#2e1c34'][(i * 7 + 1) % 4];
      F(g, oval(hx, 91, 5.4, 6), SK); F(g, rr(hx - 8, 96, 16, 5, [5, 5, 0, 0]), c);
      if (i % 5 === 0) { R(g, hx - 7, 85, 14, 3.6, c, 1.5); F(g, oval(hx, 85, 5, 3.4), c); } else F(g, svg(`M${hx - 6} 90 q1 -10 8 -7 q6 2 4 8 q-5 -6 -12 -1 Z`), hair);
      F(g, oval(hx + 2.4, 90.6, .9), PL);
      if (i % 4 === 2) { const gl = svg(`M${hx + 8} 90 h5 q-2 4 0 8 h-5 q2 -4 0 -8 Z`); F(g, gl, '#e0602a'); S(g, gl, PL, 1); } }
    F(g, poly([[x + 3, 96], [x + 17, 80], [x + 23, 80], [x + 6, 99]]), 'rgba(255,255,255,.28)');
  }
  // üst gezinti güvertesi: gölgeli arka duvar, banklar, yolcular
  R(g, 8, 10, GW - 16, 62, '#f4dcc0'); R(g, 8, 10, GW - 16, 16, 'rgba(90,50,140,.3)');
  for (let x = 26; x < GW - 30; x += 58) { P(g, rr(x, 20, 36, 28, 5), '#6c84c4', null, null, 2, 3); F(g, poly([[x + 4, 44], [x + 20, 24], [x + 27, 24], [x + 8, 47]]), 'rgba(255,255,255,.35)'); }
  [[34, 'tea'], [112, 'paper'], [172, 'tea'], [300, 'tea'], [366, ''], [478, 'paper'], [540, 'tea'], [640, '']].forEach(([x, k], i) => {
    R(g, x - 16, 52, 40, 5, '#b8784c'); R(g, x - 16, 62, 40, 5, '#d89860'); L(g, [[x - 14, 50], [x - 14, 72]], PL, 2.4);
    sitter(g, x, 72, ['#ff7a68', '#3fb0a0', '#8a78d0', '#f0b848', '#5890d0'][i % 5], i, k);
  });
  // korkuluk, direkler, can simitleri
  R(g, 2, 70, GW - 4, 6, '#d8985c'); R(g, 2, 70, GW - 4, 1.8, '#ffd8a0');
  L(g, [[4, 52], [GW - 4, 52]], PL, 5.4); L(g, [[4, 52], [GW - 4, 52]], WHITE, 2.6);
  for (let x = 8; x < GW; x += 17) L(g, [[x, 53], [x, 70]], WHITE, 2.2);
  for (let x = 76; x < GW; x += 132) { P(g, rr(x, 8, 8, 66, 3), WHITE, '#c9bce8', null, 2.4, 3); P(g, poly([[x - 9, 10], [x + 17, 10], [x + 4, 22]]), WHITE, null, null, 2, 2); }
  [142, 406, 604].forEach(x => { S(g, oval(x, 62, 10), PL, 9); S(g, oval(x, 62, 10), CORAL, 5.4); g.setLineDash([7.8, 7.9]); g.lineCap = 'butt'; S(g, oval(x, 62, 10), WHITE, 5.4); g.setLineDash([]); g.lineCap = 'round'; });
  // koşulan tavan güvertesi: y = 0 tam yüzey
  const roof = rr(-12, 0, GW + 24, 15, [5, 5, 8, 8]);
  P(g, roof, WHITE, '#cdbcea', '#fff', 4, 6);
  g.save(); g.clip(roof); R(g, -20, 0, GW + 40, 4.4, '#e8a868'); R(g, -20, 8.6, GW + 40, 3, YE); for (let x = -8; x < GW; x += 24) R(g, x, 0, 1.4, 4.4, '#9c5c48'); g.restore(); S(g, roof, PL, 4);
  for (let x = 6; x < GW; x += 33) F(g, oval(x, 12.6, 1.4), PL);
});
const DRF = '#ff5a5a';
const throwerS = up => sprite('vapur-pl-thrower' + up, 80, 90, 40, 82, g => {
  P(g, blob([[-10, -4], [-9, -32], [8, -33], [12, -4]], .5), '#ff7a68', CORALD, CORALL, 2.2, 5);
  head(g, 0, -43, false, 10); F(g, svg('M-11 -44 Q-10 -57 4 -54 Q10 -52 9 -47 Q-4 -50 -6 -41 Z'), '#8a4a2c');
  if (up) arm(g, [[2, -28], [15, -36], [18, -56]], '#ff7a68'); else arm(g, [[2, -28], [-12, -30], [-18, -46]], '#ff7a68');
  if (!up) { S(g, oval(-19, -50, 5.4, 4.6), PL, 5.6); S(g, oval(-19, -50, 5.4, 4.6), '#f0a040', 3); }
});
const gullS = f => sprite('vapur-pl-gull' + f, 56, 44, 27, 22, g => miniGull(g, f));
function guverte(g, o, t) {
  const x = o.x, y = o.y;
  put(g, ferryS(), x, y);
  // baca dumanı
  for (let i = 0; i < 6; i++) { const k = (i / 6 + t * .7) % 1; g.fillStyle = `rgba(255,255,255,${(.85 * (1 - k)).toFixed(2)})`; g.beginPath(); g.arc(x + GW - 85 + k * 130, y - 98 - k * 44 - Math.sin(k * 8) * 4, 8 + k * 17, 0, TAU); g.fill(); }
  // simit atan yolcular ve uçan simitler
  [[226, 0], [434, .5]].forEach(([dx, ph]) => {
    const k = (t * .8 + ph) % 1;
    put(g, throwerS(k < .25 ? 0 : 1), x + dx, y + 72);
    if (k >= .25) { const q = (k - .25) / .75, sx = x + dx + 18 + q * 56, sy = y + 16 - Math.sin(q * Math.PI) * 52 + q * q * 34; S(g, oval(sx, sy, 6, 5, t * 9), PL, 6.4); S(g, oval(sx, sy, 6, 5, t * 9), '#f0a040', 3.6); }
    // simidi kapan martı
    put(g, gullS(Math.sin(t * 13 + ph * 6) > 0 ? 1 : 0), x + dx + 82 + Math.sin(t * 3 + ph * 9) * 7, y - 36 + Math.cos(t * 4 + ph * 7) * 5);
  });
  // pruva ve dümen suyu köpükleri
  for (let i = 0; i < 16; i++) { const k = (t * 1.3 + i * .37) % 1, bx = i % 2 ? x + 16 - k * 30 : x + GW - 30 + k * 60; g.fillStyle = `rgba(245,255,255,${(.95 * (1 - k)).toFixed(2)})`; g.beginPath(); g.arc(bx + (i % 4) * 5, y + 160 - Math.sin(k * Math.PI) * 16 + (i % 3) * 4, 6 * (1 - k) + 2, 0, TAU); g.fill(); }
  put(g, wakeS(), x, y + 160 + Math.sin(t * 4) * 1.5);
}
const wakeS = () => sprite('vapur-pl-wake', GW + 80, 50, 40, 22, g => {
  S(g, svg(`M-20 12 Q${GW * .25} 2 ${GW * .5} 12 T${GW + 24} 9`), 'rgba(245,255,255,.8)', 3);
  for (let c = 0; c < 9; c++) { // düzensiz köpük öbekleri; uçlarda büyük
    const x = c * GW / 8, z = c === 0 ? 1.7 : c === 8 ? 1.4 : .55 + hash(c) * .5;
    foam(g, [[x - 14 * z, 10, 4 * z], [x - 4 * z, 7 - hash(c + 2) * 3, 8 * z], [x + 8 * z, 10, 5.6 * z], [x + 17 * z, 12, 3 * z]], 1.4, '#2f6f9f');
  }
  for (let i = 0; i < 60; i++) F(g, oval(-10 + hash(i + 20) * (GW + 20), 9 + hash(i + 4) * 15, 1.2 + hash(i + 7) * 2.4), 'rgba(242,254,255,.9)');
});

/* ================= Platform: balıkçı salı ================= */
const raftS = () => sprite('vapur-pl-raft', 320, 140, 30, 50, g => {
  // fıçılar
  [34, 104, 174, 236].forEach((x, i) => {
    const b = rr(x - 28, 16, 56, 34, 15);
    P(g, b, i % 2 ? '#3fb0c0' : CORAL, i % 2 ? '#24809c' : CORALD, i % 2 ? '#8fe4ec' : CORALL, 3.5, 9);
    [x - 12, x + 12].forEach(a => { R(g, a - 3, 17, 6, 32, YE); L(g, [[a - 3, 17], [a - 3, 49]], PL, 1.4); L(g, [[a + 3, 17], [a + 3, 49]], PL, 1.4); });
  });
  // kütük güverte
  P(g, rr(-4, 0, 268, 19, 7), '#e0a060', '#a86844', '#ffd090', 4, 8);
  for (let x = 26; x < 260; x += 29) { L(g, [[x, 2], [x - 2, 17]], PL, 2); F(g, oval(x + 8, 5, 1.6), PL); }
  for (let i = 0; i < 16; i++) L(g, [[8 + i * 16, 8 + hash(i) * 7], [16 + i * 16, 8 + hash(i) * 7]], 'rgba(100,40,50,.4)', 1);
  [8, 252].forEach(x => { S(g, svg(`M${x - 6} -1 q6 12 0 22`), PL, 8); S(g, svg(`M${x - 6} -1 q6 12 0 22`), '#f4e0b0', 4); });
  // kenarda oturan balıkçılar (baş güverte hizasını az aşar)
  const man = (x, c, d, hat, dir) => {
    g.save(); g.translate(x, 0); g.scale(dir, 1);
    limb(g, [[-2, 35], [13, 36], [16, 52]], 6, '#4a5488', PL, 2, false); P(g, oval(18, 54, 6, 3.6), '#5a3050', null, null, 1.8, 2);
    P(g, blob([[-10, 37], [-9, 15], [5, 13], [9, 37]], .5), c, d, 'rgba(255,255,255,.45)', 2.4, 5);
    head(g, -1, 5, false, 9.6);
    P(g, svg('M-12 2 Q-10 -12 3 -9 Q9 -7 9 -2 L16 0 Q4 1 -12 2 Z'), hat, null, 'rgba(255,255,255,.4)', 2, 3);
    L(g, [[12, 24], [34, 2], [52, -4]], '#8a5a3c', 2.6); L(g, [[52, -4], [55, 58]], 'rgba(40,80,130,.7)', 1);
    arm(g, [[0, 20], [6, 29], [14, 23]], c);
    g.restore();
  };
  man(60, '#f0b848', '#c07c34', '#3fb0a0', -1); man(198, '#5890d0', '#3c64a8', CORAL, 1);
  // kova ve balık
  P(g, poly([[118, 24], [142, 24], [138, 44], [122, 44]]), '#cfe4f4', '#8fa8d0', '#fff', 2.6, 5);
  [[124, 22, -.5], [134, 21, .4]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a - 1.57); P(g, svg('M-8 0 C-3 -6 4 -5 7 0 L12 -5 L11 5 L7 0 C4 5 -3 6 -8 0 Z'), '#9fd8f4', '#5a8cc8', null, 1.6, 2); g.restore(); });
});
function sal(g, o, t) {
  const x = o.x, y = o.y;
  put(g, raftS(), x, y);
  for (let i = 0; i < 4; i++) { const k = (t * .9 + i / 4) % 1; S(g, oval(x + 130, y + 52, 134 + k * 20, 9 + k * 5), `rgba(240,255,255,${(.6 * (1 - k)).toFixed(2)})`, 2); }
  for (let i = 0; i < 4; i++) put(g, salFoam(), x + 34 + i * 70, y + 50 + Math.sin(t * 5 + i * 2) * 1.6);
}
const salFoam = () => sprite('vapur-pl-salfoam', 90, 36, 45, 16, g => foam(g, [[-18, 5, 3.6], [-8, 4, 6.4], [3, 6, 4.6], [13, 7, 2.8]], 1.3, '#2f6f9f'));

export const PLATFORMS = {
  guverte: { w: GW, h: 150, draw: guverte },
  sal: { w: 260, h: 60, draw: sal }
};

export function bakeLife() {
  ferryS(); wakeS(); raftS(); salFoam(); throwerS(0); throwerS(1); gullS(0); gullS(1);
  for (const k of PEOPLE) { foamS(k); for (let f = 0; f < N; f++) { frameS(k, false, f); frameS(k, true, f); } }
}

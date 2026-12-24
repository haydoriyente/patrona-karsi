// Yayalar: simitçi, teyze, öğrenci, garson, sokak kedisi, telefonlu adam. Sağa bakarak pişirilir.
import { PAL, sprite, put, rr, oval, poly, blob, cel, limb, clamp, hash } from './gfx.js';

const TAU = Math.PI * 2, LN = '#452560', N = 8;
const F = (g, p, c) => { g.fillStyle = c; g.fill(p); };
const S = (g, p, c = LN, w = 1.6) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
const R = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; if (r) g.fill(rr(x, y, w, h, r)); else g.fillRect(x, y, w, h); };
const L = (g, pts, c = LN, w = 1.6) => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); S(g, p, c, w); };
const C = (g, p, fill, shade, light, lw = 2.6, d = 5) => cel(g, p, { fill, shade, light, lw, d, line: LN });
const rim = '#ffd8a8';

export const PEOPLE = ['simitci', 'teyze', 'student', 'waiter', 'cat', 'businessman'];
const LOOK = {
  simitci: { top: '#f6ead8', topD: '#cdb4c8', legs: '#6a5a8c', shoe: '#54325a', hair: '#4a2a30', belly: 2 },
  teyze: { top: '#a878b8', topD: '#7c5096', legs: '#8a6a7c', shoe: '#54325a', hair: '#d8c8d8', belly: 4 },
  student: { top: '#e8a04c', topD: '#b8702c', legs: '#5a78b0', shoe: '#f2e4dc', hair: '#6a3a28', belly: 0 },
  waiter: { top: '#f4ece4', topD: '#c4b0cc', legs: '#46386a', shoe: '#382654', hair: '#2e1c34', belly: 0 },
  businessman: { top: '#6478ac', topD: '#44548a', legs: '#4a5484', shoe: '#54323a', hair: '#7a4a2c', belly: 1 }
};
const bobOf = (ph, panic) => -Math.abs(Math.sin(ph * TAU)) * (panic ? 6 : 2.6);

/* ---------- Ellerden fırlayabilen eşyalar ---------- */
const ITEMS = {
  tray: [70, 40, g => { // simit tablası
    C(g, rr(-28, -2, 56, 8, 3), '#b8805a', '#8a5848', '#e8b488', 2.2, 3);
    [[-18, -6], [-6, -6], [7, -6], [19, -6], [-12, -13], [1, -13], [13, -13], [-5, -20], [7, -20]].forEach(([x, y]) => { S(g, oval(x, y, 6, 4.6), LN, 6); S(g, oval(x, y, 6, 4.6), '#e09a48', 3.8); S(g, oval(x - .6, y - .8, 6, 4.4), '#f8c874', 1.2); });
  }],
  tea: [60, 36, g => { // çay tepsisi
    C(g, oval(0, 3, 23, 6), '#c8d0e8', '#8a90bc', '#fff', 2, 3);
    [-12, 1, 13].forEach(x => { const p = blob([[x - 4.5, -13], [x + 4.5, -13], [x + 3, -7], [x + 4.5, 1], [x - 4.5, 1], [x - 3, -7]], .6); F(g, p, '#d4f0f8'); g.save(); g.clip(p); R(g, x - 6, -10, 12, 12, '#d8602a'); R(g, x - 3, -9, 1.6, 9, '#ffc890'); g.restore(); S(g, p, LN, 1.3); R(g, x - 4.5, -14, 9, 1.8, '#f6cc50'); });
  }],
  phone: [20, 24, g => { C(g, rr(-4.5, -9, 9, 18, 2.5), '#3e3060', null, '#8a7ab0', 1.8, 2); R(g, -2.5, -6, 5, 11, '#8ff0f0', 1); }],
  phones: [44, 30, g => { const a = new Path2D(); a.arc(0, 2, 15, Math.PI, 0); S(g, a, LN, 6.4); S(g, a, '#48c0b8', 3.2); [-15, 15].forEach(x => C(g, rr(x - 5, -3, 10, 14, 4), '#48c0b8', '#2c8890', '#a0f0e8', 2, 3)); }]
};
const item = k => { const [w, h, d] = ITEMS[k]; return sprite('pp-it-' + k, w, h, w / 2, h - 12, d); };

/* ---------- İskelet ---------- */
function head(g, kind, x, y, panic, ph) {
  const c = LOOK[kind];
  if (kind === 'teyze') C(g, blob([[x - 17, y - 6], [x - 4, y - 18], [x + 13, y - 11], [x + 12, y + 2], [x - 2, y + 15], [x - 14, y + 10]], .7), '#5cb0a4', '#38807e', '#a8e4d4');
  C(g, oval(x, y, 13, 13.5), PAL.skin, PAL.skinD, '#ffdcbc');
  C(g, oval(x - 6, y + 2, 3.6, 4.4), PAL.skin, PAL.skinD, null, 1.6, 2);
  const hair = pts => C(g, blob(pts.map(([a, b]) => [x + a, y + b]), .6), c.hair, null, null, 2.2);
  if (kind === 'simitci') { hair([[-13, -3], [-10, -13], [4, -14], [12, -8], [3, -8], [-7, -5], [-9, 4]]); }
  if (kind === 'teyze') { C(g, blob([[x - 14, y - 2], [x - 11, y - 14], [x + 4, y - 16], [x + 14, y - 6], [x + 3, y - 9], [x - 8, y - 6]], .7), '#5cb0a4', '#38807e', '#a8e4d4'); [[-7, -11], [1, -13], [8, -9]].forEach(([a, b]) => F(g, oval(x + a, y + b, 1.5), '#ffe0ec')); }
  if (kind === 'student') hair([[-14, 2], [-15, -10], [-3, -18], [12, -14], [16, -6], [8, -9], [10, -3], [1, -8], [-7, -5], [-9, 7]]);
  if (kind === 'waiter') hair([[-13, -1], [-12, -12], [2, -17], [13, -11], [14, -5], [3, -9], [-8, -6], [-9, 3]]);
  if (kind === 'businessman') hair([[-13, 0], [-12, -12], [0, -16], [12, -13], [9, -8], [-6, -7], [-9, 4]]);
  // yüz
  const ex = x + 6, ey = y - 2;
  if (panic) {
    [[ex - 4, 4.4], [ex + 4.6, 3.8]].forEach(([a, r]) => { F(g, oval(a, ey, r), '#fff'); S(g, oval(a, ey, r), LN, 1.3); F(g, oval(a + .6, ey + .6, 1.5), LN); });
    C(g, oval(x + 7, y + 7, 4, 4.6 + Math.sin(ph * TAU * 2)), '#7a2448', null, null, 1.6); R(g, x + 4.5, y + 3.6, 5, 2, '#fff');
    F(g, blob([[x - 13, y - 14], [x - 10, y - 9], [x - 13, y - 6], [x - 16, y - 9]], .9), '#a8e8ff');
  } else {
    [ex - 3, ex + 4].forEach(a => { F(g, oval(a, ey, 1.8, 2.4), LN); F(g, oval(a - .5, ey - .8, .7), '#fff'); });
    L(g, [[x + 3, y + 6], [x + 7, y + 7.6], [x + 11, y + 5.4]], LN, 1.5);
    F(g, oval(x + 2, y + 4, 2.6, 1.6), 'rgba(240,100,120,.45)');
  }
  C(g, oval(x + 12.6, y + 1.6, 3.4, 3), PAL.skin, PAL.skinD, null, 1.5, 1.5);
  if (kind === 'simitci') { L(g, [[x + 5, y + 4.6], [x + 9, y + 3.4], [x + 14, y + 5.4]], c.hair, 3); C(g, rr(x - 10, y - 16, 20, 7, 3), '#e8dcc8', '#b8a4b4', null, 1.8, 2); }
  if (kind === 'teyze') { [ex - 3, ex + 4.6].forEach(a => S(g, oval(a, ey, 4), '#8a5a3c', 1.3)); }
  if (kind === 'businessman' && !panic) L(g, [[ex - 6, ey - 5], [ex - 1, ey - 4]], LN, 1.4);
}
function person(g, kind, ph, panic) {
  const c = LOOK[kind], bob = bobOf(ph, panic), lean = panic ? .24 : .05, amp = panic ? .95 : .48;
  const hx = 0, hy = -31 + bob, sx = hx + Math.sin(lean) * 24, sy = hy - Math.cos(lean) * 24;
  const leg = (o, back) => {
    const a = Math.sin((ph + o) * TAU), lift = Math.max(0, Math.cos((ph + o) * TAU));
    const fx = hx + a * 29 * amp, fy = Math.min(-3, hy + 29 - lift * (panic ? 17 : 7));
    const kx = (hx + fx) / 2 + 3 + lift * (panic ? 9 : 4), ky = (hy + fy) / 2;
    limb(g, [[hx, hy], [kx, ky], [fx, fy]], 8.4, back ? mix(c.legs) : c.legs, LN, 2.2, false);
    C(g, blob([[fx - 5, fy - 4], [fx + 4, fy - 4], [fx + 10, fy + 1], [fx + 8, fy + 3], [fx - 5, fy + 3]], .5), c.shoe, null, null, 2);
  };
  const arm = (o, back) => {
    const a = Math.sin((ph + o) * TAU);
    let ex, ey, x, y;
    if (panic) { const w = back ? -.85 + a * .5 : -2.75 - a * .45; ex = sx + Math.cos(w) * 12; ey = sy + 3 + Math.sin(w) * 12; x = ex + Math.cos(w + (back ? -.5 : .55)) * 13; y = ey + Math.sin(w + (back ? -.5 : .55)) * 13; }
    else { ex = sx + a * 7; ey = sy + 15; x = ex + a * 6 + 3; y = ey + 10 - Math.abs(a) * 2; }
    if (!panic && !back && kind === 'waiter') { ex = sx + 11; ey = sy + 9; x = sx + 17; y = sy - 2; }
    if (!panic && !back && kind === 'businessman') { ex = sx + 9; ey = sy + 14; x = sx + 4; y = sy - 11; }
    if (!panic && !back && kind === 'simitci') { ex = sx + 12; ey = sy + 1; x = sx + 14; y = sy - 13; }
    if (back && kind === 'teyze') { ex = sx - 9; ey = sy + 12; x = -16; y = -42 + bob; }
    limb(g, [[sx, sy + 3], [ex, ey], [x, y]], 6.6, back ? mix(c.top) : c.top, LN, 2.2, false);
    C(g, oval(x, y, 4.2), PAL.skin, PAL.skinD, null, 1.8, 1.5);
    return [x, y];
  };
  // teyzenin pazar arabası
  if (kind === 'teyze') {
    const by = panic ? Math.abs(Math.sin(ph * TAU * 2)) * -6 : 0;
    L(g, [[-18, -42 + bob], [-30, -12 + by]], '#8a7aa8', 3.4);
    const bag = blob([[-42, -36 + by], [-23, -39 + by], [-19, -11 + by], [-38, -8 + by]], .25);
    C(g, bag, '#d0686c', '#9c4064', '#f0a0a0');
    g.save(); g.clip(bag); for (let x = -50; x < -10; x += 7) R(g, x, -44 + by, 2, 42, 'rgba(255,224,200,.4)'); for (let y = -32; y < -8; y += 8) R(g, -46, y + by, 32, 2, 'rgba(80,30,110,.3)'); g.restore(); S(g, bag, LN, 2.6);
    [[-36, -40], [-28, -42]].forEach(([x, y], i) => limb(g, [[x, y + by + 4], [x - 4 + i * 8, y + by - 12]], 2.4, '#78ac68', LN, 1.4));
    C(g, oval(-31, -5, 6), '#4e3a68', null, '#8a74b0', 2, 2); F(g, oval(-31, -5, 2), '#e8d8f0');
  }
  arm(.5 + .5, true); leg(.5, true); leg(0, false);
  // gövde
  const torso = kind === 'teyze'
    ? blob([[sx - 10, sy], [sx + 9, sy], [hx + 16, hy + 9], [hx - 16, hy + 9]], .4)
    : blob([[sx - 11, sy + 1], [sx + 2, sy - 4], [sx + 11, sy + 3], [hx + 9 + c.belly, hy - 6], [hx + 9, hy + 4], [hx - 10, hy + 3]], .5);
  C(g, torso, c.top, c.topD, '#fff4e8', 2.6, 6);
  g.save(); g.clip(torso);
  if (kind === 'simitci') { R(g, hx - 14, hy - 2, 34, 12, '#c87a58'); R(g, hx - 14, hy - 2, 34, 1.6, rim); F(g, poly([[sx - 12, sy], [sx - 3, sy - 3], [hx - 1, hy - 2], [hx - 14, hy - 2]]), '#5a8a94'); F(g, poly([[sx + 12, sy], [sx + 5, sy - 3], [hx + 7, hy - 2], [hx + 18, hy - 2]]), '#5a8a94'); }
  if (kind === 'teyze') { for (let i = 0; i < 12; i++) F(g, oval(sx - 12 + hash(i) * 26, sy + 4 + hash(i + 3) * 28, 1.6), '#f4c8e0'); L(g, [[sx + 2, sy], [hx + 3, hy + 9]], '#6a3c80', 1.6); [8, 16, 24].forEach(y => F(g, oval(sx + 5, sy + y, 1.5), '#ffe4a0')); }
  if (kind === 'student') { R(g, hx - 14, hy - 1, 30, 6, c.topD); L(g, [[sx + 1, sy], [sx - 1, sy + 12]], '#fff2dc', 1.6); L(g, [[sx + 7, sy], [sx + 7, sy + 10]], '#fff2dc', 1.6); S(g, rr(hx - 3, hy - 12, 16, 9, 3), c.topD, 1.6); }
  if (kind === 'waiter') { R(g, hx - 14, hy - 6, 30, 16, '#8a4878'); F(g, poly([[sx - 13, sy], [sx - 1, sy - 2], [hx + 1, hy - 6], [hx - 14, hy - 6]]), '#4a3a70'); C(g, poly([[sx + 2, sy + 1], [sx + 10, sy - 2], [sx + 10, sy + 5]]), '#c0485c', null, null, 1.3); C(g, poly([[sx + 2, sy + 1], [sx - 5, sy - 2], [sx - 5, sy + 5]]), '#c0485c', null, null, 1.3); }
  if (kind === 'businessman') { F(g, poly([[sx - 3, sy - 3], [sx + 11, sy - 2], [sx + 4, sy + 14]]), '#f4ece4'); F(g, poly([[sx + 2, sy + 1], [sx + 6, sy + 1], [sx + 7, sy + 14 + (panic ? -4 : 0)], [sx + 4, sy + 18], [sx + 1, sy + 13]]), '#c8587c'); L(g, [[sx - 3, sy - 3], [sx + 4, sy + 16], [hx + 4, hy + 6]], c.topD, 1.6); R(g, sx - 8, sy + 8, 7, 1.8, '#e8e0f4'); }
  g.restore(); S(g, torso, LN, 2.6);
  L(g, [[sx - 9, sy + 3], [hx - 9, hy - 3]], rim, 1.6);
  if (kind === 'student') { C(g, blob([[sx - 20, sy + 1], [sx - 9, sy - 1], [sx - 6, sy + 19], [sx - 19, sy + 21]], .6), '#48a8a4', '#2c7484', '#90e0d4'); S(g, rr(sx - 18, sy + 11, 10, 7, 2), LN, 1.3); L(g, [[sx - 8, sy + 1], [sx + 1, sy + 14]], '#2c7484', 3); }
  head(g, kind, sx + Math.sin(lean) * 8 + 1, sy - 15, panic, ph);
  const hand = arm(0, false);
  if (!panic && kind === 'student') put(g, item('phones'), sx + 2, sy - 21);
  if (kind === 'waiter') L(g, [[sx - 5, sy + 6], [sx + 3, sy + 13]], '#d8c4e0', 5);
  if (!panic && kind === 'businessman') put(g, item('phone'), hand[0] + 3, hand[1] - 1, -.35);
}
const DARK = new Map();
function mix(c) { let v = DARK.get(c); if (!v) { const n = parseInt(c.slice(1), 16); DARK.set(c, v = `rgb(${(n >> 16) * .74 | 0},${((n >> 8) & 255) * .7 | 0},${(n & 255) * .8 | 0})`); } return v; }

/* ---------- Sokak kedisi ---------- */
function cat(g, ph, panic) {
  const bob = bobOf(ph * 2, panic) * .6, c = '#e8944c', d = '#b8643c';
  const y = -18 + bob - (panic ? 7 : 0);
  const tail = panic ? [[-18, y], [-30, y - 16], [-24, y - 34]] : [[-18, y], [-34, y - 6 + Math.sin(ph * TAU) * 4], [-27, y - 25]];
  limb(g, tail, panic ? 11 : 6, c, LN, 2.2);
  const leg = (x, o, back) => { const a = Math.sin((ph + o) * TAU), lift = Math.max(0, Math.cos((ph + o) * TAU)); limb(g, [[x, y + 2], [x + a * (panic ? 14 : 7), Math.min(-3, -3 - lift * (panic ? 11 : 5))]], 5.6, back ? d : c, LN, 2); };
  leg(-10, .5, true); leg(12, .75, true);
  if (panic) { const p = new Path2D(); for (let i = 0; i < 9; i++) { const x = -18 + i * 4.5, h = y - 13 - Math.sin(i / 8 * Math.PI) * 8; p.moveTo(x - 4, y - 6); p.lineTo(x - 1, h - 5); p.lineTo(x + 4, y - 6); } S(g, p, LN, 4); F(g, p, c); }
  const body = blob([[-21, y - 4], [-6, y - (panic ? 19 : 11)], [14, y - 9], [19, y + 4], [2, y + 8], [-18, y + 6]], .7);
  C(g, body, c, d, '#ffc888');
  g.save(); g.clip(body); [-13, -5, 3].forEach(x => F(g, poly([[x, y - 22], [x + 4, y - 22], [x, y - 2]]), d)); F(g, oval(8, y + 8, 13, 6), '#ffe8cc'); g.restore(); S(g, body, LN, 2.6);
  leg(-13, 0, false); leg(10, .25, false);
  const hx = 19, hy = y - 11;
  C(g, poly([[hx - 10, hy - 3], [hx - 9, hy - 17], [hx - 1, hy - 9]]), c, null, null, 2.2); C(g, poly([[hx + 2, hy - 10], [hx + 11, hy - 16], [hx + 10, hy - 2]]), c, null, null, 2.2);
  C(g, oval(hx, hy, 12, 11), c, d, '#ffc888');
  F(g, oval(hx + 6, hy + 4, 7, 5), '#ffe8cc');
  if (panic) [hx - 1, hx + 8].forEach(x => { F(g, oval(x, hy - 3, 4.2), '#fff'); S(g, oval(x, hy - 3, 4.2), LN, 1.2); F(g, oval(x + .4, hy - 3, 1.2), LN); });
  else [hx, hx + 8].forEach(x => { F(g, oval(x, hy - 2, 2.6, 3), '#b8e060'); F(g, oval(x, hy - 2, .9, 2.6), LN); });
  F(g, poly([[hx + 6, hy + 1], [hx + 11, hy + 1], [hx + 8.5, hy + 4]]), '#c85874');
  if (panic) C(g, oval(hx + 8, hy + 7.4, 3, 3), '#7a2448', null, null, 1.2);
  [[2, -1], [3, 3]].forEach(([a, b]) => L(g, [[hx + 9, hy + 4 + a], [hx + 19, hy + 3 + b * 1.6]], LN, .9));
}

/* ---------- Köpüğe bulanmış hâl ---------- */
const foamS = kind => sprite('pp-foam-' + kind, 110, 130, 55, 110, g => {
  const k = kind === 'cat' ? .6 : 1; g.scale(k, k);
  const puff = circles => {
    const p = new Path2D(); circles.forEach(([x, y, r]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); });
    S(g, p, LN, 5.2); F(g, p, '#f4fbff'); g.save(); g.clip(p);
    circles.forEach(([x, y, r]) => { F(g, oval(x + r * .3, y + r * .35, r * .75), 'rgba(170,160,230,.28)'); F(g, oval(x - r * .2, y - r * .25, r * .66), 'rgba(255,255,255,.9)'); });
    g.restore();
    circles.forEach(([x, y, r], i) => { if (r < 12) return; [[-.5, .25], [.35, .5], [.55, -.3]].forEach(([a, b], j) => { if ((i + j) % 2) return; const q = oval(x + a * r, y + b * r, 2.6 + j); S(g, q, '#9cc8ee', 1.2); F(g, oval(x + a * r - 1, y + b * r - 1, .9), '#fff'); }); });
  };
  L(g, [[-14, 1], [-7, 1]], LN, 7); L(g, [[9, 1], [18, 1]], LN, 7); // ayakkabılar
  puff([[-22, -10, 11], [23, -9, 10], [-8, -20, 21], [11, -18, 18]]);
  puff([[-11, -44, 13], [12, -45, 14], [1, -50, 18]]);
  puff([[0, -73, 17], [-11, -79, 9], [9, -84, 9], [13, -70, 8]]);
  [[-20, -44, -34, -54], [21, -46, 34, -60]].forEach(([a, b, c, d]) => { limb(g, [[a, b], [c, d]], 7, '#eef6ff', LN, 2.4); puff([[c, d, 6]]); });
  if (kind === 'simitci') { S(g, oval(2, -92, 8, 6), LN, 8); S(g, oval(2, -92, 8, 6), '#e09a48', 4.6); }
  if (kind === 'teyze') C(g, blob([[-14, -84], [2, -94], [17, -83], [4, -87]], .7), '#5cb0a4', '#38807e', null, 2.2);
  if (kind === 'student') put(g, item('phones'), 1, -77);
  if (kind === 'waiter') { g.save(); g.translate(-4, -92); g.rotate(-.3); C(g, rr(-4, -6, 9, 12, 2), '#d8602a', null, '#ffb080', 2, 2); g.restore(); }
  if (kind === 'businessman') { put(g, item('phone'), 24, -76, .5); F(g, poly([[1, -55], [6, -55], [8, -36], [4, -31], [0, -37]]), '#c8587c'); }
  if (kind === 'cat') { [[-13, -84], [13, -86]].forEach(([x, y]) => C(g, poly([[x - 7, y + 4], [x + Math.sign(x) * 3, y - 12], [x + 7, y + 3]]), '#e8944c', '#b8643c', null, 2.4)); limb(g, [[-28, -16], [-48, -24], [-46, -46]], 7, '#e8944c', LN, 2.4); }
});
const frameS = (kind, panic, f) => sprite(`pp-${kind}-${panic ? 'p' : 'w'}${f}`, 120, 124, 60, 108, g => kind === 'cat' ? cat(g, f / N, panic) : person(g, kind, f / N, panic));
const shadowS = () => sprite('pp-shadow', 60, 16, 30, 8, g => { F(g, oval(0, 0, 26, 6), 'rgba(80,30,110,.22)'); F(g, oval(0, 0, 17, 4), 'rgba(80,30,110,.2)'); });

/** p = {kind, x, y (ayak), dir, state:'walk'|'panic'|'foamed', st, seed} */
export function drawPerson(g, p, t) {
  const kind = p.kind, dir = p.dir < 0 ? -1 : 1, seed = p.seed || 0, st = p.st || 0, state = p.state || 'walk';
  if (state === 'foamed') {
    put(g, shadowS(), p.x, p.y);
    const j = Math.exp(-st * 3) * Math.sin(st * 22) * .22 + Math.sin(t * 3 + seed) * .025;
    put(g, foamS(kind), p.x, p.y, Math.sin(t * 2.2 + seed) * .035, 1 - j * .7, 1 + j);
    const k = kind === 'cat' ? .6 : 1, ey = p.y - 74 * k * (1 + j), blink = (t + seed * 3) % 2.3 < .14;
    for (const s of [-1, 1]) {
      const x = p.x + (s * 6 + dir * 3) * k;
      if (blink) L(g, [[x - 3.4 * k, ey], [x + 3.4 * k, ey]], LN, 2);
      else { F(g, oval(x, ey, 4.6 * k, 5.2 * k), '#fff'); S(g, oval(x, ey, 4.6 * k, 5.2 * k), LN, 1.6); F(g, oval(x + Math.sin(t * 2 + seed) * 1.6 * k, ey + .6, 2.2 * k), LN); }
    }
    C(g, oval(p.x + dir * 3 * k, ey + 11 * k, 2.6 * k, 3.2 * k), '#7a2448', null, null, 1.4);
    for (let i = 0; i < 3; i++) { const a = (t * .8 + i / 3 + seed) % 1; S(g, oval(p.x + Math.sin(i * 2.4 + t) * 24 * k, p.y - (40 + a * 70) * k, (2 + i) * (1 - a * .5)), `rgba(255,255,255,${(1 - a).toFixed(2)})`, 1.6); }
    return;
  }
  const panic = state === 'panic';
  const f = Math.floor((t * (panic ? 19 : kind === 'teyze' ? 8 : 11) + seed * 7) % N + N) % N;
  put(g, shadowS(), p.x, p.y, 0, panic ? .85 : 1, 1);
  const hop = panic ? Math.max(0, Math.sin(clamp(st / .35, 0, 1) * Math.PI)) * 18 : 0;
  put(g, frameS(kind, panic, f), p.x, p.y - hop, 0, dir, 1);
  const top = p.y - hop + bobOf(f / N, panic);
  if (kind === 'simitci' || kind === 'waiter') {
    const key = kind === 'simitci' ? 'tray' : 'tea';
    if (!panic) put(g, item(key), p.x + dir * (key === 'tray' ? 5 : 20), top - (key === 'tray' ? 87 : 64), Math.sin(t * 5 + seed) * .04);
    else if (st < 1.1) { // tepsi havaya uçar, içindekiler saçılır
      const x = p.x - dir * st * 70, y = p.y - 92 - st * 190 + st * st * 190;
      put(g, item(key), x, y, -dir * st * 7);
      for (let i = 0; i < 4; i++) {
        const sx = x + (i - 1.5) * st * 70, sy = y - Math.sin(i * 2) * st * 40 + st * st * 60;
        if (key === 'tray') { S(g, oval(sx, sy, 6, 5, st * 9 + i), LN, 6); S(g, oval(sx, sy, 6, 5, st * 9 + i), '#e09a48', 3.6); }
        else { F(g, oval(sx, sy, 3, 4.6, st * 8 + i), '#d8602a'); S(g, oval(sx, sy, 3, 4.6, st * 8 + i), LN, 1.2); }
      }
    }
  }
  if (panic && st < 1.4 && (kind === 'student' || kind === 'businessman')) {
    const key = kind === 'businessman' ? 'phone' : 'phones';
    put(g, item(key), p.x - dir * st * 55, p.y - 80 - st * 170 + st * st * 170, -dir * st * (key === 'phone' ? 11 : 4));
  }
  if (panic) for (let i = 0; i < 3; i++) { const a = (t * 4 + i / 3) % 1; F(g, oval(p.x - dir * (20 + a * 34), p.y - 3 - a * 10 - i * 2, 5 * (1 - a) + 1), `rgba(255,232,214,${(.8 * (1 - a)).toFixed(2)})`); }
}

export function bakePeople() {
  Object.keys(ITEMS).forEach(item); shadowS();
  for (const k of PEOPLE) { foamS(k); for (let f = 0; f < N; f++) { frameS(k, false, f); frameS(k, true, f); } }
}

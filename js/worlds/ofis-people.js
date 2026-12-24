// Ofis insanları: stajyer, İK, bilişimci, müdür, pilates toplu arkadaş, temizlikçi abla, ofis kedisi.
import { PAL, sprite, put, rr, oval, poly, blob, cel, limb, clamp, hash } from '../gfx.js';
import {  } from '../drinks.js';

const TAU = Math.PI * 2, LN = '#452560', N = 8;
const F = (g, p, c) => { g.fillStyle = c; g.fill(p); };
const S = (g, p, c = LN, w = 1.6) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
const R = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; if (r) g.fill(rr(x, y, w, h, r)); else g.fillRect(x, y, w, h); };
const L = (g, pts, c = LN, w = 1.6) => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); S(g, p, c, w); };
const C = (g, p, fill, shade, light, lw = 2.6, d = 5) => cel(g, p, { fill, shade, light, lw, d, line: LN });

export const PEOPLE = ['intern', 'ik', 'it', 'manager', 'yoga', 'temizlik', 'kedi'];
const LOOK = {
  intern: { top: '#f8f0ff', topD: '#c4b0d8', legs: '#4a6ab0', shoe: '#f2e4dc', hair: '#8a4a28' },
  ik: { top: '#ff7f96', topD: '#c84a78', legs: '#4a3a70', shoe: '#c8305e', hair: '#3a1c3c' },
  it: { top: '#46506e', topD: '#2e3452', legs: '#6a6488', shoe: '#2e2444', hair: '#c8682a' },
  manager: { top: '#5a78c0', topD: '#3c5494', legs: '#3c3c6c', shoe: '#6a3a2a', hair: '#6a5a6c' },
  yoga: { top: '#4fc8a8', topD: '#2c9484', legs: '#8a5ab0', shoe: '#ffc94a', hair: '#e8a838' },
  temizlik: { top: '#59b4e0', topD: '#3884b4', legs: '#54548a', shoe: '#e8e0f4', hair: '#5a2b1c' }
};
const bobOf = (ph, panic) => -Math.abs(Math.sin(ph * TAU)) * (panic ? 6 : 2.6);
const dark = c => { const n = parseInt(c.slice(1), 16); return `rgb(${(n >> 16) * .74 | 0},${((n >> 8) & 255) * .7 | 0},${(n & 255) * .8 | 0})`; };
function cups(g, x, y, n) { // bardak kulesi
  for (let i = 0; i < n; i++) {
    const cx = x + (i % 2) * 12 - 6 + Math.sin(i * 1.7) * 1.5, cy = y - Math.floor(i / 2) * 11;
    C(g, poly([[cx - 5.5, cy - 10], [cx + 5.5, cy - 10], [cx + 4, cy + 1], [cx - 4, cy + 1]]), ['#fff6e8', '#d8a878', '#e8fbff', '#fff6e8'][i % 4], '#b8a0c8', null, 1.4, 2);
    R(g, cx - 4.8, cy - 6, 9.6, 3.4, ['#3f8f70', '#ff8f7e', '#8f9ae0'][i % 3]); R(g, cx - 6.4, cy - 11.6, 12.8, 2.4, '#fff', 1);
  }
}

function head(g, kind, x, y, panic, ph) {
  const c = LOOK[kind], calm = kind === 'temizlik' || (kind === 'ik');
  if (kind === 'ik') C(g, oval(x - 12, y - 9, 8), c.hair, null, null, 2);
  if (kind === 'temizlik') C(g, blob([[x - 16, y - 2], [x - 4, y - 17], [x + 12, y - 11], [x + 9, y + 3], [x - 4, y + 13], [x - 13, y + 10]], .7), '#ffc94a', '#d8902a', '#fff0a0');
  C(g, oval(x, y, 13, 13.5), PAL.skin, PAL.skinD, '#ffdcbc');
  C(g, oval(x - 6, y + 2, 3.6, 4.4), PAL.skin, PAL.skinD, null, 1.6, 2);
  const hair = pts => C(g, blob(pts.map(([a, b]) => [x + a, y + b]), .6), c.hair, null, null, 2.2);
  if (kind === 'intern') hair([[-14, 0], [-14, -11], [-2, -18], [8, -13], [15, -15], [12, -6], [2, -9], [-8, -5], [-9, 5]]);
  if (kind === 'ik') hair([[-13, -2], [-10, -14], [4, -16], [14, -8], [13, -3], [4, -10], [-7, -6], [-9, 4]]);
  if (kind === 'it') hair([[-15, 6], [-16, -10], [-4, -17], [11, -14], [14, -7], [2, -8], [-7, -4], [-8, 9]]);
  if (kind === 'manager') { hair([[-13, 1], [-13, -7], [-7, -9], [-8, 4]]); L(g, [[x - 6, y - 13], [x + 4, y - 14]], c.hair, 1.8); F(g, oval(x + 1, y - 9, 5, 2), 'rgba(255,255,255,.55)'); }
  if (kind === 'yoga') { hair([[-13, 1], [-13, -11], [0, -16], [13, -9], [5, -9], [-6, -7], [-9, 4]]); R(g, x - 13, y - 9, 26, 4, '#ff5f8e', 2); }
  if (kind === 'temizlik') { C(g, blob([[x - 14, y - 3], [x - 9, y - 15], [x + 6, y - 15], [x + 14, y - 6], [x + 2, y - 9], [x - 8, y - 5]], .7), '#ffc94a', '#d8902a', '#fff0a0'); [[-6, -11], [3, -12]].forEach(([a, b]) => F(g, oval(x + a, y + b, 1.5), '#fff')); }
  const ex = x + 6, ey = y - 2;
  if (kind === 'ik') { // hiç değişmeyen gülümseme
    [ex - 3.5, ex + 4].forEach(a => L(g, [[a - 2.6, ey + .6], [a, ey - 2], [a + 2.6, ey + .6]], LN, 1.6));
    const m = blob([[x + 1, y + 4], [x + 13, y + 3], [x + 10, y + 10], [x + 5, y + 10.5]], .6); C(g, m, '#fff', null, null, 1.5); L(g, [[x + 2.5, y + 6.5], [x + 11.5, y + 6]], '#c8b0d0', .9);
    F(g, oval(x, y + 3, 2.8, 1.8), 'rgba(240,80,120,.55)');
  } else if (panic && !calm) {
    [[ex - 4, 4.4], [ex + 4.6, 3.8]].forEach(([a, r]) => { F(g, oval(a, ey, r), '#fff'); S(g, oval(a, ey, r), LN, 1.3); F(g, oval(a + .6, ey + .6, 1.5), LN); });
    C(g, oval(x + 7, y + 7, 4, 4.6 + Math.sin(ph * TAU * 2)), '#7a2448', null, null, 1.6); R(g, x + 4.5, y + 3.6, 5, 2, '#fff');
    F(g, blob([[x - 13, y - 14], [x - 10, y - 9], [x - 13, y - 6], [x - 16, y - 9]], .9), '#a8e8ff');
  } else {
    [ex - 3, ex + 4].forEach(a => { F(g, oval(a, ey, 1.8, 2.4), LN); F(g, oval(a - .5, ey - .8, .7), '#fff'); });
    if (kind === 'temizlik') { L(g, [[ex - 6, ey - (panic ? 7 : 4.6)], [ex, ey - (panic ? 3.6 : 4.4)]], LN, 1.6); L(g, [[ex + 2, ey - (panic ? 3.6 : 4.4)], [ex + 8, ey - (panic ? 7 : 4.6)]], LN, 1.6); L(g, [[x + 4, y + 7], [x + 11, y + 7]], LN, 1.5); }
    else if (kind === 'manager') C(g, oval(x + 8, y + 7, 3.4, 2.6 + Math.abs(Math.sin(ph * TAU * 2)) * 2), '#7a2448', null, null, 1.3);
    else L(g, [[x + 3, y + 6], [x + 7, y + 7.6], [x + 11, y + 5.4]], LN, 1.5);
    if (kind === 'intern') { F(g, oval(ex - 3, ey + 4.4, 3, 1.4), 'rgba(120,70,160,.55)'); F(g, oval(ex + 4, ey + 4.4, 3, 1.4), 'rgba(120,70,160,.55)'); }
  }
  C(g, oval(x + 12.6, y + 1.6, 3.4, 3), PAL.skin, PAL.skinD, null, 1.5, 1.5);
  if (kind === 'it') { [ex - 3, ex + 4.6].forEach(a => S(g, oval(a, ey, 4.4), LN, 1.4)); L(g, [[ex - .2, ey - 1], [ex + 1.4, ey - 1]]); C(g, blob([[x - 4, y + 7], [x + 8, y + 9], [x + 12, y + 5], [x + 9, y + 15], [x + 1, y + 15]], .7), c.hair, null, null, 1.6); }
  if (kind === 'manager') { const a = new Path2D(); a.arc(x - 5, y - 1, 12, Math.PI * 1.05, Math.PI * 1.9); S(g, a, '#2e2444', 3); C(g, rr(x - 10, y - 3, 8, 11, 4), '#2e2444', null, '#7a6a9a', 1.6, 2); L(g, [[x - 6, y + 6], [x + 4, y + 11]], '#2e2444', 2); F(g, oval(x + 5, y + 11.4, 2.4), '#3ed67a'); }
}
function person(g, kind, ph, panic) {
  const c = LOOK[kind], bob = bobOf(ph, panic), lean = panic ? .24 : .05, amp = panic ? .95 : .48;
  const hy = -31 + bob, sx = Math.sin(lean) * 24, sy = hy - Math.cos(lean) * 24, sane = kind === 'temizlik';
  const leg = (o, back) => {
    const a = Math.sin((ph + o) * TAU), lift = Math.max(0, Math.cos((ph + o) * TAU));
    const fx = a * 29 * amp, fy = Math.min(-3, hy + 29 - lift * (panic ? 17 : 7)), kx = fx / 2 + 3 + lift * (panic ? 9 : 4), ky = (hy + fy) / 2;
    limb(g, [[0, hy], [kx, ky], [fx, fy]], 8.4, back ? dark(c.legs) : c.legs, LN, 2.2, false);
    C(g, blob([[fx - 5, fy - 4], [fx + 4, fy - 4], [fx + 10, fy + 1], [fx + 8, fy + 3], [fx - 5, fy + 3]], .5), c.shoe, null, null, 2);
  };
  const arm = (o, back) => {
    const a = Math.sin((ph + o) * TAU);
    let ex, ey, x, y;
    if (panic && !sane) { const w = back ? -.85 + a * .5 : -2.75 - a * .45; ex = sx + Math.cos(w) * 12; ey = sy + 3 + Math.sin(w) * 12; x = ex + Math.cos(w + (back ? -.5 : .55)) * 13; y = ey + Math.sin(w + (back ? -.5 : .55)) * 13; }
    else { ex = sx + a * 7; ey = sy + 15; x = ex + a * 6 + 3; y = ey + 10 - Math.abs(a) * 2; }
    if (kind === 'intern' && !panic) { ex = sx + 9; ey = sy + 15; x = sx + (back ? 17 : 21); y = sy + 14; }
    if (kind === 'yoga' && !panic && !back) { ex = sx - 3; ey = sy + 14; x = sx - 14; y = sy + 12; }
    if (kind === 'it' && !panic && !back) { ex = sx + 10; ey = sy + 14; x = sx + 18; y = sy + 6; }
    if (kind === 'manager' && !panic && !back) { ex = sx + 13; ey = sy + 7 + a * 3; x = sx + 20 + a * 4; y = sy - 4 - a * 5; }
    if (kind === 'ik' && !back) { ex = sx + 10; ey = sy + 13; x = sx + 16; y = sy + 6; }
    if (sane) { ex = sx + (back ? 3 : 10); ey = sy + (back ? 15 : 8); x = sx + (back ? 13 : 17); y = sy + (back ? 8 : -3); if (panic) { x -= 4; y -= 6; } }
    limb(g, [[sx, sy + 3], [ex, ey], [x, y]], 6.6, back ? dark(c.top) : c.top, LN, 2.2, false);
    C(g, oval(x, y, 4.2), PAL.skin, PAL.skinD, null, 1.8, 1.5);
    return [x, y];
  };
  if (kind === 'yoga' && !panic) { const by = bob * 2; C(g, oval(sx - 24, sy + 14 + by, 17), '#ff6fae', '#c83c84', '#ffc4e0'); L(g, [[sx - 39, sy + 10 + by], [sx - 24, sy + 16 + by], [sx - 9, sy + 9 + by]], '#c83c84', 1.4); }
  arm(.5 + .5, true); leg(.5, true); leg(0, false);
  const torso = kind === 'ik'
    ? blob([[sx - 10, sy], [sx + 9, sy], [13, hy + 8], [-13, hy + 8]], .4)
    : blob([[sx - 11, sy + 1], [sx + 2, sy - 4], [sx + 11, sy + 3], [10, hy - 6], [9, hy + 4], [-10, hy + 3]], .5);
  C(g, torso, c.top, c.topD, '#fff4e8', 2.6, 6);
  g.save(); g.clip(torso);
  if (kind === 'intern') { L(g, [[sx - 3, sy - 3], [sx + 4, sy + 17], [sx + 9, sy - 2]], '#3f8f70', 1.8); C(g, rr(sx - 1, sy + 16, 11, 10, 2), '#ffc94a', null, null, 1.3); }
  if (kind === 'ik') { F(g, poly([[sx - 2, sy - 3], [sx + 10, sy - 2], [sx + 4, sy + 12]]), '#fff4e8'); C(g, oval(sx - 4, sy + 10, 3.4), '#ffc94a', null, null, 1.2); }
  if (kind === 'it') { R(g, -14, hy - 4, 30, 4, '#8a86b0'); C(g, rr(sx - 7, sy + 7, 14, 11, 2), '#8ff0d8', null, null, 1.3); L(g, [[sx - 4, sy + 11], [sx + 1, sy + 13], [sx - 4, sy + 15]], '#2e3452', 1.2); }
  if (kind === 'manager') { F(g, poly([[sx - 3, sy - 3], [sx + 11, sy - 2], [sx + 4, sy + 14]]), '#f4ece4'); F(g, poly([[sx + 2, sy + 1], [sx + 6, sy + 1], [sx + 7, sy + 16], [sx + 4, sy + 20], [sx + 1, sy + 15]]), '#e8305a'); R(g, -14, hy, 30, 3, '#2e2444'); }
  if (kind === 'yoga') { R(g, -14, hy - 9, 30, 3, '#fff'); R(g, -14, hy - 4, 30, 3, '#ffc94a'); }
  if (kind === 'temizlik') { R(g, sx - 6, sy + 10, 22, 34, '#fff4e8'); R(g, -3, hy - 5, 10, 8, '#c4e4f4', 2); }
  g.restore(); S(g, torso, LN, 2.6);
  L(g, [[sx - 9, sy + 3], [-9, hy - 3]], '#ffe8c8', 1.6);
  if (kind === 'it') { [0, 1, 2].forEach(i => { const p = new Path2D(); p.moveTo(sx - 6 + i * 2, sy + 2); p.bezierCurveTo(sx - 26 - i * 5, sy + 4, sx - 20 + i * 8, sy + 38, sx + 8 + i * 4, sy + 20 + i * 4); S(g, p, LN, 4.4); S(g, p, ['#2f9bff', '#ffc94a', '#e8305a'][i], 2.2); }); }
  head(g, kind, sx + Math.sin(lean) * 8 + 1, sy - 15, panic, ph);
  if (sane) { // paspas
    const x0 = sx + 30 + (panic ? -10 : 0), y0 = sy - 18, x1 = panic ? sx - 2 : sx + 6 + Math.sin(ph * TAU) * 3, y1 = panic ? sy + 16 : -5;
    const a = panic ? [sx - 4, sy + 14] : [x0 - 17, y0 + 4], b = panic ? [sx + 34, sy - 24] : [sx + 30 + Math.sin(ph * TAU) * 5, -6];
    limb(g, [a, b], 3.4, '#d9a060', LN, 1.8);
    const head_ = blob([[b[0] - 11, b[1] - 3], [b[0] + 2, b[1] - 8], [b[0] + 12, b[1] + 1], [b[0] + 7, b[1] + 7], [b[0] + 1, b[1] + 3], [b[0] - 5, b[1] + 8]], .7); C(g, head_, '#fff0d8', '#c8a8c8', null, 1.8, 3);
  }
  const hand = arm(0, false);
  if (!panic && kind === 'intern') { C(g, rr(sx + 6, sy + 14, 30, 5, 2), '#c8a070', null, null, 1.6, 2); cups(g, sx + 22, sy + 13, 8); }
  if (!panic && kind === 'it') { C(g, rr(hand[0] - 6, hand[1] - 7, 24, 15, 3), '#4c4474', null, '#8a86b0', 1.8, 2); R(g, hand[0] - 3, hand[1] - 4, 18, 9, '#8ff0f0'); }
  if (!panic && kind === 'ik') { C(g, rr(hand[0] - 5, hand[1] - 13, 19, 23, 2), '#fff6e8', '#cdbbe8', null, 1.8, 2); [-8, -3, 2].forEach(d => L(g, [[hand[0] - 1, hand[1] + d], [hand[0] + 10, hand[1] + d]], '#8a6ab0', 1)); C(g, rr(hand[0], hand[1] - 16, 9, 5, 1.5), '#ffc94a', null, null, 1.2); }
}

/* ---------- Ofis kedisi ---------- */
function cat(g, ph, panic) {
  const bob = bobOf(ph * 2, panic) * .6, c = '#f0a050', d = '#c06c38', y = -18 + bob - (panic ? 7 : 0);
  limb(g, panic ? [[-18, y], [-30, y - 16], [-24, y - 34]] : [[-18, y], [-34, y - 6 + Math.sin(ph * TAU) * 4], [-27, y - 25]], panic ? 11 : 6, c, LN, 2.2);
  const leg = (x, o, back) => { const a = Math.sin((ph + o) * TAU), lift = Math.max(0, Math.cos((ph + o) * TAU)); limb(g, [[x, y + 2], [x + a * (panic ? 14 : 7), Math.min(-3, -3 - lift * (panic ? 11 : 5))]], 5.6, back ? d : c, LN, 2); };
  leg(-10, .5, true); leg(12, .75, true);
  const body = blob([[-21, y - 4], [-6, y - (panic ? 19 : 11)], [14, y - 9], [19, y + 4], [2, y + 8], [-18, y + 6]], .7);
  C(g, body, c, d, '#ffd090'); g.save(); g.clip(body); [-13, -5, 3].forEach(x => F(g, poly([[x, y - 22], [x + 4, y - 22], [x, y - 2]]), d)); F(g, oval(8, y + 8, 13, 6), '#ffeed4'); g.restore(); S(g, body, LN, 2.6);
  leg(-13, 0, false); leg(10, .25, false);
  const hx = 19, hy = y - 11;
  C(g, poly([[hx - 10, hy - 3], [hx - 9, hy - 17], [hx - 1, hy - 9]]), c, null, null, 2.2); C(g, poly([[hx + 2, hy - 10], [hx + 11, hy - 16], [hx + 10, hy - 2]]), c, null, null, 2.2);
  C(g, oval(hx, hy, 12, 11), c, d, '#ffd090'); F(g, oval(hx + 6, hy + 4, 7, 5), '#ffeed4');
  [hx, hx + 8].forEach(x => { if (panic) { F(g, oval(x, hy - 3, 4.2), '#fff'); S(g, oval(x, hy - 3, 4.2), LN, 1.2); F(g, oval(x + .4, hy - 3, 1.2), LN); } else L(g, [[x - 2.6, hy - 2], [x, hy - .6], [x + 2.6, hy - 2]], LN, 1.5); });
  F(g, poly([[hx + 6, hy + 1], [hx + 11, hy + 1], [hx + 8.5, hy + 4]]), '#c85874');
  [[2, -1], [3, 3]].forEach(([a, b]) => L(g, [[hx + 9, hy + 4 + a], [hx + 19, hy + 3 + b * 1.6]], LN, .9));
  C(g, poly([[hx - 6, hy + 9], [hx + 3, hy + 11], [hx - 2, hy + 19], [hx - 5, hy + 13]]), '#e8305a', null, null, 1.4); // kravatlı kedi
}

const foamS = kind => sprite('of-pp-foam-' + kind, 110, 130, 55, 110, g => {
  const k = kind === 'kedi' ? .6 : 1; g.scale(k, k);
  const puff = circles => {
    const p = new Path2D(); circles.forEach(([x, y, r]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); });
    S(g, p, LN, 5.2); F(g, p, '#f4fbff'); g.save(); g.clip(p);
    circles.forEach(([x, y, r]) => { F(g, oval(x + r * .3, y + r * .35, r * .75), 'rgba(170,160,230,.28)'); F(g, oval(x - r * .2, y - r * .25, r * .66), 'rgba(255,255,255,.9)'); });
    g.restore();
  };
  L(g, [[-14, 1], [-7, 1]], LN, 7); L(g, [[9, 1], [18, 1]], LN, 7);
  puff([[-22, -10, 11], [23, -9, 10], [-8, -20, 21], [11, -18, 18]]); puff([[-11, -44, 13], [12, -45, 14], [1, -50, 18]]); puff([[0, -73, 17], [-11, -79, 9], [9, -84, 9], [13, -70, 8]]);
  [[-20, -44, -34, -54], [21, -46, 34, -60]].forEach(([a, b, c, d]) => { limb(g, [[a, b], [c, d]], 7, '#eef6ff', LN, 2.4); puff([[c, d, 6]]); });
  if (kind === 'intern') cups(g, 2, -92, 3);
  if (kind === 'ik') C(g, oval(-14, -84, 9), '#3a1c3c', null, null, 2);
  if (kind === 'manager') { const a = new Path2D(); a.arc(1, -76, 17, Math.PI, 0); S(g, a, '#2e2444', 4); C(g, rr(-20, -79, 9, 13, 4), '#2e2444', null, null, 1.6); }
  if (kind === 'it') L(g, [[-20, -30], [0, -40], [24, -26]], '#2f9bff', 3.4);
  if (kind === 'yoga') C(g, oval(-34, -18, 15), '#ff6fae', '#c83c84', '#ffc4e0');
  if (kind === 'temizlik') { limb(g, [[34, -60], [44, -2]], 3.4, '#d9a060', LN, 1.8); C(g, oval(46, -2, 11, 6), '#fff0d8', '#c8a8c8', null, 1.8); }
  if (kind === 'kedi') [[-13, -84], [13, -86]].forEach(([x, y]) => C(g, poly([[x - 7, y + 4], [x + Math.sign(x) * 3, y - 12], [x + 7, y + 3]]), '#f0a050', '#c06c38', null, 2.4));
});
const frameS = (kind, panic, f) => sprite(`of-pp-${kind}-${panic ? 'p' : 'w'}${f}`, 120, 136, 60, 120, g => kind === 'kedi' ? cat(g, f / N, panic) : person(g, kind, f / N, panic));
const shadowS = () => sprite('of-pp-shadow', 60, 16, 30, 8, g => { F(g, oval(0, 0, 26, 6), 'rgba(40,5,80,.26)'); F(g, oval(0, 0, 17, 4), 'rgba(40,5,80,.22)'); });
const flyS = v => sprite('of-pp-fly' + v, 30, 30, 15, 15, g => {
  if (v === 2) { cups(g, 0, 6, 1); return; }
  g.rotate(v ? .4 : -.2); C(g, rr(-8, -10, 16, 20, 1.5), '#fffaf2', '#cdbbe8', null, 1.6, 2); [-5, -1, 3].forEach(y => R(g, -5, y, 10, 1.4, v ? '#e8305a' : '#8a70b8'));
});

/** p = {kind, x, y (ayak), dir, state:'walk'|'panic'|'foamed', st, seed} */
export function drawPerson(g, p, t) {
  const kind = p.kind, dir = p.dir < 0 ? -1 : 1, seed = p.seed || 0, st = p.st || 0, state = p.state || 'walk';
  if (state === 'foamed') {
    put(g, shadowS(), p.x, p.y);
    const j = Math.exp(-st * 3) * Math.sin(st * 22) * .22 + Math.sin(t * 3 + seed) * .025;
    put(g, foamS(kind), p.x, p.y, Math.sin(t * 2.2 + seed) * .035, 1 - j * .7, 1 + j);
    const k = kind === 'kedi' ? .6 : 1, ey = p.y - 74 * k * (1 + j), blink = (t + seed * 3) % 2.3 < .14;
    for (const s of [-1, 1]) {
      const x = p.x + (s * 6 + dir * 3) * k;
      if (blink || kind === 'ik') L(g, [[x - 3.4 * k, ey + 1], [x, ey - 2], [x + 3.4 * k, ey + 1]], LN, 2);
      else { F(g, oval(x, ey, 4.6 * k, 5.2 * k), '#fff'); S(g, oval(x, ey, 4.6 * k, 5.2 * k), LN, 1.6); F(g, oval(x + Math.sin(t * 2 + seed) * 1.6 * k, ey + .6, 2.2 * k), LN); }
    }
    if (kind === 'ik') C(g, blob([[p.x - 8 + dir * 3, ey + 8], [p.x + 8 + dir * 3, ey + 8], [p.x + dir * 3, ey + 16]], .8), '#fff', null, null, 1.5);
    else C(g, oval(p.x + dir * 3 * k, ey + 11 * k, 2.6 * k, 3.2 * k), '#7a2448', null, null, 1.4);
    for (let i = 0; i < 3; i++) { const a = (t * .8 + i / 3 + seed) % 1; S(g, oval(p.x + Math.sin(i * 2.4 + t) * 24 * k, p.y - (40 + a * 70) * k, (2 + i) * (1 - a * .5)), `rgba(255,255,255,${(1 - a).toFixed(2)})`, 1.6); }
    return;
  }
  const panic = state === 'panic';
  const f = Math.floor((t * (panic ? 19 : 11) + seed * 7) % N + N) % N;
  put(g, shadowS(), p.x, p.y, 0, panic ? .85 : 1, 1);
  const hop = panic && kind !== 'temizlik' ? Math.max(0, Math.sin(clamp(st / .35, 0, 1) * Math.PI)) * 18 : 0;
  put(g, frameS(kind, panic, f), p.x, p.y - hop, 0, dir, 1);
  if (panic && kind !== 'kedi' && kind !== 'temizlik') { // kâğıtlar (stajyerde bardaklar) havada
    const intern = kind === 'intern';
    if (st < 1.3) for (let i = 0; i < (intern ? 8 : 5); i++) {
      const a = -1.9 + i * .34 + hash(i + seed) * .3, v = 120 + hash(i * 3 + seed) * 110;
      put(g, flyS(intern ? 2 : i % 2), p.x + Math.cos(a) * v * st - dir * st * 30, p.y - 56 + Math.sin(a) * v * st + 170 * st * st, st * (i % 2 ? 9 : -7) + i, 1, 1, clamp((1.3 - st) * 2.5, 0, 1));
    }
    else for (let i = 0; i < 2; i++) { const a = (t * 1.3 + i / 2 + seed) % 1; put(g, flyS(i), p.x - dir * (10 + a * 34), p.y - 86 + a * 50 + Math.sin(a * 9) * 8, a * 5, .7, .7, 1 - a); }
  }
  if (panic) for (let i = 0; i < 3; i++) { const a = (t * 4 + i / 3) % 1; F(g, oval(p.x - dir * (20 + a * 34), p.y - 3 - a * 10 - i * 2, 5 * (1 - a) + 1), `rgba(235,225,255,${(.8 * (1 - a)).toFixed(2)})`); }
}

export function bakePeople() {
  shadowS(); [0, 1, 2].forEach(flyS);
  for (const k of PEOPLE) for (let f = 0; f < N; f++) frameS(k, false, f); // panik ve köpük kareleri ilk kullanımda pişer
}

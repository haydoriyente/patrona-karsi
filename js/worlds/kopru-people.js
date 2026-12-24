// Köprü yolcuları: kartlı yolcu, ayakta uyuyan, sucu, şarjcı, topuklusu elinde kadın.
import { PAL, sprite, put, rr, oval, poly, blob, cel, limb, label, clamp } from '../gfx.js';
import { TAU, F, S, R, L, mod } from './kopru-kit.js';

const LN = '#452560', N = 8;
const C = (g, p, fill, shade, light, lw = 2.6, d = 5) => cel(g, p, { fill, shade, light, lw, d, line: LN });
export const PEOPLE = ['yolcu', 'uykucu', 'sucu', 'sarjci', 'topuklu'];
const LOOK = {
  yolcu: { top: '#7a86a8', topD: '#56628a', legs: '#46507c', shoe: '#54323a', hair: '#3a2440' },
  uykucu: { top: '#8aa878', topD: '#647f62', legs: '#6a5c80', shoe: '#46305a', hair: '#6a3c28' },
  sucu: { top: '#f0e4d0', topD: '#c4aeb8', legs: '#7a6450', shoe: '#54325a', hair: '#2e1c34' },
  sarjci: { top: '#d87850', topD: '#a8503c', legs: '#4c4c74', shoe: '#e8dcd8', hair: '#4a2a30' },
  topuklu: { top: '#c86890', topD: '#964470', legs: '#eaa888', shoe: '#eaa888', hair: '#5a2c2c' }
};
const bobOf = (ph, panic) => -Math.abs(Math.sin(ph * TAU)) * (panic ? 6 : 2.6);
const DARK = {};
const dark = c => DARK[c] || (DARK[c] = (n => `rgb(${(n >> 16) * .74 | 0},${((n >> 8) & 255) * .7 | 0},${(n & 255) * .8 | 0})`)(parseInt(c.slice(1), 16)));

/* ---------- Ellerden fırlayan eşyalar ---------- */
const ITEMS = {
  card: g => { C(g, rr(-9, -6, 18, 13, 3), '#4ad0ff', '#2890c8', '#c8f4ff', 1.8, 3); R(g, -6, -3, 6, 5, '#ffd86a', 1); },
  bottle: g => { C(g, rr(-4.5, -9, 9, 20, 4), '#bfefff', '#7cc0e8', '#fff', 1.8, 3); R(g, -4.5, -2, 9, 7, '#3c8ad0'); R(g, -2.5, -13, 5, 4, '#2c6ab0', 1); },
  charger: g => { L(g, [[-2, 4], [-7, 12], [2, 15], [6, 8]], LN, 2.6); C(g, rr(-6, -8, 12, 12, 3), '#f4f0fa', '#b8accc', '#fff', 1.8, 3); R(g, -3.5, -12, 2, 4, LN); R(g, 1.5, -12, 2, 4, LN); },
  heel: g => { C(g, blob([[-10, -2], [-1, -6], [10, 1], [9, 5], [-3, 4]], .5), '#e0405c', '#a82850', '#ff90a0', 1.8, 3); L(g, [[-8, 0], [-9, 11]], LN, 3.4); L(g, [[-8, 0], [-9, 11]], '#e0405c', 1.4); }
};
const item = k => sprite('kopru-pp-it-' + k, 34, 40, 17, 18, ITEMS[k]);

function head(g, kind, x, y, panic, ph) {
  const c = LOOK[kind];
  if (kind === 'topuklu') C(g, blob([[x - 15, y - 10], [x - 3, y - 17], [x + 8, y - 12], [x - 6, y + 4], [x - 10, y + 18], [x - 22, y + 10]], .7), c.hair, null, null, 2.2);
  C(g, oval(x, y, 13, 13.5), PAL.skin, PAL.skinD, '#ffdcbc');
  C(g, oval(x - 6, y + 2, 3.6, 4.4), PAL.skin, PAL.skinD, null, 1.6, 2);
  const hair = pts => C(g, blob(pts.map(([a, b]) => [x + a, y + b]), .6), c.hair, null, null, 2.2);
  if (kind === 'yolcu') hair([[-13, 0], [-12, -12], [1, -16], [13, -11], [8, -8], [-6, -7], [-9, 4]]);
  if (kind === 'uykucu') hair([[-15, 3], [-17, -9], [-6, -17], [1, -13], [9, -18], [14, -7], [4, -8], [-8, -5], [-9, 8]]);
  if (kind === 'sucu') { hair([[-13, 0], [-12, -8], [2, -10], [-7, -3], [-9, 5]]); C(g, blob([[x - 14, y - 6], [x - 8, y - 17], [x + 8, y - 17], [x + 14, y - 7]], .5), '#3c8ad0', '#2862a8', '#8ac8f8', 2.2, 3); C(g, rr(x + 6, y - 10, 15, 5, 2.5), '#3c8ad0', null, null, 1.8); }
  if (kind === 'sarjci') { hair([[-13, -2], [-10, -12], [4, -13], [-6, -5], [-9, 4]]); C(g, blob([[x - 13, y - 7], [x - 6, y - 17], [x + 9, y - 15], [x + 13, y - 8]], .5), '#e8b840', '#b8862c', '#ffe490', 2.2, 3); }
  if (kind === 'topuklu') hair([[-13, -2], [-10, -14], [4, -16], [13, -9], [3, -9], [-7, -4]]);
  const ex = x + 6, ey = y - 2, asleep = kind === 'uykucu' && !panic;
  if (panic) {
    [[ex - 4, 4.4], [ex + 4.6, 3.8]].forEach(([a, r]) => { F(g, oval(a, ey, r), '#fff'); S(g, oval(a, ey, r), LN, 1.3); F(g, oval(a + .6, ey + .6, 1.5), LN); });
    C(g, oval(x + 7, y + 7, 4, 4.6 + Math.sin(ph * TAU * 2)), '#7a2448', null, null, 1.6); R(g, x + 4.5, y + 3.6, 5, 2, '#fff');
    F(g, blob([[x - 13, y - 14], [x - 10, y - 9], [x - 13, y - 6], [x - 16, y - 9]], .9), '#a8e8ff');
  } else if (asleep) {
    L(g, [[ex - 6, ey], [ex - 3, ey + 2], [ex, ey]], LN, 1.8); L(g, [[ex + 2, ey], [ex + 5, ey + 2], [ex + 8, ey]], LN, 1.8);
    C(g, oval(x + 8, y + 7, 2.8, 2 + Math.sin(ph * TAU)), '#7a2448', null, null, 1.2);
    F(g, oval(x + 9, y + 11.6, 1.6, 2.6 + Math.sin(ph * TAU)), '#b8ecff');
  } else {
    [ex - 3, ex + 4].forEach(a => { F(g, oval(a, ey, 1.8, 2.4), LN); F(g, oval(a - .5, ey - .8, .7), '#fff'); });
    L(g, [[x + 3, y + 6], [x + 7, y + 7.6], [x + 11, y + 5.4]], LN, 1.5); F(g, oval(x + 2, y + 4, 2.6, 1.6), 'rgba(240,100,120,.45)');
  }
  C(g, oval(x + 12.6, y + 1.6, 3.4, 3), PAL.skin, PAL.skinD, null, 1.5, 1.5);
  if (kind === 'sucu') L(g, [[x + 5, y + 4.6], [x + 9, y + 3], [x + 14, y + 5.4]], c.hair, 3.4);
  if (kind === 'topuklu') { if (!panic) L(g, [[x + 4, y + 6.4], [x + 9, y + 6.4]], '#d83c5c', 2.6); F(g, oval(x - 5, y + 9, 2), '#ffd86a'); }
}
function person(g, kind, ph, panic) {
  const c = LOOK[kind], bob = bobOf(ph, panic), asleep = kind === 'uykucu' && !panic;
  const lean = panic ? .24 : asleep ? .16 : .05, amp = panic ? .95 : asleep ? .2 : .48;
  const hx = 0, hy = -31 + bob, sx = hx + Math.sin(lean) * 24, sy = hy - Math.cos(lean) * 24;
  const bare = kind === 'topuklu';
  const leg = (o, back) => {
    const a = Math.sin((ph + o) * TAU), lift = Math.max(0, Math.cos((ph + o) * TAU));
    const fx = hx + a * 29 * amp + (asleep ? (back ? -5 : 5) : 0), fy = Math.min(-3, hy + 29 - lift * (panic ? 17 : asleep ? 0 : 7));
    limb(g, [[hx, hy], [(hx + fx) / 2 + 3 + lift * (panic ? 9 : asleep ? 0 : 4), (hy + fy) / 2], [fx, fy]], bare ? 6.6 : 8.4, back ? dark(c.legs) : c.legs, LN, 2.2, false);
    C(g, blob([[fx - 5, fy - (bare ? 2 : 4)], [fx + 4, fy - (bare ? 2 : 4)], [fx + (bare ? 8 : 10), fy + 1], [fx + 6, fy + 3], [fx - 5, fy + 3]], .5), c.shoe, null, null, 2);
  };
  const arm = (o, back) => {
    const a = Math.sin((ph + o) * TAU);
    let ex, ey, x, y;
    if (panic) { const w = back ? -.85 + a * .5 : -2.75 - a * .45; ex = sx + Math.cos(w) * 12; ey = sy + 3 + Math.sin(w) * 12; x = ex + Math.cos(w + (back ? -.5 : .55)) * 13; y = ey + Math.sin(w + (back ? -.5 : .55)) * 13; }
    else if (asleep) { ex = sx + (back ? -3 : 2); ey = sy + 16; x = ex + 2 + a * 2; y = ey + 12; }
    else {
      ex = sx + a * 7; ey = sy + 15; x = ex + a * 6 + 3; y = ey + 10 - Math.abs(a) * 2;
      if (!back && kind === 'yolcu') { ex = sx + 13; ey = sy + 9; x = sx + 24; y = sy + 1; }
      if (!back && kind === 'sucu') { ex = sx + 9; ey = sy - 1; x = sx + 17; y = sy - 14; }
      if (!back && kind === 'sarjci') { ex = sx + 12; ey = sy + 11; x = sx + 23; y = sy + 7; }
      if (!back && kind === 'topuklu') { ex = sx + 10; ey = sy + 10; x = sx + 17; y = sy - 1; }
    }
    limb(g, [[sx, sy + 3], [ex, ey], [x, y]], 6.6, back ? dark(c.top) : c.top, LN, 2.2, false);
    C(g, oval(x, y, 4.2), PAL.skin, PAL.skinD, null, 1.8, 1.5);
    return [x, y];
  };
  arm(1, true); leg(.5, true); leg(0, false);
  const torso = bare
    ? blob([[sx - 9, sy + 1], [sx + 2, sy - 3], [sx + 10, sy + 3], [hx + 5, hy - 10], [hx + 14, hy + 9], [hx - 13, hy + 8], [hx - 6, hy - 10]], .35)
    : blob([[sx - 11, sy + 1], [sx + 2, sy - 4], [sx + 11, sy + 3], [hx + 11, hy - 6], [hx + 9, hy + 4], [hx - 10, hy + 3]], .5);
  C(g, torso, c.top, c.topD, '#fff4e8', 2.6, 6);
  g.save(); g.clip(torso);
  if (kind === 'yolcu') { F(g, poly([[sx - 3, sy - 3], [sx + 10, sy - 2], [sx + 4, sy + 13]]), '#f4ece4'); F(g, poly([[sx + 2, sy], [sx + 6, sy], [sx + 7, sy + 13], [sx + 4, sy + 17], [sx + 1, sy + 12]]), '#c8587c'); }
  if (kind === 'uykucu') { R(g, hx - 14, hy - 2, 30, 7, c.topD); L(g, [[sx + 3, sy], [hx + 3, hy + 6]], '#e8e0c8', 1.6); }
  if (kind === 'sucu') { F(g, poly([[sx - 12, sy], [sx - 3, sy - 3], [hx - 2, hy + 8], [hx - 14, hy + 8]]), '#3c8ad0'); F(g, poly([[sx + 12, sy], [sx + 5, sy - 3], [hx + 8, hy + 8], [hx + 16, hy + 8]]), '#3c8ad0'); }
  if (kind === 'sarjci') for (let y = -2; y < 30; y += 9) R(g, sx - 16, sy + y, 34, 3.5, 'rgba(255,230,190,.55)');
  if (bare) R(g, hx - 14, hy - 12, 30, 5, '#ffd86a');
  g.restore(); S(g, torso, LN, 2.6);
  L(g, [[sx - 8, sy + 3], [hx - 7, hy - 6]], '#ffd8a8', 1.6);
  if (kind === 'yolcu') { C(g, rr(sx - 22, sy + 8, 14, 17, 4), '#8a5a48', '#64403a', '#b88068', 2.2, 3); L(g, [[sx - 15, sy + 9], [sx - 1, sy]], '#64403a', 2.6); }
  head(g, kind, sx + Math.sin(lean) * 8 + 1 + (asleep ? 4 : 0), sy - 15 + (asleep ? 3 + Math.sin(ph * TAU) * 2 : 0), panic, ph);
  if (kind === 'sucu') { // omuzda su kolisi
    const bx = sx - 20, by = sy - 8; C(g, rr(bx - 11, by - 4, 24, 19, 4), '#8fd8f4', '#4ea4d8', '#e0f8ff', 2.4, 4); for (let k = 0; k < 4; k++) { R(g, bx - 8 + k * 5.6, by - 9, 4, 6, '#2c6ab0', 1); R(g, bx - 7.4 + k * 5.6, by, 1.4, 12, '#fff'); } L(g, [[bx + 12, by + 8], [sx + 3, sy + 2]], LN, 2.4);
  }
  if (kind === 'sarjci') { // kollarında kablo demeti
    const bx = sx + 8, by = sy + 13; ['#f4f0fa', '#48c0b8', '#e0607c', '#ffd050'].forEach((col, i) => { const p = new Path2D(); p.moveTo(bx + i * 3.4 - 4, by - 4); p.bezierCurveTo(bx + i * 5 - 12, by + 24, bx + i * 5 + 4, by + 26, bx + i * 3.4 + 1, by - 2); S(g, p, LN, 3.6); S(g, p, col, 1.8); }); C(g, rr(bx - 7, by - 9, 20, 7, 3), '#f4f0fa', '#b8accc', null, 1.8, 2);
  }
  const hand = arm(0, false);
  if (!panic && kind === 'yolcu') put(g, item('card'), hand[0] + 5, hand[1] - 3, -.3);
  if (!panic && kind === 'sucu') put(g, item('bottle'), hand[0] + 1, hand[1] - 7, .15);
  if (!panic && kind === 'sarjci') put(g, item('charger'), hand[0] + 3, hand[1] - 3);
  if (!panic && kind === 'topuklu') { put(g, item('heel'), hand[0] + 2, hand[1] + 8, 1.2); put(g, item('heel'), hand[0] + 9, hand[1] + 6, .8); }
}

const foamS = kind => sprite('kopru-pp-foam-' + kind, 110, 130, 55, 110, g => {
  const puff = list => {
    const p = new Path2D(); list.forEach(([x, y, r]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); });
    S(g, p, LN, 5.2); F(g, p, '#f4fbff'); g.save(); g.clip(p);
    list.forEach(([x, y, r]) => { F(g, oval(x + r * .3, y + r * .35, r * .75), 'rgba(170,160,230,.28)'); F(g, oval(x - r * .2, y - r * .25, r * .66), 'rgba(255,255,255,.9)'); });
    g.restore();
    list.forEach(([x, y, r], i) => { if (r >= 12 && i % 2 === 0) { const q = oval(x - r * .4, y + r * .3, 3); S(g, q, '#9cc8ee', 1.2); F(g, oval(x - r * .4 - 1, y + r * .3 - 1, .9), '#fff'); } });
  };
  L(g, [[-14, 1], [-7, 1]], LN, 7); L(g, [[9, 1], [18, 1]], LN, 7);
  puff([[-22, -10, 11], [23, -9, 10], [-8, -20, 21], [11, -18, 18]]); puff([[-11, -44, 13], [12, -45, 14], [1, -50, 18]]); puff([[0, -73, 17], [-11, -79, 9], [9, -84, 9], [13, -70, 8]]);
  [[-20, -44, -34, -54], [21, -46, 34, -60]].forEach(([a, b, c, d]) => { limb(g, [[a, b], [c, d]], 7, '#eef6ff', LN, 2.4); puff([[c, d, 6]]); });
  if (kind === 'yolcu') put(g, item('card'), 37, -66, .4);
  if (kind === 'uykucu') { label(g, 'z', 20, -94, 13, '#fff', 'center', LN, 3); label(g, 'Z', 31, -103, 17, '#fff', 'center', LN, 3.5); }
  if (kind === 'sucu') { put(g, item('bottle'), 0, -96, -.2); C(g, blob([[-15, -80], [-8, -92], [9, -92], [14, -82]], .5), '#3c8ad0', '#2862a8', null, 2.2, 3); }
  if (kind === 'sarjci') { put(g, item('charger'), 34, -70); L(g, [[-10, -60], [0, -40], [14, -56]], '#e0607c', 2.4); }
  if (kind === 'topuklu') { put(g, item('heel'), 8, -93, -.3); put(g, item('heel'), 36, -68, 1); }
});
const frameS = (kind, panic, f) => sprite(`kopru-pp-${kind}-${panic ? 'p' : 'w'}${f}`, 120, 124, 60, 108, g => person(g, kind, f / N, panic));
const shadowS = () => sprite('kopru-pp-shadow', 60, 16, 30, 8, g => { F(g, oval(0, 0, 26, 6), 'rgba(80,30,110,.22)'); F(g, oval(0, 0, 17, 4), 'rgba(80,30,110,.2)'); });

/** p = {kind, x, y (ayak), dir, state:'walk'|'panic'|'foamed', st, seed} */
export function drawPerson(g, p, t) {
  const kind = LOOK[p.kind] ? p.kind : PEOPLE[0], dir = p.dir < 0 ? -1 : 1, seed = p.seed || 0, st = p.st || 0, state = p.state || 'walk';
  if (state === 'foamed') {
    put(g, shadowS(), p.x, p.y);
    const j = Math.exp(-st * 3) * Math.sin(st * 22) * .22 + Math.sin(t * 3 + seed) * .025;
    put(g, foamS(kind), p.x, p.y, Math.sin(t * 2.2 + seed) * .035, 1 - j * .7, 1 + j);
    const ey = p.y - 74 * (1 + j), blink = (t + seed * 3) % 2.3 < .14;
    for (const s of [-1, 1]) {
      const x = p.x + s * 6 + dir * 3;
      if (blink || (kind === 'uykucu' && st > 1.4)) L(g, [[x - 3.4, ey], [x + 3.4, ey]], LN, 2);
      else { F(g, oval(x, ey, 4.6, 5.2), '#fff'); S(g, oval(x, ey, 4.6, 5.2), LN, 1.6); F(g, oval(x + Math.sin(t * 2 + seed) * 1.6, ey + .6, 2.2), LN); }
    }
    C(g, oval(p.x + dir * 3, ey + 11, 2.6, 3.2), '#7a2448', null, null, 1.4);
    return;
  }
  const panic = state === 'panic', asleep = kind === 'uykucu' && !panic;
  const f = Math.floor(mod(t * (panic ? 19 : asleep ? 5 : 11) + seed * 7, N));
  put(g, shadowS(), p.x, p.y, 0, panic ? .85 : 1, 1);
  const hop = panic ? Math.max(0, Math.sin(clamp(st / .35, 0, 1) * Math.PI)) * 18 : 0;
  put(g, frameS(kind, panic, f), p.x, p.y - hop, 0, dir, 1);
  if (asleep) for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; g.globalAlpha = 1 - k; label(g, 'z', p.x + dir * (16 + k * 20), p.y - 84 - k * 30, 9 + k * 9, '#fff', 'center', LN, 3); g.globalAlpha = 1; }
  if (panic && st < 1.3) { // elindeki havaya uçar
    const key = { yolcu: 'card', sucu: 'bottle', sarjci: 'charger', topuklu: 'heel' }[kind];
    if (key) for (let i = 0; i < (kind === 'yolcu' ? 1 : 3); i++) put(g, item(key), p.x - dir * st * (55 + i * 28), p.y - 70 - st * (170 - i * 30) + st * st * 180, -dir * st * (7 + i * 3));
  }
  if (panic) for (let i = 0; i < 3; i++) { const a = (t * 4 + i / 3) % 1; F(g, oval(p.x - dir * (20 + a * 34), p.y - 3 - a * 10 - i * 2, 5 * (1 - a) + 1), `rgba(255,236,220,${(.8 * (1 - a)).toFixed(2)})`); }
}

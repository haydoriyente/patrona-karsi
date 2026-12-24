// Tünel yayaları: uyuyan yolcu, kemancı, güvenlik, turist, balonlu çocuk (kedi sokaktan). Sağa bakarak pişirilir.
import { PAL, sprite, put, rr, oval, poly, blob, cel, limb, label, clamp } from '../gfx.js';
import { drawPerson as streetPerson } from '../street-people.js';
import { TAU, F, S, R, L, mod } from './marmaray-kit.js';

const LN = '#2a1650', N = 8, RIM = '#b8fff4';
const C = (g, p, fill, shade, light, lw = 2.6, d = 5) => cel(g, p, { fill, shade, light, lw, d, line: LN });
export const PEOPLE = ['sleeper', 'violinist', 'guard', 'tourist', 'kid', 'cat'];
const LOOK = {
  sleeper: { top: '#8a7ae0', topD: '#5c4cb0', legs: '#46506c', shoe: '#ece0f0', hair: '#5a3428' },
  violinist: { top: '#d85a78', topD: '#a0345c', legs: '#32305c', shoe: '#6a3830', hair: '#c86a2c' },
  guard: { top: '#3c5ab0', topD: '#283c84', legs: '#27305c', shoe: '#1c1838', hair: '#2b1c30' },
  tourist: { top: '#ffb03c', topD: '#d8742c', legs: '#c8a878', shoe: '#8a5438', hair: '#f0d070' },
  kid: { top: '#3ed67a', topD: '#1c9d63', legs: '#3c6cc0', shoe: '#ff6a5c', hair: '#4a2430' }
};
const bobOf = (ph, panic) => -Math.abs(Math.sin(ph * TAU)) * (panic ? 6 : 2.6);

function head(g, kind, x, y, panic, ph) {
  const c = LOOK[kind];
  if (kind === 'violinist') C(g, blob([[x - 19, y - 4], [x - 6, y - 18], [x + 8, y - 12], [x - 4, y + 4], [x - 12, y + 18], [x - 21, y + 12]], .7), c.hair, '#94441c', null);
  C(g, oval(x, y, 13, 13.5), PAL.skin, PAL.skinD, '#ffdcbc');
  C(g, oval(x - 6, y + 2, 3.6, 4.4), PAL.skin, PAL.skinD, null, 1.6, 2);
  const hair = pts => C(g, blob(pts.map(([a, b]) => [x + a, y + b]), .6), c.hair, null, null, 2.2);
  if (kind === 'sleeper') hair([[-14, 3], [-16, -10], [-7, -17], [-2, -12], [5, -19], [8, -12], [15, -10], [5, -7], [-6, -6], [-9, 6]]);
  if (kind === 'violinist') hair([[-13, -2], [-11, -14], [4, -16], [14, -8], [3, -9], [-8, -6]]);
  if (kind === 'kid') { hair([[-14, 0], [-13, -12], [0, -17], [13, -11], [12, -5], [6, -9], [2, -5], [-2, -9], [-8, -5], [-9, 6]]); }
  if (kind === 'tourist') hair([[-14, 4], [-14, -9], [2, -15], [12, -8], [-6, -7], [-9, 8]]);
  const ex = x + 6, ey = y - 2;
  if (panic) {
    [[ex - 4, 4.4], [ex + 4.6, 3.8]].forEach(([a, r]) => { F(g, oval(a, ey, r), '#fff'); S(g, oval(a, ey, r), LN, 1.3); F(g, oval(a + .6, ey + .6, 1.5), LN); });
    C(g, oval(x + 7, y + 7, 4, 4.6 + Math.sin(ph * TAU * 2)), '#7a2448', null, null, 1.6); R(g, x + 4.5, y + 3.6, 5, 2, '#fff');
    F(g, blob([[x - 13, y - 14], [x - 10, y - 9], [x - 13, y - 6], [x - 16, y - 9]], .9), '#a8e8ff');
  } else if (kind === 'sleeper' || kind === 'violinist') {
    [ex - 3, ex + 5].forEach(a => S(g, new Path2D(`M${a - 3} ${ey} q3 3 6 0`), LN, 1.6));
    if (kind === 'sleeper') { F(g, oval(x + 8, y + 7, 2.6, 2), '#7a2448'); F(g, blob([[x + 9, y + 8], [x + 11, y + 14], [x + 9, y + 16], [x + 8, y + 13]], .8), '#c8f4ff'); }
    else S(g, new Path2D(`M${x + 4} ${y + 6} q4 3 7 0`), LN, 1.5);
  } else {
    [ex - 3, ex + 4].forEach(a => { F(g, oval(a, ey, 1.8, 2.4), LN); F(g, oval(a - .5, ey - .8, .7), '#fff'); });
    S(g, new Path2D(`M${x + 3} ${y + 6} q4 ${kind === 'guard' ? -2 : 3} 8 0`), LN, 1.5);
    F(g, oval(x + 2, y + 4, 2.6, 1.6), 'rgba(240,100,120,.45)');
  }
  C(g, oval(x + 12.6, y + 1.6, 3.4, 3), PAL.skin, PAL.skinD, null, 1.5, 1.5);
  if (kind === 'guard') { L(g, [[x + 4, y + 5], [x + 13, y + 4.6]], c.hair, 3.4); C(g, blob([[x - 15, y - 8], [x - 9, y - 19], [x + 9, y - 19], [x + 15, y - 9]], .5), '#3c5ab0', '#283c84', RIM, 2.2); C(g, rr(x - 2, y - 11, 22, 5, 2), '#1c1838', null, null, 1.6); F(g, oval(x + 3, y - 14, 2.6), '#ffd21e'); }
  if (kind === 'tourist') { C(g, blob([[x - 14, y - 7], [x - 8, y - 18], [x + 8, y - 18], [x + 13, y - 8]], .6), '#f4f0e0', '#c8c0c8', null, 2.2); C(g, oval(x, y - 7.5, 20, 3.6, -.06), '#f4f0e0', '#c8c0c8', null, 2.2, 3); R(g, x - 11, y - 13, 23, 3.4, '#e8544c'); C(g, rr(ex - 8, ey - 4, 9, 7, 3), '#2b1240', null, null, 1.2); C(g, rr(ex + 2, ey - 4, 8, 7, 3), '#2b1240', null, null, 1.2); F(g, oval(ex - 5, ey - 2, 1.4), '#fff'); }
  if (kind === 'sleeper') C(g, blob([[x - 15, y + 7], [x - 4, y + 17], [x + 10, y + 13], [x + 13, y + 18], [x - 2, y + 24], [x - 18, y + 13]], .8), '#3fd8cc', '#1c8c9c', '#b8fff0', 2.2); // boyun yastığı
}

function person(g, kind, ph, panic) {
  const c = LOOK[kind], bob = bobOf(ph, panic), slump = kind === 'sleeper' && !panic;
  const lean = panic ? .24 : slump ? .2 : .04, amp = panic ? .95 : slump ? .3 : kind === 'violinist' ? .28 : .48;
  const short = kind === 'kid' ? .82 : 1;
  const hx = 0, hy = -31 * short + bob, sx = hx + Math.sin(lean) * 24, sy = hy - Math.cos(lean) * 24 * short;
  const leg = (o, back) => {
    const a = Math.sin((ph + o) * TAU), lift = Math.max(0, Math.cos((ph + o) * TAU));
    const fx = hx + a * 29 * amp * short, fy = Math.min(-3, hy + 29 * short - lift * (panic ? 17 : 7));
    limb(g, [[hx, hy], [(hx + fx) / 2 + 3 + lift * (panic ? 9 : 4), (hy + fy) / 2], [fx, fy]], 8.4, c.legs, LN, 2.2, false);
    if (back) limb(g, [[(hx + fx) / 2 + 2, (hy + fy) / 2], [fx, fy - 2]], 5, 'rgba(20,10,60,.3)', LN, 0);
    C(g, blob([[fx - 5, fy - 4], [fx + 4, fy - 4], [fx + 10, fy + 1], [fx + 8, fy + 3], [fx - 5, fy + 3]], .5), c.shoe, null, null, 2);
  };
  const hand = (x, y) => C(g, oval(x, y, 4.2), PAL.skin, PAL.skinD, null, 1.8, 1.5);
  const reach = (ex, ey, x, y, back) => { limb(g, [[sx, sy + 3], [ex, ey], [x, y]], 6.6, back ? c.topD : c.top, LN, 2.2, false); hand(x, y); };
  const swing = (o, back) => {
    const a = Math.sin((ph + o) * TAU);
    if (panic) { const w = back ? -.85 + a * .5 : -2.75 - a * .45, ex = sx + Math.cos(w) * 12, ey = sy + 3 + Math.sin(w) * 12; reach(ex, ey, ex + Math.cos(w + (back ? -.5 : .55)) * 13, ey + Math.sin(w + (back ? -.5 : .55)) * 13, back); }
    else reach(sx + a * 7, sy + 15, sx + a * 13 + 3, sy + 25 - Math.abs(a) * 2, back);
  };
  if (panic || !['violinist', 'tourist'].includes(kind)) swing(1, true); else reach(sx + 14, sy + 10, sx + 20, sy + (kind === 'violinist' ? 1 : 6), true);
  leg(.5, true); leg(0, false);
  const torso = blob([[sx - 11, sy + 1], [sx + 2, sy - 4], [sx + 11, sy + 3], [hx + 10, hy - 6], [hx + 9, hy + 4], [hx - 10, hy + 3]], .5);
  C(g, torso, c.top, c.topD, '#fff4e8', 2.6, 6);
  g.save(); g.clip(torso);
  if (kind === 'sleeper') { L(g, [[sx + 3, sy], [hx + 2, hy + 6]], c.topD, 1.8); R(g, hx - 14, hy - 2, 30, 6, c.topD); }
  if (kind === 'violinist') { F(g, poly([[sx - 2, sy - 3], [sx + 10, sy - 2], [sx + 4, sy + 16]]), '#fff2e4'); [8, 15].forEach(y => F(g, oval(sx + 4, sy + y + 8, 1.6), '#ffd860')); }
  if (kind === 'guard') { C(g, poly([[sx - 9, sy - 2], [sx + 9, sy - 1], [hx + 10, hy - 2], [hx - 11, hy - 2]]), '#c8f43c', '#88b81c', null, 1.6); L(g, [[sx - 12, sy + 11], [sx + 14, sy + 12]], '#f4fbff', 3); R(g, hx - 14, hy - 2, 30, 5, '#1c1838'); R(g, hx + 1, hy - 2, 6, 5, '#ffd21e'); }
  if (kind === 'tourist') { [[-6, 6], [5, 12], [-2, 20], [8, 3]].forEach(([a, b]) => { for (let i = 0; i < 5; i++) F(g, oval(sx + a + Math.cos(i * 1.26) * 2.6, sy + b + Math.sin(i * 1.26) * 2.6, 1.8), '#fff6d8'); F(g, oval(sx + a, sy + b, 1.4), '#e8544c'); }); }
  if (kind === 'kid') { for (let y = sy + 6; y < hy + 6; y += 8) R(g, sx - 18, y, 36, 3, '#eafff0'); }
  g.restore(); S(g, torso, LN, 2.6);
  L(g, [[sx - 9, sy + 3], [hx - 9, hy - 3]], RIM, 1.6);
  if (kind === 'kid') C(g, blob([[sx - 17, sy + 2], [sx - 8, sy], [sx - 6, sy + 17], [sx - 17, sy + 19]], .6), '#ff6a5c', '#c8344c', null, 2.2);
  if (kind === 'tourist') { L(g, [[sx - 2, sy], [sx + 7, sy + 15]], LN, 2); C(g, rr(sx + 1, sy + 13, 14, 10, 2), '#3c3668', null, '#8a7ab0', 1.8, 2); C(g, oval(sx + 9, sy + 18, 3.4), '#9ff4ff', null, null, 1.6); }
  head(g, kind, sx + Math.sin(lean) * 8 + (slump ? 4 : 1), sy - 15 + (slump ? 3 : 0), panic, ph);
  if (panic) { swing(0, false); return; }
  if (kind === 'violinist') { // keman ve yay
    g.save(); g.translate(sx + 13, sy - 2); g.rotate(-.12);
    limb(g, [[8, 0], [24, -1]], 3, '#3c2430', LN, 1.2);
    C(g, blob([[-9, 0], [-7, -7], [0, -5], [4, -2], [9, -6], [13, 0], [9, 6], [4, 3], [0, 6], [-7, 7]], .6), '#d8782c', '#a04c20', '#ffc070', 2, 3);
    L(g, [[-6, 0], [20, -1]], '#ffe8c0', .9); F(g, oval(24, -1, 2.6), '#3c2430'); g.restore();
    const b = Math.sin(ph * TAU) * 8, x = sx + 9 + b * .6, y = sy + 12 + b * .4;
    L(g, [[x - 2, y + 6], [x + 14, y - 26]], LN, 3); L(g, [[x - 2, y + 6], [x + 14, y - 26]], '#f4e0c0', 1.4);
    reach(sx + 1, sy + 16, x, y + 2);
  } else if (kind === 'tourist') { // dev harita
    g.save(); g.translate(sx + 22, sy + 4); g.rotate(-.1 + Math.sin(ph * TAU) * .04);
    const m = poly([[-13, -13], [-3, -10], [8, -14], [18, -10], [17, 14], [7, 10], [-4, 14], [-14, 10]]);
    C(g, m, '#fff6dc', '#d8c8a8', null, 2); g.save(); g.clip(m); S(g, new Path2D('M2 -16 C-4 -4 10 2 3 16'), '#5cc8e8', 5); L(g, [[-12, -4], [2, 2], [16, -6]], '#e8544c', 1.8); L(g, [[-12, 7], [6, 6], [16, 8]], '#3ed67a', 1.8); g.restore(); L(g, [[-3, -10], [-4, 14]], '#b8a890', 1); L(g, [[8, -14], [7, 10]], '#b8a890', 1);
    F(g, oval(8, -4, 2.4), '#e8324c'); g.restore(); hand(sx + 18, sy + 9);
  } else if (kind === 'guard') { // telsiz
    reach(sx + 12, sy + 12, sx + 16, sy - 6); C(g, rr(sx + 13, sy - 19, 8, 15, 2), '#2b2450', null, '#6c5c9c', 1.8, 2); L(g, [[sx + 15, sy - 19], [sx + 14, sy - 28]], LN, 2); F(g, oval(sx + 17, sy - 15, 1.6), '#ff4a5c');
  } else {
    swing(0, false);
    if (kind === 'sleeper') C(g, rr(sx + 2, sy + 22, 9, 12, 2), '#f4f4ff', '#b8b4d8', null, 1.8, 2); // elde kahve
  }
}

const foamS = kind => sprite('mm-pp-foam-' + kind, 110, 130, 55, 110, g => {
  const k = kind === 'kid' ? .82 : 1; g.scale(k, k);
  const puff = circles => {
    const p = new Path2D(); circles.forEach(([x, y, r]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); });
    S(g, p, LN, 5.2); F(g, p, '#f4fbff'); g.save(); g.clip(p);
    circles.forEach(([x, y, r]) => { F(g, oval(x + r * .3, y + r * .35, r * .75), 'rgba(130,160,230,.3)'); F(g, oval(x - r * .2, y - r * .25, r * .66), 'rgba(255,255,255,.9)'); });
    g.restore();
  };
  L(g, [[-14, 1], [-7, 1]], LN, 7); L(g, [[9, 1], [18, 1]], LN, 7);
  puff([[-22, -10, 11], [23, -9, 10], [-8, -20, 21], [11, -18, 18]]);
  puff([[-11, -44, 13], [12, -45, 14], [1, -50, 18]]);
  puff([[0, -73, 17], [-11, -79, 9], [9, -84, 9], [13, -70, 8]]);
  [[-20, -44, -34, -54], [21, -46, 34, -60]].forEach(([a, b, c, d]) => { limb(g, [[a, b], [c, d]], 7, '#eef6ff', LN, 2.4); puff([[c, d, 6]]); });
  if (kind === 'guard') { C(g, blob([[-15, -82], [-9, -94], [11, -94], [15, -83]], .5), '#3c5ab0', '#283c84', null, 2.2); C(g, rr(-2, -86, 22, 5, 2), '#1c1838', null, null, 1.6); }
  if (kind === 'tourist') C(g, oval(1, -86, 21, 4.4, -.1), '#f4f0e0', '#c8c0c8', null, 2.2);
  if (kind === 'violinist') { C(g, blob([[18, -44], [22, -52], [32, -46], [40, -50], [44, -40], [36, -34], [30, -40], [22, -34]], .6), '#d8782c', '#a04c20', null, 2); L(g, [[-40, -68], [-22, -40]], LN, 3); }
  if (kind === 'sleeper') { C(g, blob([[-16, -66], [0, -56], [17, -66], [19, -59], [0, -49], [-19, -59]], .8), '#3fd8cc', '#1c8c9c', null, 2.2); label(g, 'z', 22, -92, 14, '#fff', 'center', LN, 3.4); }
  if (kind === 'kid') C(g, rr(-28, -48, 12, 20, 5), '#ff6a5c', '#c8344c', null, 2.2);
});
const frameS = (kind, panic, f) => sprite(`mm-pp-${kind}-${panic ? 'p' : 'w'}${f}`, 108, 120, 50, 108, g => person(g, kind, f / N, panic));
const shadowS = () => sprite('mm-pp-shadow', 60, 16, 30, 8, g => { F(g, oval(0, 0, 26, 6), 'rgba(8,12,50,.3)'); F(g, oval(0, 0, 17, 4), 'rgba(8,12,50,.28)'); });
const balloonS = () => sprite('mm-pp-balloon', 44, 56, 22, 28, g => {
  C(g, blob([[0, -22], [15, -14], [14, 6], [0, 20], [-14, 6], [-15, -14]], .8), '#ff5aa8', '#c82c80', '#ffb0d4', 2.6, 6);
  C(g, poly([[-4, 24], [0, 18], [4, 24]]), '#ff5aa8', null, null, 2); F(g, oval(-6, -11, 3.4, 5, .5), '#fff');
  [-4, 5].forEach(x => F(g, oval(x, -2, 1.8, 2.4), LN)); S(g, new Path2D('M-5 4 q5 5 11 0'), LN, 1.5);
});

/** p = {kind, x, y (ayak), dir, state:'walk'|'panic'|'foamed', st, seed} */
export function drawPerson(g, p, t) {
  const kind = p.kind;
  if (!LOOK[kind]) { streetPerson(g, p, t); return; }
  const dir = p.dir < 0 ? -1 : 1, seed = p.seed || 0, st = p.st || 0, state = p.state || 'walk';
  // balon: paniklediğinde elden kaçar
  const balloon = (hx, hy, free) => {
    const bx = hx - dir * 10 + Math.sin(t * 2 + seed) * 5 - (free ? dir * st * 30 : 0), by = hy - 78 - (free ? st * 130 : 0);
    if (by < -60) return;
    g.strokeStyle = LN; g.lineWidth = 1.4; g.beginPath(); g.moveTo(free ? bx - 4 : hx, free ? by + 60 : hy); g.quadraticCurveTo(bx + 8, by + 40, bx, by + 24); g.stroke();
    put(g, balloonS(), bx, by, Math.sin(t * 2.6 + seed) * .1);
  };
  if (state === 'foamed') {
    put(g, shadowS(), p.x, p.y);
    const j = Math.exp(-st * 3) * Math.sin(st * 22) * .22 + Math.sin(t * 3 + seed) * .025, k = kind === 'kid' ? .82 : 1;
    put(g, foamS(kind), p.x, p.y, Math.sin(t * 2.2 + seed) * .035, 1 - j * .7, 1 + j);
    const ey = p.y - 74 * k * (1 + j), blink = (t + seed * 3) % 2.3 < .14;
    for (const s of [-1, 1]) {
      const x = p.x + (s * 6 + dir * 3) * k;
      if (blink) L(g, [[x - 3.4, ey], [x + 3.4, ey]], LN, 2);
      else { F(g, oval(x, ey, 4.6 * k, 5.2 * k), '#fff'); S(g, oval(x, ey, 4.6 * k, 5.2 * k), LN, 1.6); F(g, oval(x + Math.sin(t * 2 + seed) * 1.6, ey + .6, 2.2 * k), LN); }
    }
    C(g, oval(p.x + dir * 3 * k, ey + 11 * k, 2.6 * k, 3.2 * k), '#7a2448', null, null, 1.4);
    for (let i = 0; i < 3; i++) { const a = (t * .8 + i / 3 + seed) % 1; S(g, oval(p.x + Math.sin(i * 2.4 + t) * 24, p.y - (40 + a * 70) * k, (2 + i) * (1 - a * .5)), `rgba(255,255,255,${(1 - a).toFixed(2)})`, 1.6); }
    return;
  }
  const panic = state === 'panic';
  const f = Math.floor(mod(t * (panic ? 19 : kind === 'sleeper' ? 6 : 11) + seed * 7, N));
  put(g, shadowS(), p.x, p.y, 0, panic ? .85 : 1, 1);
  const hop = panic ? Math.max(0, Math.sin(clamp(st / .35, 0, 1) * Math.PI)) * 18 : 0, y = p.y - hop;
  if (kind === 'kid') balloon(p.x + dir * 5, y - 24, panic);
  put(g, frameS(kind, panic, f), p.x, y, 0, dir, 1);
  if (!panic && kind === 'sleeper') for (let i = 0; i < 3; i++) { const a = mod(t * .55 + i / 3 + seed, 1); g.globalAlpha = Math.sin(a * Math.PI); label(g, 'z', p.x + dir * (16 + a * 18), y - 80 - a * 30, 9 + a * 9, '#eafcff', 'center', LN, 3); g.globalAlpha = 1; }
  if (!panic && kind === 'violinist') for (let i = 0; i < 2; i++) { const a = mod(t * .6 + i / 2 + seed, 1); g.globalAlpha = Math.sin(a * Math.PI); label(g, i ? '♪' : '♫', p.x - dir * (10 + a * 34) + Math.sin(a * 8) * 6, y - 70 - a * 46, 17, i ? '#9ff4e8' : '#ffd878', 'center', LN, 3.4); g.globalAlpha = 1; }
  if (!panic && kind === 'guard' && mod(t + seed, 3) < 1) label(g, 'kşşt!', p.x + dir * 30, y - 92, 11, '#fff', 'center', LN, 3.4);
  if (panic && st < 1.3 && kind !== 'kid') { // eşyalar fırlar
    const x = p.x - dir * st * 60, q = y - 70 - st * 180 + st * st * 190;
    g.save(); g.translate(x, q); g.rotate(-dir * st * 8);
    if (kind === 'tourist') C(g, rr(-11, -13, 22, 26, 2), '#fff6dc', '#d8c8a8', null, 2);
    else if (kind === 'violinist') C(g, oval(0, 0, 13, 7), '#d8782c', '#a04c20', null, 2);
    else if (kind === 'guard') C(g, rr(-4, -8, 8, 16, 2), '#2b2450', null, null, 1.8);
    else C(g, rr(-5, -7, 10, 14, 2), '#f4f4ff', '#b8b4d8', null, 1.8);
    g.restore();
  }
  if (panic) for (let i = 0; i < 3; i++) { const a = (t * 4 + i / 3) % 1; F(g, oval(p.x - dir * (20 + a * 34), p.y - 3 - a * 10 - i * 2, 5 * (1 - a) + 1), `rgba(200,240,250,${(.8 * (1 - a)).toFixed(2)})`); }
}
export function bakePeople() {
  shadowS(); balloonS();
  for (const k of Object.keys(LOOK)) for (let f = 0; f < N; f++) frameS(k, false, f); // panik ve köpük kareleri gerekince hazırlanır
}

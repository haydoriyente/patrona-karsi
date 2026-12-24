// Kahraman: geç kalmış beyaz yakalı ve cadı süpürgesi gibi bindiği yangın tüpü.
// Tek iskelet: her poz; kalça, eller, ayaklar ve tüpün yerini verir, dizler/dirsekler hesaplanır.
import { PAL, FONT, sprite, put, cel, limb, glow, rr, oval, poly, blob, clamp, lerp, ease, back } from './gfx.js';

const TAU = Math.PI * 2;
const SHIRT = '#fffdf8', SHIRTD = '#cfc3ee', TROU = '#36409a', TROUD = '#252a6e', SHOE = '#a8562a', HAIR = '#3d2038', HAIRL = '#74405c';
const RUN_Y = 43.5;                                   // yerdeki ayak bileği (taban y+48.5)

/** Affedici çarpışma kutusu (sürüş pozunda, merkeze göre) */
export const HERO_HIT = { x: -26, y: -34, w: 54, h: 66 };
/** Kapma: takeK anında duvardaki tüp (h.x+dx, h.y+dy) noktasında olmalı; sonrasında askı boş çizilir */
export const GRAB = { dx: 36, dy: -30, takeK: .3, burstK: .76, dur: .7 };

/* ================= Parçalar (önbellekli) ================= */
const part = (key, w, h, ox, oy, draw) => sprite('hero:' + key, w, h, ox, oy, draw, 1.25);

function eye(g, x, y, rx, ry, px, py, pr = 2.6) {
  cel(g, oval(x, y, rx, ry), { fill: '#fff', lw: 1.5 });
  g.fillStyle = PAL.ink; g.fill(oval(x + px, y + py, pr, pr * 1.15));
  g.fillStyle = '#fff'; g.fill(oval(x + px + .9, y + py - 1.1, .95));
}
const line = (g, d, w = 1.8, c = PAL.ink) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(new Path2D(d)); };

function headSprite(face) {
  return part('head-' + face, 68, 68, 33, 36, g => {
    // yüz
    const skull = blob([[-17, -8], [-6, -18], [10, -17], [19, -7], [19, 6], [15, 15], [5, 20], [-7, 18], [-16, 9]], 1);
    cel(g, skull, { fill: PAL.skin, shade: PAL.skinD, light: '#ffdcb8', lw: 3, d: 4 });
    // hafif sakal gölgesi
    g.save(); g.clip(skull); g.globalAlpha = .2; g.fillStyle = '#8a4a7a'; g.fill(blob([[-6, 12], [3, 9], [20, 7], [18, 17], [6, 23], [-5, 19]], 1)); g.restore();
    // yanak
    g.globalAlpha = .4; g.fillStyle = '#ff5f7e'; g.fill(oval(-1.5, 8.5, 3.6, 2.4)); g.globalAlpha = 1;
    // kulak
    cel(g, oval(-10.5, 3, 4.6, 5.8, -.2), { fill: PAL.skin, shade: PAL.skinD, lw: 2.2, d: 2 });
    line(g, 'M-11.5 .5 q3.5 .5 2 5', 1.3, '#b8603f');

    // saç: dağınık, öne savrulan perçem
    const hair = new Path2D('M-14 9 C-19 7 -23 2 -22 -3 L-27 -4 L-21 -9 C-23 -14 -20 -19 -16 -20 L-20 -26 L-11 -23 C-9 -28 -2 -29 2 -27 L3 -32 L9 -26 C15 -28 22 -23 22 -18 L27 -19 C26 -13 23 -9 18 -7 C17 -10 15 -12 13 -12 C12 -9 9 -7 5 -7 L7 -11 C2 -8 -3 -8 -6 -10 C-5 -7 -6 -4 -7 -3 C-9 -5 -11 -5 -12 -3 C-13 0 -13 5 -14 9 Z');
    cel(g, hair, { fill: HAIR, shade: '#2a1230', light: HAIRL, lw: 2.8, d: 3.5 });
    line(g, 'M-14 -16 q6 -7 14 -6 M2 -21 q8 -3 14 3 M-18 -6 q2 -5 6 -6', 1.6, HAIRL);

    // göz altı morlukları
    if (face !== 'ouch') { g.globalAlpha = .6; line(g, 'M1.5 6.2 q4 2.8 8 .2 M13 6 q2.5 2 5 0', 1.7, '#9a4d9c'); g.globalAlpha = 1; }

    const E = (rx, ry, px, py, pr = 2.6) => { eye(g, 5.5, .5, rx, ry, px, py, pr); eye(g, 15.5, .5, rx * .72, ry * .95, px * .8, py, pr * .9); };
    const brow = d => line(g, d, 3.6, HAIR);
    if (face === 'ouch') {
      line(g, 'M2 -3 l7 3.5 l-7 3.5 M18 -3 l-5.5 3.5 l5.5 3.5', 2.4);
    } else if (face === 'dizzy') {
      for (const [x, s] of [[5.5, 1], [15.5, .78]]) { cel(g, oval(x, .5, 4.6 * s, 5), { fill: '#fff', lw: 1.5 }); line(g, `M${x} .5 q${1.5 * s} -1 ${1.5 * s} .8 q-${s} 2 -${2.8 * s} 0 q-${.5 * s} -3.6 ${2.6 * s} -3.4 q${2.6 * s} .6 ${2 * s} 4`, 1.3); }
    } else if (face === 'yay') {
      line(g, 'M1.5 2 q4 -6 8 0 M12.5 2 q3 -5 6 0', 2.6);
    } else if (face === 'worry') E(4.9, 5.8, .3, .6, 1.7);
    else if (face === 'look') E(4.6, 4.6, 1.2, 2.2);
    else E(4.6, face === 'happy' ? 5 : 4.4, 1.5, .2);

    // kaşlar (kalın)
    if (face === 'worry') brow('M1 -6.5 L9.5 -10.5 M12.5 -10.5 L19 -7');
    else if (face === 'happy' || face === 'yay') brow('M1 -7.5 q4 -3.5 9 -1.5 M12.5 -9 q3.5 -2 7 .5');
    else if (face === 'ouch' || face === 'dizzy') brow('M1 -7 L9.5 -8 M12.5 -8 L19 -6.5');
    else if (face === 'look') brow('M1 -7 q4.5 -2.5 9 -1 M12.5 -8 q3 -2.5 6.5 -.5');
    else brow('M1 -9.5 L9.5 -6.5 M12.5 -6.5 L19 -8.8');       // kararlı

    // burun
    cel(g, new Path2D('M11 3 C15 3 22 6 21.5 9 C21 12 15 11.5 12.5 10 Z'), { fill: PAL.skin, shade: PAL.skinD, lw: 0, d: 2 });
    line(g, 'M14 3.8 C18 4.8 22 7 21.5 9 C21 11.4 17 11.6 14 10.6', 1.8);

    // ağız
    if (face === 'happy' || face === 'yay') {
      cel(g, new Path2D('M2 11 Q10 14 17 11.5 Q15 19.5 9 19 Q4 18 2 11 Z'), { fill: '#7a1c46', lw: 1.8 });
      g.fillStyle = '#fff'; g.fill(new Path2D('M3.5 12 Q10 14.6 15.8 12.4 L15 14.2 Q10 15.8 4.6 14 Z'));
      g.fillStyle = PAL.pink; g.fill(oval(10, 17.2, 3.6, 1.6));
    } else if (face === 'run') {
      cel(g, new Path2D('M5 13 Q11 11.5 15.5 13 Q14 18.5 9.5 18 Q6 17 5 13 Z'), { fill: '#7a1c46', lw: 1.8 });
      g.fillStyle = '#fff'; g.fill(rr(7, 12.8, 7, 2, 1));
    } else if (face === 'focus') {
      cel(g, new Path2D('M4 12.5 Q10 14 16 11 Q14.5 16.5 9.5 16.5 Q5.5 16 4 12.5 Z'), { fill: '#fff', lw: 1.7 });
      line(g, 'M6 14 Q10 15 15 12.8', .9);
    } else if (face === 'worry') line(g, 'M4 15.5 q2.5 -3 5 -.8 q2.5 2.2 6 -.8', 2);
    else if (face === 'ouch') { cel(g, oval(10, 15, 4, 3.6), { fill: '#7a1c46', lw: 1.8 }); g.fillStyle = PAL.pink; g.fill(oval(10, 16.8, 2.4, 1.2)); }
    else if (face === 'dizzy') { line(g, 'M4 14 q3 -2 6 0 t6 0', 1.8); cel(g, rr(9, 14, 5, 5.5, 2.5), { fill: PAL.pink, lw: 1.5 }); }
    else line(g, 'M6 14.5 q4 1.5 8 -.5', 2);
    // ter damlası
    if (face === 'run' || face === 'worry') cel(g, new Path2D('M-6 -13 q4 5 2.5 7 q-2.5 2 -4.5 0 q-1.5 -2 2 -7 Z'), { fill: '#8fe6ff', light: '#fff', lw: 1.3, d: 2 });
  });
}

const torsoSprite = () => part('torso', 44, 48, 22, 36, g => {
  // leğen
  cel(g, blob([[-9, -5], [9, -5], [9.5, 3], [2, 7], [-9, 4]], .8), { fill: TROU, shade: TROUD, lw: 3, d: 3 });
  const body = blob([[-8, -3], [-11.5, -15], [-9, -24], [0, -26.5], [9, -23], [10.5, -13], [8, -3], [0, -2]], .9);
  cel(g, body, { fill: SHIRT, shade: SHIRTD, lw: 3, d: 5 });
  line(g, 'M5 -20 L5.5 -6', 1, '#a89ccc');
  g.fillStyle = '#a89ccc'; for (const y of [-16, -10]) g.fill(oval(6.6, y, 1.1));
  line(g, 'M-7 -9 q4 2 7 0 M-9 -13 l4 1', 1.1, SHIRTD);
  // çanta askısı
  limb(g, [[-8, -22], [1, -13], [9, -5]], 3.2, '#8a4326', PAL.ink, 1.3, false);
  cel(g, rr(-.5, -15.5, 4.6, 4, 1), { fill: PAL.gold, light: PAL.goldL, lw: 1.2 });
  // kemer
  cel(g, rr(-8.8, -5.6, 17.6, 4.6, 2), { fill: '#5b2a22', lw: 1.6 });
  cel(g, rr(3, -5.8, 5, 5, 1), { fill: PAL.gold, light: PAL.goldL, lw: 1.3, d: 2 });
  // yaka
  cel(g, poly([[-3, -26], [4, -22.5], [0, -20]]), { fill: '#fff', lw: 1.6 });
  cel(g, poly([[5, -23], [10, -26], [10.5, -20]]), { fill: '#fff', lw: 1.6 });
});

const bagSprite = () => part('bag', 38, 34, 19, 17, g => {
  cel(g, rr(-13, -10, 25, 21, 6), { fill: PAL.teal, shade: PAL.tealD, light: '#8df5e8', lw: 2.8, d: 5 });
  cel(g, new Path2D('M-13 -5 Q-13 -10 -7 -10 L6 -10 Q12 -10 12 -5 L12 0 Q0 5 -13 0 Z'), { fill: PAL.tealD, light: PAL.teal, lw: 2, d: 3 });
  cel(g, rr(-3, -1, 6, 5, 1.5), { fill: PAL.gold, light: PAL.goldL, lw: 1.4, d: 2 });
  cel(g, oval(-7, 6, 3.4), { fill: PAL.yellow, lw: 1.3 });               // rozet: gülen surat
  line(g, 'M-8.6 6.4 q1.6 1.6 3.2 0', .9);
});

const shoeSprite = far => part('shoe' + far, 30, 20, 10, 10, g => {
  cel(g, new Path2D('M-5 -3 Q-6 5 -3 5 L12 5 Q16 4 14 0 Q11 -2.5 5 -3 L3 -5 L-4 -5 Z'), { fill: far ? '#83401f' : SHOE, shade: far ? '#5c2b18' : '#7c3a1f', light: far ? null : '#dc8b52', lw: 2.6, d: 3 });
  line(g, 'M-4 3 L13.5 3', 1.6, '#3a1830'); line(g, 'M3 -3 l3 1.5 M2 -1 l3 1.5', 1, PAL.cream);
});

// el: bilekten +x yönüne; 0 yumruk, 1 açık
const handSprite = (kind, far) => part('hand' + kind + far, 26, 26, 8, 13, g => {
  const skin = far ? PAL.skinD : PAL.skin, o = { fill: skin, shade: far ? '#cf7357' : PAL.skinD, lw: 2.2, d: 2.5 };
  if (kind === 1) {
    cel(g, new Path2D('M-1 -4 L5 -6 L7 -10 Q10 -10 9.5 -6 L12 -6.5 Q15 -5 11.5 -3 L13.5 -1.5 Q15 1.5 10.5 1.5 L12 3.5 Q11.5 6 7 5 L-1 4 Z'), o);
  } else {
    cel(g, blob([[-1.5, -4], [4, -5.8], [9.5, -3.5], [10, 2], [5.5, 5.5], [-1.5, 4]], .9), o);
    line(g, 'M6.8 -1.5 l3 .3 M6.6 1.6 l3 -.2', 1.1, '#a8503c');
    cel(g, oval(4, -2.6, 3.6, 2.3, .5), { fill: skin, lw: 1.4 });
  }
});

const teaSprite = () => part('tea', 24, 30, 12, 18, g => {
  cel(g, oval(0, 6.5, 9, 2.8), { fill: '#fff', shade: SHIRTD, lw: 1.8, d: 2 });
  line(g, 'M-6 6.8 q6 2.4 12 0', 1.2, PAL.red);
  const glass = new Path2D('M-5.5 -9 C-2 -3 -5.5 0 -4.5 3 Q-4 6 0 6 Q4 6 4.5 3 C5.5 0 2 -3 5.5 -9 Z');
  cel(g, glass, { fill: '#d9f6ff', lw: 1.8 });
  g.save(); g.clip(glass); g.fillStyle = '#d5421c'; g.fillRect(-8, -6, 16, 14); g.fillStyle = '#ff8a2a'; g.fillRect(-8, -6, 16, 2.5); g.restore();
  g.lineWidth = 1.8; g.strokeStyle = PAL.ink; g.stroke(glass);
  line(g, 'M-2.8 -4 q1.5 4 0 7', 1.2, '#fff');
});

const staplerSprite = () => part('stapler', 34, 24, 8, 12, g => {
  cel(g, rr(-3, 1, 23, 5, 2.5), { fill: '#3b3f7a', light: '#7d83c8', lw: 2.2, d: 2 });
  cel(g, new Path2D('M-4 1 Q-4 -7 2 -7 L17 -6 Q23 -5 22 -1 L4 1 Z'), { fill: PAL.blue, shade: PAL.blueD, light: '#9cc2ff', lw: 2.4, d: 3 });
  cel(g, rr(17, -1.5, 4, 3, 1), { fill: '#e8ecff', lw: 1.2 });
});

/* ---- Yangın tüpü: yatay, vana sağda (önde), hortum hunisi solda (arkada) ---- */
const extSprite = wall => part('ext' + wall, 120, 72, 62, 30, g => {
  // alttan kıvrılan hortum
  const hose = new Path2D('M31 2 C39 14 24 22 8 18 C-4 15 -4 26 -14 23 C-22 20 -16 10 -27 12 C-32 13 -36 11 -40 10');
  g.lineWidth = 8; g.strokeStyle = PAL.ink; g.stroke(hose); g.lineWidth = 4; g.strokeStyle = '#453a66'; g.stroke(hose);
  g.lineWidth = 1.2; g.strokeStyle = '#8f84bd'; g.stroke(hose);
  // huni
  cel(g, new Path2D('M-37 6 L-52 2 Q-57 11 -52 20 L-37 14 Z'), { fill: '#3d3360', shade: '#241a44', light: '#7e70ad', lw: 2.8, d: 4 });
  cel(g, oval(-53, 11, 3.6, 9, -.05), { fill: '#1d1238', lw: 2.2 });
  // gövde
  const tank = new Path2D('M-22 -13 L19 -13 Q30 -12 31 -5 L31 5 Q30 12 19 13 L-22 13 Q-36 12 -36 0 Q-36 -12 -22 -13 Z');
  cel(g, tank, { fill: PAL.red, shade: PAL.redD, light: '#ff8d7a', lw: 3.2, d: 7 });
  g.save(); g.clip(tank);
  for (const x of [-27, 22]) { g.fillStyle = '#dfe4ff'; g.fillRect(x, -15, 4.5, 30); g.fillStyle = '#9d9ed0'; g.fillRect(x, 5, 4.5, 10); g.fillStyle = '#7a1040'; g.fillRect(x + 4.5, -15, 1.3, 30); }
  g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(rr(-30, -9.5, 54, 3.2, 1.6)); g.fill(rr(-18, -4.5, 9, 1.6, .8));
  g.restore();
  g.lineWidth = 3.2; g.strokeStyle = PAL.ink; g.stroke(tank);
  // etiket
  g.save(); g.translate(1, 2.5); if (wall) g.rotate(Math.PI / 2);
  const w = wall ? 17 : 29;
  cel(g, rr(-w / 2, -6.5, w, 13, 2.5), { fill: PAL.cream, shade: '#f0c98e', lw: 1.6, d: 2 });
  cel(g, new Path2D(`M${-w / 2 + 6} -5 q5 5 3 8 q-3 3.5 -6 0 q-1.5 -3 1 -5 q1 2 1.5 1.5 q-1 -2 .5 -4.5 Z`), { fill: PAL.orange, lw: 1 });
  if (!wall) { g.fillStyle = PAL.ink; g.fillRect(-3, -3.5, 14, 2.4); g.fillRect(-3, .2, 14, 1.4); g.fillRect(-3, 2.8, 9, 1.4); }
  g.restore();
  // vana, manometre ve ön tutamak
  cel(g, rr(29, -7, 9, 14, 3), { fill: PAL.gold, shade: '#c97a00', light: PAL.goldL, lw: 2.4, d: 3 });
  limb(g, [[34, -5], [32, -14], [30, -18]], 4.5, '#453a66', PAL.ink, 2.2);
  cel(g, rr(21, -21.5, 17, 5.5, 2.7), { fill: '#3d3360', light: '#8f84bd', lw: 2.2, d: 2 });
  cel(g, oval(40, -1, 6), { fill: '#e8ecff', shade: '#9d9ed0', lw: 2, d: 2 });
  cel(g, oval(40, -1, 3.6), { fill: '#fff', lw: .8 });
  line(g, 'M40 -1 l2 -2.4', 1.3, PAL.red);
});

/* ================= Pozlar ================= */
// hip, lean(rad), head[dx,dy,rot] (boyna göre), eller, ayaklar [x,y,açı], tüp [x,y,açı], kravat açısı
const RIDE = () => ({ hip: [-10, 11], lean: .6, head: [6, -15, .02], nh: [28, 7], fh: [31, 6], nf: [2, 40, .45], ff: [11, 39, .3], ext: [-2, 24, 0], tie: 3.28, flap: 1, bag: -.3, face: 'focus', over: 1, hands: 0 });

const spline = (pts, p) => {                          // kapalı Catmull-Rom (koşu döngüsü)
  const n = pts.length; let i = 0; while (i < n - 1 && pts[i + 1][0] <= p) i++;
  const at = j => { const q = pts[(j + n) % n]; return [q[0] + Math.floor(j / n), ...q.slice(1)]; };
  const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), u = (p - b[0]) / (c[0] - b[0]);
  return b.slice(1).map((v, j) => { const k = j + 1; return .5 * (2 * v + (c[k] - a[k]) * u + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * u * u + (3 * v - a[k] - 3 * c[k] + d[k]) * u * u * u); });
};
// ayak yörüngesi: [faz, x, y, açı]; 0–.36 arası basış (dünya ile aynı yöne düz kayar)
const FOOT = [[0, 18, RUN_Y, -.12], [.12, 5, RUN_Y, 0], [.24, -8, RUN_Y, .12], [.36, -21, RUN_Y - 1, .55], [.5, -28, 29, 1.35], [.64, -12, 25, .9], [.77, 8, 31, .15], [.9, 23, 37, -.35]];
const footAt = p => { p = ((p % 1) + 1) % 1; const f = spline(FOOT, p); if (p < .36) f[1] = Math.min(f[1], RUN_Y); return f; };

function runPose(t, speed = 360) {
  const p = (t * clamp(speed / 120, 2.6, 3.6)) % 1;
  const bob = 2.6 * Math.cos((p - .18) * 2 * TAU), sw = Math.cos((p - .05) * TAU);   // sw>0: yakın kol geride
  const nf = footAt(p), ff = footAt(p + .5);
  return {
    hip: [-4, 17 + bob], lean: .25 + .04 * Math.cos((p - .25) * 2 * TAU), head: [4, -17 + .9 * Math.cos((p - .3) * 2 * TAU), .03 * Math.sin(p * 2 * TAU)],
    nh: [-6 - 15 * sw, 18 + bob - (sw < 0 ? 12 : 4) * Math.abs(sw)], fh: [27 + 2 * sw, 4 + bob * .45],
    nf, ff, ext: null, tie: 2.95 + .28 * Math.sin(p * 2 * TAU - 1), flap: .8, bag: .12 * Math.sin(p * 2 * TAU - 2) - .08, bagY: -bob * .7,
    face: 'run', over: 1, hands: 0, tea: 1, p
  };
}

const smooth = u => u * u * (3 - 2 * u);
const mix = (a, b, u) => {
  const o = {};
  for (const key in b) {
    const x = a[key], y = b[key];
    o[key] = Array.isArray(y) && Array.isArray(x) ? y.map((v, i) => lerp(x[i], v, u)) : typeof y === 'number' && typeof x === 'number' ? lerp(x, y, u) : u < .5 ? x : y;
  }
  return o;
};
// kapma: koş → fren/çök → sıçra uzan → çek al → bacağı savur → otur → patla → sür
const EXT_WALL = [GRAB.dx, GRAB.dy, -Math.PI / 2];
const GKEYS = [
  [0, null],                                            // koşu pozu
  [.14, { hip: [-8, 24], lean: -.02, head: [3, -16, -.1], nh: [-20, 12], fh: [-2, 16], nf: [14, RUN_Y, -.2], ff: [-18, RUN_Y, .2], ext: EXT_WALL, tie: .9, flap: .5, bag: .35, face: 'focus', over: 0, hands: 0 }],
  [.3, { hip: [1, 8], lean: .1, head: [-2, -16, -.22], nh: [33, -16], fh: [35, -36], nf: [-1, 37, .7], ff: [-18, 36, 1], ext: EXT_WALL, tie: 1.9, flap: .7, bag: -.2, face: 'happy', over: 0, hands: 0 }],
  [.46, { hip: [-6, 17], lean: -.1, head: [3, -17, -.08], nh: [17, 0], fh: [28, -5], nf: [11, RUN_Y, -.1], ff: [-17, RUN_Y, .2], ext: [20, 5, -.62], tie: 1.2, flap: .5, bag: .3, face: 'happy', over: 0, hands: 0 }],
  [.6, { hip: [-8, 10], lean: .08, head: [5, -17, -.05], nh: [22, 8], fh: [27, 6], nf: [-31, 8, 1.7], ff: [-3, RUN_Y, 0], ext: [-1, 27, -.06], tie: 2.2, flap: .9, bag: -.4, face: 'focus', over: 0, hands: 0 }],
  [.69, { hip: [-10, 12], lean: .36, head: [6, -15, 0], nh: [27, 11], fh: [31, 10], nf: [26, 22, -.3], ff: [3, RUN_Y, 0], ext: [-2, 27, 0], tie: 1.9, flap: .8, bag: -.1, face: 'focus', over: 1, hands: 0 }],
  [.77, { hip: [-10, 19], lean: .75, head: [6, -14, .14], nh: [28, 15], fh: [31, 14], nf: [14, RUN_Y, -.1], ff: [-6, RUN_Y, .1], ext: [-2, 31, .04], tie: 1.4, flap: .6, bag: .2, face: 'focus', over: 1, hands: 0 }],
  [.87, { hip: [-10, 3], lean: .28, head: [2, -18, -.24], nh: [27, -1], fh: [30, -2], nf: [-17, 33, 1.2], ff: [-6, 37, 1], ext: [-3, 19, -.3], tie: 1.8, flap: 1.2, bag: .5, face: 'happy', over: 1, hands: 0 }],
  [1, RIDE()]
];
function grabPose(k, ride, run) {
  GKEYS[0][1] = { ...run, ext: EXT_WALL, hands: 0 };
  GKEYS[GKEYS.length - 1][1] = ride;
  let i = 0; while (i < GKEYS.length - 2 && k > GKEYS[i + 1][0]) i++;
  const [ka, a] = GKEYS[i], [kb, b] = GKEYS[i + 1];
  let u = clamp((k - ka) / (kb - ka), 0, 1);
  u = i === 1 || i === 6 ? ease(u) : i === 0 ? u : smooth(u);       // sıçrama ve patlama sert başlar
  const P = mix(a, b, u);
  if (i === 7) P.ext = b.ext.map((v, j) => lerp(a.ext[j], v, u));
  return P;
}

/** Poz + kök dönüşümü (çizim, huni ve namlu aynı hesabı kullanır) */
function solve(h) {
  const t = h.t || 0, pose = h.pose || 'ride', k = clamp(h.k ?? 0, 0, 1), vy = clamp(h.vy || 0, -500, 500), th = h.thrust || 0;
  const R = { rot: 0, sx: 1, sy: 1, dx: 0, dy: 0 };
  let P;
  const ride = () => {
    const Q = RIDE();
    const bob = Math.sin(t * 5.2), fl = Math.sin(t * 17);
    Q.hip[1] += bob * .7; Q.nh[1] += bob * .3; Q.head[1] += Math.sin(t * 5.2 - 1) * .8;
    Q.nf[0] += Math.sin(t * 7) * 1.2; Q.ff[0] += Math.sin(t * 7 + 2) * 1.2;
    Q.tie += .09 * fl - vy / 1400; Q.bag += .06 * Math.sin(t * 11) + vy / 2000;
    Q.face = h.hurt > 0 ? 'ouch' : vy > 190 && th < .3 ? 'worry' : th > .25 ? 'happy' : 'focus';
    return Q;
  };
  const tilt = () => { R.rot = vy / 500 * .3 - th * .06; R.sx = 1 + .07 * th; R.sy = 1 - .06 * th; R.dy = Math.sin(t * 4) * .8 + th * Math.sin(t * 43) * .6; };

  if (pose === 'run') P = runPose(t, h.speed);
  else if (pose === 'grab') {
    P = grabPose(k, ride(), runPose(t - k * GRAB.dur, h.speed));
    if (k < GRAB.takeK) P.ext = null;                 // o ana dek tüp duvarda çizilir
    if (k > .87) { const w = smooth((k - .87) / .13), keep = { ...R }; tilt(); R.rot = lerp(keep.rot, R.rot, w); R.sx = lerp(1, R.sx, w); R.sy = lerp(1, R.sy, w); R.dy *= w; }
    // germe-ezme
    const bump = (c, w) => Math.max(0, 1 - Math.abs(k - c) / w);
    const s = .16 * bump(.29, .13) - .14 * bump(.14, .1) - .16 * bump(.77, .07) + .18 * bump(.86, .09);
    R.sy *= 1 + s; R.sx *= 1 - s * .7;
  } else if (pose === 'fall') {
    const q = ride(); q.face = 'worry';
    if (k < .28) { P = q; R.rot = .12 + .12 * Math.sin(k * 90); R.dy = Math.sin(k * 140) * 2; }
    else {
      const air = { hip: [-2, 14], lean: -.35, head: [1, -17, -.15], nh: [-24, -12], fh: [27, -14], nf: [24, 26, -.5], ff: [6, 38, .2], ext: [20, 30, .9], tie: -1.2, flap: 1.4, bag: .7, face: 'ouch', over: 1, hands: 1 };
      const sit = { hip: [-10, 37], lean: -.2, head: [2, -15.5, .1 * Math.sin(t * 3)], nh: [-26, 45], fh: [8, 33], nf: [24, 42, -1.2], ff: [18, 39, -1], ext: [49, 35, .05], tie: 1.55 + .05 * Math.sin(t * 2), flap: .2, bag: .9, face: 'dizzy', over: 1, hands: 1 };
      if (k < .5) { const u = smooth((k - .28) / .22); P = mix(q, air, u); }
      else P = mix(air, sit, smooth(clamp((k - .55) / .2, 0, 1)));
      if (k < .74) R.rot = lerp(.12, TAU, ease((k - .28) / .46));
      const hit = Math.max(0, 1 - Math.abs(k - .77) / .07); R.sy = 1 - .2 * hit; R.sx = 1 + .18 * hit; R.dy = 9 * hit;
    }
  } else if (pose === 'hurt') {
    const u = h.k !== undefined ? k : clamp(t / .4, 0, 1);
    P = ride(); P.face = 'ouch'; P.nh = [6, -30 + 4 * Math.sin(u * 20)]; P.hands = 1; P.nf = [22, 26, -.5]; P.ff = [-18, 30, 1]; P.tie = 4.3; P.head[2] = -.25;
    R.rot = -TAU * back(u) ; R.dx = -7 * Math.sin(u * Math.PI); R.sx = R.sy = 1 + .08 * Math.sin(u * Math.PI);
  } else if (pose === 'win') {
    const b = Math.sin(t * 6), c = Math.sin(t * 3);
    P = { hip: [-4 + c * 2, -1 + b * 1.6], lean: .04 + c * .05, head: [2, -17, c * .08], nh: [-29, -38 + b * 3], fh: [33, -40 - b * 3], nf: [-19, 17, 0], ff: [14, 17, -.05], ext: [-2, 35, -.03], tie: 0, flap: 1, bag: .1 * b, face: 'yay', over: 1, hands: 1, band: 1 };
    R.rot = c * .05; R.dy = Math.sin(t * 6 - 1);
  } else {                                            // ride ve idle
    P = ride();
    if (pose === 'idle') {
      const c = t % 4.5, w = c > 2.8 ? smooth(Math.min(1, (c - 2.8) / .3, (4.5 - c) / .3)) : 0;
      P.lean = lerp(.42, .36, w); P.hip[0] += 1; P.tie = lerp(1.9 + .08 * Math.sin(t * 3), 1.9, w); P.flap = .4; P.bag *= .4;
      P.face = w > .4 ? 'look' : 'happy'; P.nh = [lerp(P.nh[0], 24, w), lerp(P.nh[1], -13, w)]; P.head[2] += .14 * w; P.watch = w;
      R.dy = Math.sin(t * 2.4) * 3; R.rot = Math.sin(t * 2.4 - 1) * .035;
    } else {
      tilt();
      if (h.shoot > 0) { const s = h.shoot; P.nh = [34 - 7 * s * s, -1 - 2 * s]; P.staple = 1; P.head[0] -= 1.5 * s; P.lean -= .08 * s; }
    }
  }
  return { P, R, t, pose, k };
}

const toWorld = (h, R, x, y) => {
  x *= R.sx; y *= R.sy; const c = Math.cos(R.rot), s = Math.sin(R.rot);
  return { x: h.x + R.dx + x * c - y * s, y: h.y + R.dy + x * s + y * c };
};
const extPoint = (e, x, y) => [e[0] + x * Math.cos(e[2]) - y * Math.sin(e[2]), e[1] + x * Math.sin(e[2]) + y * Math.cos(e[2])];

/** Köpüğün çıktığı huni ağzı (dünya koordinatı) ve fışkırma yönü */
export function nozzle(h) {
  const { P, R } = solve(h), e = P.ext || RIDE().ext, p = extPoint(e, -54, 11);
  return { ...toWorld(h, R, p[0], p[1]), ang: e[2] + R.rot + Math.PI - .12 };
}
/** Zımbanın namlu ucu */
export function muzzle(h) {
  const { P, R } = solve({ ...h, shoot: h.shoot > 0 ? h.shoot : .01 });
  return toWorld(h, R, P.nh[0] + 27, P.nh[1] - 3);
}

/* ================= Çizim ================= */
function ik(a, b, l1, l2, dir) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01;
  const m = clamp((l1 * l1 - l2 * l2 + d * d) / (2 * d), 0, l1 * Math.max(1, d / (l1 + l2)));
  const n = d >= l1 + l2 ? 0 : Math.sqrt(Math.max(0, l1 * l1 - m * m)) * dir;
  return [a[0] + dx / d * m + dy / d * n, a[1] + dy / d * m - dx / d * n];
}

function leg(g, hip, foot, far) {
  const ankle = [foot[0], foot[1]], knee = ik(hip, ankle, 17, 17.5, 1);
  limb(g, [hip, knee, ankle], far ? 8.6 : 9.6, far ? TROUD : TROU, PAL.ink, 2.8, false);
  if (!far) limb(g, [[hip[0] - 1, hip[1] - 1.5], [knee[0] - 1.2, knee[1] - 1.8]], 2.2, '#5864c4', PAL.ink, 0);
  put(g, shoeSprite(far ? 1 : 0), ankle[0], ankle[1], foot[2]);
}

function arm(g, sh, hand, far, open, extra) {
  // el hedefi bilek + avuç; dirsek geriye/aşağı bükülür
  const dx = hand[0] - sh[0], dy = hand[1] - sh[1], d = Math.hypot(dx, dy) || 1;
  const reach = Math.max(2, d - 4), tgt = [sh[0] + dx / d * reach, sh[1] + dy / d * reach];
  const el = ik(sh, tgt, 14.5, 14.5, -1);
  const ang = Math.atan2(tgt[1] - el[1], tgt[0] - el[0]), up = Math.atan2(el[1] - sh[1], el[0] - sh[0]);
  const mid = [lerp(sh[0], el[0], .22), lerp(sh[1], el[1], .22)], cloth = far ? SHIRTD : '#efeaff';
  // omuzda kontur yok: kol gövdeyle kaynaşır
  limb(g, [mid, el], far ? 6.6 : 7.4, cloth, PAL.ink, 2.3, false);
  limb(g, [sh, [lerp(sh[0], el[0], .6), lerp(sh[1], el[1], .6)]], far ? 6.6 : 7.4, cloth, PAL.ink, 0);
  if (!far) limb(g, [[sh[0], sh[1] + 3.4], [el[0], el[1] + 2.8]], 1.5, '#a99ad8', PAL.ink, 0);
  limb(g, [el, tgt], far ? 5.2 : 6, far ? PAL.skinD : PAL.skin, PAL.ink, 2.4, false);
  // kıvrılmış kol ağzı
  g.save(); g.translate(el[0], el[1]); g.rotate(up);
  cel(g, rr(-3.6, far ? -4.6 : -5.2, 4.8, far ? 9.2 : 10.4, 1.8), { fill: far ? '#b6a8e0' : '#e9e2fb', shade: far ? '#9789c8' : '#bbaee6', lw: 1.7, d: 2 });
  g.restore();
  if (!far) {   // kol saati
    const wx = tgt[0] - Math.cos(ang) * 2.5, wy = tgt[1] - Math.sin(ang) * 2.5;
    limb(g, [[wx - Math.cos(ang), wy - Math.sin(ang)], [wx + Math.cos(ang), wy + Math.sin(ang)]], 7, PAL.navy, PAL.ink, 1.2, false);
    cel(g, oval(wx, wy, 2.6), { fill: PAL.goldL, lw: 1 });
  }
  if (extra) extra(tgt, ang);
  put(g, handSprite(open ? 1 : 0, far ? 1 : 0), tgt[0], tgt[1], ang);
}

function tie(g, x, y, ang, flap, t) {
  const n = 6, L = 26, a = [], b = [];
  let px = x, py = y;
  for (let i = 0; i <= n; i++) {
    const u = i / n, w = ang + Math.sin(t * 15 - i * 1.25) * .42 * flap * u;
    if (i) { px += Math.cos(w) * L / n; py += Math.sin(w) * L / n; }
    const half = i === n ? 0 : i === n - 1 ? 5.6 : 2.2 + u * 3.2, nx = -Math.sin(w), ny = Math.cos(w);
    a.push([px + nx * half, py + ny * half]); if (i < n) b.unshift([px - nx * half, py - ny * half]);
  }
  const path = poly(a.concat(b));
  cel(g, path, { fill: PAL.red, shade: PAL.redD, light: '#ff8a80', lw: 2.2, d: 2.5 });
  cel(g, oval(x, y, 3.4, 3, ang), { fill: PAL.red, shade: PAL.redD, lw: 1.8, d: 2 });
}

function lanyard(g, neck, lean, sway) {
  const cx = neck[0] + 1 - lean * 9 + sway, cy = neck[1] + 15;
  limb(g, [[neck[0] - 4, neck[1] + 2], [cx - 1, cy - 4]], 1.6, PAL.yellow, PAL.ink, .9, false);
  limb(g, [[neck[0] + 6, neck[1] + 2], [cx + 1, cy - 4]], 1.6, PAL.yellow, PAL.ink, .9, false);
  put(g, part('card', 18, 20, 9, 8, q => {
    cel(q, rr(-5.5, -4, 11, 13, 2), { fill: '#fff', shade: SHIRTD, lw: 1.7, d: 2 });
    q.fillStyle = PAL.blue; q.fillRect(-4.4, -3, 8.8, 3);
    q.fillStyle = PAL.skin; q.fill(oval(-1.6, 3, 2.1)); q.fillStyle = HAIR; q.fill(oval(-1.6, 1.8, 2.3, 1.3));
    q.fillStyle = PAL.ink; q.fillRect(1.4, 2, 2.6, 1); q.fillRect(1.4, 4.4, 2.6, 1); q.fillRect(-3.4, 6.4, 7, 1);
  }), cx, cy, -sway * .08, .76);
}

function hairTail(g, hx, hy, rot, wind, t) {         // rüzgârda savrulan tutamlar
  g.save(); g.translate(hx, hy); g.rotate(rot);
  for (const [y, len, ph] of [[-15, 13, 0], [-7, 11, 2], [1, 8, 4]]) {
    const w = Math.sin(t * 19 + ph) * 2.6 * wind, L = len * (.45 + .65 * wind);
    cel(g, new Path2D(`M-12 ${y - 5} Q${-18 - L * .5} ${y - 4 + w * .3} ${-19 - L} ${y + w} Q${-17 - L * .3} ${y + 3} -12 ${y + 5} Z`), { fill: HAIR, lw: 2.2 });
  }
  g.restore();
}

function figure(g, P, t) {
  const [hx, hy] = P.hip, ca = Math.sin(P.lean), cb = Math.cos(P.lean);
  const up = d => [hx + ca * d, hy - cb * d];
  const neck = up(28), sh = up(21.5);
  const nHip = [hx + 1, hy + 1], fHip = [hx + 3, hy - .5];
  const headX = neck[0] + P.head[0], headY = neck[1] + P.head[1] - 1.5;
  const e = P.ext;

  // arkadaki kol ve bacak
  arm(g, [sh[0] + 4, sh[1] - 1], P.fh, true, P.hands, P.tea ? tgt => put(g, teaSprite(), tgt[0] + 7, tgt[1] - 6, Math.sin(t * 19) * .07) : null);
  if (P.tea) for (let i = 0; i < 2; i++) { const u = (t * 2.2 + i * .5) % 1; g.fillStyle = `rgba(255,250,242,${.8 * (1 - u)})`; g.fill(oval(P.fh[0] + 3 - u * 15, P.fh[1] - 17 - u * 7 + Math.sin(u * 9) * 2, 1.6 + u * 1.8)); }
  leg(g, fHip, P.ff, true);
  if (e && !P.over) leg(g, nHip, P.nf, false);
  if (e) put(g, extSprite(0), e[0], e[1], e[2]);
  // çanta, gövde
  const back_ = up(12);
  put(g, bagSprite(), back_[0] - cb * 13, back_[1] - ca * 13 + (P.bagY || 0), P.bag);
  if (!e || P.over) leg(g, nHip, P.nf, false);
  hairTail(g, headX, headY, P.head[2], P.flap, t);
  put(g, torsoSprite(), hx, hy, P.lean, 1.06, 1.17);
  if (!P.watch) lanyard(g, neck, P.lean, Math.sin(t * 13) * 1.6 * P.flap);
  if (!P.band) tie(g, neck[0] + cb * 5 - ca * 3, neck[1] + ca * 5 + cb * 3, P.tie, P.flap, t);
  put(g, headSprite(P.face), headX, headY, P.head[2], .96);
  if (P.band) {   // kravat alında: zafer
    g.save(); g.translate(headX, headY); g.rotate(P.head[2]);
    tie(g, -17, -10, 2.75, .8, t); tie(g, -17, -10, 2.2, .7, t + .3);
    cel(g, new Path2D('M-18 -13 Q0 -19 19 -12 L18.5 -6.5 Q0 -13 -18 -7 Z'), { fill: PAL.red, shade: PAL.redD, light: '#ff8a80', lw: 2, d: 2 });
    g.restore();
  }
  // öndeki kol
  arm(g, [sh[0] - 7, sh[1] + 2], P.nh, false, P.hands, P.staple ? (tgt, a) => put(g, staplerSprite(), tgt[0] + 6, tgt[1] - 1, a * .2) : null);
}

function stars(g, x, y, t, r = 22) {
  for (let i = 0; i < 3; i++) {
    const a = t * 4.5 + i * TAU / 3, s = part('star', 18, 18, 9, 9, q => cel(q, star(0, 0, 7, 3.2), { fill: PAL.yellow, light: PAL.goldL, lw: 2, d: 2 }));
    put(g, s, x + Math.cos(a) * r, y + Math.sin(a) * r * .32, a, 1 + .2 * Math.sin(a));
  }
}
const star = (x, y, R, r, n = 5) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n - Math.PI / 2, d = i & 1 ? r : R; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }));

const bubble = () => part('bubble', 140, 140, 70, 70, g => {
  const c = g.createRadialGradient(0, 0, 30, 0, 0, 66);
  c.addColorStop(0, 'rgba(20,200,184,0)'); c.addColorStop(.75, 'rgba(60,225,215,.2)'); c.addColorStop(1, 'rgba(170,255,240,.6)');
  g.fillStyle = c; g.fill(oval(0, 0, 66));
  g.lineWidth = 5; g.strokeStyle = PAL.tealD; g.stroke(oval(0, 0, 65.5));
  g.lineWidth = 2.5; g.strokeStyle = '#c9fff6'; g.stroke(oval(0, 0, 63));
  line(g, 'M-50 -18 Q-44 -44 -18 -52', 6, '#fff'); g.fillStyle = '#fff'; g.fill(oval(-53, -4, 3.5));
});

export function drawHero(g, h) {
  const { P, R, t, pose, k } = solve(h);
  g.save();
  g.globalAlpha *= h.alpha ?? 1;
  g.lineJoin = g.lineCap = 'round';
  if (h.hurt > 0 && pose !== 'hurt') g.globalAlpha *= Math.sin(h.hurt * 40) > 0 ? .45 : 1;

  if (pose === 'ride' && h.thrust > .05) { const n = nozzle(h); glow(g, n.x, n.y, 16 + 8 * h.thrust + Math.sin(t * 40) * 3, '#dff4ff', .9 * h.thrust); }

  g.save();
  g.translate(h.x + R.dx, h.y + R.dy); g.rotate(R.rot); g.scale(R.sx, R.sy);
  figure(g, P, t);
  g.restore();

  // koşarken tuttuğu çay havaya fırlar
  if (pose === 'grab' && k < .5) { const u = k * GRAB.dur; put(g, teaSprite(), h.x + 33 - 380 * u, h.y - 2 - 420 * u + 800 * u * u, -u * 14); }
  // ilk köpük patlaması
  if (pose === 'grab' && k > GRAB.burstK) {
    const u = (k - GRAB.burstK) / (1 - GRAB.burstK), n = nozzle(h);
    for (let i = 0; i < 11; i++) {
      const v = clamp(u * 1.5 - i * .045, 0, 1); if (v <= 0 || v >= 1) continue;
      const a = n.ang - .9 * (i % 3 - .7) * .8 - .5 + (i % 4) * .12, d = 8 + ease(v) * (20 + (i * 13) % 38);
      drawFoam(g, { x: n.x + Math.cos(a) * d, y: Math.min(h.y + 44, n.y + Math.sin(a) * d * .8), r: 7 + (i * 7) % 8, k: v });
    }
  }
  // kapma anında parıltı
  if (pose === 'grab') { const u = 1 - Math.abs(k - GRAB.takeK - .02) / .09; if (u > 0) put(g, part('pow', 52, 52, 26, 26, q => cel(q, star(0, 0, 24, 9, 8), { fill: PAL.goldL, light: '#fff', lw: 2.5, d: 3 })), h.x + GRAB.dx + 6, h.y + GRAB.dy - 22, t * 3, .3 + .6 * u, undefined, u); }
  if (pose === 'fall') {
    if (k < .45) { const n = nozzle(h); for (let i = 0; i < 3; i++) { const v = (k * 7 + i / 3) % 1; drawFoam(g, { x: n.x - v * 22, y: n.y + v * v * 16, r: 7 - i, k: v }); } }
    if (k > .76) stars(g, h.x - 8, h.y - 30, t);
  }
  if (pose === 'hurt' || (pose === 'ride' && h.hurt > .35)) stars(g, h.x + 4, h.y - 42, t, 24);

  if (h.shield) {
    const p = Math.sin(t * 6), win = pose === 'run' ? 0 : -2;
    put(g, bubble(), h.x + 2, h.y + win, 0, 1 + .025 * p, 1 - .025 * p);
    for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; g.fillStyle = '#fff'; g.fill(star(h.x + 2 + Math.cos(a) * 62, h.y + win + Math.sin(a) * 62, 4.5, 1.3, 4)); }
  }
  g.restore();
}

/** Turbo: kahramanın arkasına altın hız halesi (drawHero'dan önce çağır) */
export function drawTurbo(g, h) {
  const t = h.t || 0, a = h.alpha ?? 1;
  g.save(); g.globalAlpha *= a;
  glow(g, h.x - 8, h.y + 4, 82 + 6 * Math.sin(t * 20), '#ffc928', .85);
  const comet = part('comet', 180, 16, 170, 8, q => {
    cel(q, new Path2D('M0 -6 Q9 0 0 6 Q-60 3 -168 0 Q-60 -3 0 -6 Z'), { fill: PAL.gold, lw: 0 });
    cel(q, new Path2D('M-2 -2.5 Q5 0 -2 2.5 L-100 0 Z'), { fill: '#fffbe0', lw: 0 });
  });
  for (let i = 0; i < 7; i++) {
    const u = (t * 2.6 + i * .37) % 1, y = -34 + i * 12 + Math.sin(i * 7) * 3;
    put(g, comet, h.x + 10 - u * 90, h.y + y, 0, .45 + (i % 3) * .2, 1, (1 - u) * .95);
  }
  for (let i = 0; i < 6; i++) {
    const u = (t * 1.7 + i / 6) % 1;
    g.fillStyle = i & 1 ? '#fff' : PAL.goldL;
    g.fill(star(h.x + 36 - u * 140, h.y + Math.sin(i * 2.4) * 46, 7 * Math.sin(u * Math.PI) + 1, 1.6, 4));
  }
  g.restore();
}

/** Köpük topağı: şişer ve dağılır */
export function drawFoam(g, p) {
  const k = clamp(p.k || 0, 0, 1); if (k >= 1) return;
  const s = part('foam', 52, 52, 26, 26, q => {
    const C = [[-9, 3, 10], [0, -7, 11.5], [10, 0, 10], [4, 9, 10], [-6, 10, 8], [0, 1, 12]];
    q.fillStyle = '#8f86c9'; for (const [x, y, r] of C) q.fill(oval(x, y, r + 2));
    const body = new Path2D(); for (const [x, y, r] of C) { body.moveTo(x + r, y); body.arc(x, y, r, 0, TAU); }
    q.fillStyle = '#d5d8ff'; q.fill(body);
    q.save(); q.clip(body); q.fillStyle = '#fffaf2'; for (const [x, y, r] of C) q.fill(oval(x - 3, y - 3.5, r * .9)); q.restore();
    q.fillStyle = '#fff'; q.fill(oval(-4, -9, 4, 3)); q.fill(oval(-12, 0, 2));
  });
  const sc = (p.r || 10) / 17 * (.55 + .85 * ease(k));
  put(g, s, p.x, p.y, (p.x * .37 + p.y * .21) % .8, sc, sc, k < .45 ? 1 : 1 - (k - .45) / .55);
}

/** Duvardaki tüp; (x,y) tüpün ortası. empty=true: alınmış, yalnız askı ve tabela kalır */
export function drawExtinguisherOnWall(g, x, y, t, empty = false) {
  g.save(); g.lineJoin = g.lineCap = 'round';
  put(g, part('wallplate', 90, 134, 45, 82, q => {
    cel(q, rr(-27, -40, 54, 84, 9), { fill: PAL.cream, shade: '#e8bd8e', light: '#fff6e0', lw: 3, d: 6 });
    cel(q, rr(-38, -77, 76, 26, 6), { fill: PAL.red, shade: PAL.redD, light: '#ff8a80', lw: 3, d: 4 });
    q.lineWidth = 1.6; q.strokeStyle = '#fff'; q.stroke(rr(-34, -73.5, 68, 19, 4));
    q.font = `11px ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff'; q.fillText('YANGIN TÜPÜ', 0, -63.5, 64);
    q.fillStyle = PAL.red; q.fill(poly([[-7, -49], [7, -49], [0, -42]]));
    for (const [a, b] of [[-32, -73], [32, -73], [-22, -34], [22, -34], [-22, 38], [22, 38]]) cel(q, oval(a, b, 2.2), { fill: '#dfe4ff', lw: 1 });
    // boş askı izi
    q.globalAlpha = .25; q.fillStyle = '#b3743f'; q.fill(rr(-13, -32, 26, 66, 12)); q.globalAlpha = 1;
  }), x, y);
  const bracket = yy => put(g, part('bracket', 50, 16, 25, 8, q => cel(q, rr(-19, -4, 38, 8, 3), { fill: '#6a648f', shade: '#453a66', light: '#b9b4dd', lw: 2.4, d: 3 })), x, y + yy);
  if (empty) { bracket(-14); bracket(24); g.restore(); return; }
  const pulse = .5 + .5 * Math.sin(t * 5);
  glow(g, x, y, 56 + pulse * 8, '#fff08a', .75);
  put(g, extSprite(1), x, y, -Math.PI / 2);
  bracket(24);
  g.fillStyle = '#fff';
  const u = (t * .8) % 1, s = Math.sin(Math.min(1, u * 2) * Math.PI);
  if (s > 0) g.fill(star(x - 7, y + 20 - u * 80, 10 * s, 2 * s, 4));
  g.fill(star(x + 24, y - 24, 4 + 3 * pulse, 1.2, 4)); g.fill(star(x - 25, y + 14, 7 - 3 * pulse, 1.2, 4));
  g.restore();
}

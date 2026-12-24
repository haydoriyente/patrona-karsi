// Kahraman: geç kalmış beyaz yakalı ve cadı süpürgesi gibi bindiği yangın tüpü.
// Tek iskelet: her poz; kalça, eller, ayaklar ve tüpün yerini verir, dizler/dirsekler hesaplanır.
import { PAL, FONT, sprite, put, cel, limb, glow, rr, oval, poly, blob, clamp, lerp, ease, back, hash, zoomed } from './gfx.js';

const TAU = Math.PI * 2;
const SHIRT = '#fffdf8', SHIRTD = '#cfc3ee', TROU = '#36409a', TROUD = '#252a6e', SHOE = '#a8562a', HAIR = '#3d2038', HAIRL = '#74405c';
const RUN_Y = 43.5;                                   // yerdeki ayak bileği (taban y+48.5)

/** Affedici çarpışma kutusu (sürüş pozunda, merkeze göre) */
export const HERO_HIT = { x: -26, y: -34, w: 54, h: 66 };
/** Kapma: takeK anında duvardaki tüp (h.x+dx, h.y+dy) noktasında olmalı; sonrasında askı boş çizilir */
export const GRAB = { dx: 36, dy: -30, takeK: .3, burstK: .76, dur: .7 };

/* ================= Parçalar (önbellekli) ================= */
const part = (key, w, h, ox, oy, draw) => sprite('hero:' + key, w, h, ox, oy, draw, 1.1);
/** Arka kenarda ince parlak ışık: kontur biraz sağa kaydırılıp şeklin içine kırpılır */
function rim(g, path, color, d = 2, w = 1.5) {
  g.save(); g.clip(path); g.translate(d, d * .25); g.lineWidth = w; g.strokeStyle = color; g.stroke(path); g.restore();
}
const stitch = (g, d, c, w = .7) => { g.save(); g.setLineDash([1.6, 1.6]); g.lineWidth = w; g.strokeStyle = c; g.stroke(new Path2D(d)); g.restore(); };

function eye(g, x, y, rx, ry) {
  cel(g, oval(x, y, rx, ry), { fill: '#fff', lw: 1.5 });
  g.save(); g.clip(oval(x, y, rx, ry)); g.fillStyle = '#d9d2f4'; g.fill(oval(x, y - ry, rx * 1.3, ry * .55)); g.restore();
}
// açık gözlü yüzler: göz boyu ve göz bebeği [rx, ry, px, py, pr]
const EYES = { run: [4.6, 4.4, 1.5, .2, 2.6], focus: [4.6, 4.4, 1.5, .2, 2.6], happy: [4.6, 5, 1.5, .2, 2.8], worry: [4.9, 5.8, .3, .6, 1.7], look: [4.6, 4.6, 1.2, 2.2, 2.6] };
function pupils(g, face, look) {
  const E = EYES[face]; if (!E) return;
  const [rx, ry, px, py, pr] = E;
  const dx = look ? clamp(look.x, -1, 1) * 2.1 - .2 : px, dy = look ? clamp(look.y, -1, 1) * 1.9 : py;
  for (const [x, k] of [[5.5, 1], [15.5, .74]]) {
    const a = x + dx * k, b = .5 + dy;
    g.fillStyle = PAL.ink; g.beginPath(); g.ellipse(a, b, pr * (k < 1 ? .88 : 1), pr * 1.15, 0, 0, TAU); g.fill();
    g.fillStyle = '#5b2c6e'; g.beginPath(); g.arc(a, b + pr * .4, pr * .5, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(a + .9, b - 1.1, .95, 0, TAU); g.fill(); g.beginPath(); g.arc(a - .9, b + 1.1, .45, 0, TAU); g.fill();
  }
}
const line = (g, d, w = 1.8, c = PAL.ink) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(new Path2D(d)); };

function headSprite(face) {
  return part('head-' + face, 68, 68, 33, 36, g => {
    // yüz
    const skull = blob([[-17, -8], [-6, -18], [10, -17], [19, -7], [19, 6], [15, 15], [5, 20], [-7, 18], [-16, 9]], 1);
    cel(g, skull, { fill: PAL.skin, shade: PAL.skinD, light: '#ffdcb8', lw: 3, d: 4 });
    rim(g, skull, '#fff1cf', 2.2, 1.6);
    // çene altı ve saç altı gölgesi
    g.save(); g.clip(skull); g.globalAlpha = .28; g.fillStyle = '#9a4d9c'; g.fill(blob([[-20, -12], [2, -13], [20, -10], [20, -7], [2, -8], [-8, -4], [-20, 4]], 1)); g.restore();
    // hafif sakal gölgesi
    g.save(); g.clip(skull); g.globalAlpha = .2; g.fillStyle = '#8a4a7a'; g.fill(blob([[-6, 12], [3, 9], [20, 7], [18, 17], [6, 23], [-5, 19]], 1)); g.restore();
    g.fillStyle = 'rgba(94,44,96,.45)'; for (let i = 0; i < 26; i++) g.fill(oval(-3 + hash(i) * 21, 12.5 + hash(i + 40) * 6.5 - hash(i) * 2, .42));
    // yanak
    g.globalAlpha = .4; g.fillStyle = '#ff5f7e'; g.fill(oval(-1.5, 8.5, 3.6, 2.4)); g.globalAlpha = 1;
    // kulak
    cel(g, oval(-10.5, 3, 4.6, 5.8, -.2), { fill: PAL.skin, shade: PAL.skinD, lw: 2.2, d: 2 });
    line(g, 'M-11.5 .5 q3.5 .5 2 5', 1.3, '#b8603f'); line(g, 'M-8.6 -.5 q3 3 .5 7.5', .9, '#fff1cf');

    // saç: dağınık, öne savrulan perçem
    const hair = new Path2D('M-14 9 C-19 7 -23 2 -22 -3 L-27 -4 L-21 -9 C-23 -14 -20 -19 -16 -20 L-20 -26 L-11 -23 C-9 -28 -2 -29 2 -27 L3 -32 L9 -26 C15 -28 22 -23 22 -18 L27 -19 C26 -13 23 -9 18 -7 C17 -10 15 -12 13 -12 C12 -9 9 -7 5 -7 L7 -11 C2 -8 -3 -8 -6 -10 C-5 -7 -6 -4 -7 -3 C-9 -5 -11 -5 -12 -3 C-13 0 -13 5 -14 9 Z');
    cel(g, hair, { fill: HAIR, shade: '#2a1230', light: HAIRL, lw: 2.8, d: 3.5 });
    rim(g, hair, '#c9678f', 1.7, 1.2);
    line(g, 'M-14 -16 q6 -7 14 -6 M2 -21 q8 -3 14 3 M-18 -6 q2 -5 6 -6', 1.6, HAIRL);
    line(g, 'M-12 -13 q5 -6 12 -5.5 M4 -18 q6 -2 11 2.5 M-16 -1 q1 -4 4 -5 M-6 -23 q5 -2 9 0 M-13 2 q-1 -4 1 -7', .8, '#a8668a');
    line(g, 'M3 -13 q4 -1 7 -4 M-9 -15 q3 -4 8 -4.5 M14 -14 q3 0 5 2', .9, '#1f0b26');
    line(g, 'M9 -25.5 q4 -5 9 -3.5', 1.1);

    // göz altı morlukları
    if (face !== 'ouch') { g.globalAlpha = .6; line(g, 'M1.5 6.2 q4 2.8 8 .2 M13 6 q2.5 2 5 0', 1.7, '#9a4d9c'); g.globalAlpha = 1; }

    const brow = d => line(g, d, 3.6, HAIR);
    if (face === 'ouch') {
      line(g, 'M2 -3 l7 3.5 l-7 3.5 M18 -3 l-5.5 3.5 l5.5 3.5', 2.4);
    } else if (face === 'dizzy') {
      for (const [x, s] of [[5.5, 1], [15.5, .78]]) { cel(g, oval(x, .5, 4.6 * s, 5), { fill: '#fff', lw: 1.5 }); line(g, `M${x} .5 q${1.5 * s} -1 ${1.5 * s} .8 q-${s} 2 -${2.8 * s} 0 q-${.5 * s} -3.6 ${2.6 * s} -3.4 q${2.6 * s} .6 ${2 * s} 4`, 1.3); }
    } else if (face === 'yay') {
      line(g, 'M1.5 2 q4 -6 8 0 M12.5 2 q3 -5 6 0', 2.6);
    } else {
      const [rx, ry] = EYES[face];
      eye(g, 5.5, .5, rx, ry); eye(g, 15.5, .5, rx * .72, ry * .95);
      line(g, `M${5.5 - rx - .4} ${-.6} Q5.5 ${-ry - 2} ${5.5 + rx + .4} ${-.8}`, 1.3);           // göz kapağı
    }

    // kaşlar (kalın)
    if (face === 'worry') brow('M1 -6.5 L9.5 -10.5 M12.5 -10.5 L19 -7');
    else if (face === 'happy' || face === 'yay') brow('M1 -7.5 q4 -3.5 9 -1.5 M12.5 -9 q3.5 -2 7 .5');
    else if (face === 'ouch' || face === 'dizzy') brow('M1 -7 L9.5 -8 M12.5 -8 L19 -6.5');
    else if (face === 'look') brow('M1 -7 q4.5 -2.5 9 -1 M12.5 -8 q3 -2.5 6.5 -.5');
    else brow('M1 -9.5 L9.5 -6.5 M12.5 -6.5 L19 -8.8');       // kararlı

    // burun
    cel(g, new Path2D('M11 3 C15 3 22 6 21.5 9 C21 12 15 11.5 12.5 10 Z'), { fill: PAL.skin, shade: PAL.skinD, lw: 0, d: 2 });
    line(g, 'M14 3.8 C18 4.8 22 7 21.5 9 C21 11.4 17 11.6 14 10.6', 1.8);
    line(g, 'M16.5 10 q1.5 -1.4 3 -.3', 1, '#8a3a50'); g.fillStyle = '#ffe3c6'; g.fill(oval(17.6, 6.6, 1.7, 1, .4));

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
  rim(g, body, '#8fe9ff', 2.4, 1.6);
  g.save(); g.clip(body); g.fillStyle = 'rgba(122,60,190,.26)'; g.fill(oval(2, -28, 11, 5)); g.restore();   // baş gölgesi
  stitch(g, 'M-9.5 -20 Q-7 -12 -6.5 -4 M8 -20 Q9 -13 6.8 -5', '#9f92cc');
  line(g, 'M-8 -6 q3 -3 6 -1 M2 -4.5 q2 -2 4 -1.5 M-10 -17 q3 1 4 4', .9, '#b9abe4');
  cel(g, rr(-7.6, -18, 6, 6.4, 1.2), { fill: SHIRT, shade: SHIRTD, lw: .9, d: 1.5 });
  limb(g, [[-5.6, -21], [-5.6, -16.5]], 1.6, PAL.blue, PAL.ink, .7, false); limb(g, [[-3.4, -20], [-3.4, -16.5]], 1.6, PAL.gold, PAL.ink, .7, false);
  line(g, 'M5 -20 L5.5 -6', 1, '#a89ccc');
  g.fillStyle = '#a89ccc'; for (const y of [-16, -10]) g.fill(oval(6.6, y, 1.1));
  line(g, 'M-7 -9 q4 2 7 0 M-9 -13 l4 1', 1.1, SHIRTD);
  // çanta askısı
  limb(g, [[-8, -22], [1, -13], [9, -5]], 3.2, '#8a4326', PAL.ink, 1.3, false);
  cel(g, rr(-.5, -15.5, 4.6, 4, 1), { fill: PAL.gold, light: PAL.goldL, lw: 1.2 });
  // kemer
  cel(g, rr(-8.8, -5.6, 17.6, 4.6, 2), { fill: '#5b2a22', lw: 1.6 });
  cel(g, rr(3, -5.8, 5, 5, 1), { fill: PAL.gold, light: PAL.goldL, lw: 1.3, d: 2 });
  line(g, 'M4.6 -3.3 h3', .9); g.fillStyle = '#e8b08a'; for (const x of [-6, -3.5, -1]) g.fill(oval(x, -3.3, .55));
  line(g, 'M-6 1 q3 2 7 1 M2 3 l3 -3', .9, '#6470d0');
  // yaka
  cel(g, poly([[-3, -26], [4, -22.5], [0, -20]]), { fill: '#fff', lw: 1.6 });
  cel(g, poly([[5, -23], [10, -26], [10.5, -20]]), { fill: '#fff', lw: 1.6 });
});

const bagSprite = () => part('bag', 38, 34, 19, 17, g => {
  cel(g, rr(-13, -10, 25, 21, 6), { fill: PAL.teal, shade: PAL.tealD, light: '#8df5e8', lw: 2.8, d: 5 });
  cel(g, new Path2D('M-13 -5 Q-13 -10 -7 -10 L6 -10 Q12 -10 12 -5 L12 0 Q0 5 -13 0 Z'), { fill: PAL.tealD, light: PAL.teal, lw: 2, d: 3 });
  cel(g, rr(-3, -1, 6, 5, 1.5), { fill: PAL.gold, light: PAL.goldL, lw: 1.4, d: 2 });
  stitch(g, 'M-10.5 2 v5 q0 2 2 2 h15 q2 0 2 -2 v-5 M-10 -7 h19', '#c8fff6');
  line(g, 'M-11 -1.8 q11 4 21 0', .9); limb(g, [[5, .5], [6.5, 4]], 1.4, PAL.cream, PAL.ink, .6, false);
  rim(g, rr(-13, -10, 25, 21, 6), '#d6fff8', 1.8, 1.3);
  cel(g, oval(-7, 6, 3.4), { fill: PAL.yellow, lw: 1.3 });               // rozet: gülen surat
  line(g, 'M-8.6 6.4 q1.6 1.6 3.2 0', .9);
});

const shoeSprite = far => part('shoe' + far, 30, 20, 10, 10, g => {
  cel(g, new Path2D('M-5 -3 Q-6 5 -3 5 L12 5 Q16 4 14 0 Q11 -2.5 5 -3 L3 -5 L-4 -5 Z'), { fill: far ? '#83401f' : SHOE, shade: far ? '#5c2b18' : '#7c3a1f', light: far ? null : '#dc8b52', lw: 2.6, d: 3 });
  // çizgili çorap ve bağcık
  cel(g, rr(-4.5, -7.5, 8.5, 4, 1.5), { fill: far ? '#d8405f' : PAL.pink, lw: 1.4 }); line(g, 'M-3 -5.6 h5.5', 1, '#fff');
  line(g, 'M-4 3 L13.5 3', 1.6, '#3a1830'); stitch(g, 'M-3.5 1.4 Q3 2.4 8 -.6', '#ffd2a0');
  line(g, 'M3 -3 l3 1.8 M1.8 -1.4 l3.4 1.8 M4.6 -3.4 q2 -3 3 -.6 q1 1.6 -2 1.6', .9, PAL.cream);
  if (!far) { g.fillStyle = '#ffd9ae'; g.fill(oval(11, .2, 1.8, .9, .4)); }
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
    g.fillStyle = '#ffe0c8'; g.fill(oval(5.6, -1.9, 1.3, .8, .5)); line(g, 'M2 3.6 q3 1 6 -.4', .8, '#ffd9bc');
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
  rim(g, tank, '#ffd36e', 2.4, 1.8);
  line(g, 'M-20 -11.5 V11.5', .9, '#9c1238'); line(g, 'M-18.8 -11.5 V11.5', .7, '#ff8d7a');   // kaynak dikişi
  g.fillStyle = '#6b6796'; for (const x of [-24.7, 24.3]) for (const y of [-8, 0, 8]) g.fill(oval(x, y, .8));
  line(g, 'M-31 6 q3 4 9 5 M10 9.5 l6 -1', .9, '#ff9a8f'); line(g, 'M14 -9.5 l4 2.5 l-2 1', .7, '#8a0c33');
  cel(g, rr(29, -7, 9, 14, 3), { fill: PAL.gold, shade: '#c97a00', light: PAL.goldL, lw: 2.4, d: 3 });
  limb(g, [[34, -5], [32, -14], [30, -18]], 4.5, '#453a66', PAL.ink, 2.2);
  cel(g, rr(21, -21.5, 17, 5.5, 2.7), { fill: '#3d3360', light: '#8f84bd', lw: 2.2, d: 2 });
  cel(g, oval(40, -1, 6), { fill: '#e8ecff', shade: '#9d9ed0', lw: 2, d: 2 });
  cel(g, oval(40, -1, 3.6), { fill: '#fff', lw: .8 });
  for (let i = 0; i < 7; i++) { const a = 2.6 + i * .7; line(g, `M${40 + Math.cos(a) * 2.6} ${-1 + Math.sin(a) * 2.6} L${40 + Math.cos(a) * 3.5} ${-1 + Math.sin(a) * 3.5}`, .6); }
  g.lineWidth = 1.2; g.strokeStyle = PAL.green; g.beginPath(); g.arc(40, -1, 2.5, -2, -.9); g.stroke();
  line(g, 'M40 -1 l2 -2.4', 1.1, PAL.red); g.fillStyle = PAL.ink; g.fill(oval(40, -1, .8)); line(g, 'M36 -3.5 q1.5 -2.5 4 -3', 1.1, '#fff');
  // emniyet pimi ve zinciri
  for (let i = 0; i < 5; i++) { const x = 25 - i * 1.6, y = -15 + Math.sin(i / 4 * Math.PI) * 3 + i * .9; g.lineWidth = .9; g.strokeStyle = i & 1 ? '#fff08a' : PAL.ink; g.beginPath(); g.ellipse(x, y, 1.3, .9, i & 1 ? 1.2 : .2, 0, TAU); g.stroke(); }
  g.lineWidth = 2.6; g.strokeStyle = PAL.ink; g.stroke(oval(26, -17, 2.8)); g.lineWidth = 1.2; g.strokeStyle = PAL.goldL; g.stroke(oval(26, -17, 2.8));
  line(g, 'M23 -20.2 h12', .8, '#cfc3ee'); line(g, 'M-50 5 Q-53 11 -50 17 M-42 7.5 v8', .9, '#9a8ad0'); line(g, 'M33 -2 v4 M35.5 -3 v6', .8, '#8a5200');
});

/* ================= Pozlar ================= */
// hip, lean(rad), head[dx,dy,rot] (boyna göre), eller, ayaklar [x,y,açı], tüp [x,y,açı], kravat açısı
const RIDE = () => ({ al: 14.5, hip: [-10, 11], lean: .6, head: [6, -15, .02], nh: [28, 7], fh: [31, 6], nf: [2, 40, .45], ff: [11, 39, .3], ext: [-2, 24, 0], tie: 3.28, flap: 1, bag: -.3, face: 'focus', over: 1, hands: 0 });

const spline = (pts, p) => {                          // kapalı Catmull-Rom (koşu döngüsü)
  const n = pts.length; let i = 0; while (i < n - 1 && pts[i + 1][0] <= p) i++;
  const at = j => { const q = pts[(j + n) % n]; return [q[0] + Math.floor(j / n), ...q.slice(1)]; };
  const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), u = (p - b[0]) / (c[0] - b[0]);
  return b.slice(1).map((v, j) => { const k = j + 1; return .5 * (2 * v + (c[k] - a[k]) * u + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * u * u + (3 * v - a[k] - 3 * c[k] + d[k]) * u * u * u); });
};
// ayak yörüngesi: [faz, x, y, açı]; 0–.36 arası basış (dünya ile aynı yöne düz kayar)
const FOOT = [[0, 18, RUN_Y, -.12], [.12, 5, RUN_Y, 0], [.24, -8, RUN_Y, .12], [.36, -21, RUN_Y - 1, .55], [.5, -28, 29, 1.35], [.64, -12, 25, .9], [.77, 8, 31, .15], [.9, 23, 37, -.35]];
const footAt = p => { p = ((p % 1) + 1) % 1; const f = spline(FOOT, p); if (p < .36) f[1] = Math.min(f[1], RUN_Y); return f; };

const phase = (h, duty, range, speed) => { const d = h.dist ?? (h.t || 0) * (h.speed || speed); return (((d * duty / range) % 1) + 1) % 1; };   // ayak kaymaz
function runPose(t, p) {
  const bob = 2.6 * Math.cos((p - .18) * 2 * TAU), sw = Math.cos((p - .05) * TAU);   // sw>0: yakın kol geride
  const nf = footAt(p), ff = footAt(p + .5);
  return {
    hip: [-4, 17 + bob], lean: .25 + .04 * Math.cos((p - .25) * 2 * TAU), head: [4, -17 + .9 * Math.cos((p - .3) * 2 * TAU), .03 * Math.sin(p * 2 * TAU)],
    nh: [0, 0], swing: sw, al: 12.5, fh: [27 + 2 * sw, 4 + bob * .45],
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
/* ---- hobi atı koşusu: basış 0–.18, ayak dünya hızında geriye kayar ---- */
const GD = .18, GX0 = 16, GX1 = -24, GFR = 12;
const GSWING = [[0, GX1, RUN_Y, .6], [.2, -28, 29, 1.35], [.45, -12, 24, .9], [.7, 9, 27, .15], [.88, 19, 35, -.35]];
function gFoot(p) {
  p = ((p % 1) + 1) % 1;
  if (p < GD) return [lerp(GX0, GX1, p / GD), RUN_Y, lerp(-.15, .6, (p / GD) ** 2)];
  const f = spline(GSWING.concat([[1.0001, GX0, RUN_Y, -.15]]).slice(0, 5), (p - GD) / (1 - GD)), u = (p - GD) / (1 - GD);
  if (u > .88) { const w = (u - .88) / .12; return [lerp(19, GX0, w), lerp(35, RUN_Y, w), lerp(-.35, -.15, w)]; }
  f[1] = Math.min(f[1], RUN_Y); return f;
}
function gallopPose(p) {
  const a = p * TAU, bob = 4 * Math.cos(a - .1), late = Math.cos(a - .9);
  return {
    al: 14.5, ll: 20, hip: [-9, 7 + bob], lean: .36 + .09 * Math.sin(a - .6), head: [6, -15.5 + 1.6 * Math.cos(a - 1.2), .09 * Math.sin(a - 1)],
    nh: [23 + 1.5 * late, -7 + 3 * late], fh: [26 + 1.5 * late, -8 + 3 * late], nf: gFoot(p), ff: gFoot(p + .22),
    ext: [-1, 17 + 3 * late, -.3 + .08 * Math.sin(a - .4)], tie: 3.35 + .34 * Math.sin(a - 1.6), flap: 1.15, bag: .3 * Math.sin(a - 1.8), bagY: -3 * Math.cos(a - 1.3),
    face: 'happy', over: 1, hands: 0
  };
}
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

const SP = { t: -9, v: 0, dv: 0, s: 0, ds: 0 };
function spring(h, vy, th) {
  if (h.t !== undefined && h.t !== SP.t) {
    const dt = h.t - SP.t; SP.t = h.t;
    if (dt < 0 || dt > .1) { SP.v = vy; SP.s = th; SP.dv = SP.ds = 0; }
    else for (let n = Math.ceil(dt / .008), d = dt / n; n > 0; n--) {
      SP.dv += ((vy - SP.v) * 150 - SP.dv * 11) * d; SP.v += SP.dv * d;
      SP.ds += ((th - SP.s) * 320 - SP.ds * 17) * d; SP.s += SP.ds * d;
    }
  }
  const cur = h.t === undefined || h.t === SP.t;
  return { v: cur ? SP.v : vy, lag: cur ? clamp((SP.v - vy) / 300, -1.2, 1.2) : 0, kick: cur ? clamp(SP.ds / 9, -1, 1) : 0 };
}

/** Poz + kök dönüşümü (çizim, huni ve namlu aynı hesabı kullanır) */
function solve(h) {
  const t = h.t || 0, pose = h.pose || 'ride', k = clamp(h.k ?? 0, 0, 1), vy = clamp(h.vy || 0, -500, 500), th = h.thrust || 0;
  const land = clamp(h.land || 0, 0, 1), lift = clamp(h.lift || 0, 0, 1), joy = h.joy || 0;
  const R = { rot: 0, sx: 1, sy: 1, dx: 0, dy: 0 };
  const sp = spring(h, vy, th);
  let P, baked;
  const ride = () => {
    const Q = RIDE();
    const bob = Math.sin(t * 5.2), fl = Math.sin(t * 17), drop = clamp((vy - 200) / 180, 0, 1);
    Q.hip[1] += bob * .7 - 2.2 * sp.lag; Q.nh[1] += bob * .3; Q.head[1] += Math.sin(t * 5.2 - 1) * .8 + 2.6 * sp.lag; Q.head[2] += .09 * sp.lag - .2 * sp.kick;
    Q.lean -= .22 * sp.kick;
    Q.nf[0] += Math.sin(t * 7) * 1.2 - 7 * sp.lag - 5 * sp.kick; Q.ff[0] += Math.sin(t * 7 + 2) * 1.2 - 8 * sp.lag - 6 * sp.kick; Q.nf[1] += 3 * sp.lag; Q.ff[1] += 4 * sp.lag;
    if (drop > 0) {          // hızlı düşüşte bacaklar pedal çevirir
      const a = t * 24; Q.nf = [Q.nf[0] + drop * (6 + 9 * Math.sin(a)), Q.nf[1] - drop * (5 + 5 * Math.cos(a)), Q.nf[2] - drop * .7 * Math.sin(a)];
      Q.ff = [Q.ff[0] - drop * (3 + 9 * Math.sin(a)), Q.ff[1] - drop * (4 - 5 * Math.cos(a)), Q.ff[2] + drop * .7 * Math.sin(a)];
    }
    Q.tie += .1 * fl - sp.v / 800 + .5 * sp.lag; Q.flap += Math.abs(sp.lag) * .6; Q.bag += .06 * Math.sin(t * 11) + sp.v / 1400 + .45 * sp.lag; Q.bagY = 5 * sp.lag;
    Q.face = h.hurt > 0 ? 'ouch' : joy > .7 ? 'yay' : joy > .2 ? 'happy' : vy > 190 && th < .3 ? 'worry' : th > .25 ? 'happy' : 'focus';
    return Q;
  };
  const tilt = () => {
    R.rot = clamp(sp.v / 500 * .4, -.45, .48) - th * .05 - .1 * sp.kick;
    R.sx = 1 + .05 * th + .11 * sp.kick; R.sy = 1 - .04 * th - .1 * sp.kick; R.dx = 4 * sp.kick;
    R.dy = Math.sin(t * 4) * .8 + th * Math.sin(t * 43) * .6;
  };
  const gallop = () => {
    const p = phase(h, GD, GX0 - GX1, 600), i = Math.floor(p * GFR), Q = gallopPose(i / GFR);
    if (joy > .7) Q.face = 'yay'; else if (h.hurt > 0) Q.face = 'ouch';
    Q.frame = i; return Q;
  };

  if (pose === 'run') P = runPose(t, phase(h, .36, 39, 330));
  else if (pose === 'gallop') {
    P = gallop(); baked = land < .02;
    if (!baked) P = mix(ride(), P, smooth(1 - land));       // süzülüşten koşuya yumuşak geçiş
  } else if (pose === 'grab') {
    P = grabPose(k, ride(), runPose(t - k * GRAB.dur, phase({ ...h, t: t - k * GRAB.dur, dist: h.dist === undefined ? undefined : h.dist - k * GRAB.dur * (h.speed || 300) }, .36, 39, 330)));
    if (k < GRAB.takeK) P.ext = null;                 // o ana dek tüp duvarda çizilir
    if (k > .87) { const w = smooth((k - .87) / .13); tilt(); R.rot *= w; R.sx = lerp(1, R.sx, w); R.sy = lerp(1, R.sy, w); R.dx *= w; R.dy *= w; }
    // germe-ezme
    const bump = (c, w) => Math.max(0, 1 - Math.abs(k - c) / w);
    const s = .16 * bump(.29, .13) - .14 * bump(.14, .1) - .16 * bump(.77, .07) + .18 * bump(.86, .09);
    R.sy *= 1 + s; R.sx *= 1 - s * .7;
  } else if (pose === 'fall') {
    const q = ride(); q.face = 'worry';
    if (k < .28) { P = q; R.rot = .12 + .12 * Math.sin(k * 90); R.dy = Math.sin(k * 140) * 2; }
    else {
      const air = { al: 14.5, hip: [-2, 14], lean: -.35, head: [1, -17, -.15], nh: [-24, -12], fh: [27, -14], nf: [24, 26, -.5], ff: [6, 38, .2], ext: [20, 30, .9], tie: -1.2, flap: 1.4, bag: .7, face: 'ouch', over: 1, hands: 1 };
      const sit = { al: 14.5, hip: [-10, 37], lean: -.2, head: [2, -15.5, .1 * Math.sin(t * 3)], nh: [-26, 45], fh: [8, 33], nf: [24, 42, -1.2], ff: [18, 39, -1], ext: [49, 35, .05], tie: 1.55 + .05 * Math.sin(t * 2), flap: .2, bag: .9, face: 'dizzy', over: 1, hands: 1 };
      if (k < .5) { const u = smooth((k - .28) / .22); P = mix(q, air, u); }
      else P = mix(air, sit, smooth(clamp((k - .55) / .2, 0, 1)));
      if (k < .74) R.rot = lerp(.12, TAU, ease((k - .28) / .46));
      const hit = Math.max(0, 1 - Math.abs(k - .77) / .07); R.sy = 1 - .2 * hit; R.sx = 1 + .18 * hit; R.dy = 9 * hit;
    }
  } else if (pose === 'hurt') {
    const u = h.k !== undefined ? k : clamp(t / .4, 0, 1);
    P = ride(); P.face = 'ouch'; P.nh = [6, -30 + 4 * Math.sin(u * 20)]; P.hands = 1; P.nf = [22, 26, -.5]; P.ff = [-18, 30, 1]; P.tie = 4.3; P.head[2] = -.25;
    R.rot = -TAU * back(u); R.dx = -7 * Math.sin(u * Math.PI); R.sx = R.sy = 1 + .08 * Math.sin(u * Math.PI);
  } else if (pose === 'win') {
    const b = Math.sin(t * 6), c = Math.sin(t * 3);
    P = { al: 14.5, hip: [-4 + c * 2, -1 + b * 1.6], lean: .04 + c * .05, head: [2, -17, c * .08], nh: [-29, -38 + b * 3], fh: [33, -40 - b * 3], nf: [-19, 17, 0], ff: [14, 17, -.05], ext: [-2, 35, -.03], tie: 0, flap: 1, bag: .1 * b, face: 'yay', over: 1, hands: 1, band: 1 };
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
      if (lift > 0) {                                 // kalkış: koşu duruşundan süzülüşe
        const w = smooth(lift);
        P = mix(P, gallop(), w * w);
        P.nf = [lerp(P.nf[0], -12, w), lerp(P.nf[1], 29, w), lerp(P.nf[2], 1.1, w)]; P.ff = [lerp(P.ff[0], -3, w), lerp(P.ff[1], 30, w), lerp(P.ff[2], 1, w)];
        R.rot *= 1 - w; R.rot -= .16 * Math.sin(lift * Math.PI);
        P.press = w; P.flap += w;
      }
      if (h.shoot > 0) { const s = h.shoot; P.nh = [34 - 7 * s * s, -1 - 2 * s]; P.staple = 1; P.head[0] -= 1.5 * s; P.lean -= .08 * s; }
    }
  }
  const surf = smooth(clamp(h.surf || 0, 0, 1));
  if (surf > 0 && (pose === 'ride' || pose === 'gallop')) {   // tüpün üstünde sörf
    const sway = Math.sin(t * 3.1), b = Math.sin(t * 6.3);
    P = mix(P, { al: 14.5, ll: 18, hip: [-4 + sway * 3, -3 + b * 1.6], lean: .3 + sway * .08, head: [4, -16, sway * .05], nh: [-31, -15 + sway * 5], fh: [32, -18 - sway * 5], nf: [-19, 13 + b, -.05], ff: [15, 13 + b, .05], ext: [-2, 31 + b, -.04 + sway * .03], tie: 3.3 + .2 * b, flap: 1.3, bag: .25 * b, bagY: -b, face: joy > .7 ? 'yay' : h.hurt > 0 ? 'ouch' : 'happy', over: 1, hands: 1 }, surf);
    if (surf > .5) { P.face = joy > .7 ? 'yay' : h.hurt > 0 ? 'ouch' : 'happy'; P.hands = 1; }
    R.rot = lerp(R.rot, clamp(vy / 500 * .25, -.25, .25) + sway * .03, surf); baked = false;
  }
  // iniş ezmesi ve kalkış germesi (ayak tabanı sabit kalır)
  if (land > 0 || lift > 0) {
    const sq = land * land * .26 - Math.sin(lift * Math.PI) * .2;
    if (land > 0) { P = { ...P, hip: [P.hip[0], P.hip[1] + 6 * land], head: [P.head[0], P.head[1] + 3 * land, P.head[2] + .12 * land], tie: P.tie + 1.1 * land, bag: (P.bag || 0) + .5 * land }; if (pose === 'gallop') P.face = land > .5 ? 'ouch' : P.face; }
    R.sy *= 1 - sq; R.sx *= 1 + sq * .8; R.dy += 46 * sq * .8; baked = false;
  }
  return { P, R, t, pose, k, land, lift, baked, surf };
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

function leg(g, hip, foot, far, len = 17) {
  const ankle = [foot[0], foot[1]], knee = ik(hip, ankle, len, len + .5, 1);
  limb(g, [hip, knee, ankle], far ? 8.6 : 9.6, far ? TROUD : TROU, PAL.ink, 2.8, false);
  if (!far) limb(g, [[hip[0] - 1, hip[1] - 1.5], [knee[0] - 1.2, knee[1] - 1.8]], 2.2, '#5864c4', PAL.ink, 0);
  if (!far) limb(g, [[knee[0] - 3, knee[1] - .5], [knee[0] + .5, knee[1] + 1.2]], .9, '#171a52', PAL.ink, 0);
  limb(g, [[knee[0] + 2.6, knee[1] + 1], [ankle[0] + 2.4, ankle[1] - 3]], .9, far ? '#4a53b0' : '#8f9cf0', PAL.ink, 0);
  put(g, shoeSprite(far ? 1 : 0), ankle[0], ankle[1], foot[2]);
}

function arm(g, sh, hand, far, open, extra, al = 14.5, swing) {
  // el hedefi bilek + avuç; dirsek geriye/aşağı bükülür
  const dx = hand[0] - sh[0], dy = hand[1] - sh[1], d = Math.hypot(dx, dy) || 1;
  const reach = Math.max(2, d - 4), tgt = [sh[0] + dx / d * reach, sh[1] + dy / d * reach];
  let el = ik(sh, tgt, al, al, -1);
  if (swing !== undefined) {   // koşu: dirsek açık L çizer
    const u = 1.55 + .92 * swing, f = u - 1.5;
    el = [sh[0] + Math.cos(u) * 12.5, sh[1] + Math.sin(u) * 12.5]; tgt[0] = el[0] + Math.cos(f) * 11.5; tgt[1] = el[1] + Math.sin(f) * 11.5;
  }
  const ang = Math.atan2(tgt[1] - el[1], tgt[0] - el[0]), up = Math.atan2(el[1] - sh[1], el[0] - sh[0]);
  // kol yeni: omuzda geniş, dirsekte dar; omuzda kontur yok, gövdeyle kaynaşır
  const nx = -Math.sin(up), ny = Math.cos(up), w0 = far ? 4 : 4.8, w1 = far ? 2.9 : 3.4, lo = swing === undefined ? .28 : .08;
  const at = (u, side) => { const w = lerp(w0, w1, u) * side; return [lerp(sh[0], el[0], u) + nx * w, lerp(sh[1], el[1], u) + ny * w]; };
  g.fillStyle = far ? SHIRTD : '#f3efff'; g.beginPath(); g.moveTo(...at(0, 1)); g.lineTo(...at(1, 1)); g.lineTo(...at(1, -1)); g.lineTo(...at(0, -1));
  g.arc(sh[0], sh[1], w0, up - Math.PI / 2, up + Math.PI / 2, true); g.fill();
  g.lineWidth = 2; g.strokeStyle = PAL.ink; g.beginPath(); for (const side of [1, -1]) { g.moveTo(...at(lo, side)); g.lineTo(...at(1, side)); } g.stroke();
  if (!far) { g.lineWidth = 1.5; g.strokeStyle = '#a99ad8'; g.beginPath(); g.moveTo(...at(.1, .45)); g.lineTo(...at(.95, .45)); g.moveTo(...at(.62, -.8)); g.lineTo(...at(.8, .1)); g.stroke(); }
  limb(g, [el, tgt], far ? 5.2 : 6, far ? PAL.skinD : PAL.skin, PAL.ink, 2.4, false);
  // kıvrılmış kol ağzı
  g.save(); g.translate(el[0], el[1]); g.rotate(up);
  cel(g, rr(-3.6, far ? -4 : -4.5, 4.4, far ? 8 : 9, 1.6), { fill: far ? '#b6a8e0' : '#e9e2fb', shade: far ? '#9789c8' : '#bbaee6', lw: 1.7, d: 2 });
  line(g, 'M-2.4 -2.6 h3.4 M-2.4 2.4 h3.4', .8, '#a99ad8');
  g.restore();
  if (!far) {   // kol saati
    const wx = tgt[0] - Math.cos(ang) * 2.5, wy = tgt[1] - Math.sin(ang) * 2.5;
    limb(g, [[wx - Math.cos(ang), wy - Math.sin(ang)], [wx + Math.cos(ang), wy + Math.sin(ang)]], 7, PAL.navy, PAL.ink, 1.2, false);
    cel(g, oval(wx, wy, 3), { fill: '#fff', lw: 1.3 }); g.lineWidth = 1; g.strokeStyle = PAL.gold; g.beginPath(); g.arc(wx, wy, 2.3, 0, TAU); g.stroke();
    line(g, `M${wx} ${wy - 1.7} V${wy} h1.4`, .7);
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
  g.strokeStyle = '#ffd36e'; g.lineWidth = 1.1; g.beginPath();
  for (const i of [1, 2, 3]) { const p = a[i + 1], q = b[b.length - 1 - i]; g.moveTo(lerp(p[0], q[0], .22), lerp(p[1], q[1], .22)); g.lineTo(lerp(p[0], q[0], .78), lerp(p[1], q[1], .78)); }
  g.stroke();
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

const helmetSprite = () => part('helmet', 60, 56, 31, 36, g => {
  const dome = new Path2D('M-22 4 C-27 -16 -16 -31 1 -31 C17 -31 25 -22 24 -9 Q10 -14 -2 -12 Q-8 -10 -9 -2 L-10 8 Q-18 10 -22 4 Z');
  cel(g, dome, { fill: PAL.red, shade: PAL.redD, light: '#ff8a80', lw: 3, d: 5 }); rim(g, dome, '#ffd36e', 2, 1.6);
  g.save(); g.clip(dome); line(g, 'M-26 -10 Q-6 -30 26 -20', 5, '#fffaf2'); line(g, 'M-26 -4 Q-6 -24 26 -14', 1.8, '#ffd36e'); g.restore();
  cel(g, new Path2D('M2 -17 Q16 -20 25 -12 L23 -8 Q13 -14 1 -12 Z'), { fill: '#8fe4ff', light: '#fff', lw: 1.8, d: 2 });   // kalkık vizör
  cel(g, oval(-12, -5, 3), { fill: '#e8ecff', lw: 1.4 }); line(g, 'M-10 7 Q-4 20 8 20', 2.2, PAL.ink);
  g.fillStyle = '#fff'; g.fill(oval(-10, -24, 4.5, 2.2, -.7));
});

function head(g, P, t, x, y, look) {
  const press = P.press || 0;
  if (!P.helmet) hairTail(g, x, y + press * 3, P.head[2] - press * .32, P.flap, t);
  g.save(); g.translate(x, y + press * 2); g.rotate(P.head[2]); g.scale(.96 * (1 + .07 * press), .96 * (1 - .1 * press));
  const s = headSprite(P.face);
  g.drawImage(s.img, -s.ox, -s.oy, s.w, s.h); pupils(g, P.face, look);
  if (P.band) {   // kravat alında: zafer
    tie(g, -17, -10, 2.75, .8, t); tie(g, -17, -10, 2.2, .7, t + .3);
    const band = new Path2D('M-18 -13 Q0 -19 19 -12 L18.5 -6.5 Q0 -13 -18 -7 Z');
    cel(g, band, { fill: PAL.red, shade: PAL.redD, light: '#ff8a80', lw: 2, d: 2 }); line(g, 'M-14 -11 Q0 -15 16 -10', .9, '#ffd36e');
  }
  if (P.helmet) put(g, helmetSprite(), 0, 0);
  g.restore();
}

/* h (isteğe bağlı): dist = kayan yol (ayak kaymaz), land/lift 1→0, look {x,y} yön, joy 0..1 */
/** mode: 'body' başsız (önbellek karesi), 'head' yalnız baş, boşsa hepsi */
function figure(g, P, t, mode, look) {
  const [hx, hy] = P.hip, ca = Math.sin(P.lean), cb = Math.cos(P.lean);
  const up = d => [hx + ca * d, hy - cb * d];
  const neck = up(28), sh = up(21.5);
  const headX = neck[0] + P.head[0], headY = neck[1] + P.head[1] - 1.5;
  if (mode === 'head') return head(g, P, t, headX, headY, look);
  const nHip = [hx + 1, hy + 1], fHip = [hx + 3, hy - .5];
  const e = P.ext;

  // arkadaki kol ve bacak
  arm(g, [sh[0] + 4, sh[1] - 1], P.fh, true, P.hands, P.tea ? tgt => put(g, teaSprite(), tgt[0] + 7, tgt[1] - 6, Math.sin(t * 19) * .07) : null, P.al);
  if (P.tea) for (let i = 0; i < 2; i++) { const u = (t * 2.2 + i * .5) % 1; g.fillStyle = `rgba(255,250,242,${.8 * (1 - u)})`; g.fill(oval(P.fh[0] + 3 - u * 15, P.fh[1] - 17 - u * 7 + Math.sin(u * 9) * 2, 1.6 + u * 1.8)); }
  leg(g, fHip, P.ff, true, P.ll);
  if (e && !P.over) leg(g, nHip, P.nf, false, P.ll);
  if (e) {
    put(g, extSprite(0), e[0], e[1], e[2]);
    if (P.over) { g.fillStyle = 'rgba(70,8,60,.34)'; g.fill(oval(hx + 3, hy + 6, 11, 4.2, e[2])); }   // oturduğu yerin gölgesi
  }
  // çanta, gövde
  const back_ = up(12);
  if (!P.noBag) put(g, bagSprite(), back_[0] - cb * 13, back_[1] - ca * 13 + (P.bagY || 0), P.bag);
  if (!e || P.over) leg(g, nHip, P.nf, false, P.ll);
  put(g, torsoSprite(), hx, hy, P.lean, 1.06, 1.17);
  if (!P.watch) lanyard(g, neck, P.lean, Math.sin(t * 13) * 1.6 * P.flap);
  if (!P.band) tie(g, neck[0] + cb * 5 - ca * 3, neck[1] + ca * 5 + cb * 3, P.tie, P.flap, t);
  if (!mode) head(g, P, t, headX, headY, look);
  // öndeki kol
  arm(g, [sh[0] - 7, sh[1] + 2], P.nh, false, P.hands, P.staple ? (tgt, a) => put(g, staplerSprite(), tgt[0] + 6, tgt[1] - 1, a * .2) : null, P.al, P.swing);
}

const gallopFrame = P => part(`gal${P.frame}-${P.face === 'ouch' ? 1 : 0}`, 150, 130, 74, 66, g => figure(g, P, P.frame / GFR * .42, 'body'));
const shadow = () => part('shadow', 80, 16, 40, 8, g => { for (const [a, b, o] of [[36, 7, .14], [27, 5, .16], [17, 3, .2]]) { g.fillStyle = `rgba(58,20,92,${o})`; g.fill(oval(0, 0, a, b)); } });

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

const LAMP = [36, 9];
const lampSprite = () => part('lamp', 22, 22, 11, 11, g => {
  cel(g, rr(-7, -6, 11, 12, 3), { fill: '#453a66', shade: '#2b1f4a', light: '#9a8ad0', lw: 2, d: 3 });
  cel(g, rr(2, -7, 5, 14, 2), { fill: PAL.gold, light: PAL.goldL, lw: 1.8, d: 2 });
});
/** Tüpün önündeki fenerin dünya konumu (karanlık bölümde ışık deliği için) */
export function lampPos(h) {
  const { P, R } = solve(h), p = extPoint(P.ext || RIDE().ext, ...LAMP);
  return toWorld(h, R, p[0] + 5, p[1]);
}
/** Yangın tüpü tek başına (yatay, vana sağda); araçların tavanı ve egzozu için */
export const drawExtinguisher = (g, x, y, rot = 0, scale = 1) => put(g, extSprite(0), x, y, rot, scale);
/** Araç üstündeki kahraman: tüpsüz iskelet. o = {hip, lean, head:[dx,dy,açı], nh, fh, nf, ff, face, tie, helmet, noBag} */
export function drawHeroRider(g, o) {
  figure(g, { al: 14.5, ll: 18, hip: [0, 0], lean: .3, head: [5, -16, 0], nh: [20, 0], fh: [23, -1], nf: [8, 30, 0], ff: [14, 29, 0], ext: null, tie: 3.2, flap: 1, bag: 0, face: 'happy', over: 1, hands: 0, ...o }, o.t || 0, undefined, o.look);
}
const joy_ = h => clamp(h.joy || 0, 0, 1);
const dust = () => part('dust', 30, 24, 15, 13, g => {
  const c = [[-6, 2, 6], [1, -3, 7.5], [8, 2, 5.5], [0, 3, 6]];
  g.fillStyle = '#9a7fb8'; for (const [x, y, r] of c) g.fill(oval(x, y, r + 1.4));
  g.fillStyle = '#e9d3d6'; for (const [x, y, r] of c) g.fill(oval(x, y, r));
  g.fillStyle = '#fff3e6'; for (const [x, y, r] of c) g.fill(oval(x - 1.5, y - 2, r * .6));
});

export function drawHero(g, h) {
  const { P, R, t, pose, k, land, lift, baked, surf } = solve(h);
  g.save();
  g.globalAlpha *= h.alpha ?? 1;
  g.lineJoin = g.lineCap = 'round';
  if (h.hurt > 0 && pose !== 'hurt') g.globalAlpha *= Math.sin(h.hurt * 40) > 0 ? .45 : 1;

  const onFoot = pose === 'gallop' || pose === 'run';
  if (onFoot) { const lift_ = pose === 'gallop' ? Math.max(0, -Math.cos((P.frame ?? 0) / GFR * TAU)) : 0; put(g, shadow(), h.x - 2, h.y + 49, 0, 1 - .2 * lift_, 1 - .2 * lift_); }
  if (pose === 'gallop' && land < .02) {     // huniden öksüren küçük köpükler ve topuk tozu
    const n = nozzle(h);
    for (let i = 0; i < 4; i++) { const v = (t * 3.1 + i / 4) % 1; drawFoam(g, { x: n.x - 4 - v * 56, y: Math.min(h.y + 44, n.y + v * v * 22 - Math.sin(v * 3) * 6 * (i & 1)), r: 3 + (i % 3) * 1.6, k: v }); }
  }
  if (pose === 'ride' && h.thrust > .05) { const n = nozzle(h); glow(g, n.x, n.y, 16 + 8 * h.thrust + Math.sin(t * 40) * 3, '#dff4ff', .9 * h.thrust); }

  if (surf > .05) {       // tahtanın altından fışkıran köpük
    g.save(); g.globalAlpha *= surf;
    let pf; zoomed(1.45, () => pf = puffSprite(0));
    for (let i = 0; i < 9; i++) { const u = (t * 2.4 + i / 9) % 1; put(g, pf, h.x + 22 - u * 125, h.y + 49 - Math.sin(u * Math.PI) * (6 + (i % 3) * 13), i + u * 4, (.34 + u * .5) * (1 - u * .35), undefined, 1 - u * u); }
    put(g, crownSprite(), h.x - 30, h.y + 55, -.08, .85 + .08 * Math.sin(t * 31), .6 + .14 * Math.sin(t * 23));
    g.restore();
  }
  g.save();
  g.translate(h.x + R.dx, h.y + R.dy); g.rotate(R.rot); g.scale(R.sx, R.sy);
  if (baked && P.frame !== undefined) { put(g, gallopFrame(P), 0, 0); figure(g, P, t, 'head', h.look); }
  else figure(g, P, t, undefined, h.look);
  if (h.lamp > 0 && P.ext) {
    const [lx, ly] = extPoint(P.ext, ...LAMP), a = clamp(h.lamp, 0, 1);
    glow(g, lx + 5, ly, 30 + 2 * Math.sin(t * 23), '#fff2a8', .85 * a);
    put(g, lampSprite(), lx, ly, P.ext[2]);
    g.fillStyle = `rgba(255,253,225,${a})`; g.beginPath(); g.ellipse(lx + 4.5 * Math.cos(P.ext[2]), ly + 4.5 * Math.sin(P.ext[2]), 2.6, 4.6, P.ext[2], 0, TAU); g.fill();
  }
  g.restore();
  if (surf > .05) { g.save(); g.globalAlpha *= surf; let pf; zoomed(1.45, () => pf = puffSprite(1)); for (let i = 0; i < 5; i++) put(g, pf, h.x - 40 + i * 17, h.y + 51 + 3 * Math.sin(t * 19 + i * 2), t * 3 + i, .42 + .1 * Math.sin(t * 27 + i)); g.restore(); }

  // toz: iniş ve kalkışta yere yayılır
  if (land > 0 || lift > 0) {
    const u = 1 - (land || lift), a = land || lift;
    for (let i = 0; i < 8; i++) {
      const side = i & 1 ? 1 : -1, d = 12 + ease(u) * (18 + (i * 11) % 30);
      put(g, dust(), h.x + side * d, h.y + 46 - (i % 4) * 3 * u - (lift ? u * 6 : 0), 0, .35 + u * .7 + (i % 3) * .12, undefined, clamp(a * 1.6, 0, 1));
    }
  }
  if (joy_(h) > .2 && pose !== 'fall' && pose !== 'hurt') { g.fillStyle = PAL.goldL; const u = (t * 2.4) % 1; g.fill(star(h.x + 34, h.y - 46 - u * 8, 6 * Math.sin(u * Math.PI), 1.4, 4)); g.fill(star(h.x - 24, h.y - 50, 4 * Math.cos(u * 1.5), 1, 4)); }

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

const bubbles = (q, list) => { for (const [x, y, r] of list) { q.fillStyle = '#e9ecff'; q.fill(oval(x, y, r)); q.lineWidth = .8; q.strokeStyle = '#8f86c9'; q.stroke(oval(x, y, r)); q.fillStyle = '#fff'; q.fill(oval(x - r * .3, y - r * .35, r * .35)); } };
const cloud = (q, C, edge = 1.8) => {
  q.fillStyle = '#6f63b8'; for (const [x, y, r] of C) q.fill(oval(x, y, r + edge));
  const body = new Path2D(); for (const [x, y, r] of C) { body.moveTo(x + r, y); body.arc(x, y, r, 0, TAU); }
  q.fillStyle = '#b9bdf5'; q.fill(body);
  q.save(); q.clip(body);
  q.fillStyle = '#e4e8ff'; for (const [x, y, r] of C) q.fill(oval(x - 1.8, y - 2.2, r * .92));
  q.fillStyle = '#fffaf2'; for (const [x, y, r] of C) q.fill(oval(x - 3.2, y - 4, r * .7));
  q.restore();
};
const puffSprite = v => part('foam' + v, 52, 52, 26, 26, q => {
  cloud(q, v ? [[-8, -4, 10], [5, -8, 9], [11, 4, 9], [-1, 9, 11], [-11, 7, 7.5], [1, -1, 11]] : [[-9, 3, 10], [0, -7, 11.5], [10, 0, 10], [4, 9, 10], [-6, 10, 8], [0, 1, 12]]);
  q.fillStyle = '#fff'; q.fill(oval(-4, -10, 4.5, 3, -.3)); q.fill(oval(-13, 0, 2.2));
  bubbles(q, v ? [[9, 6, 3], [3, 11, 2], [13, 0, 1.6], [-6, 3, 1.3]] : [[7, 6, 3.4], [1, 11, 2.2], [11, 1, 1.7], [-2, 4, 1.3]]);
});

/** Köpük topağı: şişer ve dağılır */
export function drawFoam(g, p) {
  const k = clamp(p.k || 0, 0, 1); if (k >= 1) return;
  const v = (p.r | 0) & 1, sc = (p.r || 10) / 17 * (.55 + .85 * ease(k));
  let s; zoomed(1.45, () => s = puffSprite(v));
  put(g, s, p.x, p.y, (p.r * 2.3) % 6.3 + k * (v ? 1 : -1), sc, sc, k < .5 ? 1 : 1 - (k - .5) / .5);
}

const dropSprite = () => part('drop', 18, 12, 11, 6, q => {
  cel(q, new Path2D('M-9 0 Q-1 -1 1 -3.6 Q5 -4.5 5 0 Q5 4.5 1 3.6 Q-1 1 -9 0 Z'), { fill: '#fffaf2', shade: '#c3c6fa', line: '#6f63b8', lw: 1.2, d: 1.8 });
});
// yere çarpınca sıçrayan taç
const crownSprite = () => part('crown', 120, 56, 60, 46, q => {
  const d = 'M-52 4 Q-44 -4 -49 -17 Q-49 -24 -42 -21 Q-34 -16 -31 -9 Q-30 -26 -23 -34 Q-16 -38 -16 -29 Q-17 -19 -11 -13 Q-7 -29 1 -32 Q9 -33 6 -23 Q4 -17 9 -13 Q16 -28 27 -30 Q34 -29 28 -22 Q23 -16 26 -9 Q35 -18 46 -17 Q53 -13 45 -8 Q40 -3 46 4 Q20 10 0 9 Q-28 10 -52 4 Z';
  const path = new Path2D(d);
  cel(q, path, { fill: '#e6e9ff', shade: '#aeb1f0', light: '#fff', line: '#6f63b8', lw: 2.2, d: 5 });
  cloud(q, [[-34, 2, 8], [-19, -1, 10], [-3, 1, 11], [14, -1, 9], [29, 2, 8], [40, 4, 5]], 1.4);
  bubbles(q, [[-28, 3, 2.6], [6, 4, 3.2], [22, 1, 1.8], [-8, -3, 1.5]]);
  for (const [x, y, r] of [[-48, -30, 3], [-24, -43, 2.4], [8, -41, 3.2], [37, -36, 2.2], [52, -24, 1.8]]) { q.fillStyle = '#6f63b8'; q.fill(oval(x, y, r + 1.2)); q.fillStyle = '#fff'; q.fill(oval(x, y, r)); }
});

const JN = 14, JX = new Float32Array(JN + 1), JY = new Float32Array(JN + 1), JW = new Float32Array(JN + 1), NX = new Float32Array(JN + 1), NY = new Float32Array(JN + 1);
function ribbon(g, color, scale, grow, ox = 0, oy = 0) {
  g.beginPath();
  for (let i = 0; i <= JN; i++) { const w = JW[i] * scale + grow; g[i ? 'lineTo' : 'moveTo'](JX[i] + NX[i] * w + ox, JY[i] + NY[i] * w + oy); }
  for (let i = JN; i >= 0; i--) { const w = JW[i] * scale + grow; g.lineTo(JX[i] - NX[i] * w + ox, JY[i] - NY[i] * w + oy); }
  g.closePath(); g.fillStyle = color; g.fill();
}

/** Basınçlı köpük fışkırması: huniden aşağı-geriye; floorY'ye değerse yanlara sıçrar */
export function drawJet(g, h, t, power = 1, floorY = 470) {
  const p = clamp(power, 0, 1); if (p <= .02) return;
  const n = nozzle({ ...h, t }), a0 = n.ang - .25, a1 = Math.PI - 1.12 + (n.ang - Math.PI) * .5;
  const L = 130 + 470 * p; // her zaman kaldırıma ulaşır, floorY'de kesilir
  // ikinci dereceden eğri: önce huni yönünde, sonra aşağı bükülür
  const x1 = n.x + Math.cos(a0) * L * .42, y1 = n.y + Math.sin(a0) * L * .42, x2 = x1 + Math.cos(a1) * L * .72, y2 = y1 + Math.sin(a1) * L * .72;
  let end = 1; const at = (u, a, b, c) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * b + u * u * c;
  if (y2 > floorY - 5) { let lo = 0, hi = 1; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (at(m, n.y, y1, y2) > floorY - 7) hi = m; else lo = m; } end = lo; }
  const hit = end < 1;
  for (let i = 0; i <= JN; i++) {
    const q = i / JN, u = q * end; JX[i] = at(u, n.x, x1, x2); JY[i] = at(u, n.y, y1, y2);
    const dx = (1 - u) * (x1 - n.x) + u * (x2 - x1), dy = (1 - u) * (y1 - n.y) + u * (y2 - y1), d = Math.hypot(dx, dy) || 1;
    NX[i] = -dy / d; NY[i] = dx / d;
    JW[i] = (3.4 + 12 * Math.pow(u, .8) * (.5 + .5 * p)) * (1 + q * (.2 * Math.sin(i * 2.1 - t * 46) + .14 * Math.sin(i * 3.7 - t * 31))) * (hit || i < JN - 1 ? 1 : .55) * (.55 + .45 * p);
  }
  g.save(); g.lineJoin = 'round';
  glow(g, n.x - 6, n.y + 4, 15 + 9 * p + 2 * Math.sin(t * 50), '#e8f6ff', .9);
  ribbon(g, '#6f63b8', 1, 2);
  ribbon(g, '#b9bdf5', 1, 0);
  ribbon(g, '#f3f2ff', .8, 0, 0, -1.6);
  // kenarda akan köpük yumruları
  let pf; zoomed(1.2, () => pf = puffSprite(0));
  for (let i = 0; i < 9; i++) {
    const u = (t * 3.4 + i / 9) % 1, j = Math.min(JN - 1, u * JN | 0), side = i & 1 ? 1 : -1, w = JW[j] * (.75 + .2 * Math.sin(i * 5));
    const sc = (JW[j] / 26) * (.7 + (i % 3) * .2);
    put(g, pf, JX[j] + NX[j] * side * w, JY[j] + NY[j] * side * w, i * 1.7 + t * 6 * side, sc);
  }
  ribbon(g, '#fffdf4', .46, .4, 0, -1);
  ribbon(g, '#fff', .2, .3, 0, -1.5);
  // hız çizgileri ve damlalar
  g.strokeStyle = '#c9ccff'; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < 6; i++) { const u = (t * 6 + i * .17) % 1, j = Math.min(JN - 2, u * (JN - 1) | 0), o = ((i % 3) - 1) * JW[j] * .55; g.moveTo(JX[j] + NX[j] * o, JY[j] + NY[j] * o); g.lineTo(JX[j + 2] + NX[j + 2] * o, JY[j + 2] + NY[j + 2] * o); }
  g.stroke();
  const ds = dropSprite();
  for (let i = 0; i < 10; i++) {
    const u = (t * (2.6 + hash(i) * 1.4) + hash(i + 3)) % 1, j = Math.min(JN - 1, (.2 + .8 * u) * JN | 0), side = i & 1 ? 1 : -1, o = side * (JW[j] + 3 + u * 15 * hash(i + 9));
    put(g, ds, JX[j] + NX[j] * o - u * 9, Math.min(floorY - 2, JY[j] + NY[j] * o + u * u * 10), Math.atan2(NX[j], -NY[j]) + side * .3 * u, (.45 + hash(i + 5) * .7) * (1 - u * .4));
  }
  if (hit) {
    const ex = JX[JN], k = (.55 + .45 * p) * (1 - .35 * end * end), cr = crownSprite();
    for (let i = 0; i < 6; i++) { const u = (t * 2.7 + i / 6) % 1, side = i % 3 ? -1 : 1; put(g, pf, ex + side * (14 + u * 62), floorY - 6 - Math.sin(u * 2.6) * (8 + i * 2), i + u * 3 * side, (.25 + u * .55) * k, undefined, .9 * (1 - u)); }
    put(g, cr, ex, floorY + 1, 0, k * (1.05 + .1 * Math.sin(t * 33)), k * (.72 + .16 * Math.sin(t * 27 + 1)));
    for (let i = 0; i < 4; i++) put(g, pf, ex + (i - 1.5) * 13, floorY - 4 - 3 * Math.sin(t * 21 + i * 2), t * 4 + i * 2, (.5 + .12 * Math.sin(t * 29 + i)) * k);
    for (let i = 0; i < 8; i++) {
      const u = (t * 2.3 + i / 8) % 1, side = i & 1 ? 1 : -1, v = 22 + hash(i) * 46;
      put(g, ds, ex + side * u * v, floorY - 4 - Math.sin(u * Math.PI) * (16 + hash(i + 2) * 30) * k, side > 0 ? (u - .5) * 2.2 : Math.PI - (u - .5) * 2.2, .9 - u * .4);
    }
  }
  g.restore();
}

const splatSprite = v => part('splat' + v, 104, 34, 52, 20, q => {
  const C = [];
  for (let i = 0; i < 9; i++) { const x = -34 + i * 8.5 + hash(v * 20 + i) * 4; C.push([x, 1 - hash(v * 31 + i) * 3, 4 + (1 - Math.abs(i - 4) / 5) * 6 * (.6 + hash(v * 7 + i))]); }
  q.fillStyle = 'rgba(58,20,92,.2)'; q.fill(oval(0, 5, 48, 7));
  q.save(); q.scale(1, .62); cloud(q, C.map(([x, y, r]) => [x, y * 1.4, r]), 2); q.restore();
  bubbles(q, [[-22 + v * 5, -1, 3], [9 - v * 4, -3, 3.8], [24, 1, 2], [-4, 2, 1.6], [-33, 2, 1.3], [16 + v * 3, -5, 1.4]]);
  for (const [x, y, r] of [[-47, 3, 2.6], [45 - v * 3, 1, 3], [39, 7, 1.6], [-40, -4, 1.5]]) { q.fillStyle = '#6f63b8'; q.fill(oval(x, y, r + 1, r * .7 + 1)); q.fillStyle = '#f3f2ff'; q.fill(oval(x, y, r, r * .7)); }
});

/** Kaldırımdaki köpük birikintisi: yayılır, sonra yavaşça küçülür */
export function drawSplat(g, x, floorY, k, seed = 0) {
  k = clamp(k, 0, 1); if (k >= 1) return;
  const i = Math.abs(Math.floor(seed * 7.3)) % 3, grow = k < .12 ? back(k / .12) : 1, fade = k < .45 ? 1 : 1 - (k - .45) / .55;
  const size = .8 + hash(seed) * .35;
  put(g, splatSprite(i), x, floorY + 2, 0, size * grow * (.55 + .45 * fade), size * (.3 + .7 * fade) * (k < .12 ? 2 - grow : 1), Math.min(1, fade * 2.2));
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
    rim(q, rr(-27, -40, 54, 84, 9), '#fff', 2.4, 1.6); stitch(q, 'M-22 -28 V32 M22 -28 V32', '#d9a878');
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

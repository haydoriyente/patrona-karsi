// Parçalanan engellerin kırıkları ve çizgi film patlaması.
import { PAL, sprite, put, rr, oval, poly, blob, cel, limb, glow, clamp, hash, zoomed } from './gfx.js';

const TAU = Math.PI * 2, INK = PAL.ink;
const DR = '#ff2448', DRD = '#b80f4e', MG = '#ff2e9a', WY = '#fff6c8', YL = '#ffd21e';
const F = (g, p, c) => { g.fillStyle = c; g.fill(p); };
const S = (g, p, c = INK, w = 3) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
const C = (g, p, fill, shade, lw = 3) => cel(g, p, { fill, shade, light: 'rgba(255,255,255,.55)', lw, d: 4 });

/* ---------- Kırık parça kalıpları ---------- */
function plank(g, a, b, w = 34, h = 13) { // kırık uçlu şeritli tahta
  const p = poly([[-w / 2, -h / 2], [w / 2 - 4, -h / 2], [w / 2 + 4, -h / 5], [w / 2 - 3, 0], [w / 2 + 2, h / 2], [-w / 2 + 3, h / 2], [-w / 2 - 3, 1]]);
  F(g, p, a); g.save(); g.clip(p); for (let x = -w; x < w; x += 14) F(g, poly([[x, -h], [x + 7, -h], [x - 3, h], [x - 10, h]]), b); g.restore(); S(g, p);
}
const tube = (g, c, len = 34) => { limb(g, [[-len / 2, 0], [len / 2, 0]], 6, c, INK, 2.5); C(g, rr(-6, -5, 11, 10, 2), YL, '#e8961a', 2.5); };
const wheel = g => { C(g, oval(0, 0, 13), '#4b2c78', null); C(g, oval(0, 0, 8), YL, '#e8961a', 2); for (let i = 0; i < 4; i++) limb(g, [[0, 0], [Math.cos(i * TAU / 4 + .4) * 7, Math.sin(i * TAU / 4 + .4) * 7]], 1.5, INK, INK, 0); };
const simit = g => { const p = oval(0, 0, 10, 8.6); S(g, p, INK, 11); S(g, p, '#e8861f', 6); S(g, oval(-1, -1.5, 10, 8.6), '#ffb43c', 2); };
const cloth = (g, c, stripe) => { const p = blob([[-17, -10], [2, -14], [18, -6], [11, 3], [15, 13], [-2, 8], [-16, 13], [-11, 1]], .35); F(g, p, c); g.save(); g.clip(p); g.fillStyle = stripe; g.fillRect(-20, -3, 40, 6); g.restore(); S(g, p); };
const peg = g => { C(g, rr(-5, -12, 10, 24, 3), YL, '#e8961a', 2.5); g.fillStyle = INK; g.fillRect(-4, -2, 8, 3); };
const shard = (g, c) => { C(g, poly([[-12, 8], [-4, -14], [13, -2], [6, 10]]), c, '#7a1a70'); S(g, new Path2D('M-5 -5 L3 3'), '#fff', 2); };
const cone = g => { C(g, poly([[-12, 12], [-4, -12], [4, -12], [12, 12]]), '#ff5a1f', '#d22a3c'); g.fillStyle = WY; g.fillRect(-7, -2, 14, 5); C(g, rr(-15, 10, 30, 6, 3), DR, DRD, 2.5); };
const lampBit = g => { glow(g, 0, 0, 20, '#ffe14a', .8); C(g, oval(0, -2, 10, 11), '#fff27a', YL); C(g, rr(-9, 7, 18, 7, 2), '#4b2c78', null, 2.5); };
const spring = g => { S(g, new Path2D('M-13 6 C-9 -12 -3 -12 -3 2 C-3 10 3 10 3 -4 C3 -12 9 -12 13 2'), INK, 6); S(g, new Path2D('M-13 6 C-9 -12 -3 -12 -3 2 C-3 10 3 10 3 -4 C3 -12 9 -12 13 2'), '#cdd4f4', 2.6); };
const splat = g => { C(g, blob([[-13, -2], [-5, -12], [2, -5], [13, -10], [10, 3], [15, 11], [2, 8], [-7, 14], [-7, 5]], .9), MG, '#b3147a'); };
const feather = g => { C(g, blob([[-16, 2], [-4, -7], [15, -5], [6, 4], [-6, 6]], .8), '#fffaf2', '#cdbbe8', 2.5); S(g, new Path2D('M-15 2 Q0 -2 12 -4'), '#8f7cc0', 1.4); };
const cable = g => { limb(g, [[-16, 7], [0, -10], [16, 4]], 6, '#4b2c78', INK, 2.5); limb(g, [[16, 4], [21, 9]], 3, '#ffb000', INK, 1.5); };
const insul = g => { C(g, oval(0, 0, 11), DR, DRD); C(g, oval(0, 0, 5), '#c9f6ff', null, 2); };
const zap = g => { C(g, poly([[-3, -15], [9, -15], [2, -3], [10, -3], [-7, 16], [-2, 2], [-10, 2]]), YL, '#ff8a2a', 2.5); };
const rotorBit = g => { limb(g, [[-16, 2], [16, -3]], 4, '#e9e2f8', INK, 2.5); C(g, oval(0, -.5, 4.5), YL, '#e8961a', 2); };
const parcelBit = g => { C(g, poly([[-13, -9], [9, -12], [14, 3], [5, 7], [8, 12], [-12, 10]]), '#e0a866', '#b0743e'); g.fillStyle = WY; g.fillRect(-10, -3, 18, 6); };
const eyeBit = g => { C(g, oval(0, 0, 12), '#e9e2f8', '#a995d2'); F(g, oval(-1, 1, 7), INK); F(g, oval(-2, 1, 4.6), DR); F(g, oval(-3, 0, 2), YL); };
const armBit = g => { limb(g, [[-15, 6], [8, -3]], 6, '#4b2c78', INK, 2.5); C(g, rr(4, -12, 14, 15, 4), DR, DRD); };
const box = g => { C(g, rr(-13, -11, 26, 22, 4), DR, DRD); g.fillStyle = WY; g.fillRect(-12, -3, 24, 6); };
const hook = g => { S(g, new Path2D('M0 -14 L0 2 C0 14 14 12 12 0'), INK, 8); S(g, new Path2D('M0 -14 L0 2 C0 14 14 12 12 0'), YL, 3.5); };
const glass = g => { C(g, poly([[-10, 9], [-3, -11], [11, 2]]), '#bdf0ff', '#83bfe8', 2.5); };
const simitBit = g => { g.lineCap = 'round'; S(g, new Path2D('M-9 5 Q-6 -9 10 -5'), INK, 11); S(g, new Path2D('M-9 5 Q-6 -9 10 -5'), '#f0983a', 6); };

const red = g => plank(g, WY, DR), yel = g => plank(g, YL, DR);
const PIECES = {
  barrier: [red, red, g => plank(g, WY, DR, 22), cone, lampBit, g => tube(g, DR), red, spring],
  scaffold: [g => tube(g, DR), yel, g => tube(g, MG), yel, splat, g => tube(g, DR, 46), g => { C(g, poly([[-12, -10], [12, -10], [9, 11], [-9, 11]]), '#f4eefa', '#c3aede'); C(g, oval(0, -10, 12, 4), MG, null, 2); }, splat],
  kiosk: [wheel, simit, red, simit, glass, simitBit, wheel, simit],
  laundry: [g => cloth(g, DR, WY), g => cloth(g, MG, YL), peg, g => cloth(g, DR, YL), peg, g => cloth(g, MG, WY), g => cloth(g, WY, DR), peg],
  sign: [g => shard(g, '#4a0f62'), yel, g => shard(g, '#ff9ad0'), zap, g => shard(g, YL), g => shard(g, DR), spring, yel],
  wires: [cable, zap, insul, cable, zap, spring, insul, cable],
  courier: [rotorBit, parcelBit, eyeBit, armBit, rotorBit, g => shard(g, MG), rotorBit, parcelBit],
  gull: [feather, feather, simitBit, feather, feather, simit, feather, feather],
  crane: [g => plank(g, '#ff8a2a', DRD), yel, hook, g => plank(g, DR, DRD, 40), box, g => plank(g, '#ff8a2a', DRD, 26), spring, yel]
};
const piece = (kind, i) => sprite(`db-${kind}-${i}`, 60, 56, 30, 28, PIECES[kind][i]);

/** d = {kind, i 0..7, x, y, rot, k: ömür 0..1} */
export function drawDebris(g, d) {
  if (!PIECES[d.kind]) return;
  const k = d.k || 0;
  put(g, piece(d.kind, (d.i | 0) % 8), d.x, d.y, d.rot || 0, 1, 1, clamp((1 - k) * 3, 0, 1));
}

/* ---------- Patlama ---------- */
const puffS = hot => sprite('bm-puff' + (hot ? 1 : 0), 104, 104, 52, 52, g => {
  const p = new Path2D();
  [[0, 0, 34], [-24, -14, 20], [20, -22, 22], [28, 12, 18], [-10, 26, 20], [-28, 12, 16]].forEach(([x, y, r]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); });
  S(g, p, INK, 6); F(g, p, hot ? '#ff8a2a' : '#c8b4e0');
  g.save(); g.clip(p); F(g, oval(-8, -10, 32, 28), hot ? '#ffd21e' : '#f4e8f4'); F(g, oval(-12, -16, 17, 14), hot ? '#fff6b0' : '#fffaf2'); g.restore();
});
const starS = () => sprite('bm-star', 36, 36, 18, 18, g => {
  const p = poly(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 6 : 15; return [Math.cos(a) * r, Math.sin(a) * r]; }));
  C(g, p, YL, '#ff8a2a', 3);
});
const burstS = () => sprite('bm-burst', 220, 220, 110, 110, g => {
  const star = (R, r, c) => F(g, poly(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU, q = i % 2 ? r : R * (.78 + hash(i) * .22); return [Math.cos(a) * q, Math.sin(a) * q]; })), c);
  star(108, 52, '#ff3d4a'); star(88, 46, '#ffc928'); star(62, 36, '#fff6b0'); F(g, oval(0, 0, 30), '#ffffff');
});
/** k 0..1: parlama -> halka -> duman topları ve yıldızlar */
export function drawBoom(g, x, y, r, k) {
  if (k < 0 || k >= 1) return;
  const out = 1 - (1 - k) ** 3, s = r / 80;
  if (k < .5) glow(g, x, y, r * 2.2, '#ffd25a', (1 - k * 2) * .9);
  for (let i = 0; i < 9; i++) { // duman
    const a = i * 2.4 + hash(i) * .6, d = r * (.25 + hash(i + 3) * .75) * out, size = s * (.55 + hash(i + 7) * .5) * Math.min(1, .35 + k * 4) * (1 - clamp((k - .45) / .55, 0, 1) ** 2);
    if (size > .03) zoomed(1.5, () => put(g, puffS(k < .3 && i % 2 === 0), x + Math.cos(a) * d, y + Math.sin(a) * d - k * k * r * .5, i + k * (i % 2 ? 1.2 : -1.2), size, size, 1 - clamp((k - .35) / .65, 0, 1) * .6));
  }
  if (k < .3) zoomed(1.7, () => put(g, burstS(), x, y, k * 1.5, r / 90 * (.5 + out * 1.3), r / 90 * (.5 + out * 1.3), 1 - clamp((k - .16) / .14, 0, 1)));
  if (k < .65) {
    const q = 1 - k / .65; g.lineWidth = 2 + 11 * q * q;
    g.strokeStyle = `rgba(255,250,225,${q.toFixed(2)})`; g.beginPath(); g.arc(x, y, r * (.3 + out * 1.35), 0, TAU); g.stroke();
  }
  if (k > .1) for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU + .5, d = r * (1 + hash(i + 11) * .8) * out;
    put(g, starS(), x + Math.cos(a) * d, y + Math.sin(a) * d + k * k * r * .9, k * 8 + i, s * (1 - k * .7) * (.7 + hash(i) * .6), undefined, clamp((1 - k) * 2.5, 0, 1));
  }
}

export function bakeFx() {
  for (const k of Object.keys(PIECES)) for (let i = 0; i < 8; i++) piece(k, i);
  zoomed(1.5, () => { puffS(false); puffS(true); }); zoomed(1.7, burstS); starS();
}

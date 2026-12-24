// Bitiş filmi (9 sn): dev söner, sıradan patron izni onaylar, kahramanımız Boğaz'a doğru uçar.
import { PAL, zoomed, sprite, put, rr, oval, poly, blob, lin, cel, limb, glow, label, clamp, lerp, ease, back, hash } from '../gfx.js';
import { drawFace, DEFAULT_FACE } from './face.js';
import { drawHero } from '../hero.js';
import { TAU, SUIT, SUITD, SUITL, seg, smooth, stroke } from './monster-parts.js';

const HZ = 372; // ufuk

const scene = W => sprite('end-scene' + W, W, 540, 0, 0, g => {
  g.fillStyle = lin(g, 0, 0, 0, HZ, ['#2a2a78', '#7a3c94', '#e8607a', '#ff9a52', '#ffd070']); g.fillRect(0, 0, W, HZ);
  const sx = W * .34;
  glow(g, sx, HZ - 28, 250, '#ffd870'); g.fillStyle = '#fff2b0'; g.fill(oval(sx, HZ - 26, 58));
  // uzun ince akşam bulutları (başlık alanı sade kalır)
  g.fillStyle = '#ff8a7a88';
  for (let i = 0; i < 9; i++) { const x = hash(i) * W, y = 214 + hash(i + 20) * 110; g.fill(rr(x - 90, y, 120 + hash(i + 3) * 140, 9, 5)); g.fill(rr(x - 40, y + 7, 90, 7, 4)); }
  // karşı yaka: tepeler, kubbeler, minareler, kule
  g.fillStyle = '#6a2c6e'; g.beginPath(); g.moveTo(0, HZ); for (let x = 0; x <= W + 40; x += 40) g.lineTo(x, HZ - 20 - Math.sin(x * .011) * 14 - hash(x) * 14); g.lineTo(W, HZ); g.fill();
  const dome = (x, r) => { g.fillRect(x - r, HZ - 34 - r * .4, r * 2, 40); g.beginPath(); g.arc(x, HZ - 34 - r * .4, r * .8, Math.PI, 0); g.fill(); g.fillRect(x - 1.5, HZ - 48 - r * 1.2, 3, 10); };
  const minaret = (x, h) => { g.fillRect(x - 3, HZ - h, 6, h); g.fill(poly([[x - 5, HZ - h], [x, HZ - h - 20], [x + 5, HZ - h]])); g.fillRect(x - 6, HZ - h + 18, 12, 4); };
  dome(W * .13, 34); dome(W * .13 - 40, 18); dome(W * .13 + 40, 18); minaret(W * .13 - 66, 92); minaret(W * .13 + 66, 92);
  const gx = W * .52; g.fillRect(gx - 17, HZ - 96, 34, 96); g.fillRect(gx - 21, HZ - 100, 42, 8); g.fill(poly([[gx - 19, HZ - 99], [gx, HZ - 134], [gx + 19, HZ - 99]]));
  // Boğaz köprüsü
  const a = W * .66, b = W * .94;
  for (const x of [a, b]) g.fillRect(x - 5, HZ - 118, 10, 118);
  g.fillRect(W * .56, HZ - 36, W * .44, 6);
  g.beginPath(); g.moveTo(W * .56, HZ - 36); g.quadraticCurveTo(a - 40, HZ - 50, a, HZ - 116); g.quadraticCurveTo((a + b) / 2, HZ + 20, b, HZ - 116); g.quadraticCurveTo(b + 20, HZ - 60, W, HZ - 40); g.lineWidth = 3; g.strokeStyle = '#6a2c6e'; g.stroke();
  g.fillStyle = '#ffe9a0'; for (let x = W * .57; x < W; x += 22) g.fillRect(x, HZ - 36, 4, 4);
  // deniz
  g.fillStyle = lin(g, 0, HZ, 0, 470, ['#d8647a', '#6a3a8c', '#2a2a6a']); g.fillRect(0, HZ, W, 98);
  for (let i = 0; i < 80; i++) { const y = HZ + 4 + hash(i + 1) * 92, near = i % 2; g.fillStyle = near ? '#ffe9a0' : '#ff9a8a'; g.globalAlpha = .35 + hash(i + 5) * .5; const x = near ? sx + (hash(i) - .5) * (70 + (y - HZ) * 1.6) : hash(i + 9) * W; g.fillRect(x, y, 14 + hash(i + 2) * 26, 2.5); }
  g.globalAlpha = 1;
  // ön plan: ofis terası
  g.fillStyle = lin(g, 0, 462, 0, 540, ['#7a5a9a', '#3a2460']); g.fillRect(0, 468, W, 72);
  g.fillStyle = '#b89ac8'; g.fillRect(0, 464, W, 9); stroke(g, [[0, 464], [W, 464]], 3, PAL.ink); stroke(g, [[0, 474], [W, 474]], 3, PAL.ink);
  for (let x = 0; x < W; x += 90) stroke(g, [[x + 30, 476], [x - 6, 540]], 2.5, '#2a1650');
});

// buruşuk takım elbiseli gövde; 0,0 = ayakların arası
const suitMan = () => sprite('end-man', 180, 190, 90, 184, g => {
  for (const s of [-1, 1]) {
    cel(g, poly([[s * 4, -84], [s * 36, -84], [s * 34, -44], [s * 39, -24], [s * 32, -6], [s * 11, -6], [s * 14, -40], [s * 8, -56]]), { fill: '#2a2f6e', shade: '#171a48', light: '#4a54a8', lw: 3.5, d: 7 });
    stroke(g, [[s * 13, -30], [s * 30, -36]], 2, '#151846'); stroke(g, [[s * 14, -18], [s * 33, -22]], 2, '#151846');
    cel(g, blob([[s * 8, -10], [s * 30, -11], [s * 50, -4], [s * 46, 3], [s * 8, 3]], .4), { fill: '#4a2a22', shade: '#2a1410', light: '#8a5a48', lw: 3.5, d: 4 });
  }
  const q = blob([[-30, -172], [0, -164], [30, -172], [54, -158], [50, -116], [56, -86], [44, -72], [10, -76], [-12, -70], [-46, -76], [-54, -90], [-48, -118], [-54, -156]], .45);
  cel(g, q, { fill: SUIT, shade: SUITD, light: SUITL, lw: 4, d: 12 });
  cel(g, poly([[-20, -168], [20, -168], [4, -112], [-4, -112]]), { fill: '#f4efff', shade: '#c4b4e8', lw: 3, d: 5 });
  // gevşemiş, yana kaymış kravat
  cel(g, poly([[-6, -152], [7, -153], [5, -140], [17, -106], [9, -92], [-2, -106], [1, -140]]), { fill: PAL.red, shade: PAL.redD, lw: 3, d: 5 });
  for (const s of [-1, 1]) { cel(g, poly([[s * 20, -168], [s * 36, -156], [s * 15, -126], [s * 22, -122], [s * 2, -96], [s * 5, -124]]), { fill: SUITL, shade: SUITD, lw: 3, d: 5 }); }
  for (const pts of [[[-44, -118], [-28, -110], [-38, -100]], [[44, -128], [30, -118], [42, -104]], [[-30, -88], [-14, -84]], [[20, -90], [38, -82]], [[-42, -148], [-32, -138]]]) stroke(g, pts, 2.2, '#141850');
  // sarkan gömlek ucu
  cel(g, poly([[14, -77], [34, -76], [28, -60], [20, -68], [16, -62]]), { fill: '#f4efff', shade: '#c4b4e8', lw: 3, d: 4 });
  g.fillStyle = PAL.gold; g.fill(oval(-4, -88, 4));
});

const plant = () => sprite('end-plant', 100, 140, 50, 134, g => {
  cel(g, rr(-28, -34, 56, 8, 3), { fill: '#a06a48', shade: '#6a3c28', lw: 3, d: 3 });
  for (const s of [-1, 1]) limb(g, [[s * 20, -28], [s * 24, 0]], 6, '#a06a48', PAL.ink, 3, false);
  for (const [x, y, a] of [[-24, -88, -.8], [22, -92, .7], [-6, -112, -.15], [12, -76, 1.2], [-20, -70, -1.3]]) {
    stroke(g, [[0, -52], [x * .5, y + 16], [x, y]], 4, '#2a7a4a');
    g.save(); g.translate(x, y); g.rotate(a); cel(g, blob([[0, 14], [-12, 0], [0, -18], [12, 0]], .8), { fill: '#4ed07a', shade: '#2a8a52', light: '#b8f4b0', lw: 3, d: 5 }); g.restore();
  }
  cel(g, poly([[-20, -62], [20, -62], [15, -34], [-15, -34]]), { fill: '#e8763a', shade: '#a84a20', light: '#ffb070', lw: 3.5, d: 6 });
});

function paper(g, x, y, s, rot, stamped, pop = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  cel(g, rr(-36, -46, 72, 92, 4), { fill: '#fffaf0', shade: '#e4d6f4', lw: 3.5, d: 7 });
  label(g, 'İZİN FORMU', 0, -33, 10.5, PAL.ink, 'center', null, 0);
  for (let i = 0; i < 4; i++) stroke(g, [[-27, -18 + i * 9], [27 - (i % 2) * 16, -18 + i * 9]], 2.5, '#a898d0');
  if (stamped) {
    g.save(); g.translate(0, 24); g.rotate(-.18); g.scale(pop, pop);
    g.lineWidth = 3.5; g.strokeStyle = '#d0203a'; g.stroke(rr(-32, -17, 64, 34, 5));
    label(g, 'İZİN', 0, -7, 13, '#d0203a', 'center', null, 0); label(g, 'ONAYLANDI', 0, 8, 10, '#d0203a', 'center', null, 0); g.restore();
  }
  g.restore();
}

const stampTool = () => sprite('end-stamp', 60, 70, 30, 62, g => {
  cel(g, rr(-22, -14, 44, 14, 4), { fill: '#5a48a8', shade: '#2a2068', light: '#b0a0f8', lw: 3.5, d: 4 });
  cel(g, rr(-8, -38, 16, 26, 4), { fill: '#a06a48', shade: '#6a3c28', lw: 3, d: 5 });
  cel(g, oval(0, -46, 15, 13), { fill: PAL.red, shade: PAL.redD, light: '#ff9a8a', lw: 3.5, d: 6 });
});

function arm(g, sx, sy, hx, hy, bend, skin) {
  limb(g, [[sx, sy], [(sx + hx) / 2 + bend, Math.max(sy, hy) + 20], [hx, hy]], 19, SUIT, PAL.ink, 4);
  cel(g, oval(hx, hy, 11), { fill: skin, shade: '#c87850', lw: 3, d: 4 });
}

/* sıradan patron: kırpışır, saksıya bakar, mührü basar, kâğıdı uzatır, el sallar */
function boss(g, x, face, k, t) {
  const skin = face.skin || DEFAULT_FACE.skin, breathe = Math.sin(t * 2.2) * 1.5, hy = 470 - 226 + breathe;
  g.fillStyle = '#1a0a3855'; g.fill(oval(x, 470, 62, 8));
  put(g, suitMan(), x, 470, 0, 1, 1 + breathe * .004);
  const hit = seg(k, .43, .46), stamped = k >= .46, give = smooth(seg(k, .56, .64)), given = k >= .66, wave = smooth(seg(k, .7, .75));
  // kâğıt: önce göğsünde, sonra uzatılır
  const px = x - 54 - give * 66, py = 370 - give * 16;
  if (k > .34 && !given) {
    arm(g, x - 42, 318 + breathe, px - 20, py + 20, -16, skin);
    paper(g, px, py, .82, -.08, stamped, stamped ? lerp(1.8, 1, ease(seg(k, .46, .5))) : 1);
    cel(g, oval(px - 26, py + 26, 10, 8), { fill: skin, shade: '#c87850', lw: 3, d: 3 });
  } else arm(g, x - 42, 318 + breathe, x - 62, 398, -12, skin);
  // sağ kol: mühür, sonunda el sallar
  if (k > .36 && k < .55) {
    const lift = smooth(seg(k, .37, .42)) * (1 - ease(hit)), down = k >= .43 ? 1 - smooth(seg(k, .49, .55)) : smooth(seg(k, .36, .4));
    const sx = lerp(x + 60, px + 8, down), sy = lerp(396, py + 22, down) - lift * 92;
    arm(g, x + 42, 318 + breathe, sx + 4, sy - 36, 26, skin); put(g, stampTool(), sx, sy, -.12);
    if (hit >= 1 && k < .51) { const u = seg(k, .46, .51); g.globalAlpha = 1 - u; g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(px, py + 20, 30 + u * 46, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  } else arm(g, x + 42, 318 + breathe, lerp(x + 62, x + 86 + Math.sin(t * 8) * 15, wave), lerp(398, 262, wave), 10 + wave * 24, skin);
  put(g, sprite('end-collar', 80, 34, 40, 12, q => { for (const s of [-1, 1]) cel(q, poly([[s * 4, -2], [s * 24, -10], [s * 30, 8], [s * 12, 16]]), { fill: '#ffffff', shade: '#c4b4e8', lw: 3, d: 4 }); }), x, 316 + breathe);
  // baş: şaşkın → saksıya bakış → gülümseme
  const expr = k < .2 ? 'shock' : k < .5 ? 'smug' : 'happy', blink = (k > .185 && k < .2) || (k > .22 && k < .235) || (t + .4) % 3.6 < .12 ? 1 : 0;
  const atPlant = smooth(seg(k, .25, .28)) * (1 - smooth(seg(k, .35, .38)));
  const lookX = atPlant > .5 ? -1 : k > .36 && k < .52 ? -.5 : k > .68 ? -1 : 0, lookY = atPlant > .5 ? .8 : k > .36 && k < .52 ? 1 : k > .75 ? -.3 : 0;
  g.save(); g.translate(x, hy); g.rotate(-atPlant * .1 + (k > .52 ? .05 : 0)); g.scale(.64, .64);
  zoomed(1.1, () => drawFace(g, face, { expr, from: k < .2 ? 'beaten' : k < .5 ? 'shock' : 'smug', k: clamp(k < .2 ? (k - .12) / .03 : k < .5 ? (k - .2) / .03 : (k - .5) / .03, 0, 1), look: { x: lookX, y: lookY }, mouth: 0, blink, t }));
  g.restore();
}

function puffs(g, x, y, u, r) {
  if (u <= 0 || u >= 1) return;
  g.globalAlpha = 1 - u * u;
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16, d = r * (.25 + ease(u) * (.7 + hash(i) * .5)), s = 16 + hash(i + 4) * 30 * (1 - u * .4); g.fillStyle = i % 3 ? '#fff6ff' : '#e0c8f4'; g.fill(oval(x + Math.cos(a) * d * 1.2, y + Math.sin(a) * d * .8, s)); }
  g.globalAlpha = 1;
}

export function ending(g, W, k, face, t, drawBoss) {
  k = clamp(k, 0, 1); face = face || DEFAULT_FACE;
  g.save(); g.lineJoin = g.lineCap = 'round';
  const bg = scene(W), m = g.getTransform();
  if (!m.b && Math.abs(bg.img.width / (W * m.a) - 1) < .004) { g.save(); g.setTransform(1, 0, 0, 1, Math.round(m.e), Math.round(m.f)); g.drawImage(bg.img, 0, 0); g.restore(); }
  else put(g, bg, 0, 0);
  const bx = W * .72, sunX = W * .34;
  // süzülen martılar ve vapur
  for (let i = 0; i < 4; i++) { const x = (hash(i) * W + t * (18 + i * 6)) % (W + 60) - 30, y = 236 + hash(i + 7) * 80 + Math.sin(t * 2 + i) * 6, f = Math.sin(t * 6 + i * 2) * 5; stroke(g, [[x - 11, y - f], [x - 4, y], [x, y - 2], [x + 4, y], [x + 11, y - f]], 2.5, '#fff6ee'); }
  const vx = W * .12 + t * 9;
  cel(g, poly([[vx - 46, 414], [vx + 50, 414], [vx + 38, 430], [vx - 38, 430]]), { fill: '#fff6e8', shade: '#c4a8d8', lw: 3, d: 4 });
  cel(g, rr(vx - 28, 399, 54, 15, 4), { fill: '#fff6e8', shade: '#c4a8d8', lw: 2.5, d: 3 }); cel(g, rr(vx - 6, 385, 13, 15, 2), { fill: PAL.gold, shade: '#d07a00', lw: 2.5, d: 3 });
  put(g, plant(), bx - 214, 470, Math.sin(t * 1.6) * .02);

  if (k < .14) {
    // dev söner: küçülür, titrer, içindeki hava boşalır
    const u = smooth(seg(k, .015, .13)), s = lerp(1, .26, u), squash = Math.sin(t * 23) * .05 * u;
    // dev bir kez çizilir; sonra büzülüp titreyen tek görüntü (ucuz)
    const giant = sprite('end-giant', 880, 720, 450, 390, q => drawBoss(q, { kind: 'alien', form: 2, pose: 'hurt', k: .35, x: 0, y: 0, t: .5, still: true, face, hp: 1, look: { x: -1, y: .3 } }), .45);
    put(g, giant, lerp(W - 250, bx, u) + Math.sin(t * 31) * u * 16, lerp(316, 392, u) + Math.sin(u * 22) * 20 * u, 0, s * (1 + squash), s * (1 - squash));
    for (let i = 0; i < 10; i++) { const v = (t * 2.6 + i / 10) % 1; g.globalAlpha = (1 - v) * u; g.fillStyle = '#ffffff'; g.fill(oval(lerp(W - 250, bx, u) + Math.cos(i * 2.4) * (60 + v * 200) * s, 320 + Math.sin(i * 2.4) * (60 + v * 160) * s, 6 + v * 16)); }
    g.globalAlpha = 1;
    if (k > .02) label(g, 'PSSSS...', lerp(W - 250, bx, u) - 120, 236, 34, PAL.white, 'center', PAL.ink, 7);
  } else boss(g, bx, face, k, t);
  puffs(g, bx, 380, seg(k, .11, .2), 140);

  // kahramanımız: gelir, kâğıdı alır, gün batımına uçar
  if (k > .54) {
    const come = ease(seg(k, .55, .65)), away = seg(k, .69, .92), m = smooth(away);
    const hx = k < .69 ? lerp(-120, bx - 166, come) : lerp(bx - 166, sunX + 12, m), hy = (k < .69 ? lerp(250, 366, come) : lerp(366, 318, m) - Math.sin(away * Math.PI) * 92) + Math.sin(t * 3.4) * 4;
    const s = k < .69 ? 1.45 : lerp(1.45, .55, m);
    // köpük izi
    for (let i = 1; i < 14; i++) { const q = seg(k - i * .006, .69, .92), mm = smooth(q); if (q <= 0 || away >= 1 && i > 9) continue; g.globalAlpha = (1 - i / 14) * .8; g.fillStyle = '#fff6ff'; g.fill(oval(lerp(bx - 166, sunX + 12, mm) - 34 * lerp(1.45, .55, mm), lerp(366, 318, mm) - Math.sin(q * Math.PI) * 92 + 14 + Math.sin(i * 2 + t * 5) * 3, (3 + i * .8) * lerp(1.3, .5, mm))); }
    g.globalAlpha = 1;
    g.save(); g.translate(hx, hy); if (away > 0 && away < 1) g.scale(-1, 1); g.scale(s, s);
    zoomed(1.45, () => drawHero(g, { x: 0, y: 0, pose: 'ride', t, k: 0, vy: away > 0 && away < .5 ? -200 : 0, thrust: k < .69 ? .5 : 1, shoot: 0, hurt: 0, alpha: 1 }));
    g.restore();
    if (k >= .66) paper(g, hx + (away > 0 && away < 1 ? -34 : 34) * s, hy - 2 * s, .34 * s, Math.sin(t * 9) * .16 - .1, true);
  }
  if (k > .73 && k < .9) { const p = back(seg(k, .73, .77)); g.save(); g.translate(bx + 30, 188); g.scale(p, p); cel(g, blob([[-92, -26], [92, -28], [96, 22], [-4, 24], [-22, 48], [-28, 24], [-96, 22]], .2), { fill: PAL.white, shade: '#e0d0f4', lw: 4, d: 6 }); label(g, 'İyi tatiller!', 0, -2, 25, PAL.ink, 'center', null, 0); g.restore(); }
  if (k > .11 && k < .16) { g.globalAlpha = 1 - Math.abs(k - .125) / .035; if (g.globalAlpha > 0) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, 540); } g.globalAlpha = 1; }
  g.restore();
}

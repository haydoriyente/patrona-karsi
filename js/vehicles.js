// Araçlar (dolmuş, sarı taksi, kurye motoru), teslimat oyunu, araç bandı, köpük geçişi ve bölüm kartı.
import { PAL, FONT, H, sprite, put, zoomed, cel, limb, glow, rr, oval, poly, blob, label, clamp, lerp, ease, back, hash } from './gfx.js';
import { drawVehicle as drawDolmus } from './street.js';
import { drawHero, drawHeroRider, drawExtinguisher, drawFoam } from './hero.js';
import { icedCup } from './drinks.js';

const TAU = Math.PI * 2, INK = PAL.ink;

/** hit: merkeze göre; foot: merkezden teker altına (yerde y = zemin - foot) */
export const VEH = {
  dolmus: { name: 'UÇAN DOLMUŞ', w: 196, h: 128, hit: { x: -78, y: -40, w: 150, h: 84 }, foot: 53 },
  taksi: { name: 'SARI TAKSİ', w: 200, h: 144, hit: { x: -86, y: -42, w: 170, h: 84 }, foot: 48 },
  kurye: { name: 'KURYE', w: 176, h: 120, hit: { x: -84, y: -58, w: 150, h: 100 }, foot: 47 }
};

const line = (g, d, w = 2, c = INK) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(new Path2D(d)); };
const fill = (g, p, c) => { g.fillStyle = c; g.fill(p); };
const part = (key, w, h, ox, oy, draw) => sprite('veh:' + key, w, h, ox, oy, draw);
const star4 = (g, x, y, r, c = '#fff') => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, v = i & 1 ? r * .22 : r; g.lineTo(x + Math.cos(a) * v, y + Math.sin(a) * v); } g.fill(); };

/* ================= Ortak parçalar ================= */
const wheelSprite = r => part('wheel' + r, r * 2 + 8, r * 2 + 8, r + 4, r + 4, g => {
  cel(g, oval(0, 0, r), { fill: '#3d2a66', shade: '#241546', light: '#7c62ac', lw: 3.5, d: 5 });
  g.setLineDash([3, 3.6]); line(g, `M${r - 3} 0 A${r - 3} ${r - 3} 0 1 1 ${r - 3.01} -.1`, 2, '#1d0f3a'); g.setLineDash([]);
  cel(g, oval(0, 0, r * .58), { fill: '#e8ecff', shade: '#9d9ed0', light: '#fff', lw: 2, d: 4 });
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5; fill(g, oval(Math.cos(a) * r * .34, Math.sin(a) * r * .34, r * .12, r * .1, a), '#5a4a86'); }
  cel(g, oval(0, 0, r * .17), { fill: PAL.gold, light: PAL.goldL, lw: 1.4, d: 2 });
});
function wheel(g, x, y, r, a, speed) {
  put(g, wheelSprite(r), x, y, a);
  if (speed > 0) { g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x, y, r * .78, -2.4, -1.2); g.stroke(); }
}
const smokeSprite = () => part('smoke', 44, 36, 22, 19, g => {
  const C = [[-9, 3, 9], [1, -4, 11], [11, 3, 8], [0, 5, 9]];
  for (const [x, y, r] of C) fill(g, oval(x, y, r + 1.6), '#8a76b4');
  for (const [x, y, r] of C) fill(g, oval(x, y, r), '#d9cdec');
  for (const [x, y, r] of C) fill(g, oval(x - 2, y - 3, r * .62), '#f8f2ff');
});
function drift(g, x, y, t, n = 6) {
  for (let i = 0; i < n; i++) { const u = (t * 2.2 + i / n) % 1; put(g, smokeSprite(), x - 6 - u * 86, y - 5 - u * u * 26 - (i % 3) * 3, i * 2 + u * 2, .25 + u * .85, undefined, (1 - u) * .95); }
}

/* ================= Sarı taksi ================= */
const taxiBody = () => part('taxi', 230, 130, 115, 72, g => {
  const body = new Path2D('M-96 24 L-97 -2 Q-97 -10 -88 -11 L-70 -13 L-56 -41 Q-52 -49 -42 -49 L26 -49 Q34 -49 38 -42 L52 -15 L84 -10 Q99 -7 100 6 L100 24 Q99 32 90 32 L-88 32 Q-96 31 -96 24 Z');
  cel(g, body, { fill: '#ffc715', shade: '#ee8d12', light: '#fff07a', lw: 4.5, d: 10 });
  g.save(); g.clip(body);
  // damalı şerit
  fill(g, rr(-100, -1, 204, 14, 0), '#fffaf2');
  for (let x = -100, i = 0; x < 104; x += 7, i++) { g.fillStyle = INK; g.fillRect(x, i & 1 ? -1 : 6, 7, 7); }
  fill(g, rr(-100, -3, 204, 2, 0), INK); fill(g, rr(-100, 13, 204, 2, 0), INK);
  fill(g, oval(10, -40, 70, 3.5), 'rgba(255,255,255,.55)'); fill(g, rr(-90, 17, 170, 2.4, 1), 'rgba(255,255,255,.55)');
  g.translate(2.2, .5); line(g, 'M-97 26 L-97 -2 Q-97 -10 -88 -11 L-70 -13 L-56 -41', 2, '#fff6c0'); g.restore();
  line(g, 'M-96 24 L-97 -2 Q-97 -10 -88 -11 L-70 -13 L-56 -41 Q-52 -49 -42 -49 L26 -49 Q34 -49 38 -42 L52 -15 L84 -10 Q99 -7 100 6 L100 24 Q99 32 90 32 L-88 32 Q-96 31 -96 24 Z', 4.5);
  // camlar
  const rear = new Path2D('M-64 -13 L-52 -39 Q-50 -43 -45 -43 L4 -43 L4 -13 Z'), front = new Path2D('M11 -43 L25 -43 Q30 -43 32 -39 L45 -13 L11 -13 Z');
  cel(g, rear, { fill: '#4a2f7a', shade: '#33205c', lw: 3.5, d: 8 }); cel(g, front, { fill: '#8fe4ff', shade: '#55b0ee', lw: 3.5, d: 6 });
  g.save(); g.clip(rear);
  fill(g, rr(-70, -18, 80, 8, 0), '#7c4a9a'); line(g, 'M-68 -18 H8', 1.6);
  // peçete kutusu (dantelli) ve limon kolonyası
  cel(g, rr(-59, -27, 17, 9, 2), { fill: '#ff6fae', shade: '#c8407e', light: '#ffb0d0', lw: 2, d: 3 });
  cel(g, new Path2D('M-54 -27 q1 -7 4 -6 q1 3 3 -1 q4 2 1 7 Z'), { fill: '#fff', lw: 1.4 });
  for (let x = -57; x < -43; x += 4) fill(g, oval(x, -22.5, 1), '#fff');
  cel(g, rr(-40, -32, 8, 14, 2.5), { fill: '#d8f23c', shade: '#96bc18', light: '#f6ffb0', lw: 2, d: 2 }); cel(g, rr(-38.5, -36.5, 5, 5, 1), { fill: '#1c9d63', lw: 1.6 }); fill(g, rr(-39, -28, 6, 5, 1), '#fffaf2'); fill(g, oval(-36, -25.5, 1.8), '#ffc715');
  g.restore();
  // şoför: kasketli, bıyıklı
  g.save(); g.clip(front);
  g.translate(-5, 0); fill(g, rr(15, -20, 26, 12, 5), '#5a2f78'); fill(g, oval(27, -27, 9, 10), '#c98a6a'); fill(g, blob([[17, -32], [22, -40], [33, -39], [40, -33], [30, -33]], .7), '#3c1a58');
  fill(g, blob([[27, -24], [33, -26], [39, -22], [33, -23]], .8), INK); fill(g, oval(32, -29, 1.6), INK);
  g.restore();
  fill(g, poly([[14, -40], [20, -40], [14, -24]]), 'rgba(255,255,255,.75)');
  // kapı, kol, far, stop, tampon, ayna
  line(g, 'M7 -12 V30 M-58 -10 Q-62 8 -56 30', 2.2); fill(g, rr(14, -9, 12, 4, 2), INK); fill(g, rr(-22, -9, 12, 4, 2), INK); fill(g, rr(15, -8.4, 7, 1.4, 1), '#fff6c0');
  cel(g, oval(94, 2, 5.5, 8), { fill: '#fffbe0', shade: '#ffd21e', lw: 2.6, d: 3 }); line(g, 'M93 -3 q3 3 2 8', 1, '#fff');
  cel(g, rr(-98, -6, 8, 12, 3), { fill: PAL.red, light: '#ff9a9a', lw: 2.4 });
  for (const x of [80, -106]) cel(g, rr(x, 23, 28, 10, 5), { fill: '#e8ecff', shade: '#9a8cc8', light: '#fff', lw: 3, d: 4 });
  cel(g, poly([[46, -20], [57, -24], [58, -13], [49, -12]]), { fill: '#ffc715', light: '#fff07a', lw: 2.4 });
  cel(g, rr(-93, 16, 22, 8, 1.5), { fill: '#fff', lw: 1.6 }); fill(g, rr(-93, 16, 4, 8, 0), PAL.blue); g.font = `6px ${FONT}`; g.textAlign = 'center'; g.fillStyle = INK; g.fillText('34 TKS', -79, 22.5);
  // davlumbazlar
  for (const x of [-58, 62]) { const a = new Path2D(); a.arc(x, 29, 23, Math.PI, 0); a.closePath(); fill(g, a, '#2b1240'); line(g, `M${x - 25} 29 A25 25 0 0 1 ${x + 25} 29`, 3); line(g, `M${x - 22} 20 A24 24 0 0 1 ${x - 6} 6`, 1.4, '#fff6c0'); }
});
const taxiTop = () => part('taxitop', 110, 40, 55, 20, g => {   // TAKSİ tepe lambası
  cel(g, rr(-18, 5, 36, 6, 2), { fill: '#453a66', lw: 2 });
  cel(g, new Path2D('M-22 6 L-18 -9 Q-17 -12 -13 -12 L13 -12 Q17 -12 18 -9 L22 6 Z'), { fill: '#fff6a8', shade: '#ffc928', light: '#fff', lw: 3, d: 4 });
  g.font = `10.5px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('TAKSİ', 0, -2.4, 33);
});
const meterBox = () => part('meter', 112, 46, 56, 23, g => {
  cel(g, rr(-48, -18, 96, 36, 8), { fill: '#453a66', shade: '#2b1f4a', light: '#8f7fc4', lw: 3.5, d: 5 });
  fill(g, rr(-43, -8, 86, 22, 4), '#14082a');
  g.font = `7.5px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL.goldL; g.fillText('TAKSİMETRE', 0, -13);
  for (const x of [-42, 42]) fill(g, oval(x, -13, 2.2), x < 0 ? PAL.red : PAL.green);
});
function taxi(g, v) {
  const t = v.t, air = v.air, sp = v.speed, land = v.land || 0, jump = v.jump || 0, sq = .2 * land - .1 * jump;
  const spin = t * sp / 19 % TAU;
  glow(g, 0, -4, 130, '#ffe86a', .34);
  if (!air) drift(g, -66, 46, t);
  // egzozdan köpük nitro
  for (let i = 0; i < 6; i++) { const u = (t * 3.2 + i / 6) % 1; drawFoam(g, { x: -102 - u * 70, y: 24 + Math.sin(i * 4) * 9 * u, r: 6 + (i % 3) * 2, k: u }); }
  const wy = 29 + (air ? 5 : 0) - 2 * land;
  g.save(); g.translate(0, 34); g.scale(1 + sq * .6, 1 - sq); g.translate(0, -34 + Math.sin(t * 26) * (air ? 0 : .8));
  // tavana kayışla bağlı tüp ve köpüğü
  for (let i = 0; i < 5; i++) { const u = (t * 2.6 + i / 5) % 1; drawFoam(g, { x: -88 - u * 56, y: -53 + u * u * 14, r: 4 + (i % 3) * 1.8, k: u }); }
  drawExtinguisher(g, -53, -59, -.04, .56);
  line(g, 'M-68 -68 L-70 -48 M-42 -68 L-40 -48', 5.5); line(g, 'M-68 -68 L-70 -48 M-42 -68 L-40 -48', 2.6, '#14c8b8');
  put(g, taxiBody(), 0, 0);
  // camdan sarkan kahraman: endişeli sırıtış
  g.save(); g.beginPath(); g.rect(-90, -130, 180, 118.5); g.clip();
  const bob = Math.sin(t * 9) * 1.2;
  if (!v.idle) drawHeroRider(g, { t, hip: [-24, 2 + bob], lean: .4, head: [8, -16, .08 + Math.sin(t * 6) * .04], nh: [-12, -4], fh: [-4, -13], face: air || (t % 2.6) < .5 ? 'happy' : 'worry', tie: 3.15 + Math.sin(t * 17) * .12, noBag: true });
  if (!v.idle && (t % 2.6) >= .5 && !air) { fill(g, new Path2D(`M-2 ${-25 + bob} q9 6 18 -1 q-1 10 -10 9 q-7 -1 -8 -8 Z`), '#fff'); line(g, `M-2 ${-25 + bob} q9 6 18 -1 q-1 10 -10 9 q-7 -1 -8 -8 Z M2 ${-20.5 + bob} q6 3 12 -1`, 1.5); }
  g.restore();
  line(g, 'M-64 -12 H4', 4.5); line(g, 'M-62 -13.5 H2', 1.2, '#fff6c0');
  if (!v.idle) {
  // pencereden dışarı sarkan kol: dirsek pervazda, el kapıda
  limb(g, [[-19, -20 + bob], [-12, -12]], 6.6, '#f3efff', INK, 2.2, false); limb(g, [[-12, -12], [-1, -2 + bob * .5]], 4.8, PAL.skin, INK, 2.2, false);
  cel(g, rr(-15.5, -15, 7, 6.5, 2), { fill: '#e9e2fb', lw: 1.5 }); cel(g, blob([[-4, -5], [3, -4], [4, 2], [-1, 4], [-5, 1]], .8), { fill: PAL.skin, shade: PAL.skinD, lw: 2, d: 2 }); line(g, 'M0 -1.5 l3 1 M-1 1 l3 1', 1, '#a8503c');
  }
  // nazar boncuğu
  const bx = 34 + Math.sin(t * 5.5) * 2.5;
  line(g, `M31 -43 L${bx} -35`, 1.2);
  for (const [r, c] of [[4.4, '#1f49c9'], [3, '#fff'], [1.9, '#4ad0ff'], [.9, INK]]) fill(g, oval(bx, -32, r), c);
  // tepe lambası ve taksimetre
  if (Math.sin(t * 9) > 0) glow(g, 28, -58, 30, '#fff08a', .8);
  put(g, taxiTop(), 28, -59);
  line(g, 'M14 -68 V-74 M58 -68 L44 -52', 3.5);
  const my = -88;
  glow(g, 44, my + 3, 56, '#8dff6a', .3);
  put(g, meterBox(), 44, my);
  const amount = Math.floor(v.meter || 0);
  g.font = `17px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b8ff6a';
  g.fillText(amount + ' ₺', 44, my + 4.2 - (amount & 1) * .4, 80);
  g.restore();
  wheel(g, -58, wy, 19, spin, sp); wheel(g, 62, wy, 19, spin, sp);
}

/* ================= Kurye motoru ================= */
const boxSprite = () => part('box', 100, 74, 50, 37, g => {
  // arka yüz (dikey yazı) ve yan yüz
  cel(g, poly([[-46, -25], [-29, -31], [-29, 29], [-46, 24]]), { fill: '#e5531a', shade: '#b23310', lw: 3, d: 4 });
  g.font = `9px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fffaf2';
  [...'KURYE'].forEach((c, i) => g.fillText(c, -37.5, -19.5 + i * 9.6));
  cel(g, rr(-29, -31, 74, 60, 6), { fill: '#ff8a1e', shade: '#e5621a', light: '#ffc46a', lw: 3.5, d: 7 });
  cel(g, rr(-25, -17, 66, 27, 5), { fill: '#fffaf2', shade: '#e6d6f6', lw: 2.6, d: 3 });
  g.font = `16.5px ${FONT}`; g.lineWidth = 1; g.strokeStyle = INK; g.fillStyle = INK; g.fillText('KURYE', 8, -2.6, 60); g.strokeText('KURYE', 8, -2.6, 60);
  line(g, 'M-25 -24 H40', 2, '#ffe0a0'); fill(g, rr(-25, 15, 66, 6, 2), PAL.teal); for (let x = -22; x < 38; x += 9) fill(g, poly([[x, 21], [x + 5, 15], [x + 8, 15], [x + 3, 21]]), '#fffaf2');
  cel(g, rr(0, -34, 16, 6, 2), { fill: '#453a66', lw: 2 });
  for (const [x, y] of [[-24, -26], [40, -26], [-24, 24], [40, 24]]) fill(g, oval(x, y, 1.8), '#7a2a10');
});
const bikeSprite = () => part('bike', 190, 100, 95, 46, g => {
  // arka taşıyıcı, motor, depo, sele, ön maşa
  line(g, 'M-44 26 L-30 -2 L-78 -6 M-30 -2 L-6 26 L22 20', 9); line(g, 'M-44 26 L-30 -2 L-78 -6 M-30 -2 L-6 26 L22 20', 4.5, '#6a648f');
  cel(g, rr(-16, 8, 34, 25, 8), { fill: '#8f89b8', shade: '#5a5486', light: '#e8ecff', lw: 3, d: 6 });
  cel(g, oval(2, 21, 9), { fill: '#e8ecff', shade: '#9d9ed0', lw: 2.2, d: 3 }); for (const y of [11, 15]) line(g, `M-12 ${y} H12`, 1.4);
  const tank = new Path2D('M-32 -2 Q-20 -9 -4 -5 Q6 -18 24 -16 Q38 -12 36 2 L24 14 Q4 8 -10 12 Q-28 12 -32 -2 Z');
  cel(g, tank, { fill: PAL.teal, shade: PAL.tealD, light: '#9ffff0', lw: 3.5, d: 7 });
  g.save(); g.clip(tank); line(g, 'M-30 6 Q4 -2 40 -8', 4, '#fffaf2'); line(g, 'M-30 11 Q4 4 40 -2', 1.8, PAL.gold); g.restore();
  cel(g, new Path2D('M-34 -4 Q-28 -11 -8 -9 Q0 -8 2 -4 Q-14 -1 -34 -4 Z'), { fill: '#3d2a66', light: '#8f7fc4', lw: 2.6, d: 3 });
  line(g, 'M52 27 L34 -14', 10); line(g, 'M52 27 L34 -14', 5, '#e8ecff'); line(g, 'M50 23 L36 -10', 1.6, '#fff');
  cel(g, new Path2D('M30 14 Q52 -2 74 18 L68 23 Q52 8 34 21 Z'), { fill: PAL.teal, shade: PAL.tealD, light: '#9ffff0', lw: 3, d: 4 });
  line(g, 'M36 -12 L30 -16', 7); line(g, 'M36 -12 L27 -16', 4, '#453a66');
  cel(g, oval(43, -7, 9, 10), { fill: '#e8ecff', shade: '#9d9ed0', lw: 3, d: 4 }); cel(g, oval(46, -7, 5.5, 7.5), { fill: '#fffbe0', shade: '#ffd21e', lw: 2, d: 3 });
  line(g, 'M36 -18 L40 -27', 2.4); cel(g, oval(41, -30, 5, 4, -.4), { fill: '#8fe4ff', light: '#fff', lw: 2 });
  cel(g, new Path2D('M-72 6 Q-48 -16 -20 8 L-27 11 Q-48 -6 -66 12 Z'), { fill: PAL.teal, shade: PAL.tealD, lw: 3, d: 4 });
  cel(g, rr(-76, 4, 7, 9, 2), { fill: PAL.red, light: '#ff9a9a', lw: 2 });
});
function flame(g, x, y, t, power) {
  const L = (34 + 8 * Math.sin(t * 41) + 5 * Math.sin(t * 67)) * power;
  glow(g, x - 8, y, 22 * power, '#dff4ff', .9);
  for (const [w, l, c] of [[11, 1, '#6f63b8'], [9, .92, '#c9ccff'], [6.4, .7, '#fffaf2'], [3, .45, '#fff']]) {
    fill(g, new Path2D(`M${x} ${y - w * .7} Q${x - L * l * .5} ${y - w * 1.25} ${x - L * l} ${y + Math.sin(t * 33) * 3} Q${x - L * l * .5} ${y + w * 1.25} ${x} ${y + w * .7} Z`), c);
  }
}
function kurye(g, v) {
  const t = v.t, air = v.air, sp = v.speed, land = v.land || 0, jump = v.jump || 0, flip = clamp(v.flip || 0, 0, 1);
  const spin = t * sp / 20 % TAU, sq = .18 * land - .08 * jump;
  glow(g, 0, -8, 115, '#8ffff0', .26);
  g.save();
  if (flip > 0 && flip < 1) g.rotate(-TAU * flip * flip * (3 - 2 * flip));
  if (jump > 0) { g.translate(-44, 46); g.rotate(-.42 * Math.sin(jump * Math.PI * .5)); g.translate(44, -46); }   // tek teker
  if (!air) drift(g, -48, 46, t, 5);
  const wy = 27 + (air ? 4 : 0) - 2 * land;
  wheel(g, -44, wy, 20, spin, sp);
  g.save(); g.translate(0, 34); g.scale(1 + sq * .6, 1 - sq); g.translate(0, -34 + Math.sin(t * 31) * (air ? .3 : .9));
  // egzoz: yangın tüpü ve köpük alevi
  flame(g, -68, 30, t, 1 + jump * .7);
  for (let i = 0; i < 4; i++) { const u = (t * 3 + i / 4) % 1; drawFoam(g, { x: -96 - u * 52, y: 30 + Math.sin(i * 5 + t * 8) * 7 * u, r: 4 + (i % 3) * 2, k: u }); }
  put(g, bikeSprite(), 0, 0);
  put(g, boxSprite(), -54 + Math.sin(t * 13) * .5, -37 + Math.sin(t * 26) * (air ? 0 : .8) - 2 * jump);
  const bob = Math.sin(t * 13) * 1;
  if (!v.idle) drawHeroRider(g, { t, ll: 19, hip: [-7, -9 + bob + 4 * land], lean: .62 + .12 * land - .2 * jump, head: [6, -15, -.04 + Math.sin(t * 7) * .03], nh: [30, -15], fh: [33, -17], nf: [15, 19, .1], ff: [21, 18, .1], face: flip > 0 && flip < 1 ? 'yay' : air ? 'happy' : 'focus', tie: 3.05 + Math.sin(t * 19) * .16, noBag: true, helmet: true });
  drawExtinguisher(g, -39, 30, 0, .55);
  g.restore();
  wheel(g, 52, wy, 20, spin, sp);
  g.restore();
}

/** v={type,x,y,t,vy,k,air,speed,meter,jump,land,flip,idle}; idle = boş, binilmeyi bekliyor */
export function drawVehicle(g, v) {
  const type = v.type || 'dolmus', t = v.t || 0, k = v.k ?? 1;
  if (type === 'dolmus') {
    const land = v.land || 0, sq = .16 * land - .08 * (v.jump || 0);
    if (!v.air && v.air !== undefined) drift(g, v.x - 70, v.y + 50, t);
    g.save(); g.translate(v.x, v.y + 50); g.scale(1 + sq * .6, 1 - sq); g.translate(0, -50);
    drawDolmus(g, { x: 0, y: 0, t, vy: v.vy || 0, k }); g.restore(); return;
  }
  if (k > 0 && k < .2 && Math.sin(t * 22) < -.3) return;          // süre biterken yanıp söner
  g.save(); g.translate(v.x, v.y); g.lineJoin = g.lineCap = 'round';
  g.rotate(clamp((v.vy || 0) * .00028, -.18, .18) + Math.sin(t * 9) * .008);
  (type === 'taksi' ? taxi : kurye)(g, { ...v, t, speed: v.speed ?? 520 });
  g.restore();
}

/* ================= Teslimat ================= */
export function drawParcel(g, p) {
  const k = clamp(p.k || 0, 0, 1), a = k > .85 ? (1 - k) / .15 : 1; if (a <= 0) return;
  glow(g, p.x, p.y, 24, '#fff08a', .7 * a);
  put(g, part('parcel', 36, 32, 18, 16, q => {
    cel(q, rr(-12, -10, 24, 21, 3), { fill: '#e8a860', shade: '#b8763a', light: '#ffd49a', lw: 3, d: 5 });
    fill(q, rr(-3.5, -9, 7, 19, 0), PAL.teal); line(q, 'M-3.5 -9 V10 M3.5 -9 V10', .8, PAL.tealD);        // koli bandı
    cel(q, rr(1, 0, 10, 8, 1), { fill: '#fff', lw: 1 }); line(q, 'M3 2.5 h6 M3 4.5 h4 M3 6.3 h6', .8);
    line(q, 'M-9.5 6 V1 M-11 3 l1.5 -2.5 l1.5 2.5 M-7 6 V1 M-8.5 3 l1.5 -2.5 l1.5 2.5', 1.1, PAL.redD);
  }), p.x, p.y, p.rot || 0, 1, 1, a);
}

export const CUSTOMERS = ['latte', 'simit', 'tea', 'dosya'];
const WHO = {
  latte: { top: '#ff6fae', topD: '#c8407e', leg: '#3a3f8c', hair: '#3d2038', skin: '#ffc196', door: '#14c8b8', doorD: '#0b8d95', style: 'bun' },
  simit: { top: '#ffc928', topD: '#e08a12', leg: '#7a4a9c', hair: '#cfc6dc', skin: '#f2b48a', door: '#2f7bff', doorD: '#1f49c9', style: 'amca' },
  tea: { top: '#3ed67a', topD: '#1c9d63', leg: '#5b3a72', hair: '#8a3c1c', skin: '#e99f74', door: '#ff8a2a', doorD: '#d0581a', style: 'scarf' },
  dosya: { top: '#6c8cff', topD: '#3f57c9', leg: '#2b2f6a', hair: '#241032', skin: '#ffcaa0', door: '#c95ad0', doorD: '#903a9c', style: 'office' }
};
const doorSprite = kind => part('door' + kind, 92, 132, 46, 122, g => {
  const c = WHO[kind];
  cel(g, new Path2D('M-33 0 V-86 Q-33 -112 0 -113 Q33 -112 33 -86 V0 Z'), { fill: '#ffe9c7', shade: '#e2bd98', light: '#fff8e4', lw: 2.6, d: 5 });
  const d = new Path2D('M-25 0 V-84 Q-25 -104 0 -104 Q25 -104 25 -84 V0 Z'); cel(g, d, { fill: c.door, shade: c.doorD, lw: 2.4, d: 7 });
  g.lineWidth = 1.8; g.strokeStyle = c.doorD; for (const [y, h] of [[-72, 28], [-36, 26]]) for (const x of [-19, 3]) g.stroke(rr(x, y, 16, h, 4));
  cel(g, new Path2D('M-17 -84 Q-16 -98 0 -98 Q16 -98 17 -84 Z'), { fill: '#8fe4ff', light: '#fff', lw: 2 }); line(g, 'M0 -97 V-84', 1.6);
  cel(g, oval(17, -46, 3.4), { fill: PAL.gold, light: PAL.goldL, lw: 1.6 });
  cel(g, rr(-40, -2, 80, 9, 3), { fill: '#d8b4c8', shade: '#a882a8', light: '#f6dce8', lw: 2.4, d: 3 });
  // saksıda sardunya
  cel(g, poly([[-44, -15], [-30, -15], [-33, -2], [-41, -2]]), { fill: '#e8744a', shade: '#b84a2a', lw: 2.2, d: 3 });
  for (const [x, y] of [[-42, -20], [-36, -24], [-31, -19]]) { cel(g, oval(x, y + 3, 5, 3.5), { fill: PAL.greenD, lw: 1.4 }); cel(g, oval(x, y, 3.2), { fill: PAL.red, lw: 1.4 }); }
});
const personSprite = (kind, happy) => part('cust' + kind + happy, 60, 100, 30, 88, g => {
  const c = WHO[kind];
  for (const x of [-9, 3]) { cel(g, rr(x, -26, 8, 23, 3.5), { fill: c.leg, lw: 2.4 }); cel(g, rr(x - 3, -6, 13, 7, 3.5), { fill: '#7c3a1f', light: '#c8793e', lw: 2.2 }); }
  const body = blob([[-13, -23], [-14, -40], [-8, -50], [8, -50], [14, -40], [13, -23]], .7);
  cel(g, body, { fill: c.top, shade: c.topD, light: 'rgba(255,255,255,.45)', lw: 2.8, d: 5 });
  if (c.style === 'office') { fill(g, poly([[-5, -50], [5, -50], [0, -38]]), '#fff'); line(g, 'M0 -46 l-2 10 l2 3 l2 -3 Z', 1.4, PAL.red); }
  else if (c.style === 'amca') { line(g, 'M0 -48 V-24', 1.4); for (const y of [-43, -35, -28]) fill(g, oval(2.5, y, 1.2), INK); }
  else line(g, 'M-12 -30 Q0 -27 12 -30', 1.6, '#fff');
  if (c.style === 'bun') { cel(g, oval(-12, -80, 8), { fill: c.hair, lw: 2.4 }); cel(g, blob([[-17, -54], [-19, -72], [0, -84], [18, -72], [15, -56]], .8), { fill: c.hair, lw: 2.6 }); }
  const headP = oval(0, -64, 15, 15.5);
  cel(g, headP, { fill: c.skin, shade: 'rgba(214,100,80,.45)', lw: 2.8, d: 4 });
  if (c.style === 'scarf') { cel(g, new Path2D('M-17 -55 Q-22 -80 0 -82 Q22 -80 17 -55 Q14 -70 0 -73 Q-14 -70 -17 -55 Z'), { fill: PAL.violet, shade: '#54249c', lw: 2.6, d: 4 }); for (const [x, y] of [[-12, -72], [-3, -78], [8, -76], [14, -66]]) fill(g, oval(x, y, 1.5), PAL.goldL); }
  else if (c.style === 'amca') { cel(g, new Path2D('M-16 -70 Q-14 -83 2 -82 Q16 -81 18 -71 Q4 -76 -16 -70 Z'), { fill: '#7a4a9c', shade: '#54307a', lw: 2.4, d: 3 }); fill(g, oval(-14, -62, 3, 5), c.hair); }
  else if (c.style === 'bun') cel(g, new Path2D('M-15 -68 Q-10 -82 4 -80 Q15 -77 15 -68 Q6 -74 -3 -71 Q-9 -72 -15 -68 Z'), { fill: c.hair, lw: 2 });
  else { cel(g, new Path2D('M-16 -64 Q-19 -82 0 -82 Q18 -82 16 -67 Q10 -76 -4 -73 Q-12 -71 -16 -64 Z'), { fill: c.hair, light: '#74405c', lw: 2.4, d: 3 }); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(oval(-5.5, -65, 5)); g.stroke(oval(7, -65, 5)); }
  if (happy) line(g, 'M-9 -65 q3 -5 6 0 M3 -65 q3 -5 6 0', 2.2);
  else { for (const x of [-5.5, 7]) { fill(g, oval(x, -65, 2.1, 2.7), INK); fill(g, oval(x + .7, -66, .8), '#fff'); } }
  line(g, 'M-9 -71 q3 -2 6 -1 M3 -72 q3 -1 6 1', 1.6);
  if (happy) { cel(g, new Path2D('M-6 -59 Q1 -56 8 -59 Q6 -51 1 -51 Q-4 -52 -6 -59 Z'), { fill: '#7a1c46', lw: 1.6 }); }
  else line(g, 'M-3 -55.5 q4 2.4 8 0', 1.8);
  if (c.style === 'amca') cel(g, new Path2D('M-8 -57 Q-2 -63 1 -59 Q4 -63 11 -57 Q5 -55 1 -57 Q-3 -55 -8 -57 Z'), { fill: '#e8e2f2', lw: 1.6 });
  fill(g, oval(-9, -59, 3, 2), 'rgba(255,80,120,.4)'); fill(g, oval(11, -59, 3, 2), 'rgba(255,80,120,.4)');
});
const bubbleSprite = (kind, happy) => part('bub' + kind + happy, 64, 64, 32, 30, g => {
  const b = new Path2D('M-22 -26 H22 Q28 -26 28 -20 V14 Q28 20 22 20 H8 L0 30 L-6 20 H-22 Q-28 20 -28 14 V-20 Q-28 -26 -22 -26 Z');
  cel(g, b, { fill: happy ? '#c8ffdc' : '#fffaf2', shade: happy ? '#86e6b0' : '#dccff2', lw: 3, d: 4 });
  if (happy) { line(g, 'M-14 -4 L-4 8 L16 -16', 9); line(g, 'M-14 -4 L-4 8 L16 -16', 4.5, PAL.green); return; }
  g.save(); g.translate(0, -3);
  if (kind === 'latte') { g.scale(.72, .72); g.translate(0, 3); icedCup(g, 'latte'); }
  else if (kind === 'simit') {
    g.lineWidth = 14; g.strokeStyle = INK; g.stroke(oval(0, 0, 13)); g.lineWidth = 9.5; g.strokeStyle = '#d9822e'; g.stroke(oval(0, 0, 13)); g.lineWidth = 2.4; g.strokeStyle = '#ffc46a'; g.stroke(oval(-1, -1.5, 13));
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; fill(g, oval(Math.cos(a) * (13 + (i & 1) * 2.4 - 1), Math.sin(a) * (13 + (i & 1) * 2.4 - 1), 1.3, .8, a), '#fff2cf'); }
  } else if (kind === 'tea') {
    cel(g, oval(0, 15, 17, 4), { fill: '#fff', shade: '#cfc3ee', lw: 2, d: 2 }); line(g, 'M-11 15.5 q11 4 22 0', 1.6, PAL.red);
    const gl = new Path2D('M-10 -14 C-3 -3 -10 2 -8 8 Q-7 14 0 14 Q7 14 8 8 C10 2 3 -3 10 -14 Z'); cel(g, gl, { fill: '#d9f6ff', lw: 2.4 });
    g.save(); g.clip(gl); g.fillStyle = '#d5421c'; g.fillRect(-14, -8, 28, 24); g.fillStyle = '#ff8a2a'; g.fillRect(-14, -8, 28, 4); g.restore(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(gl); line(g, 'M-4.5 -5 q2.5 7 0 12', 1.6, '#fff');
  } else {
    cel(g, new Path2D('M-18 -13 H-6 L-2 -8 H17 V15 H-18 Z'), { fill: PAL.blue, shade: PAL.blueD, lw: 2.6, d: 3 });
    cel(g, rr(-13, -15, 24, 12, 1), { fill: '#fff', lw: 1.6 }); line(g, 'M-9 -11 h16 M-9 -8 h11', 1, '#8a76b4');
    cel(g, new Path2D('M-18 -4 H17 L14 15 H-18 Z'), { fill: '#7fb0ff', shade: PAL.blue, light: '#c4dcff', lw: 2.6, d: 4 });
    cel(g, rr(-8, 2, 15, 6, 1.5), { fill: PAL.cream, lw: 1.4 });
  }
  g.restore();
});
/** Kapıda bekleyen müşteri; p={x,y (ayak),kind,state:'wait'|'happy',st} */
export function drawCustomer(g, p, t) {
  const kind = WHO[p.kind] ? p.kind : 'latte', c = WHO[kind], happy = p.state === 'happy', st = p.st || 0, ph = hash(kind.length * 7) * 6;
  const hop = happy ? Math.abs(Math.sin(st * 9)) * 12 * Math.max(.3, 1 - st * .4) : Math.abs(Math.sin(t * 4 + ph)) * 2.5;
  g.save(); g.lineJoin = g.lineCap = 'round';
  put(g, doorSprite(kind), p.x + 8, p.y);
  fill(g, oval(p.x, p.y + 1, 18 - hop * .4, 4), 'rgba(58,20,92,.25)');
  const y = p.y - hop;
  const arm = (sx, hx, hy, ex, ey) => { limb(g, [[p.x + sx, y - 43], [p.x + ex, y + ey], [p.x + hx, y + hy]], 6.5, c.top, INK, 2.4); fill(g, oval(p.x + hx, y + hy, 6), INK); fill(g, oval(p.x + hx, y + hy, 4.2), c.skin); };
  const wave = Math.sin(t * 11 + ph);
  if (happy) { arm(-10, -24 - wave * 2, -76, -26, -52); arm(10, 24 + wave * 2, -76, 26, -52); }
  put(g, personSprite(kind, happy ? 1 : 0), p.x, y);
  if (!happy) { arm(-10, -22 + wave * 8, -72 - Math.abs(wave) * 2, -27, -46); arm(10, 17, -28, 20, -38); }
  const pop = happy ? back(clamp(st * 5, 0, 1)) : 1 + .05 * Math.sin(t * 6);
  put(g, bubbleSprite(kind, happy ? 1 : 0), p.x + 2, p.y - 130 + Math.sin(t * 3 + ph) * 2.5, 0, pop);
  if (happy) for (let i = 0; i < 6; i++) { const u = clamp(st * 1.4 - i * .05, 0, 1); if (u < 1) { const a = -Math.PI * (.12 + i * .15); star4(g, p.x + Math.cos(a) * (24 + u * 48), p.y - 64 + Math.sin(a) * (30 + u * 36) + u * u * 26, 8 * (1 - u), i & 1 ? PAL.goldL : '#fff'); } }
  g.restore();
}

/* ================= Araç bandı ================= */
const BAND = { dolmus: ['#ff5a2e', PAL.yellow, '#fff3b0', PAL.white], taksi: ['#2b1240', '#ffc715', '#fff6a8', PAL.white], kurye: ['#0b8d95', '#ff8a1e', '#ffd9a0', PAL.white] };
/** Motorun banner() yerleşimi; k 0..1 (0.95 sn) */
export function drawBanner(g, W, k, type, t) {
  const a = clamp(k / .16, 0, 1) * clamp((1 - k) / .2, 0, 1), h = 176 * a, y = 262; if (h < 2) return;
  const [edge, mid, streak, text] = BAND[type] || BAND.dolmus, slide = 1 - ease(clamp(k / .3, 0, 1)), out = Math.max(0, k - .75);
  g.save(); g.beginPath(); g.rect(0, y - h / 2, W, h); g.clip();
  g.fillStyle = edge; g.fillRect(0, y - 90, W, 180); g.fillStyle = mid; g.fillRect(0, y - 64, W, 128);
  if (type === 'taksi') for (let x = -((t * 900) % 36), i = 0; x < W + 18; x += 18, i++) { g.fillStyle = i & 1 ? INK : '#fffaf2'; g.fillRect(x, y - 82, 18, 9); g.fillRect(x, y + 73, 18, 9); g.fillStyle = i & 1 ? '#fffaf2' : INK; g.fillRect(x, y - 73, 18, 9); g.fillRect(x, y + 64, 18, 9); }
  g.fillStyle = streak; for (let i = 0; i < 14; i++) { const x = W + 200 - ((t * (1500 + i * 90) + i * 311) % (W + 500)); g.fillRect(x, y - 60 + i * 9, 190, 3); }
  const s = type === 'taksi' ? 1.12 : type === 'kurye' ? 1.34 : 1.35, x = W * .27 - slide * W * .7 + out * W * 2, dy = type === 'taksi' ? 24 : type === 'kurye' ? 14 : 10;
  g.save(); g.translate(x, y + dy); g.scale(s, s); zoomed(s, () => drawVehicle(g, { type, x: 0, y: 0, t, vy: 0, k: 1, air: true, speed: 900, meter: 34 + t * 9 % 60 })); g.restore();
  const name = (VEH[type] || VEH.dolmus).name;
  g.font = `62px ${FONT}`; const size = Math.min(type === 'kurye' ? 84 : 62, 62 * W * .5 / g.measureText(name).width);
  label(g, name, W * .68 + slide * W * .7 + out * W, y + 2, size, text);
  if (type === 'kurye') label(g, 'KAPIYA 10 DAKİKADA', W * .68 + slide * W + out * W, y + 50, 18, PAL.goldL);
  g.restore();
  g.fillStyle = INK; g.fillRect(0, y - h / 2 - 5, W, 6); g.fillRect(0, y + h / 2 - 1, W, 6);
}

/* ================= Köpük geçişi ================= */
const clump = v => sprite('veh:clump' + v, 300, 300, 150, 150, g => {
  const C = [[0, 0, 105]];
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + v; C.push([Math.cos(a) * (88 + hash(v * 13 + i) * 14), Math.sin(a) * (88 + hash(v * 17 + i) * 14), 30 + hash(v * 29 + i) * 14]); }
  for (const [x, y, r] of C) fill(g, oval(x, y, r + 3.5), '#8f86d0');
  const all = new Path2D(); for (const [x, y, r] of C) { all.moveTo(x + r, y); all.arc(x, y, r, 0, TAU); }
  fill(g, all, '#bcbdf4'); g.save(); g.clip(all);
  for (const [x, y, r] of C) fill(g, oval(x - 8, y - 11, r * .92), '#e6e8ff');
  for (const [x, y, r] of C) fill(g, oval(x - 15, y - 21, r * .7), '#fffaf2');
  for (let i = 0; i < 24; i++) { const a = hash(v * 97 + i * 7.13) * TAU, d = Math.sqrt(hash(v * 41 + i * 3.71 + 50)) * 100, x = Math.cos(a) * d, y = Math.sin(a) * d, r = 3 + hash(v * 7 + i * 5.3) ** 2 * 15; fill(g, oval(x, y, r), '#e8eaff'); g.lineWidth = 1.6; g.strokeStyle = '#b9b4ec'; g.stroke(oval(x, y, r)); fill(g, oval(x - r * .3, y - r * .35, r * .35, r * .25, -.5), '#fff'); }
  g.restore();
}, .7);                                   // köpük yumuşak: düşük çözünürlük yeter, dolgu maliyeti yarıya iner
const COLS = W => Math.ceil(W / 170) + 1;
const cell = (W, i, j) => [i * W / (COLS(W) - 1) + (j & 1 ? 45 : -15), 20 + j * (H - 40) / 3];
const clumpAt = (g, i, j, n, x, y, s, spin = 0) => put(g, clump((i + j * 2 + i * j) % 3), x, y, n * 2.1 + spin, s);
/** Kayarken ve tam kaplarken tek resim çizilir */
const wall = W => sprite('veh:wall' + Math.round(W), W + 460, H + 80, 210, 40, g => {
  for (let j = 0; j < 4; j++) for (let i = 0; i < COLS(W); i++) clumpAt(g, i, j, j * COLS(W) + i, ...cell(W, i, j), 1);
}, .7);
/** Bölüm geçişi: 0→.5 köpük duvarı ekranı kaplar, .5→1 patlayıp açılır */
export function drawWipe(g, W, k, t) {
  k = clamp(k, 0, 1); if (k <= 0 || k >= 1) return;
  const cover = ease(clamp(k / .44, 0, 1)), u = clamp((k - .55) / .45, 0, 1), off = -(1 - cover) * (W + 380);
  g.save();
  if (k >= .44 && k <= .56) { g.fillStyle = '#eef0ff'; g.fillRect(-20, -20, W + 40, H + 40); }
  else if (k < .5) { g.fillStyle = '#eef0ff'; g.fillRect(-20, -20, Math.max(0, W * cover * 1.12 + off * .25 - 40), H + 40); }
  if (u <= 0) put(g, wall(W), off, Math.sin(t * 9) * 3);
  else for (let j = 0; j < 4; j++) for (let i = 0; i < COLS(W); i++) {      // ortadan dışa patlama
    const [bx, by] = cell(W, i, j), dx = bx - W / 2, dy = by - H / 2, d = Math.hypot(dx, dy) || 1;
    const q = clamp(u * 1.35 - (d / W) * .25, 0, 1), m = q * q * (3 - 2 * q), x = bx + dx / d * m * W * .75, y = by + dy / d * m * H * .85 + q * q * 90, sc = 1 - m * .75;
    if (x < -200 || x > W + 200 || y > H + 200 || y < -200) continue;
    clumpAt(g, i, j, j * COLS(W) + i, x, y, sc, m * ((i + j) & 1 ? 1.4 : -1.4));
  }
  // uçuşan topaklar
  for (let i = 0; i < 26; i++) {
    const h1 = hash(i + 3), h2 = hash(i + 61);
    if (u > 0) { const a = h1 * TAU, d = ease(u) * (160 + h2 * W * .6); drawFoam(g, { x: W / 2 + Math.cos(a) * d, y: H / 2 + Math.sin(a) * d * .7 + u * u * 120, r: 16 + h2 * 22, k: u }); }
    else if (cover < 1) drawFoam(g, { x: W * cover * 1.15 + off * .12 + 40 + h2 * 110 - 60, y: h1 * H, r: 8 + h2 * 20, k: (t * 1.7 + h1) % 1 * .7 });
  }
  // duvarın önünde kayarak fren yapan kahraman
  if (k < .62) {
    const q = ease(clamp(k / .5, 0, 1)), x = lerp(200, W * .66, q), y = 422 - Math.max(0, k - .5) * 500;
    for (let i = 0; i < 7; i++) { const v = (t * 3 + i / 7) % 1; put(g, smokeSprite(), x + 34 + v * 66, 464 - v * 26 - (i % 3) * 5, i, .3 + v * .8, undefined, 1 - v); }
    const al = k > .56 ? clamp((.62 - k) / .06, 0, 1) : 1;
    glow(g, x, y - 6, 120, '#8f86ff', .55 * al);
    g.save(); g.translate(x, y + 46); g.scale(1.6, 1.6); g.rotate(-.24); g.translate(-x, -y - 46);
    zoomed(1.6, () => drawHero(g, { x, y, pose: 'gallop', t, dist: 14, k: 0, vy: 0, thrust: 0, shoot: 0, hurt: .1, alpha: al }));
    g.restore();
    fill(g, oval(x + 44, 468, 34, 3), 'rgba(58,20,92,.3)');
  }
  g.restore();
}

/* ================= Bölüm kartı ================= */
const fit = (g, text, size, max) => { g.font = `${size}px ${FONT}`; return Math.min(size, size * max / g.measureText(text).width); };
const cardSprite = c => part('card' + c.n + c.title + c.sub + c.clock, 440, 170, 220, 85, g => {
  const plate = new Path2D();
  plate.roundRect(-200, -58, 400, 116, 16);
  fill(g, rr(-196, -50, 400, 116, 16), 'rgba(43,18,64,.3)');
  cel(g, plate, { fill: '#fffaf2', shade: '#e4d4f4', lw: 4.5, d: 8 });
  g.save(); g.clip(plate);
  fill(g, rr(-200, -58, 98, 116, 0), PAL.teal); fill(g, rr(-200, 34, 98, 24, 0), PAL.tealD);
  fill(g, rr(-102, 40, 302, 18, 0), PAL.yellow); for (let x = -96; x < 210; x += 20) fill(g, poly([[x, 58], [x + 11, 40], [x + 18, 40], [x + 7, 58]]), PAL.orange);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (const r of [24, 36, 48]) g.stroke(oval(-200, 58, r));
  g.restore();
  g.lineWidth = 4.5; g.strokeStyle = INK; g.stroke(plate);
  g.setLineDash([5, 6]); line(g, 'M-102 -56 V56', 2.4); g.setLineDash([]);
  for (const y of [-58, 58]) { fill(g, oval(-102, y, 8), INK); }
  label(g, 'BÖLÜM', -151, -31, 17, PAL.white);
  label(g, String(c.n), -151, 8, 52, PAL.goldL);
  g.font = `10px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#d6fff8'; g.fillText('TEK BİNİŞ', -151, 49);
  label(g, c.title, 49, -13, fit(g, c.title, 36, 276), PAL.red);
  g.font = `${fit(g, c.sub, 16, 280)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(c.sub, 49, 20);
  // saat
  cel(g, rr(96, -78, 92, 32, 16), { fill: INK, line: '#fffaf2', lw: 3 });
  cel(g, oval(113, -62, 10), { fill: '#fffaf2', lw: 1.6 }); line(g, 'M113 -68 V-62 L117 -60', 2);
  g.font = `17px ${FONT}`; g.fillStyle = PAL.goldL; g.fillText(c.clock, 154, -61);
});
/** 2.2 sn bölüm kartı; üst orta, kahramanı (x<330) örtmez */
export function drawChapterCard(g, W, k, c, t) {
  k = clamp(k, 0, 1); if (k <= 0 || k >= 1) return;
  const i = clamp(k / .16, 0, 1), o = clamp((k - .85) / .15, 0, 1);
  const x = Math.max(560, W * .57), y = lerp(-110, 182, back(i)) - o * o * 300;
  const rot = -.045 + (1 - i) * .16 + Math.sin(t * 2.6) * .006 - o * .1;
  g.save(); g.globalAlpha *= 1 - o * o;
  put(g, cardSprite(c), x, y, rot);
  // parlama süpürmesi ve yıldızlar
  if (k > .2 && k < .5) { const u = (k - .2) / .3; g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.roundRect(-198, -56, 396, 112, 14); g.clip(); g.fillStyle = 'rgba(255,255,255,.5)'; const q = -250 + u * 500; g.fill(poly([[q, -60], [q + 36, -60], [q + 6, 60], [q - 30, 60]])); g.restore(); }
  if (i >= 1) for (const [dx, dy, p] of [[-212, -52, 0], [210, 44, 2], [196, -40, 4]]) star4(g, x + dx, y + dy, 6 + 5 * Math.abs(Math.sin(t * 4 + p)), PAL.goldL);
  g.restore();
}

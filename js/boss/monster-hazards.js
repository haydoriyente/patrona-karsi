// Yeni saldırılar: evrak duvarı, tavandan/yerden dev dolap yumruk, "ACİL" bağırış halkası, casus kamera.
import { PAL, sprite, put, rr, oval, poly, blob, cel, limb, glow, label, clamp, back, hash } from '../gfx.js';
import { TAU, CYAN, MAG, GOO, seg, smooth, stroke, sheet, tentacle, warnSign } from './monster-parts.js';

/* ---------------- Evrak duvarı ---------------- */
const WW = 100, WH = 480;
const column = () => sprite('haz-wall', WW + 12, WH, 6, 0, g => {
  const cols = ['#ff5a5a', '#ffb428', '#2fd8a8', '#3a8cff', '#c86aff'];
  for (let i = 0, y = 0; y < WH; i++) {
    const paper = i % 2 === 1, h = paper ? 26 : 38, x = (hash(i * 3.1) - .5) * 8;
    if (paper) {
      cel(g, rr(x + 4, y, WW - 8, h, 3), { fill: '#fffaf0', shade: '#cfc0e8', lw: 3, d: 6 });
      for (let j = 6; j < h - 2; j += 5) stroke(g, [[x + 8, y + j], [x + WW - 8 - hash(i + j) * 14, y + j]], 1.4, '#a898d0');
    } else {
      cel(g, rr(x, y, WW, h, 5), { fill: cols[(i >> 1) % 5], shade: GOO, light: '#ffffff', lw: 3.5, d: 8 });
      cel(g, rr(x + 10, y + 8, 48, h - 16, 3), { fill: PAL.white, lw: 2 });
      cel(g, oval(x + WW - 16, y + h / 2, 6), { fill: PAL.navyD, lw: 2.5 });
      g.save(); g.translate(x + 34, y + h / 2); g.rotate((hash(i) - .5) * .3); label(g, 'RET', 0, 0, 19, '#e0203a', 'center', null, 0); g.strokeStyle = '#e0203a'; g.lineWidth = 2; g.strokeRect(-22, -11, 44, 22); g.restore();
    }
    y += h;
  }
});
const cap = () => sprite('haz-cap', 132, 40, 66, 20, g => {
  const q = rr(-58, -12, 116, 24, 8);
  g.lineWidth = 12; g.strokeStyle = PAL.ink; g.stroke(q); g.fillStyle = PAL.yellow; g.fill(q);
  g.save(); g.clip(q); for (let x = -70; x < 70; x += 24) { g.fillStyle = '#e0203a'; g.fill(poly([[x, 14], [x + 14, -14], [x + 26, -14], [x + 12, 14]])); } g.restore();
  g.lineWidth = 3; g.strokeStyle = '#ffffff'; g.stroke(rr(-55, -9, 110, 18, 6));
});

function wall(g, a, t) {
  const s = column(), r = s.img.width / s.w, top = a.gy - a.gh / 2, bot = a.gy + a.gh / 2, pulse = .5 + .5 * Math.sin(t * 9);
  const part = (y, h, sy) => { if (h > 1) g.drawImage(s.img, 0, sy * r, s.img.width, h * r, a.x - 56, y, s.w, h); };
  for (let y = 40; y < 480; y += 110) if (y < top || y > bot) glow(g, a.x, y, 92, MAG, .4);
  part(0, top, WH - top);
  part(bot, 470 - bot, 0);
  // açıklık: parlayan kenarlar ve ok
  for (const [y, d] of [[top, -1], [bot, 1]]) { glow(g, a.x, y - d * 8, 62, '#fff27a', .45 + pulse * .35); put(g, cap(), a.x, y + d * 8); }
  g.globalAlpha = .55 + pulse * .45;
  for (const d of [-1, 1]) { const y = a.gy + d * (a.gh / 2 - 30 - pulse * 6); stroke(g, [[a.x - 18, y - d * 10], [a.x, y + d * 6], [a.x + 18, y - d * 10]], 9, PAL.ink); stroke(g, [[a.x - 18, y - d * 10], [a.x, y + d * 6], [a.x + 18, y - d * 10]], 4, '#7dffb0'); }
  g.globalAlpha = 1;
  // uçuşan kâğıtlar
  for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i / 4) % 1; put(g, sheet(), a.x + 44 + u * 90, 60 + hash(i + 2) * 360 + u * 40, t * 6 + i, .7 * Math.cos(t * 7 + i), .7, 1 - u); }
}

/* ---------------- Dev dolap yumruk ---------------- */
// yerden vuruş yönünde çizilir (yukarı -y); tavanda aynalanır, o yüzden yazısız
const fist = () => sprite('haz-fist', 160, 160, 80, 14, g => {
  const q = rr(-58, 18, 116, 112, 16);
  g.lineWidth = 13; g.strokeStyle = CYAN; g.stroke(q);
  cel(g, q, { fill: '#7686c4', shade: '#3c4484', light: '#b4c2f4', lw: 5, d: 14 });
  for (const y of [62, 94]) {
    cel(g, rr(-48, y, 96, 28, 6), { fill: '#8fa0d8', shade: '#4c5698', light: '#d4deff', lw: 4, d: 7 });
    cel(g, rr(-18, y + 6, 36, 10, 3), { fill: PAL.white, lw: 2 }); cel(g, rr(-22, y + 19, 44, 6, 3), { fill: '#eef2ff', lw: 2 });
  }
  // boğumlar
  for (let i = 0; i < 4; i++) {
    const x = -57 + i * 28.5;
    cel(g, blob([[x, 46], [x, 10], [x + 14, -2], [x + 28, 10], [x + 28, 46]], .45), { fill: '#a8b6e8', shade: '#5a64a8', light: '#e4ecff', lw: 4.5, d: 8 });
    cel(g, rr(x + 6, 18, 16, 8, 3), { fill: PAL.gold, shade: '#d07a00', lw: 2, d: 3 });
  }
  cel(g, blob([[-56, 56], [-74, 40], [-62, 24], [-40, 46], [-10, 50], [-16, 66], [-44, 68]], .55), { fill: '#a8b6e8', shade: '#5a64a8', light: '#e4ecff', lw: 4.5, d: 8 });
});

function slam(g, a, t) {
  const up = a.from !== 'ceil', y0 = up ? 470 : 0, warn = a.kind === 'slam-warn', k = clamp(a.k ?? 0, 0, 1), reach = a.reach ?? 260, pulse = .5 + .5 * Math.sin(t * (12 + k * 20));
  g.save(); g.translate(a.x, y0); g.scale(1, up ? 1 : -1);
  if (warn) {
    // önce gölge: büyür, koyulaşır
    glow(g, 0, 0, 80 + k * 60, MAG, .5 + pulse * .4);
    g.fillStyle = '#0a0424'; g.globalAlpha = .45 + k * .45; g.fill(oval(0, 0, 24 + k * 50, 8 + k * 14));
    g.fillStyle = '#ff2f6e'; g.globalAlpha = .1 + k * .18 + pulse * .08; g.fillRect(-50, -reach, 100, reach);
    g.globalAlpha = .5 + pulse * .5; g.setLineDash([14, 10]); g.lineDashOffset = -t * 90; g.lineWidth = 4; g.strokeStyle = PAL.yellow; g.strokeRect(-50, -reach, 100, reach); g.setLineDash([]);
    g.globalAlpha = 1;
    g.save(); g.translate(Math.sin(t * 40) * k * 3, 30 - k * 66); put(g, fist(), 0, 0); g.restore();
    g.restore();
    warnSign(g, a.x, up ? y0 - reach - 28 : reach + 36, (.75 + pulse * .25) * Math.min(1, .4 + k * 4));
    return;
  }
  const ext = k < .18 ? back(k / .18) : 1 - smooth(seg(k, .75, 1)), len = reach * ext;
  if (ext > .02) {
    if (len > 100) tentacle(g, 0, 40, Math.sin(t * 8) * 20, -(len - 120) * .5, 0, -(len - 110), 70, t, 1, 6, '#4c2f9a', false);
    put(g, fist(), 0, -len);
  }
  g.fillStyle = GOO; g.fill(oval(0, 2, 66, 16));
  if (k < .5) {
    // darbe: toz, parça ve halka
    const u = seg(k, .02, .5);
    glow(g, 0, 0, 130 * (1 - u), '#ffd27a');
    g.lineWidth = 9 * (1 - u); g.strokeStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, 40 + u * 130, 10 + u * 30, 0, 0, TAU); g.stroke();
    for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1; put(g, sheet(), s * (40 + u * (40 + hash(i) * 110)), -Math.sin(u * Math.PI) * (20 + hash(i + 2) * 90), u * 8 + i, .8 * Math.cos(u * 9 + i), .8, 1 - u); }
  }
  g.restore();
}

/* ---------------- Bağırış halkası ---------------- */
const word = () => sprite('haz-word', 66, 34, 33, 17, g => label(g, 'ACİL', 0, 0, 21, PAL.yellow, 'center', PAL.ink, 7));

function ring(g, a, t, W) {
  const mid = a.a ?? a.o?.a ?? Math.PI, gap = a.w ?? a.o?.w ?? .36, from = mid + gap / 2, span = TAU - gap, r = a.r;
  const arc = (width, color) => { g.beginPath(); g.arc(a.x, a.y, r, from, from + span); g.lineWidth = width; g.strokeStyle = color; g.stroke(); };
  g.lineCap = 'butt'; arc(34, '#ff2f6e44'); arc(17, PAL.ink); arc(10, '#ff3da8'); arc(3, '#ffffff');
  const n = Math.max(3, Math.floor(r * span / 86));
  for (let i = 0; i < n; i++) {
    const q = from + span * (i + .5) / n, x = a.x + Math.cos(q) * r, y = a.y + Math.sin(q) * r;
    if (x < -40 || x > W + 40 || y < -40 || y > 580) continue;
    // yazı halkanın üstünde yürür; alt yarıda ters dönmesin
    let rot = q + Math.PI / 2; if (Math.sin(q) > 0) rot -= Math.PI;
    put(g, word(), x, y, rot, Math.min(1, r / 110));
  }
  // açık dilimin uçları parlar
  for (const q of [from, from + span]) { const x = a.x + Math.cos(q) * r, y = a.y + Math.sin(q) * r; glow(g, x, y, 34, '#7dffb0'); g.fillStyle = '#7dffb0'; g.fill(oval(x, y, 11)); g.lineWidth = 4; g.strokeStyle = PAL.ink; g.stroke(oval(x, y, 11)); }
}

/* ---------------- Casus kamera ---------------- */
const drone = () => sprite('haz-drone', 84, 60, 42, 30, g => {
  for (const s of [-1, 1]) { limb(g, [[s * 12, -6], [s * 28, -16]], 6, '#8d86c8', PAL.ink, 3, false); cel(g, rr(s * 28 - 4, -22, 8, 10, 3), { fill: '#cfc9f4', lw: 2.5 }); }
  const q = blob([[-22, -10], [0, -18], [22, -10], [20, 14], [0, 22], [-20, 14]], .6);
  g.lineWidth = 8; g.strokeStyle = '#ff3d6e'; g.stroke(q); cel(g, q, { fill: '#d9e4ff', shade: '#6a74b8', light: '#ffffff', lw: 4, d: 8 });
  cel(g, oval(-5, 3, 13), { fill: PAL.navyD, lw: 3 }); g.fillStyle = '#ff2038'; g.fill(oval(-6, 3, 7.5)); g.fillStyle = '#ffffff'; g.fill(oval(-9, 0, 2.6));
  label(g, 'İK', 13, 9, 9, PAL.ink, 'center', null, 0);
});

function cam(g, a, t) {
  const k = (a.r ?? 20) / 20, x = a.x, y = a.y + Math.sin(t * 9 + a.x * .02) * 3;
  glow(g, x, y, 46 * k, '#ff3d4a', .6);
  put(g, drone(), x, y, Math.sin(t * 6) * .09, k);
  g.fillStyle = '#ffffffb0';
  for (const s of [-1, 1]) g.fill(oval(x + s * 28 * k, y - 23 * k, (8 + Math.abs(Math.sin(t * 47 + s)) * 14) * k, 2.6 * k));
  if (Math.sin(t * 8) > 0) { g.fillStyle = '#ff2038'; g.fill(oval(x + 12 * k, y - 8 * k, 3.4 * k)); }
}

export function drawHazard(g, a, t, W) {
  if (a.kind === 'wall') wall(g, a, t);
  else if (a.kind === 'slam' || a.kind === 'slam-warn') slam(g, a, t);
  else if (a.kind === 'ring') ring(g, a, t, W);
  else if (a.kind === 'cam') cam(g, a, t);
}

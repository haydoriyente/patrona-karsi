// Patron saldırılarının çizimi.
import { PAL, sprite, put, oval, poly, blob, lin, cel, glow, label, clamp, ease, back, hash } from '../gfx.js';
import { drawHazard } from './monster-hazards.js';
import { TAU, MAG, ACID, GOO, seg, smooth, fillPath, stroke, tentacle, mailSprite, flapWing, clockSprite, inviteSprite, warnSign } from './monster-parts.js';

const beamTile = () => sprite('boss-beam', 130, 72, 0, 36, g => {
  g.fillStyle = lin(g, 0, -34, 0, 34, ['#ff2f6e', '#ff5aa8', '#8a3cf0', '#ff5aa8', '#ff2f6e']); g.fillRect(0, -32, 130, 64);
  for (const y of [-32, 23]) {
    g.save(); g.beginPath(); g.rect(0, y, 130, 9); g.clip(); g.fillStyle = PAL.yellow; g.fillRect(0, y, 130, 9);
    for (let x = -26; x < 150; x += 26) fillPath(g, poly([[x, y + 9], [x + 9, y], [x + 22, y], [x + 13, y + 9]]), PAL.ink);
    g.restore();
  }
  for (const y of [-33, 33, -22.5, 22.5]) stroke(g, [[-4, y], [134, y]], Math.abs(y) > 30 ? 4 : 2.5, PAL.ink);
});

const ballSprite = () => sprite('boss-paper', 46, 46, 23, 23, g => {
  cel(g, poly([[-16, -7], [-9, -17], [1, -13], [10, -18], [17, -6], [13, 1], [18, 10], [6, 17], [-3, 13], [-13, 16], [-18, 5], [-13, 0]]), { fill: PAL.white, shade: '#b9a8e8', light: '#ffffff', lw: 3.5, d: 7 });
  stroke(g, [[-9, -17], [-4, -4], [-13, 0]], 2, '#9a88cc'); stroke(g, [[-4, -4], [8, -2], [10, -18]], 2, '#9a88cc'); stroke(g, [[8, -2], [3, 8], [6, 17]], 2, '#9a88cc'); stroke(g, [[-13, 8], [3, 8]], 1.8, PAL.red);
});

const blobSprite = () => sprite('boss-slime', 90, 66, 56, 33, g => {
  // toner topağı: baş solda (+x yönüne döndürülür), kuyruk geride
  const q = blob([[24, 0], [14, -19], [-6, -17], [-26, -8], [-50, -2], [-28, 6], [-10, 19], [12, 18]], .65);
  g.lineWidth = 9; g.strokeStyle = MAG; g.stroke(q); cel(g, q, { fill: '#33145e', shade: GOO, light: '#8a54d8', lw: 4, d: 7 });
  fillPath(g, oval(6, -9, 9, 4, .4), '#ffffffc0');
  for (const [x, y, r] of [[2, 3, 5.5], [15, -1, 4]]) { fillPath(g, oval(x, y, r), ACID); fillPath(g, oval(x + 1.5, y, r * .3, r * .75), GOO); }
});

function floorCracks(g, k, t) {
  const path = new Path2D(), L = 24 + ease(k) * 66;
  for (const [dx, dy] of [[-1, 2], [-.75, 14], [.8, 9], [1, -1], [-.4, 24], [.35, 26]]) { path.moveTo(0, 2); path.lineTo(dx * L * .35, dy * .2 - 3); path.lineTo(dx * L * .6, dy * .7 + 2); path.lineTo(dx * L, dy * k); }
  g.lineWidth = 9; g.strokeStyle = GOO; g.stroke(path); g.lineWidth = 2.5 + Math.sin(t * 22) * 1.2; g.strokeStyle = ACID; g.stroke(path);
}

function strike(g, a, t) {
  const up = a.from !== 'ceil', y0 = up ? 470 : 0, dir = up ? 1 : -1, warn = a.kind === 'tentacle-warn', k = clamp(a.k ?? 0, 0, 1), reach = a.reach ?? 220;
  g.save(); g.translate(a.x, y0); g.scale(1, dir);
  // çalışma alanı: yerde yukarı -y; tavanda aynalanır
  const pulse = .5 + .5 * Math.sin(t * (12 + k * 20));
  glow(g, 0, 0, 56 + (warn ? k * 40 : 30), warn ? MAG : ACID, .55 + pulse * .4);
  if (warn) {
    // tehlike sütunu: nereye kadar uzanacağı okunur
    g.fillStyle = MAG; g.globalAlpha = .1 + k * .14 + pulse * .07; g.fillRect(-28, -reach, 56, reach); g.globalAlpha = .5 + pulse * .5;
    g.setLineDash([12, 10]); g.lineDashOffset = t * 90; g.lineWidth = 3; g.strokeStyle = PAL.yellow; g.strokeRect(-28, -reach, 56, reach); g.setLineDash([]); g.globalAlpha = 1;
  }
  g.fillStyle = GOO; g.fill(oval(0, 1, 30 + k * 14 + (warn ? 0 : 12), 9 + k * 3));
  floorCracks(g, warn ? k : 1, t);
  if (warn) {
    const len = 16 + k * 34;
    tentacle(g, 0, 10, Math.sin(t * 17) * 14, -len * .5, Math.sin(t * 13) * 16, -len, 22, t * 4, 1, 7, '#8a2f9c', false);
    for (let i = 0; i < 6; i++) {
      const u = (t * 1.8 + hash(i)) % 1, x = (hash(i + 3) - .5) * 80;
      if (up) { g.fillStyle = i % 2 ? '#d9d4f6' : '#7f74c0'; g.fillRect(x, -Math.sin(u * Math.PI) * (18 + k * 34), 6, 6); }
      else { g.fillStyle = GOO; g.fill(oval(x * .6, -u * u * 130, 3.5, 4 + u * 8)); g.fillStyle = MAG; g.fill(oval(x * .6 - 1, -u * u * 130, 1.2, 2)); }
    }
    g.restore();
    warnSign(g, a.x, up ? y0 - reach - 26 : reach + 34, (.62 + pulse * .2) * Math.min(1, .4 + k * 4));
    return;
  }
  const ext = k < .18 ? back(k / .18) : 1 - smooth(seg(k, .78, 1)), len = Math.max(8, reach * ext - 26), w = Math.sin(t * 9 + a.x) * 22;
  if (ext > .03) tentacle(g, 0, 24, -w * 1.5, -len * .55, w * .35, -len, 50, t * 2.4, 1, 10, '#4c2f9a', true);
  g.fillStyle = GOO; g.fill(oval(0, 8, 34, 10));
  for (let i = 0; i < 8; i++) { const u = seg(k, 0, .45), s = i % 2 ? 1 : -1; if (u >= 1) break; g.fillStyle = i % 3 ? '#d9d4f6' : ACID; g.fillRect(s * (14 + u * (30 + hash(i) * 70)), -Math.sin(u * Math.PI) * (30 + hash(i + 2) * 70), 8 - u * 5, 8 - u * 5); }
  g.restore();
}

export function drawAttack(g, a, t) {
  const W = a.W || 960;
  g.save(); g.lineJoin = g.lineCap = 'round';
  if (a.kind === 'tentacle' || a.kind === 'tentacle-warn') strike(g, a, t);
  else if (a.kind === 'wall' || a.kind === 'ring' || a.kind === 'cam' || a.kind.startsWith('slam')) drawHazard(g, a, t, W);
  else if (a.kind === 'slime') {
    const vx = a.vx ?? -1, vy = a.vy || 0, wob = Math.sin(t * 17) * .09;
    glow(g, a.x, a.y, 40, MAG, .8);
    g.translate(a.x, a.y); g.rotate(Math.atan2(vy, vx)); g.scale(1 + wob, 1 - wob);
    put(g, blobSprite(), 0, 0);
    g.fillStyle = GOO; for (let i = 0; i < 3; i++) { const u = (t * 2.4 + i / 3) % 1; g.fill(oval(-44 - u * 40, Math.sin(i * 3 + t * 9) * 7, 6 * (1 - u))); }
  } else if (a.kind === 'meeting-warn') {
    const k = clamp(a.k ?? 0, 0, 1), pulse = .5 + .5 * Math.sin(t * (10 + k * 22));
    g.fillStyle = '#ff2f6e'; g.globalAlpha = .08 + k * .2 + pulse * .08; g.fillRect(0, a.y - 32, W, 64);
    g.globalAlpha = .45 + pulse * .55; g.setLineDash([26, 14]); g.lineDashOffset = t * 160;
    stroke(g, [[0, a.y], [W, a.y]], 7 + k * 3, PAL.ink); stroke(g, [[0, a.y], [W, a.y]], 3 + k * 3, pulse > .5 ? PAL.yellow : '#ff2f6e');
    g.setLineDash([]); g.globalAlpha = 1;
    warnSign(g, W - 52, a.y, (.8 + pulse * .22) * Math.min(1, .4 + k * 4));
    label(g, 'TOPLANTI!', W - 92, a.y - 20, 22, PAL.yellow, 'right');
  } else if (a.kind === 'meeting') {
    const th = a.k === undefined ? 1 : clamp(Math.min(.3 + a.k * 7, .2 + (1 - a.k) * 8), 0, 1);
    for (let x = 0; x < W; x += 240) glow(g, x + 120 - (t * 600) % 240, a.y, 90 * th, '#ff3da8', .5);
    g.translate(0, a.y); g.scale(1, th * (1 + Math.sin(t * 34) * .035));
    const tile = beamTile();
    for (let x = -((t * 520) % 130); x < W; x += 130) g.drawImage(tile.img, x, -36, 131, 72);
    for (let i = 0, n = Math.ceil((W + 90) / 74); i < n; i++) {
      const x = W + 45 - ((t * 760 + i * 74) % (n * 74));
      put(g, inviteSprite(i % 2), x, Math.sin(t * 11 + i * 1.7) * 6, Math.sin(t * 7 + i) * .22, .82);
    }
    g.fillStyle = '#ffffffd0'; for (let i = 0; i < 12; i++) g.fillRect(W - ((t * (900 + hash(i) * 500) + hash(i + 5) * W) % (W + 90)), -20 + hash(i + 2) * 40, 34 + hash(i) * 40, 2.5);
  } else {
    const vx = a.vx || 0, vy = a.vy || 0, v = Math.hypot(vx, vy) || 1, ux = vx / v, uy = vy / v;
    g.translate(a.x, a.y);
    // hız izleri
    if (v > 40) for (let i = -1; i <= 1; i++) {
      const ox = -uy * i * 12, oy = ux * i * 12, s = 24, e = 46 + (i ? 0 : 16) + Math.sin(t * 30 + i) * 6;
      stroke(g, [[ox - ux * s, oy - uy * s], [ox - ux * e, oy - uy * e]], i ? 4 : 6, a.kind === 'paper' ? '#ffffffb0' : '#ff3d6ec0');
    }
    if (a.kind === 'mail') {
      glow(g, 0, 0, 40, '#ff3d4a', .8);
      g.rotate(clamp(Math.atan2(vy, -Math.abs(vx) || -1) - Math.PI, -TAU, 0) * -0 + clamp(uy, -1, 1) * (vx <= 0 ? -.5 : .5) + Math.sin(t * 18) * .08);
      const f = Math.sin(t * 26) * .55;
      for (const s of [-1, 1]) put(g, flapWing(), s * 19, -2, s * f, s, 1);
      const bite = 1 + Math.sin(t * 22) * .08; put(g, mailSprite(), 0, 0, 0, 1 / bite, bite);
    } else if (a.kind === 'clock') {
      glow(g, 0, 0, 52, '#ff8a2a', .75 + Math.sin(t * 16) * .2);
      const hop = 1 + Math.abs(Math.sin(t * 13)) * .1;
      put(g, clockSprite(), 0, 0, Math.sin(t * 34) * .2 + ux * .18, 2 - hop, hop);
    } else if (a.kind === 'paper') {
      glow(g, 0, 0, 30, '#ff3d6e', .6);
      put(g, ballSprite(), 0, 0, a.rot ?? t * 9);
    }
  }
  g.restore();
}

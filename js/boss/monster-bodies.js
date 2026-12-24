// Gövdeler: takım elbiseli patron ve içinden çıkan uzaylı.
import { PAL, put, oval, glow, clamp, lerp } from '../gfx.js';
import { MAG, headPos, torso, sticky, drawer, base, collar, arm, maw, innerJaw, thorax, abdomen, flaps, gill, tentacle, mantis, neck, stalkEye, head, mugAndCactus, veins, inkDrips, swirl, burst, hands } from './monster-parts.js';

/* ---------------- Form 2: uzaylı ---------------- */
export function alienBody(g, b, p) {
  const t = p.t, dead = p.name === 'beaten', e = clamp(p.ext, .05, 1.1), slow = dead ? .3 : 1;
  glow(g, 30, -90, 92, '#35d8ff', dead ? .14 : .4);
  // arka dokunaçlar (gecikmeli dalga, ölünce yere serilir)
  const T = [[70, -40, 210, -200, 232, -96, 34], [86, 6, 210, -10, 244, 66, 38], [56, 70, 150, 180, 232, 164, 34], [-50, 76, -70, 196, -184, 168, 32], [-20, 90, 30, 200, 66, 196, 28]];
  T.forEach(([x0, y0, cx, cy, x1, y1, w], i) => {
    const droop = dead ? 1 : 0, lag = Math.sin(t * 1.7 * slow - i * 1.3);
    tentacle(g, x0, y0, lerp(x0, cx, e) + lag * 14, lerp(lerp(y0, cy, e), 150, droop), lerp(x0, x1, e) + Math.cos(t * 1.4 * slow + i * 2) * 14, lerp(lerp(y0, y1, e) + lag * 20, 170, droop), w, t * slow, i * 1.7, dead ? 3 : 16);
  });
  // yırtık ceket kanatları
  const open = lerp(.1, 1, e) + Math.sin(t * 2.2) * .03;
  put(g, flaps(), 0, -16 + (dead ? 34 : 0), 0, open, dead ? .82 : 1);
  // karın boğumları + ezilmiş koltuk ayağı
  put(g, base(), Math.sin(t * 1.3) * 6, 148 + Math.sin(t * 2.6) * 3, .14 + Math.sin(t * 1.7) * .07, .8);
  for (let i = 2; i >= 0; i--) put(g, abdomen(i), Math.sin(t * 2.2 - i * .9) * (3 + i * 4), 98 + i * 27 + Math.sin(t * 3 - i) * 2, Math.sin(t * 2.2 - i * .9) * .07);
  // içteki kor ve solungaç çekmeceler
  glow(g, 0, 8, 88, MAG, dead ? .2 : .55 + Math.sin(t * 5.5) * .15);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const br = dead ? 1 : .5 + .5 * Math.sin(t * 2.6 - i * .85), a = (i - 1.2) * .3 + (br - .5) * .22 + (dead ? i * .12 : 0);
    put(g, gill(), s * (76 - i * 4 + br * 8 + p.dr * 14) * e, -34 + i * 27, s * a, s * (.82 + br * .14 + p.dr * .1), 1);
  }
  stalkEye(g, -70, -76, lerp(-70, -150, e), lerp(-76, -150, e), p, 0);
  stalkEye(g, 76, -74, lerp(76, 128, e), lerp(-74, -170, e), p, 2.1);
  stalkEye(g, 94, -56, lerp(94, 178, e), lerp(-56, -104, e), p, 4.4);
  put(g, thorax(), 0, 0);
  veins(g, p);
  mantis(g, 96, -54, p.rx, p.ry - 40, 1, 0, t);
  g.save(); g.translate(0, 2); g.scale(1.08, 1.08); maw(g, p); g.restore();
  inkDrips(g, p, [[-96, 34], [88, 48], [-40, 112], [44, 116]]);
  burst(g, p);
  const h = headPos(p);
  neck(g, -6, -84, h.x + 8 - p.hr * 50, h.y + 62, t);
  head(g, b, p);
  // yakadan kalan parça kravatıyla boynun dibinde
  put(g, collar(), -6, -80, Math.sin(t * 2) * .05, .92);
  mantis(g, -96, -52, p.lx + 30, p.ly - 4, -1, 1, t);
  mugAndCactus(g, p, 102, -96, -92, -98);
  put(g, sticky(), 84, 50, .2 + Math.sin(t * 3) * .05);
  innerJaw(g, p);
  hands(g, p);
  tentacle(g, 46, 84, 84, 150 + Math.sin(t * 2) * 10, dead ? 150 : 112 + Math.sin(t * 2.3) * 24, dead ? 186 : 176 * e, 22, t * slow, 5.1, 12, '#8a2f9c');
}

/* ---------------- Form 1: hâlâ takım elbiseli ---------------- */
export function suitBody(g, b, p) {
  const t = p.t, dead = p.name === 'beaten', strain = p.strain;
  glow(g, 20, -60, 118, '#35d8ff', .28 + strain * .4);
  swirl(g, p, false);
  put(g, base(), 0, 100, Math.sin(t * 1.7) * .05 - p.rot * .6);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const slam = .5 + .5 * Math.sin(t * 1.8 - i * 1.3 + s);
    const out = 56 + (dead ? 34 : slam * 16 + p.dr * 20) - i * 4;
    put(g, drawer(), s * out, 8 + i * 25 + (dead ? i * 5 : 0), dead ? s * (.1 + i * .08) : 0, -s, 1);
  }
  arm(g, -118, -54, p.lx + 28, p.ly + 6, -34 + Math.max(0, p.ly - 60) * .3, t, 0);
  arm(g, 134, -70, p.rx, p.ry - 20, -42 + Math.max(0, p.ry - 60) * .3, t, 2.4);
  const br = Math.sin(t * 1.5) * .014;
  put(g, torso(), 0, 0, 0, 1 - br + strain * .04, 1 + br);
  if (strain > .1) {
    // zorlanan düğmeler fırlar, alnından ter boşanır
    for (let i = 0; i < 4; i++) { const u = (t * 1.7 + i / 4) % 1, a = -2.6 + i * .7; g.fillStyle = PAL.ink; g.fill(oval(Math.cos(a) * (40 + u * 190), 20 + Math.sin(a) * u * 140 + u * u * 120, 9 * strain)); g.fillStyle = PAL.gold; g.fill(oval(Math.cos(a) * (40 + u * 190), 20 + Math.sin(a) * u * 140 + u * u * 120, 6 * strain)); }
    const h0 = headPos(p); g.fillStyle = '#bfe8ff';
    for (let i = 0; i < 4; i++) { const u = (t * 2 + i * .27) % 1, s = i % 2 ? 1 : -1; g.fill(oval(h0.x + s * (86 + u * 60), h0.y - 40 + u * u * 90, 5 * strain, 9 * strain)); }
  }
  mugAndCactus(g, p, 122, -134, -112, -110);
  maw(g, p);
  burst(g, p);
  const h = headPos(p);
  neck(g, -8, -78, h.x + 8 - p.hr * 50, h.y + 62, t);
  head(g, b, p);
  put(g, collar(), -10 + p.hx * .4, -68, p.hr * .25);
  hands(g, p);
  swirl(g, p, true);
}

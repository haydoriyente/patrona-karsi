import { PAL, getRes, zoomed, put, poly, glow, clamp, lerp, ease, back, hash } from '../gfx.js';
import { drawAttack } from './monster-attacks.js';
import { alienBody, suitBody } from './monster-bodies.js';
import { cableBody, cable2Body, cableLights } from './monster-cable.js';
import { drawShadowIntro, drawIntroCard } from './monster-cine.js';
import { ending } from './monster-ending.js';
import { giantBody } from './monster-giant.js';
import { TAU, HEAD, PIVOT, SIZE, CYAN, MAG, ACID, MOOD, seg, smooth, headPos, handPos, clockPos, burst, clockSprite, inviteSprite } from './monster-parts.js';
import { suit2Body } from './monster-suit.js';

export { drawAttack } from './monster-attacks.js';
export { drawShadowIntro, drawIntroCard } from './monster-cine.js';

const KEYS = ['x', 'y', 'rot', 'sx', 'sy', 'lx', 'ly', 'la', 'open', 'rx', 'ry', 'ra', 'jaw', 'hx', 'hy', 'hr', 'dr', 'nx', 'ny'];

function mix(p, key, w) { for (const n of KEYS) if (n in key) p[n] = lerp(p[n], key[n], w); }

// Saldırı duruşları: a = hazırlık (geri yaylanma), r = boşalma
const ATK = {
  mail: {
    a: { x: 26, rot: .1, lx: -170, ly: -112, la: .55, open: .95, rx: 140, ry: 76, jaw: .15, hx: 8, hr: .08, sx: .96, sy: 1.04 },
    r: { x: -34, rot: -.13, lx: -222, ly: 8, la: -.12, open: 0, rx: 196, ry: -16, jaw: 1, hx: -14, hr: -.07, sx: 1.08, sy: .93 }
  },
  meeting: {
    a: { y: -24, lx: -200, ly: -106, la: .95, open: .7, rx: 196, ry: -104, ra: -.5, jaw: .35, sx: .92, sy: 1.1, hy: -8, dr: .2 },
    r: { y: 16, lx: -224, ly: 22, la: -.25, open: .25, rx: 206, ry: 18, ra: .35, jaw: 1, sx: 1.12, sy: .88, hy: 8, dr: 1 }
  },
  slime: {
    a: { x: 30, y: 8, rot: .1, sx: 1.12, sy: .93, lx: -150, ly: 20, la: .2, open: .6, rx: 150, ry: 40, jaw: .05, hx: 16, hy: -10, hr: .2, dr: 0 },
    r: { x: -40, rot: -.14, sx: .94, sy: 1.04, lx: -206, ly: 62, la: -.3, open: 1, rx: 200, ry: 10, jaw: 1.15, hx: -20, hy: 10, hr: -.12, dr: 1 }
  },
  wall: {
    a: { x: 30, rot: .08, lx: -128, ly: 50, la: .2, open: .2, rx: 214, ry: 14, jaw: .2, hx: 14, sx: .95, sy: 1.05, dr: .2 },
    r: { x: -50, rot: -.14, lx: -252, ly: 44, la: -.1, open: .8, rx: 84, ry: 56, jaw: 1, hx: -20, sx: 1.1, sy: .92, dr: 1 }
  },
  slam: {
    a: { y: -30, sy: 1.1, sx: .92, lx: -178, ly: -150, la: 1.1, open: .8, rx: 184, ry: -150, ra: -.6, jaw: .4, hy: -14, hr: .1, dr: .3 },
    r: { y: 40, sy: .85, sx: 1.12, lx: -214, ly: 138, la: -.4, open: .1, rx: 198, ry: 142, ra: .2, jaw: 1, hy: 22, hr: -.1, dr: 1 }
  },
  clock: {
    a: { x: 8, rot: .09, lx: -150, ly: 64, la: -.35, open: .15, rx: 172, ry: -118, ra: -.3, jaw: .2, hr: .11, sy: 1.04, dr: .5 },
    r: { x: -24, rot: -.14, lx: -192, ly: -34, la: .2, open: .5, rx: 154, ry: 100, ra: .15, jaw: .9, hr: -.08, sx: 1.07, sy: .94 }
  }
};

function pose(b) {
  const t = b.t || 0, k = clamp(b.k ?? 0, 0, 1), name = b.pose || 'idle';
  // dönüşümde patlama anına kadar ilk hali çizilir
  const two = name === 'transform' ? k >= .52 : b.form === 2;
  const kind = b.kind || 'suit', v = kind === 'alien' ? (two ? 'giant' : 'alien') : two ? kind + '2' : kind;
  const sp = two ? 1.55 : 1, br = Math.sin(t * 2.3 * sp);
  const p = {
    x: Math.sin(t * .9) * 5, y: Math.sin(t * 1.7 * sp) * 7, rot: Math.sin(t * .9 + 1) * .018,
    sx: 1 - br * .012, sy: 1 + br * .016,
    lx: -190 + Math.sin(t * 1.9 * sp) * 9, ly: 36 + Math.sin(t * 2.3 * sp + 1) * 13, la: Math.sin(t * 1.6 + .5) * .09,
    open: .2 + Math.max(0, Math.sin(t * 3.1 * sp)) * .2,
    rx: (two ? 176 : 156) + Math.sin(t * 1.7 * sp + 2) * 8, ry: 46 + Math.sin(t * 2.1 * sp + 3) * 14, ra: Math.sin(t * 1.4 + 2) * .1,
    jaw: .22 + br * .08, hx: Math.sin(t * .9 - .6) * 3, hy: br * -2.5, hr: Math.sin(t * 1.1) * .025,
    dr: two ? Math.abs(Math.sin(t * 4.2)) : .35 + Math.sin(t * 1.3) * .25,
    expr: two ? 'angry' : 'idle', mouth: 0, mood: two ? MOOD.rage : MOOD.idle, icon: null, charge: 0, shake: 0, k, t, name,
    nx: 0, ny: 0, ext: 1, bite: 0, burst: 0, strain: 0, grow: 1,
    v, two: v === 'alien', noTie: v === 'suit2', hs: v === 'giant' ? 1.08 : HEAD, lit: v === 'alien' || v === 'giant' || v === 'cable2' ? 1 : .55
  };
  // yavaş nefes, ani seğirme: baş birden yana yatar
  const n = Math.floor(t * 1.4), tw = hash(n) > .72 ? Math.sin(seg(t * 1.4 - n, 0, .3) * Math.PI) : 0;
  p.hr += tw * (hash(n + 7) - .5) * (two ? .34 : .2); p.hx += tw * (hash(n + 3) - .5) * 10;
  // ikinci çene ara ara dışarı fırlar
  if (two) p.bite = Math.max(0, Math.sin(seg(t % 4.3, 3.6, 4.1) * Math.PI)) * .7;
  if (name === 'idle') {
    // saldırılar arasında kibarca kravatını düzeltir
    const u = t % 7, w = smooth(seg(u, 4.6, 5)) * (1 - smooth(seg(u, 6.1, 6.5)));
    if (w > 0 && v === 'suit2') { mix(p, { lx: -112, ly: -52 + Math.sin(t * 9) * 4, la: .5, hr: .1 }, w); }
    else if (w > 0) { mix(p, { lx: -52 + Math.sin(t * 17) * 5, ly: two ? -30 : -26, la: -.42, open: .1 + Math.abs(Math.sin(t * 9)) * .12, jaw: .05, hr: -.14, hy: 6 }, w); p.bite *= 1 - w; if (w > .5) p.expr = 'idle'; }
  }
  const atk = ATK[name];
  if (atk) {
    const a = smooth(seg(k, 0, .42)), r = seg(k, .6, .76), rec = smooth(seg(k, .82, 1));
    mix(p, atk.a, a * (1 - seg(k, .6, .66)));
    if (r > 0) mix(p, atk.r, back(r) * (1 - rec));
    p.charge = a * (1 - seg(k, .62, .74));
    p.shake = p.charge * seg(k, .25, .6) * 3;
    p.mood = MOOD[name]; p.icon = k < .66 && (name === 'mail' || name === 'meeting' || name === 'clock') ? name : null;
    if (name === 'slam' && r > 0 && rec < 1) p.shake = (1 - seg(k, .7, .85)) * 7;
    p.expr = k < .6 ? 'angry' : k < .9 ? 'laugh' : p.expr; p.mouth = k > .6 && k < .9 ? 1 : 0;
    if (v === 'alien' && name === 'mail') p.bite = Math.max(p.bite, seg(k, .6, .68) * (1 - seg(k, .8, .95)));
  } else if (name === 'lunge') {
    // geri şahlan (0-.42), titre, fırla (.47-.56), ısır (.56-.76), geri çekil
    const a = smooth(seg(k, 0, .4)), hit = seg(k, .47, .56), rec = smooth(seg(k, .76, 1));
    const sc = (b.scale ?? 1) * SIZE, tg = b.target, tx = tg ? clamp((tg.x - b.x) / sc + 30, -560, -200) : -390, ty = tg ? clamp((tg.y - b.y) / sc, -170, 110) : -112;
    mix(p, { nx: 76, ny: 0, hr: .26, x: 26, rot: .08, lx: -160, ly: -60, la: .8, open: 1, rx: 190, ry: -50, jaw: .6, sy: 1.05 }, a);
    if (hit > 0) { const h = headPos(p); mix(p, { nx: tx - (h.x - p.nx), ny: ty - (h.y - p.ny), hr: -.22, x: -44, rot: -.12, lx: -150, ly: 90, la: -.3, rx: 214, ry: -20, jaw: 1, sx: 1.07, sy: .94 }, ease(hit) * (1 - rec)); }
    if (k > .47 && rec > 0) mix(p, { nx: 0, ny: 0, hr: 0, x: 0, rot: 0 }, rec);
    p.shake = a * (1 - hit) * 3.5 * seg(k, .26, .42); p.charge = a * (1 - hit);
    p.mood = MOOD.rage; p.expr = k < .47 ? 'angry' : k < .84 ? 'laugh' : p.expr; p.mouth = k > .47 && k < .84 ? (k > .6 && k < .72 ? Math.abs(Math.sin(k * 90)) : 1) : 0;
  } else if (name === 'tentacle') {
    // kolları kaldır (0-.45), yere çak (.52-.62), gömülü kal, sök
    const a = smooth(seg(k, 0, .45)), hit = seg(k, .52, .62), rec = smooth(seg(k, .84, 1));
    mix(p, { y: -34, sy: 1.1, sx: .92, lx: -196, ly: -150, la: 1.3, open: .8, rx: 196, ry: -150, ra: -.6, jaw: .5, hy: -16, hr: .1, dr: .4 }, a * (1 - seg(k, .52, .56)));
    if (hit > 0) mix(p, { y: 46, sy: .84, sx: 1.14, lx: -214, ly: 150, la: -.55, open: .5, rx: 204, ry: 146, ra: .25, jaw: 1, hy: 24, hr: -.12, dr: 1 }, back(hit) * (1 - rec));
    p.shake = hit > 0 && k < .8 ? (1 - seg(k, .6, .8)) * 7 : a * 1.5;
    p.charge = a * (1 - hit); p.mood = ACID; p.expr = k < .6 ? 'angry' : k < .86 ? 'laugh' : p.expr; p.mouth = k > .6 && k < .86 ? 1 : 0;
  } else if (name === 'transform') {
    p.mood = MOOD.rage; p.expr = k < .52 ? (k < .24 ? 'idle' : 'hurt') : k < .74 ? 'angry' : k < .9 ? 'laugh' : 'angry';
    if (!two) {
      // ceket geriliyor: kamburlaş, şiş, titre
      const g1 = smooth(seg(k, 0, .5));
      mix(p, { y: 34, sx: 1.2, sy: .86, lx: -130, ly: 70, la: -.5, open: .9, rx: 130, ry: 70, ra: .5, jaw: .9, hx: 16, hy: 34, hr: .4, dr: 1 }, g1);
      p.strain = g1; p.shake = g1 * 7;
    } else {
      const out = back(seg(k, .52, .76)), up = back(seg(k, .6, .82)), roar = smooth(seg(k, .76, .83)) * (1 - smooth(seg(k, .9, 1)));
      p.ext = out; p.ny = (1 - up) * 90; p.sx *= lerp(.78, 1, out); p.sy *= lerp(1.22, 1, out);
      mix(p, { lx: -90, ly: 10, open: 0, rx: 90, ry: 20, jaw: 0, dr: 0 }, 1 - clamp(out, 0, 1));
      mix(p, { y: -18, lx: -226, ly: -96, la: .7, open: 1, rx: 222, ry: -100, ra: -.6, jaw: 1, ny: -26, hr: -.14, dr: 1 }, roar);
      p.mouth = roar; p.shake = roar * 6 + (1 - out) * 8; p.bite = Math.max(p.bite, roar);
    }
    p.burst = seg(k, .48, .88);
    if (kind === 'alien') { p.grow = back(seg(k, .55, .86)); if (two) p.ny = 0; }
  } else if (name === 'windup') {
    const a = smooth(seg(k, 0, .7)), r = seg(k, .75, 1);
    mix(p, { y: 22, sx: 1.1, sy: .88, lx: -134, ly: -10, la: .6, open: .8, rx: 134, ry: 4, ra: -.4, jaw: 0, hy: 8, dr: 0 }, a * (1 - r));
    p.charge = a * (1 - r); p.shake = p.charge * 3; p.mood = MOOD.windup; p.expr = 'angry';
  } else if (name === 'hurt') {
    const w = k < .18 ? ease(k / .18) : 1 - smooth(seg(k, .18, 1)), wob = Math.sin(k * 26) * (1 - k);
    mix(p, { x: 40, rot: .17, sx: 1.1, sy: .9, lx: -192, ly: -90, la: .9, open: 1, rx: 204, ry: -74, ra: .7, jaw: 1, hx: 14, hy: 6, hr: .22, dr: 1 }, w);
    p.x += wob * 9; p.hr += wob * .08;
    if (k < .8) { p.expr = 'hurt'; p.mood = MOOD.hurt; }
  } else if (name === 'rage') {
    const gather = smooth(seg(k, 0, .3)), burst = seg(k, .35, .5), rec = smooth(seg(k, .85, 1));
    mix(p, { y: 30, sx: 1.12, sy: .84, lx: -128, ly: 40, rx: 128, ry: 50, open: 0, jaw: 0, hy: 10, dr: 0 }, gather * (1 - seg(k, .3, .38)));
    if (burst > 0) mix(p, { y: -26, sx: .95, sy: 1.08, lx: -212, ly: -108, la: .8, open: 1, rx: 204, ry: -112, ra: -.6, jaw: 1, hy: -10, hr: -.1, dr: 1 }, back(burst) * (1 - rec));
    p.shake = (k > .12 && k < .85 ? 5 : 0); p.mood = MOOD.rage; p.expr = 'angry'; p.mouth = burst * (1 - rec); p.charge = gather * (1 - rec);
  } else if (name === 'enter') {
    if (v === 'alien') p.ext = .3 + .7 * back(seg(k, .35, .78));
    const up = back(seg(k, 0, .55)), unf = back(seg(k, .35, .7)), roar = seg(k, .68, .76) * (1 - seg(k, .9, 1));
    const curl = { lx: -108, ly: 56, la: -.8, open: 0, rx: 108, ry: 64, ra: .6, jaw: 0, dr: 0 };
    mix(p, curl, 1 - unf);
    p.y += (1 - up) * 430; const st = Math.sin(seg(k, 0, .55) * Math.PI);
    p.sx *= 1 - st * .12; p.sy *= 1 + st * .16;
    mix(p, { sx: 1.07, sy: .95, lx: -214, ly: -86, la: .5, open: 1, rx: 204, ry: -90, jaw: 1, hr: -.08, dr: 1 }, roar);
    p.shake = roar * 4; p.mouth = roar; p.expr = roar > .2 ? 'laugh' : 'angry';
  } else if (name === 'beaten') {
    const d = smooth(seg(k, 0, .6)), bounce = Math.abs(Math.sin(seg(k, .3, .9) * Math.PI * 2)) * (1 - k) * 14;
    mix(p, { x: 26, y: 40, rot: .13, sx: 1.08, sy: .9, lx: -176, ly: 126, la: -.4, open: .9, rx: 168, ry: 132, ra: .9, jaw: .85, hx: 10, hy: 12, hr: .24, dr: 1 }, d);
    p.y -= bounce; p.expr = 'beaten'; p.mood = MOOD.beaten;
  }
  if (p.shake) { p.x += Math.sin(t * 61) * p.shake; p.y += Math.cos(t * 73) * p.shake * .6; }
  return p;
}

function toWorld(b, p, x, y) {
  const s = (b.scale ?? 1) * SIZE, c = Math.cos(p.rot), n = Math.sin(p.rot), u = x * p.sx, v = (y - PIVOT) * p.sy;
  return { x: b.x + s * (p.x + u * c - v * n), y: b.y + s * (p.y + PIVOT + u * n + v * c) };
}

/** Saldırıların doğacağı dünya konumları */
export function anchors(b) {
  const p = pose(b), h = headPos(p), c = clockPos(p), a = handPos(p), face = p.hs / HEAD, big = p.v === 'giant';
  return {
    head: toWorld(b, p, h.x, h.y), mouth: toWorld(b, p, h.x - 8 * face, h.y + 40 * face), chest: toWorld(b, p, big ? -60 : -30, big ? 160 : 6),
    handL: toWorld(b, p, a.lx - (big ? 70 : 34), a.ly), handR: toWorld(b, p, a.rx, a.ry + 8), clock: toWorld(b, p, c.x, c.y)
  };
}

// gövde, taban kutuları: [x, y, en, boy]; taban yoksa null; el kutusu [en, boy]
const BOXES = {
  suit: [[0, 2, 200, 170], [0, 116, 120, 56], [84, 54]], suit2: [[0, 2, 210, 176], [0, 116, 120, 56], [64, 96]],
  cable: [[0, 2, 200, 170], [0, 126, 170, 60], [84, 54]], cable2: [[0, 24, 210, 200], null, [84, 54]],
  alien: [[0, 2, 230, 190], [0, 130, 120, 90], [84, 54]], giant: [[-20, 150, 430, 190], null, [170, 150]]
};
/** Vurulabilir bölgeler: kafa, gövde, (taban), öndeki el */
export function hitbox(b) {
  const p = pose(b), h = headPos(p), a = handPos(p), s = (b.scale ?? 1) * SIZE, face = p.hs / HEAD, [torso, base, hand] = BOXES[p.v];
  const box = (x, y, w, ht) => { const c = toWorld(b, p, x, y); return { x: c.x - w * s / 2, y: c.y - ht * s / 2, w: w * s, h: ht * s }; };
  const out = [box(h.x, h.y, 112 * face, 140 * face), box(...torso), box(a.lx, a.ly, ...hand)];
  if (base) out.splice(2, 0, box(...base));
  return out;
}

const BODIES = { suit: suitBody, suit2: suit2Body, cable: cableBody, cable2: cable2Body, alien: alienBody, giant: giantBody };
function body(g, b, p) {
  const t = p.t, dead = p.name === 'beaten';
  p.look = b.look;
  // tünel duvarları ve zemin, gövde koordinatında
  const sc = (b.scale ?? 1) * SIZE; p.top = -b.y / sc - p.y; p.floor = (470 - b.y) / sc - p.y;
  BODIES[p.v](g, b, p);
  if ((b.hp ?? 1) < .25 && !dead) {
    g.fillStyle = '#9a6ac8';
    for (let i = 0; i < 8; i++) { const u = (t * .8 + i / 8) % 1, s = i % 2 ? 1 : -1; g.globalAlpha = (1 - u) * .5; g.beginPath(); g.arc(s * (80 + u * 46), 40 - u * 120, 6 + u * 16, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  }
  if (p.charge > .1 && p.name !== 'rage') {
    // göğse çekilen enerji zerreleri
    g.fillStyle = p.mood; g.strokeStyle = PAL.white; g.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const u = (t * 1.8 + hash(i)) % 1, a = i * 2.4, d = (1 - u) * 130 + 20;
      g.globalAlpha = p.charge * u; g.beginPath(); g.arc(Math.cos(a) * d, 8 + Math.sin(a) * d * .8, 3 + u * 4, 0, TAU); g.fill(); g.stroke();
    }
    g.globalAlpha = 1;
  }
  if (p.name === 'meeting' && p.charge > 0) {
    // iki elde biriken toplantı davetleri
    const a = handPos(p);
    for (const [x, y, s] of [[a.lx - 6, a.ly - 46, -1], [a.rx + 4, a.ry - 58, 1]]) {
      glow(g, x, y, 56 * p.charge, MOOD.meeting);
      zoomed(1.2, () => put(g, inviteSprite(s > 0 ? 1 : 0), x, y, Math.sin(t * 8 + s) * .2, p.charge * 1.2));
    }
  }
  if (p.name === 'clock' && p.k < .66 && p.charge > 0) {
    const c = clockPos(p);
    glow(g, c.x, c.y, 62 * p.charge, MOOD.clock);
    zoomed(1.3, () => put(g, clockSprite(), c.x, c.y, Math.sin(t * 38) * .22 * p.charge, p.charge * 1.3));
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(c.x, c.y, 44 + i * 9 + Math.sin(t * 30) * 2, (s > 0 ? -.5 : Math.PI - .5), (s > 0 ? .2 : Math.PI + .2)); g.lineWidth = 4; g.strokeStyle = PAL.goldL; g.stroke(); }
  }
  if (p.name === 'tentacle' && p.k > .55 && p.k < .85) {
    // çakılınca yerden fışkıran çatlak ışığı
    const u = seg(p.k, .55, .85);
    for (const x of [handPos(p).lx - 20, handPos(p).rx + 10]) { glow(g, x, 196, 90 * (1 - u), ACID); g.lineWidth = 6 * (1 - u); g.strokeStyle = '#eaffd0'; g.beginPath(); g.ellipse(x, 196, 30 + u * 120, 8 + u * 22, 0, 0, TAU); g.stroke(); }
  }
  if (p.name === 'transform') {
    const f = 1 - Math.abs(p.k - .52) / .09;
    if (f > 0) { glow(g, 0, -20, 330 * f, MAG, f); glow(g, 0, -20, 220 * f, '#ffffff', f); }
    const u = seg(p.k, .52, .82);
    if (u > 0 && u < 1) for (const [c, d] of [[CYAN, 0], [MAG, .18]]) { const v = clamp(u - d, 0, 1); g.lineWidth = 16 * (1 - v); g.strokeStyle = c; g.globalAlpha = 1 - v; g.beginPath(); g.arc(0, -20, 60 + ease(v) * 420, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  }
  if (dead && p.k > .25) {
    // baş üstünde dönen yıldızlar
    const h = headPos(p);
    for (let i = 0; i < 5; i++) {
      const a = t * 3.4 + i * TAU / 5, x = h.x + Math.cos(a) * 70, y = h.y - 80 + Math.sin(a) * 17;
      const star = []; for (let j = 0; j < 10; j++) { const r = j % 2 ? 5 : 12, q = j * Math.PI / 5 + a; star.push([x + Math.cos(q) * r, y + Math.sin(q) * r]); }
      const s = poly(star); g.fillStyle = i % 2 ? PAL.goldL : PAL.gold; g.fill(s); g.lineWidth = 2.5; g.strokeStyle = PAL.ink; g.stroke(s);
    }
  }
}

function transform(g, b, p) {
  g.translate(b.x, b.y); const s = (b.scale ?? 1) * SIZE; g.scale(s, s);
  g.translate(p.x, p.y + PIVOT); g.rotate(p.rot); g.scale(p.sx, p.sy); g.translate(0, -PIVOT);
}

let flashCv = null;

export function drawBoss(g, b) {
  const p = pose(b), f = clamp(b.flash || 0, 0, 1);
  g.save(); g.lineJoin = g.lineCap = 'round';
  // ölçeği değişen çizimlerde (still ya da scale ≠ 1) büyük katman yeniden hazırlanmasın
  const base = b.still || (b.scale ?? 1) !== 1 ? null : { a: g.getTransform().a, s: getRes() * SIZE };
  if (f <= .01) { p.base = base; transform(g, b, p); body(g, b, p); g.restore(); return; }
  // beyaz çakma: ayrı tuvale çiz, yalnız boyalı pikselleri ağart
  const r = getRes() * (b.scale ?? 1) * SIZE * .45, W = 1100, Ht = 700, ox = 700, oy = 390;
  if (!flashCv) flashCv = document.createElement('canvas');
  const cw = Math.ceil(W * r), ch = Math.ceil(Ht * r);
  if (flashCv.width !== cw || flashCv.height !== ch) { flashCv.width = cw; flashCv.height = ch; }
  const q = flashCv.getContext('2d');
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, cw, ch); q.setTransform(r, 0, 0, r, ox * r, oy * r); q.lineJoin = q.lineCap = 'round';
  body(q, b, p);
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = f * .85; q.fillStyle = '#fff'; q.fillRect(0, 0, cw, ch);
  q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  transform(g, b, p); g.drawImage(flashCv, -ox, -oy, W, Ht); g.restore();
}

/** 9 sn'lik bitiş filmi; k 0..1 */
export function drawEnding(g, W, k, face, t) { ending(g, W, k, face, t, drawBoss); }

/** Karanlık tünel: motor sahneyi kararttıktan SONRA çağırır, kendi ışıkları geri gelir */
export function drawBossLights(g, b) {
  const p = pose(b); if (p.name === 'beaten') return;
  g.save(); g.lineJoin = g.lineCap = 'round'; transform(g, b, p); p.look = b.look;
  const sc = (b.scale ?? 1) * SIZE; p.top = -b.y / sc - p.y; p.floor = (470 - b.y) / sc - p.y;
  cableLights(g, p);
  g.restore();
}

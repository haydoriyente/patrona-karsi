// Patron canavarı: "orta kademe yönetim hiç insan olmadı". Form 1 hâlâ takım elbiseli, form 2 içinden çıkan uzaylı. Yüz face.js'ten gelir.
// Yerel koordinat: (0,0) göğüs merkezi, boss sola (oyuncuya) bakar. handL = ekranda soldaki zımba, handR = sağdaki kaşe.
import { PAL, sprite, put, cel, limb, glow, label, rr, oval, poly, blob, lin, clamp, lerp, ease, back, hash, getRes, zoomed, FONT } from '../gfx.js';
import { drawFace, DEFAULT_FACE } from './face.js';

const TAU = Math.PI * 2, HEAD = .72, PIVOT = 110, SIZE = 1, HAND = 1;
const CYAN = '#6ffcff', MAG = '#ff3db4', ACID = '#8dff6a', GOO = '#1b0a33';
const SUIT = '#34409a', SUITD = '#232a6e', SUITL = '#5563c4';
const MOOD = { idle: '#5dffb0', mail: '#ff4a5e', meeting: '#5aa8ff', clock: '#ffc928', slime: '#c86aff', windup: '#b9ff6a', rage: '#ff3da8', hurt: '#ffffff', beaten: '#8d86b8', enter: '#5dffb0' };

/* ---------------- Duruş hesabı ---------------- */
const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);
const smooth = k => k * k * (3 - 2 * k);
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
  clock: {
    a: { x: 8, rot: .09, lx: -150, ly: 64, la: -.35, open: .15, rx: 172, ry: -118, ra: -.3, jaw: .2, hr: .11, sy: 1.04, dr: .5 },
    r: { x: -24, rot: -.14, lx: -192, ly: -34, la: .2, open: .5, rx: 154, ry: 100, ra: .15, jaw: .9, hr: -.08, sx: 1.07, sy: .94 }
  }
};

function pose(b) {
  const t = b.t || 0, k = clamp(b.k ?? 0, 0, 1), name = b.pose || 'idle';
  // dönüşümde patlama anına kadar takım elbiseli hali çizilir
  const two = name === 'transform' ? k >= .52 : b.form === 2;
  const sp = two ? 1.55 : 1, br = Math.sin(t * 2.3 * sp);
  const p = {
    x: Math.sin(t * .9) * 5, y: Math.sin(t * 1.7 * sp) * 7, rot: Math.sin(t * .9 + 1) * .018,
    sx: 1 - br * .012, sy: 1 + br * .016,
    lx: -190 + Math.sin(t * 1.9 * sp) * 9, ly: 36 + Math.sin(t * 2.3 * sp + 1) * 13, la: Math.sin(t * 1.6 + .5) * .09,
    open: .2 + Math.max(0, Math.sin(t * 3.1 * sp)) * .2,
    rx: (two ? 176 : 156) + Math.sin(t * 1.7 * sp + 2) * 8, ry: 46 + Math.sin(t * 2.1 * sp + 3) * 14, ra: Math.sin(t * 1.4 + 2) * .1,
    jaw: .22 + br * .08, hx: Math.sin(t * .9 - .6) * 3, hy: br * -2.5, hr: Math.sin(t * 1.1) * .025,
    dr: two ? Math.abs(Math.sin(t * 4.2)) : .35 + Math.sin(t * 1.3) * .25,
    expr: two ? 'angry' : 'idle', mouth: 0, mood: two ? MOOD.rage : MOOD.idle, icon: null, charge: 0, shake: 0, k, t, name, two,
    nx: 0, ny: 0, ext: 1, bite: 0, burst: 0, strain: 0
  };
  // yavaş nefes, ani seğirme: baş birden yana yatar
  const n = Math.floor(t * 1.4), tw = hash(n) > .72 ? Math.sin(seg(t * 1.4 - n, 0, .3) * Math.PI) : 0;
  p.hr += tw * (hash(n + 7) - .5) * (two ? .34 : .2); p.hx += tw * (hash(n + 3) - .5) * 10;
  // ikinci çene ara ara dışarı fırlar
  if (two) p.bite = Math.max(0, Math.sin(seg(t % 4.3, 3.6, 4.1) * Math.PI)) * .7;
  if (name === 'idle') {
    // saldırılar arasında kibarca kravatını düzeltir
    const u = t % 7, w = smooth(seg(u, 4.6, 5)) * (1 - smooth(seg(u, 6.1, 6.5)));
    if (w > 0) { mix(p, { lx: -52 + Math.sin(t * 17) * 5, ly: two ? -30 : -26, la: -.42, open: .1 + Math.abs(Math.sin(t * 9)) * .12, jaw: .05, hr: -.14, hy: 6 }, w); p.bite *= 1 - w; if (w > .5) p.expr = 'idle'; }
  }
  const atk = ATK[name];
  if (atk) {
    const a = smooth(seg(k, 0, .42)), r = seg(k, .6, .76), rec = smooth(seg(k, .82, 1));
    mix(p, atk.a, a * (1 - seg(k, .6, .66)));
    if (r > 0) mix(p, atk.r, back(r) * (1 - rec));
    p.charge = a * (1 - seg(k, .62, .74));
    p.shake = p.charge * seg(k, .25, .6) * 3;
    p.mood = MOOD[name]; p.icon = k < .66 && name !== 'slime' ? name : null;
    p.expr = k < .6 ? 'angry' : k < .9 ? 'laugh' : p.expr; p.mouth = k > .6 && k < .9 ? 1 : 0;
    if (two && name === 'mail') p.bite = Math.max(p.bite, seg(k, .6, .68) * (1 - seg(k, .8, .95)));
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

const EXPR = { idle: 'smug', laugh: 'shout' };
function toWorld(b, p, x, y) {
  const s = (b.scale ?? 1) * SIZE, c = Math.cos(p.rot), n = Math.sin(p.rot), u = x * p.sx, v = (y - PIVOT) * p.sy;
  return { x: b.x + s * (p.x + u * c - v * n), y: b.y + s * (p.y + PIVOT + u * n + v * c) };
}
function headPos(p) { return p.two ? { x: -26 + p.hx * 1.6 + p.nx, y: -170 + p.hy * 2 + p.ny } : { x: -20 + p.hx + p.nx, y: -166 + p.hy + p.ny }; }
const clockPos = p => ({ x: p.rx + 2, y: p.ry - 52 });

/** Saldırıların doğacağı dünya konumları */
export function anchors(b) {
  const p = pose(b), h = headPos(p), c = clockPos(p);
  return { head: toWorld(b, p, h.x, h.y), mouth: toWorld(b, p, h.x - 8, h.y + 40), chest: toWorld(b, p, -30, 6), handL: toWorld(b, p, p.lx - 34, p.ly), handR: toWorld(b, p, p.rx, p.ry + 8), clock: toWorld(b, p, c.x, c.y) };
}
/** Vurulabilir bölgeler: kafa, gövde, taban, öndeki el */
export function hitbox(b) {
  const p = pose(b), h = headPos(p), s = (b.scale ?? 1) * SIZE;
  const box = (x, y, w, ht) => { const c = toWorld(b, p, x, y); return { x: c.x - w * s / 2, y: c.y - ht * s / 2, w: w * s, h: ht * s }; };
  return [box(h.x, h.y, 112, 140), box(0, 2, p.two ? 230 : 200, p.two ? 190 : 170), box(0, p.two ? 130 : 116, 120, p.two ? 90 : 56), box(p.lx, p.ly, 84, 54)];
}

/* ---------------- Sabit parçalar (bir kez çizilir) ---------------- */
const fillPath = (g, path, c) => { g.fillStyle = c; g.fill(path); };
const stroke = (g, pts, w, c) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };

const TORSO1 = [[-50, -86], [-94, -104], [-138, -84], [-148, -40], [-122, -6], [-90, -2], [-80, 34], [-72, 82], [-30, 96], [30, 96], [72, 82], [86, 30], [102, -4], [138, -14], [170, -56], [162, -112], [112, -132], [62, -100], [0, -76]];
function note(g, x, y, a) {
  g.save(); g.translate(x, y); g.rotate(a); cel(g, rr(-18, -17, 36, 34, 2), { fill: '#ffe45c', shade: '#f2b81f', lw: 2.5, d: 5 });
  label(g, '18:00?', 0, -5, 10, PAL.ink, 'center', null, 0); label(g, 'YOK!', 0, 8, 12, PAL.redD, 'center', null, 0); g.restore();
}

const torso = () => sprite('boss-torso', 370, 270, 180, 152, g => {
  const body = blob(TORSO1, .7);
  // dış ışık çizgisi: koyu gökyüzünde silüet ayrışır
  g.lineWidth = 11; g.strokeStyle = lin(g, 0, -130, 0, 100, [CYAN, '#7a7cff', MAG]); g.stroke(body);
  cel(g, body, { fill: SUIT, shade: SUITD, light: SUITL, lw: 4.5, d: 12 });
  g.save(); g.clip(body);
  g.globalAlpha = .38; for (let x = -165; x <= 165; x += 15) stroke(g, [[x, -100], [x * .72, 110]], 1.6, '#cfd6ff'); g.globalAlpha = 1;
  // omuz vatkası dikişleri
  g.setLineDash([5, 5]); stroke(g, [[-124, -12], [-112, -48], [-70, -76]], 2, '#aab4f5'); stroke(g, [[124, -12], [112, -48], [70, -76]], 2, '#aab4f5'); g.setLineDash([]);
  g.restore();
  // gömlek
  cel(g, poly([[-44, -84], [44, -84], [30, -34], [0, -16], [-30, -34]]), { fill: PAL.white, shade: '#cfc4ee', lw: 3, d: 7 });
  for (const s of [-1, 1]) cel(g, poly([[s * 40, -86], [s * 70, -72], [s * 58, -62], [s * 74, -52], [s * 52, -6], [s * 30, -34]]), { fill: '#4450ae', shade: SUITD, light: '#6a78d6', lw: 3.5, d: 6 });
  // göğüs cebi, kalemler ve yapışkan notlar
  [['#ff3d4a', 98, -62, .15], ['#14c8b8', 107, -64, .28], ['#ffc928', 115, -60, .4]].forEach(([c, x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); cel(g, rr(-3.5, -20, 7, 30, 3), { fill: c, lw: 2.2 }); g.restore(); });
  cel(g, rr(88, -52, 38, 26, 4), { fill: '#3f4aa6', shade: SUITD, lw: 3, d: 5 });
  note(g, -106, -44, -.18);
  // gerilen dikişler
  g.setLineDash([3, 6]); stroke(g, [[62, -96], [96, -76], [150, -70]], 2, CYAN); stroke(g, [[-80, 30], [-60, 50], [-66, 74]], 2, CYAN); g.setLineDash([]);
  // kemer ve toka
  cel(g, rr(-70, 66, 140, 17, 5), { fill: '#5a2b1c', shade: '#3a1810', light: '#8a4a30', lw: 3, d: 4 });
  cel(g, rr(-19, 62, 38, 25, 6), { fill: PAL.gold, shade: '#d07a00', light: PAL.goldL, lw: 3, d: 5 }); label(g, '₺', 0, 75, 18, PAL.ink, 'center', null, 0);
});

const sticky = () => sprite('boss-sticky', 48, 46, 24, 23, g => note(g, 0, 0, 0));

// Fotokopi çenesi: üst kapak ve alt tepsi ayrı parçalar
const jawTop = two => sprite('boss-jawT' + (two ? 2 : 1), 160, 66, 80, 34, g => {
  cel(g, rr(-66, -26, 132, 42, 12), { fill: '#e8e4fb', shade: '#a99bd8', light: '#ffffff', lw: 4, d: 8 });
  cel(g, rr(-58, -12, 46, 18, 4), { fill: two ? '#ff3da8' : '#2fe6a0', lw: 2.5 }); label(g, two ? 'ACİL!!' : 'KOPYA', -35, -2.5, 11, PAL.ink, 'center', null, 0);
  [['#ff3d4a', 6], ['#ffc928', 22], ['#3ed67a', 38]].forEach(([c, x]) => cel(g, oval(x, -3, 6), { fill: c, lw: 2.2 }));
  for (let x = 49; x <= 57; x += 4) stroke(g, [[x, -10], [x, 4]], 2, '#7a6fae');
  for (let i = 0; i < 8; i++) { const x = -60 + i * 15.2; cel(g, poly([[x, 14], [x + 14, 14], [x + 7, 26 + (i % 3 === (two ? 1 : 0) ? 6 : 0)]]), { fill: PAL.white, shade: '#c9c0ea', lw: 2.5, d: 3 }); }
});
const jawBot = () => sprite('boss-jawB', 160, 70, 80, 30, g => {
  for (let i = 0; i < 7; i++) { const x = -52 + i * 15.2; cel(g, poly([[x, 0], [x + 14, 0], [x + 7, i % 3 === 1 ? -18 : -12]]), { fill: PAL.white, shade: '#c9c0ea', lw: 2.5, d: 3 }); }
  cel(g, poly([[-64, -2], [64, -2], [56, 24], [-56, 24]]), { fill: '#d3ccf4', shade: '#8f80c4', light: '#ffffff', lw: 4, d: 7 });
  cel(g, rr(-34, 7, 68, 9, 4), { fill: PAL.navyD, lw: 2 });
  cel(g, oval(50, 9, 4), { fill: '#ff8a2a', lw: 2 });
});

const drawer = () => sprite('boss-drawer', 100, 40, 50, 20, g => {
  for (let i = 0; i < 4; i++) cel(g, rr(-28 + i * 12, -17 + (i % 2) * 3, 15, 14, 2), { fill: ['#ffc928', '#ff6fae', '#ffe9c7', '#3ed67a'][i], lw: 2 });
  cel(g, rr(-42, -10, 84, 25, 5), { fill: '#2fc4c0', shade: '#0b7f90', light: '#8ff3e4', lw: 3.5, d: 6 });
  cel(g, rr(10, -4, 24, 10, 2), { fill: PAL.cream, lw: 2 }); stroke(g, [[14, 1], [29, 1]], 2, '#8a6fb0');
  cel(g, rr(-28, -1, 26, 7, 3), { fill: '#e8e4fb', shade: '#a99bd8', lw: 2.2, d: 3 });
});

const base = () => sprite('boss-base', 190, 84, 95, 24, g => {
  cel(g, rr(-17, -20, 34, 40, 8), { fill: '#8d86c8', shade: '#554c96', light: '#cfc9f4', lw: 4, d: 8 });
  cel(g, rr(-23, 4, 46, 12, 5), { fill: '#3a2a66', lw: 3 });
  for (const [x, y] of [[-70, 36], [70, 36], [-34, 46], [34, 46], [0, 30]]) {
    limb(g, [[0, 20], [x, y - 8]], 11, '#6c62ac', PAL.ink, 3.5);
    cel(g, oval(x, y + 3, 12, 11), { fill: '#463a7c', shade: '#2b1f55', light: '#8578c4', lw: 3.5, d: 5 }); fillPath(g, oval(x, y + 3, 4), '#cfc9f4');
  }
  cel(g, oval(0, 19, 22, 11), { fill: '#8d86c8', shade: '#554c96', light: '#cfc9f4', lw: 3.5, d: 5 });
});

const collar = () => sprite('boss-collar', 130, 60, 65, 24, g => {
  for (const s of [-1, 1]) cel(g, poly([[s * 4, 2], [s * 42, -18], [s * 52, 2], [s * 26, 26]]), { fill: PAL.white, shade: '#cfc4ee', lw: 3.5, d: 5 });
  cel(g, poly([[-13, 0], [13, 0], [9, 20], [-9, 20]]), { fill: PAL.red, shade: PAL.redD, light: '#ff8a80', lw: 3.5, d: 5 });
});

// Zımba eli: menteşe (40,0) noktasında, ağız sola bakar
const stapTop = () => sprite('boss-stapT', 150, 76, 100, 50, g => {
  for (let x = -54; x <= -6; x += 16) cel(g, poly([[x, 0], [x + 10, 0], [x + 5, 13]]), { fill: '#eef3ff', shade: '#9fb0d8', lw: 2.2, d: 2 });
  cel(g, blob([[44, 4], [44, -18], [16, -32], [-36, -28], [-66, -16], [-68, 2], [-20, 3]], .6), { fill: PAL.red, shade: PAL.redD, light: '#ff9a8a', lw: 4, d: 8 });
  stroke(g, [[-50, -20], [-22, -25]], 4, '#ffd9d2');
  cel(g, oval(-28, -13, 11, 10), { fill: PAL.yellow, lw: 3 }); fillPath(g, oval(-31, -12, 4, 6), PAL.ink);
  stroke(g, [[-44, -28], [-14, -19]], 6, PAL.ink);
});
const stapBot = () => sprite('boss-stapB', 150, 54, 100, 18, g => {
  cel(g, rr(-68, 4, 116, 20, 9), { fill: '#d63050', shade: '#8f1140', light: '#ff7a80', lw: 4, d: 7 });
  cel(g, rr(-62, 1, 56, 8, 3), { fill: '#dfe7ff', shade: '#8e9cc8', lw: 2.5, d: 3 });
  cel(g, oval(40, 4, 10), { fill: '#c9d2f2', shade: '#7e8ab8', light: '#ffffff', lw: 3, d: 4 });
});
const stamp = () => sprite('boss-stamp', 130, 130, 65, 62, g => {
  cel(g, oval(0, -40, 24, 19), { fill: '#d8813c', shade: '#97491f', light: '#ffc27a', lw: 4, d: 7 });
  cel(g, poly([[-12, -26], [12, -26], [18, 2], [-18, 2]]), { fill: '#b8622c', shade: '#7a3417', light: '#eaa05c', lw: 4, d: 6 });
  cel(g, rr(-46, -2, 92, 32, 9), { fill: '#5b4ab0', shade: '#362a78', light: '#8f80e0', lw: 4, d: 8 });
  cel(g, rr(-42, 30, 84, 12, 4), { fill: PAL.red, shade: PAL.redD, lw: 3.5, d: 4 });
  label(g, 'RET', 0, 14, 22, PAL.white);
  // sapı kavrayan kablo parmaklar
  for (const y of [-20, -10]) limb(g, [[-22, y - 2], [0, y + 5], [22, y - 2]], 6, '#463a7c', PAL.ink, 2.5);
});

const monitor = () => sprite('boss-monitor', 60, 52, 30, 24, g => {
  cel(g, rr(-23, -18, 46, 34, 7), { fill: '#d3ccf4', shade: '#8f80c4', light: '#ffffff', lw: 3.5, d: 5 });
  cel(g, rr(-17, -13, 34, 23, 3), { fill: PAL.navyD, lw: 2 });
  cel(g, rr(-8, 16, 16, 7, 2), { fill: '#8f80c4', lw: 2.5 });
});
const sheet = () => sprite('boss-sheet', 34, 40, 17, 20, g => {
  cel(g, poly([[-12, -16], [6, -16], [13, -9], [12, 16], [-13, 15]]), { fill: PAL.white, shade: '#cbbdf0', lw: 2.5, d: 5 });
  for (let y = -8; y <= 8; y += 5.5) stroke(g, [[-7, y], [y > 5 ? 0 : 7, y]], 1.8, '#7f90d8');
});
const mug = () => sprite('boss-mug', 56, 50, 28, 26, g => {
  limb(g, [[12, -6], [24, 0], [12, 8]], 5, PAL.teal, PAL.ink, 2.5);
  cel(g, rr(-15, -14, 30, 32, 6), { fill: PAL.teal, shade: PAL.tealD, light: '#8ff3e4', lw: 3.5, d: 6 });
  cel(g, oval(0, -13, 14, 4.5), { fill: '#6b3420', lw: 2.5 }); label(g, '#1', 0, 4, 13, PAL.white);
});
const cactus = () => sprite('boss-cactus', 50, 66, 25, 46, g => {
  limb(g, [[0, 2], [0, -24]], 13, PAL.green, PAL.ink, 3); limb(g, [[-2, -8], [-13, -10], [-13, -20]], 7, PAL.green, PAL.ink, 3); limb(g, [[2, -13], [12, -15], [12, -23]], 7, PAL.green, PAL.ink, 3);
  cel(g, oval(1, -33, 5, 5), { fill: PAL.pink, lw: 2 });
  cel(g, poly([[-14, 0], [14, 0], [10, 17], [-10, 17]]), { fill: PAL.orange, shade: '#cc5418', light: '#ffc27a', lw: 3, d: 5 });
  // korkmuş gözler, büzülmüş ağız, ter damlası
  for (const s of [-1, 1]) { fillPath(g, oval(s * 5, -20, 4.6, 5.4), PAL.white); fillPath(g, oval(s * 5 - 2, -19, 2, 2.4), PAL.ink); stroke(g, [[s * 9, -26], [s * 3, -29]], 1.8, PAL.ink); }
  stroke(g, [[-5, -9], [-2, -11], [1, -9], [4, -11]], 1.8, PAL.ink); cel(g, blob([[11, -40], [15, -32], [11, -29], [8, -33]], .5), { fill: CYAN, lw: 1.6 });
});

/* ---------------- Hareketli parçalar ---------------- */
// Kıvrılan kablo kol: kalın hortum + sarmal telefon kordonu + mavi ağ kablosu
function arm(g, x0, y0, x1, y1, bend, t, ph) {
  const side = Math.sign(x0), mx = (x0 + x1) / 2 + side * 30 + Math.sin(t * 2.6 + ph) * 7, my = (y0 + y1) / 2 + bend + Math.cos(t * 2.2 + ph) * 9;
  const bz = u => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * y1];
  limb(g, [[x0, y0 + 10], [mx + 6, my + 30 + Math.sin(t * 5 + ph) * 7], [x1, y1 + 8]], 6, PAL.blue, PAL.ink, 2.5);
  limb(g, [[x0, y0], [mx, my], [x1, y1]], 24, '#5a48a8', PAL.ink, 4);
  g.beginPath();
  for (let i = 0; i <= 56; i++) {
    const u = i / 56, [x, y] = bz(u), [ax, ay] = bz(Math.max(0, u - .02)), [cx, cy] = bz(Math.min(1, u + .02)), d = Math.hypot(cx - ax, cy - ay) || 1;
    const o = Math.sin(u * 56) * 14;
    g[i ? 'lineTo' : 'moveTo'](x - (cy - ay) / d * o, y + (cx - ax) / d * o);
  }
  g.lineWidth = 8; g.strokeStyle = PAL.ink; g.stroke(); g.lineWidth = 3.6; g.strokeStyle = '#ffd34d'; g.stroke();
}

function icon(g, kind, t) {
  if (kind === 'mail') put(g, mailSprite(), 0, 0, Math.sin(t * 20) * .12, .9);
  else if (kind === 'clock') put(g, clockSprite(), 0, 0, Math.sin(t * 34) * .2, .72);
  else put(g, inviteSprite(0), 0, 0, Math.sin(t * 9) * .08, .9);
}

// Fotokopi ağzı: içi parlar, tarama ışığı gezer, kravat dil gibi sarkar
function maw(g, p) {
  const top = -10 - p.jaw * 6, bot = 32 + p.jaw * 26, h = bot - top;
  g.fillStyle = PAL.ink; g.fill(rr(-60, top, 120, h + 4, 8));
  g.fillStyle = p.mood; g.globalAlpha = .3 + p.charge * .35; g.fill(rr(-54, top + 4, 108, h - 4, 6)); g.globalAlpha = 1;
  glow(g, 0, (top + bot) / 2 + 4, 66 + p.charge * 36, p.mood, p.name === 'beaten' ? .35 : 1);
  glow(g, 0, (top + bot) / 2 + 4, 30, '#ffffff', p.name === 'beaten' ? .15 : .55);
  const sy = top + 14 + (Math.sin(p.t * (p.two ? 6 : 3.4)) * .5 + .5) * Math.max(0, h - 24);
  g.fillStyle = '#ffffffcc'; g.fillRect(-52, sy, 104, 3);
  // dil: kravat
  const len = 26 + p.jaw * 30, w = Math.sin(p.t * 6.5) * (4 + p.jaw * 5), x = -12, y = bot - 8;
  mawEyes(g, p, p.look, top, bot);
  if (p.name === 'slime' && p.charge > 0) for (let i = 0; i < 5; i++) {
    // ağızda kabaran toner baloncukları
    const x = -34 + i * 17, y = (top + bot) / 2 + 14 + Math.sin(p.t * 13 + i * 2) * 5, rad = p.charge * (9 + hash(i) * 8);
    g.fillStyle = GOO; g.fill(oval(x, y, rad)); g.fillStyle = '#e6c8ff'; g.fill(oval(x - rad * .35, y - rad * .35, rad * .2));
  }
  if (p.icon) { g.save(); g.translate(8, (top + bot) / 2 + 5); const s = .5 + p.charge * .6; g.scale(s, s); icon(g, p.icon, p.t); g.restore(); }
  put(g, jawBot(), 0, bot);
  const tie = new Path2D();
  tie.moveTo(x - 13, y); tie.bezierCurveTo(x - 14, y + len * .5, x - 34 + w, y + len * .6, x - 26 + w * 1.6, y + len);
  tie.lineTo(x - 12 + w * 1.6, y + len + 17); tie.lineTo(x + 2 + w * 1.6, y + len - 2);
  tie.bezierCurveTo(x + w, y + len * .6, x + 15, y + len * .4, x + 13, y); tie.closePath();
  g.fillStyle = PAL.red; g.fill(tie); g.lineWidth = 4; g.strokeStyle = PAL.ink; g.stroke(tie);
  g.beginPath(); g.moveTo(x, y + 4); g.quadraticCurveTo(x - 1 + w * .4, y + len * .6, x - 12 + w * 1.5, y + len + 6); g.lineWidth = 3.5; g.strokeStyle = PAL.redD; g.stroke();
  put(g, jawTop(p.two), 0, top - 12, p.name === 'beaten' ? .09 : Math.sin(p.t * 2.3) * .012);
  drool(g, p, top + 14, bot);
}

// Parıltının içinde kırpışan fazladan gözler
function mawEyes(g, p, look, top, bot) {
  if (p.name === 'beaten' || bot - top < 30) return;
  const lx = (look?.x ?? -1) * 2.4, ly = (look?.y ?? 0) * 2, mid = (top + bot) / 2 + 4;
  [[-38, -6, 7], [-18, 7, 5], [-4, -8, 4], [14, 5, 8], [34, -7, 5.5], [44, 8, 4], [-46, 10, 3.5]].forEach(([x, y, r], i) => {
    if (i > 4 && !p.two && p.strain < .3) return;
    const open = (p.t * .9 + hash(i) * 5) % (2 + hash(i + 2) * 2) < .14 ? .12 : 1, yy = mid + y * clamp((bot - top) / 56, .7, 1.2);
    g.fillStyle = GOO; g.fill(oval(x, yy, r + 2.5, (r + 2.5) * open + 1)); g.fillStyle = i % 3 ? '#eaffc0' : '#ffe0f4'; g.fill(oval(x, yy, r, r * open));
    if (open > .5) { g.fillStyle = GOO; g.fill(oval(x + lx * r / 7, yy + ly * r / 7, r * .28, r * .72)); }
  });
}

function drool(g, p, y0, y1) {
  for (let i = 0; i < 3; i++) {
    const u = (p.t * (.45 + i * .12) + hash(i + 4)) % 1, x = [-50, 38, 52][i], len = 10 + u * u * (y1 - y0 + 34), sway = Math.sin(p.t * 3 + i * 2) * 4 * u;
    g.beginPath(); g.moveTo(x - 5, y0); g.quadraticCurveTo(x - 1, y0 + len * .4, x + sway - 1.2, y0 + len); g.lineTo(x + sway + 1.2, y0 + len); g.quadraticCurveTo(x + 1, y0 + len * .4, x + 5, y0);
    g.fillStyle = GOO; g.fill(); g.fill(oval(x + sway, y0 + len + 3, 3 + u * 2.5, 4 + u * 3)); g.fillStyle = MAG; g.fill(oval(x + sway - 1.4, y0 + len + 2, 1.3, 2));
  }
}

const bitejaw = up => sprite('boss-bite' + up, 70, 48, 50, up ? 34 : 14, g => {
  const d = up ? 1 : -1;
  for (let x = -40; x < -4; x += 9) cel(g, poly([[x, -d], [x + 8, -d], [x + 3, d * 11]]), { fill: '#f4fff0', shade: '#a8d8b0', lw: 1.6, d: 2 });
  cel(g, blob([[16, 2 * d], [10, -16 * d], [-16, -20 * d], [-44, -8 * d], [-42, -d], [-6, -d]], .55), { fill: '#b03a92', shade: '#6a1a68', light: '#ff8ad8', lw: 3, d: 5 });
  if (up) { fillPath(g, oval(-6, -10, 4.5), ACID); fillPath(g, oval(-7, -10, 1.4, 3.6), GOO); }
});

// İkinci çene: ağızdan boğumlu bir sapla fırlar
function innerJaw(g, p) {
  const e = p.bite; if (e < .03) return;
  const x1 = -26 - e * 118, y1 = 14 + Math.sin(p.t * 19) * 5 * e, snap = .15 + Math.abs(Math.sin(p.t * 15)) * .5;
  for (let i = 0; i <= 6; i++) { const u = i / 6, x = lerp(4, x1 + 10, u), y = lerp(14, y1, u) + Math.sin(u * Math.PI) * 12 * e; g.fillStyle = GOO; g.fill(oval(x, y, 13 - u * 3)); g.fillStyle = i % 2 ? '#b03a92' : '#7c2a88'; g.fill(oval(x, y, 10 - u * 3)); g.fillStyle = '#ff9ade'; g.fill(oval(x - 2, y - 4 + u, 3, 2)); }
  put(g, bitejaw(1), x1, y1 - 2, snap); put(g, bitejaw(0), x1, y1 + 2, -snap);
}

function steam(g, x, y, t, n, size) {
  g.fillStyle = '#fff6ff';
  for (let i = 0; i < n; i++) {
    const u = (t * .9 + i / n) % 1; g.globalAlpha = (1 - u) * .7;
    g.beginPath(); g.arc(x + Math.sin(u * 7 + i) * 8, y - u * 58, size * (.35 + u * .85), 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}


/* ---------------- Uzaylı parçalar ---------------- */
// Koyu gökyüzünde kaybolmayan kenar: dışta ışık, içte mürekkep
function hull(g, path, o, y0 = -100, y1 = 120) {
  g.lineWidth = 10; g.strokeStyle = lin(g, 0, y0, 0, y1, [CYAN, '#8a8cff', MAG]); g.stroke(path);
  cel(g, path, { lw: 4, d: 10, ...o });
}
// Klavye plakası
function keys(g, x, y, a, cols, rows, tint) {
  g.save(); g.translate(x, y); g.rotate(a);
  const w = cols * 13 + 8, h = rows * 12 + 8;
  cel(g, rr(-w / 2, -h / 2, w, h, 7), { fill: tint, shade: GOO, light: '#a99cff', lw: 3, d: 6 });
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (hash(i * 7 + j * 3 + x) < .1) { fillPath(g, rr(-w / 2 + 5 + i * 13, -h / 2 + 5 + j * 12, 10, 9, 2), GOO); continue; }
    cel(g, rr(-w / 2 + 5 + i * 13, -h / 2 + 5 + j * 12, 10.5, 9.5, 2.5), { fill: '#d9d4f6', shade: '#7f74c0', lw: 1.4, d: 2.5 });
  }
  g.restore();
}
// Klasör kapağından kitin plaka
function binder(g, pts, fill, shade, light, tag) {
  const q = blob(pts, .45); cel(g, q, { fill, shade, light, lw: 3.5, d: 9 });
  const cx = pts.reduce((a, v) => a + v[0], 0) / pts.length, cy = pts.reduce((a, v) => a + v[1], 0) / pts.length;
  if (tag) { cel(g, rr(cx - 17, cy - 7, 34, 14, 3), { fill: PAL.cream, lw: 1.6 }); label(g, tag, cx, cy + 1, 8.5, PAL.ink, 'center', null, 0); }
  for (const dy of [-16, 16]) { fillPath(g, oval(cx + (tag ? 24 : 0), cy + dy, 4.5), GOO); g.lineWidth = 1.8; g.strokeStyle = '#d5dcff'; g.stroke(oval(cx + (tag ? 24 : 0), cy + dy, 5.5)); }
  stroke(g, [[pts[0][0] + 5, pts[0][1] + 7], [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2 + 5]], 2.5, '#ffffffc0');
}

const thorax = () => sprite('boss-thorax', 280, 250, 140, 120, g => {
  const body = blob([[0, -104], [56, -92], [112, -58], [106, 6], [78, 56], [62, 100], [0, 118], [-62, 100], [-78, 56], [-106, 6], [-112, -58], [-56, -92]], .65);
  hull(g, body, { fill: '#3a2378', shade: '#1f0f4c', light: '#8a6cf0' });
  g.save(); g.clip(body);
  for (let y = -84; y < 120; y += 15) stroke(g, [[-120, y], [0, y + 12], [120, y]], 3, '#1a0b40');
  g.restore();
  for (const s of [-1, 1]) {
    binder(g, [[s * 14, -96], [s * 104, -70], [s * 92, -34], [s * 34, -46]], s < 0 ? '#12a39a' : '#c0334f', s < 0 ? '#0a5f72' : '#7a1650', s < 0 ? '#8affea' : '#ff9a8a', s < 0 ? 'BÜTÇE' : 'İZİNLER');
    keys(g, s * 72, -18, s * -.42, 4, 2, '#4b3a9c');
    binder(g, [[s * 90, 2], [s * 100, 22], [s * 72, 62], [s * 58, 34]], '#8a2f9c', '#4a1668', '#e88aff');
  }
  keys(g, 0, 90, 0, 7, 2, '#53409e');
  // ıslak parlaklık
  for (const [x, y, a, w] of [[-60, -82, -.4, 16], [66, -76, .45, 10], [-88, -2, 1.2, 9], [30, 108, -.15, 14], [-34, -62, -.2, 6]]) fillPath(g, oval(x, y, w, 3, a), '#ffffffb8');
});

const abdomen = i => sprite('boss-abd' + i, 180, 70, 90, 30, g => {
  const w = 74 - i * 17, q = blob([[-w, -16], [0, -22], [w, -16], [w * .7, 16], [0, 28], [-w * .7, 16]], .6);
  hull(g, q, { fill: ['#4a2c8c', '#5a2e90', '#6e2e8c'][i], shade: '#22104e', light: '#a47cff' }, -24, 28);
  keys(g, 0, 0, 0, 6 - i * 2, 1, '#3c2b86');
  for (const s of [-1, 1]) cel(g, poly([[s * (w - 8), -2], [s * (w + 16), 16], [s * (w - 14), 12]]), { fill: '#c9fbe0', shade: '#58a890', lw: 2.5, d: 3 });
  fillPath(g, oval(-w * .5, -12, 11, 2.6, -.2), '#ffffffb0');
});

// Yarılıp iki yana sarkan takım elbise (eski deri)
function flapHalf(g) {
  const q = poly([[0, -92], [46, -104], [96, -80], [132, -34], [112, -30], [138, 20], [104, 12], [116, 72], [86, 50], [78, 118], [56, 74], [30, 104], [26, 50], [0, 60], [14, 0]]);
  hull(g, q, { fill: SUIT, shade: SUITD, light: SUITL }, -100, 110);
  g.save(); g.clip(q); g.globalAlpha = .4; for (let x = -10; x < 150; x += 13) stroke(g, [[x, -110], [x + 30, 130]], 1.5, '#cfd6ff'); g.restore();
  // içindeki astar
  cel(g, poly([[6, -74], [38, -52], [24, -28], [44, 6], [22, 16], [30, 46], [6, 48], [16, 0]]), { fill: '#d02a6c', shade: '#7c0f50', light: '#ff7ab0', lw: 2.5, d: 5 });
  g.setLineDash([4, 5]); stroke(g, [[52, -88], [100, -58], [104, -36]], 2, '#aab4f5'); g.setLineDash([]);
  for (const y of [-46, -22]) cel(g, oval(70 + y * .3, y + 30, 7), { fill: PAL.gold, shade: '#d07a00', lw: 2, d: 2 });
}
const flaps = () => sprite('boss-flaps', 440, 290, 220, 145, g => {
  for (const s of [-1, 1]) { g.save(); g.translate(s * 66, -18); g.scale(s, 1); g.rotate(-.18); g.scale(1.08, 1.06); flapHalf(g); g.restore(); }
});

// Solungaç gibi açılan çekmece
const gill = () => sprite('boss-gill', 120, 44, 24, 22, g => {
  const q = poly([[-16, -13], [66, -15], [84, -2], [70, 14], [-16, 13]]);
  hull(g, q, { fill: '#27b7bb', shade: '#0a6a84', light: '#9afff0', d: 6 }, -15, 15);
  cel(g, poly([[58, -13], [68, -13], [82, -2], [68, 12], [58, 12]]), { fill: '#168a9c', shade: '#0a4a6c', lw: 2, d: 3 });
  cel(g, rr(18, -6, 30, 12, 2), { fill: PAL.cream, lw: 1.6 }); stroke(g, [[23, -1], [42, -1]], 1.6, '#8a6fb0'); stroke(g, [[23, 3], [36, 3]], 1.6, '#8a6fb0');
  cel(g, rr(52, -5, 7, 11, 2.5), { fill: '#e8e4fb', shade: '#a99bd8', lw: 2 });
  for (let x = -8; x < 16; x += 6) stroke(g, [[x, -9], [x, 9]], 2.4, '#0a4a6c');
});

// Kol boğumu: 0'dan 126'ya uzanır
const SEG = 126;
const segm = v => sprite('boss-seg' + v, 164, 66, 18, 33, g => {
  const q = blob([[-6, -10], [30, -21], [88, -16], [SEG + 6, -8], [SEG + 6, 8], [88, 14], [30, 17], [-6, 9]], .5);
  hull(g, q, { fill: v ? '#c0334f' : '#5a3ab0', shade: v ? '#701446' : '#2c1870', light: v ? '#ff9a8a' : '#a98cff', d: 7 }, -20, 18);
  for (let x = 24; x < 110; x += 24) stroke(g, [[x, -17], [x + 9, 0], [x + 2, 14]], 2.4, GOO);
  for (let x = 34; x < 104; x += 22) cel(g, poly([[x, 13], [x + 13, 13], [x + 2, 27]]), { fill: '#e9fff0', shade: '#7ab898', lw: 2.2, d: 2 });
  fillPath(g, oval(44, -13, 17, 2.6, .05), '#ffffffb8');
  cel(g, oval(0, 0, 15), { fill: '#d9d4f6', shade: '#7f74c0', light: '#ffffff', lw: 3.5, d: 5 }); fillPath(g, oval(0, 0, 5), GOO);
});

// Fiş pençesi: +x yönüne bakar
const plug = () => sprite('boss-plug', 80, 66, 24, 33, g => {
  for (const s of [-1, 1]) hull(g, poly([[12, s * 9], [34, s * 25], [50, s * 14], [38, s * 16], [28, s * 7]]), { fill: '#e9fff0', shade: '#6ab490', d: 3 }, -26, 26);
  hull(g, rr(-14, -14, 34, 28, 7), { fill: '#bfeaf6', shade: '#5f8cc0', light: '#ffffff', d: 7 }, -14, 14);
  for (let y = -8; y <= 8; y += 4) stroke(g, [[20, y], [29, y]], 2.4, PAL.gold);
  fillPath(g, rr(-8, -9, 12, 5, 2), '#ffffff'); fillPath(g, oval(6, 6, 3), ACID);
});

/** Sivrilen dokunaç: kök→uç, dalga kökten uca gecikmeli gider */
function tentacle(g, x0, y0, cx, cy, x1, y1, w, t, ph, amp, fill = '#4c2f9a', claw = true) {
  const N = 13, pts = [], nrm = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, v = 1 - u, dx = 2 * v * (cx - x0) + 2 * u * (x1 - cx), dy = 2 * v * (cy - y0) + 2 * u * (y1 - cy), d = Math.hypot(dx, dy) || 1;
    const o = Math.sin(t * 3.1 + ph - u * 5.2) * amp * u, nx = -dy / d, ny = dx / d;
    pts.push([v * v * x0 + 2 * u * v * cx + u * u * x1 + nx * o, v * v * y0 + 2 * u * v * cy + u * u * y1 + ny * o]); nrm.push([nx, ny]);
  }
  const half = i => w / 2 * (1 - i / N * .68), path = new Path2D();
  for (let i = 0; i <= N; i++) path[i ? 'lineTo' : 'moveTo'](pts[i][0] + nrm[i][0] * half(i), pts[i][1] + nrm[i][1] * half(i));
  for (let i = N; i >= 0; i--) path.lineTo(pts[i][0] - nrm[i][0] * half(i), pts[i][1] - nrm[i][1] * half(i));
  path.closePath();
  g.lineWidth = 9; g.strokeStyle = ph % 2 > 1 ? MAG : CYAN; g.stroke(path); g.lineWidth = 4.5; g.strokeStyle = GOO; g.stroke(path); g.fillStyle = fill; g.fill(path);
  // damar ve ıslak sırt ışığı
  const line = (side, width, color) => { g.beginPath(); for (let i = 1; i < N - 1; i++) g[i > 1 ? 'lineTo' : 'moveTo'](pts[i][0] + nrm[i][0] * half(i) * side, pts[i][1] + nrm[i][1] * half(i) * side); g.lineWidth = width; g.strokeStyle = color; g.stroke(); };
  line(.45, 2.2, '#c3b4ff');
  g.setLineDash([14, 9]); g.lineDashOffset = -t * 60; line(-.12, 3.2, ph % 2 > 1 ? ACID : '#ff6ad0'); g.setLineDash([]);
  const cups = new Path2D(), dots = new Path2D();
  for (let i = 2; i < N - 2; i += 3) { const x = pts[i][0] - nrm[i][0] * half(i) * .85, y = pts[i][1] - nrm[i][1] * half(i) * .85, rad = 3 + half(i) * .2; cups.moveTo(x + rad, y); cups.arc(x, y, rad, 0, TAU); dots.moveTo(x + rad * .42, y); dots.arc(x, y, rad * .42, 0, TAU); }
  g.fillStyle = '#e6e1ff'; g.fill(cups); g.lineWidth = 2.2; g.strokeStyle = GOO; g.stroke(cups); g.fillStyle = MAG; g.fill(dots);
  if (claw) put(g, plug(), pts[N][0], pts[N][1], Math.atan2(pts[N][1] - pts[N - 2][1], pts[N][0] - pts[N - 2][0]), clamp(w / 34, .7, 1.1));
  return pts[N];
}

// İki boğumlu kol: dirsek hep yukarıda ve dışarıda (peygamberdevesi)
function mantis(g, sx, sy, hx, hy, out, v, t) {
  const ex = lerp(sx, hx, .34) + out * 34, ey = Math.min(sy, hy) - 44 + Math.sin(t * 4 + out) * 3;
  put(g, segm(v), sx, sy, Math.atan2(ey - sy, ex - sx), clamp(Math.hypot(ex - sx, ey - sy) / SEG, .55, 1.1), 1);
  put(g, segm(v), ex, ey, Math.atan2(hy - ey, hx - ex), clamp(Math.hypot(hx - ex, hy - ey) / SEG, .55, 1.1), .85);
}

const vertebra = () => sprite('boss-vert', 52, 56, 26, 28, g => {
  hull(g, rr(-8, -18, 16, 36, 6), { fill: '#d9e4ff', shade: '#6a74b8', light: '#ffffff', d: 5 }, -18, 18);
  for (const s of [-1, 1]) cel(g, poly([[-7, s * 15], [7, s * 15], [2, s * 25]]), { fill: '#eef4ff', shade: '#8e9cc8', lw: 2.2, d: 2 });
  stroke(g, [[-3, -10], [-3, 6]], 2.4, '#ffffff'); fillPath(g, oval(2, 0, 2.5, 5), MAG);
});

// Uzun boyun: sarmal telefon kordonu + zımba omurlar
function neck(g, x0, y0, x1, y1, t) {
  const d = Math.hypot(x1 - x0, y1 - y0); if (d < 22) return;
  const c1x = x0 + 34 + Math.sin(t * 1.9) * 8, c1y = y0 - 34 - Math.min(90, d * .22), c2x = x1 + 30 + Math.min(70, d * .2), c2y = y1 + 36;
  const at = u => { const v = 1 - u; return [v * v * v * x0 + 3 * v * v * u * c1x + 3 * v * u * u * c2x + u * u * u * x1, v * v * v * y0 + 3 * v * v * u * c1y + 3 * v * u * u * c2y + u * u * u * y1]; };
  const path = new Path2D(); path.moveTo(x0, y0); path.bezierCurveTo(c1x, c1y, c2x, c2y, x1, y1);
  g.lineWidth = 30; g.strokeStyle = CYAN; g.stroke(path); g.lineWidth = 25; g.strokeStyle = GOO; g.stroke(path); g.lineWidth = 17; g.strokeStyle = '#6a2f92'; g.stroke(path);
  const n = Math.round(clamp(d / 17, 3, 24));
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, [x, y] = at(u), [ax, ay] = at(Math.min(1, u + .02)); put(g, vertebra(), x, y, Math.atan2(ay - y, ax - x), .95 + .15 * (1 - u)); }
  g.beginPath();
  for (let i = 0, m = n * 5; i <= m; i++) { const u = i / m, [x, y] = at(u), [ax, ay] = at(Math.min(1, u + .01)), a = Math.atan2(ay - y, ax - x) + Math.PI / 2, o = Math.sin(u * n * 5 * 1.25 - t * 7) * 8; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * o, y + Math.sin(a) * o); }
  g.lineWidth = 4; g.strokeStyle = GOO; g.stroke(); g.lineWidth = 1.8; g.strokeStyle = '#ffd34d'; g.stroke();
}

function stalkEye(g, x0, y0, x, y, p, ph) {
  const w = Math.sin(p.t * 2.3 + ph) * 9, bob = Math.cos(p.t * 1.8 + ph) * 8, path = new Path2D();
  path.moveTo(x0, y0); path.quadraticCurveTo((x0 + x) / 2 + w, Math.min(y0, y) - 26, x + w * .5, y + bob);
  g.lineWidth = 15; g.strokeStyle = CYAN; g.stroke(path); g.lineWidth = 11; g.strokeStyle = GOO; g.stroke(path); g.lineWidth = 5; g.strokeStyle = '#8a58d0'; g.stroke(path);
  const mx = x + w * .5, my = y + bob;
  put(g, monitor(), mx, my, Math.sin(p.t * 3 + ph) * .14);
  if (p.expr === 'hurt' || p.name === 'beaten') { stroke(g, [[mx - 7, my - 7], [mx + 7, my + 5]], 3, PAL.white); stroke(g, [[mx + 7, my - 7], [mx - 7, my + 5]], 3, PAL.white); return; }
  // göz oyuncuyu izler
  const lx = (p.look?.x ?? -1) * 7, ly = (p.look?.y ?? 0) * 4;
  fillPath(g, oval(mx + lx * .5, my - 1, 11, 9), p.mood); fillPath(g, oval(mx + lx, my - 1 + ly, 2.6, 7), GOO); fillPath(g, oval(mx + lx * .5 - 4, my - 5, 2.4), '#ffffff');
}

// Başın arkasındaki taç: kurşun kalemler, ataşlar, ışıklı antenler
const crown = () => sprite('boss-crown', 280, 220, 140, 150, g => {
  [-2.95, -2.55, -2.12, -1.57, -1.02, -.6, -.2].forEach((a, i) => {
    const len = i % 2 ? 116 : 134; g.save(); g.rotate(a);
    hull(g, poly([[50, -9], [len - 24, -7], [len, 0], [len - 24, 7], [50, 9]]), { fill: i % 2 ? '#c0334f' : '#5a3ab0', shade: GOO, light: '#ff9ade', d: 4 }, -9, 9);
    cel(g, poly([[len - 24, -7], [len, 0], [len - 24, 7]]), { fill: '#ffe2b0', shade: '#d89a60', lw: 2, d: 3 }); fillPath(g, poly([[len - 8, -2.4], [len, 0], [len - 8, 2.4]]), GOO);
    g.restore();
  });
});
function antennae(g, x, y, t, rot) {
  for (const s of [-1, 1]) {
    const tx = x + s * 92 + Math.sin(t * 2.4 + s) * 10, ty = y - 74 + Math.cos(t * 3.1 + s) * 9, path = new Path2D();
    path.moveTo(x + s * 26, y - 62); path.bezierCurveTo(x + s * 34 + rot * 40, y - 116, tx - s * 14, ty - 30, tx, ty);
    g.lineWidth = 7; g.strokeStyle = GOO; g.stroke(path); g.lineWidth = 2.8; g.strokeStyle = '#d5dcff'; g.stroke(path);
    glow(g, tx, ty, 18, s < 0 ? ACID : MAG); fillPath(g, oval(tx, ty, 5.5), '#ffffff'); g.lineWidth = 2; g.strokeStyle = GOO; g.stroke(oval(tx, ty, 6.5));
  }
}

/* ---------------- İnsan yüzü: alttan aydınlatılır ---------------- */
// yüz ayrı tuvalde tutulur, yalnız görüntüsü değişince (~15 kare/sn) yenilenir
let headCv = null, headFx = null, headRes = 0, headKey = '', headFace = null, headT = 0;
function litHead(g, face, opts, x, y, rot, sc, power) {
  const m = g.getTransform(), want = Math.min(4, Math.hypot(m.a, m.b) * sc);
  if (!headCv) headCv = document.createElement('canvas');
  const q = headCv.getContext('2d');
  // uzun saç/örtü için daha geniş kutu
  const long = /long|bob|scarf/.test(face.hair?.style), bw = long ? 420 : 340, bh = long ? 460 : 370, ox = bw / 2, oy = long ? 215 : 182;
  if (Math.abs(want / (headRes || 1) - 1) > .12 || Math.abs(headCv.width - bw * headRes) > 2) { headRes = want; headCv.width = Math.ceil(bw * want); headCv.height = Math.ceil(bh * want); headFx = null; headKey = ''; }
  const key = [opts.expr, opts.from, Math.round((opts.k ?? 1) * 4), Math.round(opts.mouth * 4), Math.round((opts.look?.x ?? 0) * 3), Math.round((opts.look?.y ?? 0) * 3), opts.blink, power.toFixed(1)].join();
  if (key !== headKey || face !== headFace || Math.abs(opts.t - headT) > .06) {
    headKey = key; headFace = face; headT = opts.t;
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, headCv.width, headCv.height); q.setTransform(headRes, 0, 0, headRes, ox * headRes, oy * headRes);
    drawFace(q, face, opts);
    if (!headFx) headFx = [lin(q, 0, 122, 0, 26, ['#ff2fa8b0', '#ff2fa82a', '#ff2fa800']), lin(q, 102, 0, 62, 0, ['#46f4ffd0', '#46f4ff00']), lin(q, 0, -140, 0, -30, ['#1a063a80', '#1a063a00'])];
    q.globalCompositeOperation = 'source-atop'; q.globalAlpha = power;
    for (const f of headFx) { q.fillStyle = f; q.fillRect(-ox, -oy, bw, bh); }
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
    // gözlerde parlayan yansıma
    if (power > .5 && opts.expr !== 'hurt' && opts.expr !== 'beaten' && !opts.blink) {
      const ex = face.eye?.x ?? 37, ey = face.eyeY ?? -4;
      for (const s of [-1, 1]) { const gx = s * ex + (opts.look?.x ?? 0) * 5 - 4, gy = ey - 4; glow(q, gx, gy, 15, CYAN, .8); q.fillStyle = '#ffffff'; q.fill(oval(gx, gy, 3.6)); q.fill(oval(gx + 7, gy + 6, 1.6)); }
    }
  }
  g.save(); g.translate(x, y); if (Math.abs(rot) > .012) g.rotate(rot); g.scale(sc, sc); g.drawImage(headCv, -ox, -oy, headCv.width / headRes, headCv.height / headRes); g.restore();
}
function head(g, b, p) {
  const t = p.t, h = headPos(p);
  if (p.two) { put(g, crown(), h.x, h.y, p.hr * .6 + Math.sin(t * 1.3) * .03, clamp(p.ext, .2, 1.05)); antennae(g, h.x, h.y, t, p.hr); }
  // ifade değişince yumuşak geçiş
  const ex = EXPR[p.expr] || p.expr, m = b.mimic || (b.mimic = { from: ex, to: ex, t0: t });
  if (m.to !== ex) { m.from = m.to; m.to = ex; m.t0 = t; }
  litHead(g, b.face || DEFAULT_FACE, { expr: m.to, from: m.from, k: clamp((t - m.t0) / .16, 0, 1), look: p.look || { x: -.8, y: .2 }, mouth: p.mouth, blink: (t + .7) % 3.4 < .12 ? 1 : 0, t }, h.x, h.y, p.hr, HEAD, p.two ? 1 : p.name === 'transform' ? .5 + p.strain * .5 : .6);
}

// Ceketin altında gezinen bir şey
const lump = () => sprite('boss-lump', 80, 60, 40, 30, g => {
  // yumuşak kabarıklık: altta gölge, üstte ışık, keskin kenar yok
  for (const [dx, dy, rx, ry, c] of [[4, 8, 36, 23, '#0c0636'], [-3, -5, 28, 18, '#6c7ae0']]) {
    g.save(); g.translate(dx, dy); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 2, 0, 0, rx); q.addColorStop(0, c + 'd8'); q.addColorStop(.55, c + '70'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
  }
  g.beginPath(); g.arc(0, 6, 22, Math.PI * .15, Math.PI * .85); g.lineWidth = 2; g.strokeStyle = '#0c0636a0'; g.stroke();
});

function mugAndCactus(g, p, mx, my, cx, cy) {
  const t = p.t, dead = p.name === 'beaten', scared = dead ? 0 : Math.sin(t * 31) * (.04 + p.charge * .08);
  put(g, cactus(), cx, cy, scared - .16 - p.charge * .3 - (dead ? .9 : 0));
  put(g, mug(), mx, my + (p.name === 'hurt' ? -Math.sin(p.k * Math.PI) * 40 : 0), Math.sin(t * 2.1) * .05 + (p.name === 'hurt' ? Math.sin(p.k * Math.PI) * 2 : dead ? 1.9 : 0));
  if (!dead) steam(g, mx, my - 18, t, 3, 7);
}

function veins(g, p) {
  const beat = .5 + .5 * Math.sin(p.t * (p.name === 'beaten' ? 1.5 : 5.5)) ** 3, path = new Path2D();
  for (const s of [-1, 1]) for (const v of [[[10, -44], [34, -54], [40, -76], [62, -84]], [[58, 6], [80, 18], [74, 40], [92, 50]], [[30, 56], [48, 66], [40, 86], [54, 100]], [[62, -30], [78, -44], [100, -40]]]) v.forEach(([x, y], i) => path[i ? 'lineTo' : 'moveTo'](s * x, y));
  g.strokeStyle = p.name === 'tentacle' ? ACID : MAG; g.globalAlpha = .3 + beat * .3; g.lineWidth = 7 + beat * 3; g.stroke(path);
  g.globalAlpha = 1; g.strokeStyle = beat > .7 ? '#ffffff' : '#ffc0ee'; g.lineWidth = 2.2; g.stroke(path);
}

function inkDrips(g, p, spots) {
  g.fillStyle = GOO;
  spots.forEach(([x, y], i) => { const u = (p.t * .7 + hash(i + 11)) % 1; g.fill(oval(x, y + u * u * 80, 3.2 - u, 3 + u * 6)); });
}

/* ---------------- Form 2: uzaylı ---------------- */
function alienBody(g, b, p) {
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
function suitBody(g, b, p) {
  const t = p.t, dead = p.name === 'beaten', strain = p.strain;
  glow(g, 20, -60, 118, '#35d8ff', .28 + strain * .4);
  // eteğin altından sızan dokunaç uçları
  for (let i = 0; i < 3; i++) {
    const peek = clamp(Math.sin(t * .9 + i * 2.2) * 1.6 + strain * 2 - .5, 0, 1.2); if (peek <= 0 || dead) continue;
    const [x0, y0, x1, y1] = [[60, 76, 150, 150], [-56, 78, -130, 156], [116, -30, 224, -96]][i];
    tentacle(g, x0, y0, x0 + (x1 - x0) * .2, y1 + 20, lerp(x0, x1, peek * .8), lerp(y0, y1, peek * .8), 22, t * 2, i * 1.9, 13, '#4c2f9a', false);
  }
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
  if (!dead) for (let i = 0; i < 3; i++) {
    // kumaşın altında gezinen şişlikler
    const c = Math.sin(t * (.9 + i * .23 + strain * 7) + i * 2.6), [x, y] = [[-122, -66], [132, -88], [66, 54]][i];
    const s = clamp(Math.sin(t * (1.3 + strain * 9) + i * 1.9) * 1.3 + .5 + strain, 0, 1.1);
    put(g, lump(), x + c * 17, y + Math.cos(t * 1.7 + i) * 7, c * .5, s, s * .95, Math.min(1, s * 1.4));
  }
  if (strain > .1) {
    // dikiş yerlerinden sızan ışık
    const path = new Path2D();
    for (const c of [[[20, -96], [34, -66], [22, -40], [44, -10], [30, 20]], [[96, -118], [116, -86], [104, -62], [142, -44]], [[-118, -76], [-96, -52], [-108, -28], [-82, -6]], [[-40, 40], [-58, 62], [-42, 88]]]) c.forEach(([x, y], i) => path[i ? 'lineTo' : 'moveTo'](x, y));
    g.strokeStyle = MAG; g.lineWidth = strain * 15; g.stroke(path); g.strokeStyle = '#ffffff'; g.lineWidth = strain * 4; g.stroke(path);
  }
  if (!dead) [[-100, 8, 7], [-84, 18, 5], [106, -16, 6], [124, -88, 4.5]].forEach(([x, y, r], i) => {
    // kumaşın yırtığından ara ara açılan gözler
    const open = clamp(Math.sin(t * (.8 + i * .17) + i * 2) * 2.4 - .6 + strain * 2, 0, 1); if (open <= 0) return;
    g.fillStyle = GOO; g.fill(oval(x, y, r + 4, (r + 3) * open)); g.fillStyle = '#eaffc0'; g.fill(oval(x, y, r, r * .8 * open)); g.fillStyle = GOO; g.fill(oval(x + (p.look?.x ?? -1) * r * .35, y, r * .25, r * .7 * open));
  });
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

// dönen kâğıt girdabı
function swirl(g, p, front) {
  const t = p.t;
  for (let i = 0; i < 9; i++) {
    const a = t * 1.6 + i * TAU / 9, z = Math.sin(a);
    if ((z > 0) !== front) continue;
    put(g, sheet(), Math.cos(a) * (130 + hash(i) * 36), 116 + z * 24 - hash(i + 3) * 18, a * 1.3 + i, (.85 + z * .18) * Math.cos(t * 5 + i), .9 + z * .18);
  }
}

// patlayan kâğıtlar ve dönüşümde kumaş parçaları (yüzün arkasında kalır)
function burst(g, p) {
  const n = p.name;
  if (n === 'transform' && p.burst > 0 && p.burst < 1) {
    const u = p.burst;
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, d = 30 + ease(u) * (200 + hash(i) * 190), x = Math.cos(a) * d * 1.1, y = -10 + Math.sin(a) * d * .8 + u * u * 120;
      if (i % 2) put(g, sheet(), x, y, u * 9 + i, 1.1 * Math.cos(u * 11 + i), 1.1, 1 - u * u);
      else { g.save(); g.translate(x, y); g.rotate(u * 7 + i); g.globalAlpha = 1 - u * u; const q = poly([[-18, -9], [6, -16], [20, 2], [2, 6], [-4, 17]]); g.lineWidth = 6; g.strokeStyle = GOO; g.stroke(q); g.fillStyle = i % 4 ? SUIT : SUITL; g.fill(q); g.restore(); }
    }
  } else if (n === 'hurt' || (n === 'rage' && p.k > .35) || (n === 'enter' && p.k < .8)) {
    const u = n === 'rage' ? seg(p.k, .35, 1) : n === 'enter' ? seg(p.k, .1, .8) : p.k;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI * (.02 + hash(i + 9) * .96), d = 40 + ease(u) * (150 + hash(i) * 110);
      put(g, sheet(), Math.cos(a) * d * 1.1, 20 + Math.sin(a) * d * .8 + u * u * 170, u * 9 + i, .9 * Math.cos(u * 12 + i), .9, 1 - u * u);
    }
  }
}

function hands(g, p) {
  const t = p.t;
  g.save(); g.translate(p.lx, p.ly); g.rotate(p.la); g.scale(HAND, HAND);
  put(g, stapBot(), 0, 6, -p.open * .18);
  put(g, stapTop(), 40, 4, p.open * .72);
  if (p.name === 'mail' && p.k < .63 && p.charge > 0) zoomed(1.15, () => put(g, mailSprite(), -46, -p.open * 26 + 4, Math.sin(t * 24) * .2, p.charge * 1.15));
  g.restore();
  put(g, stamp(), p.rx, p.ry, p.ra, HAND);
}

function body(g, b, p) {
  const t = p.t, dead = p.name === 'beaten';
  p.look = b.look;
  if (p.two) alienBody(g, b, p); else suitBody(g, b, p);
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
    for (const [x, y, s] of [[p.lx - 6, p.ly - 46, -1], [p.rx + 4, p.ry - 58, 1]]) {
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
    for (const x of [p.lx - 20, p.rx + 10]) { glow(g, x, 196, 90 * (1 - u), ACID); g.lineWidth = 6 * (1 - u); g.strokeStyle = '#eaffd0'; g.beginPath(); g.ellipse(x, 196, 30 + u * 120, 8 + u * 22, 0, 0, TAU); g.stroke(); }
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
  if (f <= .01) { transform(g, b, p); body(g, b, p); g.restore(); return; }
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

/* ---------------- Saldırılar ---------------- */
const mailSprite = () => sprite('boss-mail', 64, 56, 32, 28, g => {
  cel(g, rr(-22, -15, 44, 31, 5), { fill: '#fff6e8', shade: '#d9c4f2', light: '#ffffff', lw: 3.5, d: 6 });
  // testere dişli kapak = ağız
  cel(g, poly([[-20, -13], [20, -13], [13, 0], [9, -5], [4, 7], [0, 0], [-4, 7], [-9, -5], [-13, 0]]), { fill: PAL.red, shade: PAL.redD, lw: 2.8, d: 4 });
  for (const s of [-1, 1]) { fillPath(g, oval(s * 9, -7, 5, 4.5), PAL.white); fillPath(g, oval(s * 9 - 2, -6.5, 2.3), PAL.ink); stroke(g, [[s * 17, -15], [s * 3, -8]], 4, PAL.ink); }
  cel(g, oval(20, -15, 9), { fill: PAL.red, shade: PAL.redD, lw: 2.8, d: 3 }); label(g, '!', 20, -15, 14, PAL.white, 'center', null, 0);
});
const flapWing = () => sprite('boss-mailwing', 40, 30, 6, 20, g => {
  cel(g, blob([[0, 2], [6, -12], [28, -17], [22, -8], [26, -3], [14, 0], [17, 6]], .4), { fill: PAL.white, shade: '#d9c4f2', lw: 2.8, d: 4 });
});
const clockSprite = () => sprite('boss-clock', 76, 78, 38, 40, g => {
  for (const s of [-1, 1]) {
    limb(g, [[s * 12, 16], [s * 19, 29]], 6, '#8d86c8', PAL.ink, 3);
    g.save(); g.translate(s * 18, -22); g.rotate(s * .7); cel(g, blob([[-13, 4], [-10, -7], [0, -11], [10, -7], [13, 4]], .6), { fill: PAL.gold, shade: '#d07a00', light: PAL.goldL, lw: 3, d: 4 }); g.restore();
  }
  cel(g, rr(-4, -36, 8, 10, 3), { fill: '#8d86c8', lw: 2.8 });
  cel(g, oval(0, 0, 27), { fill: PAL.red, shade: PAL.redD, light: '#ff9a8a', lw: 4, d: 7 });
  cel(g, oval(0, 0, 20), { fill: PAL.white, shade: '#e3d5f7', lw: 2.5, d: 5 });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; stroke(g, [[Math.cos(a) * 16, Math.sin(a) * 16], [Math.cos(a) * 18, Math.sin(a) * 18]], 1.6, PAL.ink); }
  // 17:55 ve çatık kaşlar
  stroke(g, [[0, 1], [1, 11]], 4, PAL.ink); stroke(g, [[0, 1], [-8.5, -13.5]], 2.6, PAL.redD); fillPath(g, oval(0, 1, 3), PAL.ink);
  for (const s of [-1, 1]) { fillPath(g, oval(s * 8, -2, 3, 3.6), PAL.ink); stroke(g, [[s * 15, -12], [s * 4, -6]], 3.8, PAL.ink); }
  cel(g, rr(-15, 9, 30, 12, 4), { fill: PAL.navyD, lw: 2 }); label(g, '17:55', 0, 15.5, 10.5, '#7dffb0', 'center', null, 0);
});
const inviteSprite = v => sprite('boss-invite' + v, 64, 58, 32, 30, g => {
  if (v === 0) {
    cel(g, rr(-22, -20, 44, 40, 6), { fill: PAL.white, shade: '#d9c4f2', lw: 3.5, d: 6 });
    cel(g, rr(-22, -20, 44, 13, 5), { fill: PAL.red, shade: PAL.redD, lw: 3, d: 4 });
    for (const x of [-11, 11]) limb(g, [[x, -25], [x, -16]], 4, '#cfc9f4', PAL.ink, 2);
    label(g, '17:59', 0, 6, 15, PAL.ink, 'center', null, 0);
  } else {
    cel(g, blob([[-26, -10], [-14, -21], [16, -21], [27, -8], [20, 9], [-4, 12], [-20, 23], [-16, 9], [-26, 3]], .45), { fill: PAL.yellow, shade: '#f29a12', light: PAL.goldL, lw: 3.5, d: 6 });
    label(g, 'ACİL', 0, -5, 17, PAL.ink, 'center', null, 0);
  }
});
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

function warnSign(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const tri = poly([[0, -28], [28, 20], [-28, 20]]);
  g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = PAL.ink; g.stroke(tri); g.fillStyle = PAL.yellow; g.fill(tri); g.lineWidth = 5; g.strokeStyle = PAL.yellow; g.stroke(tri);
  label(g, '!', 0, 4, 34, PAL.ink, 'center', null, 0); g.restore();
}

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

/* ---------------- Gölge girişi (1,6 sn): karttan önce ---------------- */
function lamp(g, x, on, t) {
  limb(g, [[x, 470], [x, 214]], 9, '#2a1650', '#8a6cf0', 1.6);
  limb(g, [[x, 218], [x + 4, 190], [x + 34, 190]], 6, '#2a1650', '#8a6cf0', 1.6);
  cel(g, poly([[x + 24, 186], [x + 52, 186], [x + 58, 202], [x + 18, 202]]), { fill: '#3a2470', shade: GOO, light: '#8a6cf0', lw: 2.5, d: 5 });
  g.fillStyle = on > .5 ? '#fff6c0' : '#160a2c'; g.fill(oval(x + 38, 203, 15, 6));
  if (on > 0) {
    glow(g, x + 38, 206, 62, '#ffd870', on);
    g.fillStyle = '#ffe9a0'; g.globalAlpha = on * .16; g.fill(poly([[x + 24, 204], [x + 52, 204], [x + 112, 470], [x - 36, 470]])); g.globalAlpha = 1;
  }
}

export function drawShadowIntro(g, W, k, face, t) {
  k = clamp(k, 0, 1);
  if (k <= 0 || k >= 1) return;
  const H = 540, cx = W * .68, dim = smooth(seg(k, 0, .34)), rise = seg(k, .2, .66), lit = seg(k, .6, .68), beat = seg(k, .74, .8);
  g.save(); g.lineJoin = g.lineCap = 'round';
  g.globalAlpha = dim * .9; g.fillStyle = lin(g, 0, 0, 0, H, ['#14062e', '#4a0f50', '#8a1c48']); g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  // evlerin arkasından yükselen dev silüet
  if (rise > 0) {
    const y = lerp(720, 322, ease(rise)) + Math.sin(t * 2) * 4, sway = Math.sin(t * 1.7) * 6;
    glow(g, cx, y - 90, 300, '#ff2f7e', .5 * rise);
    g.save(); g.translate(cx, y);
    const tent = [[-90, 0, -250, -40, -236, -190, 46], [90, -10, 260, -70, 232, -214, 46], [-100, 70, -310, 90, -340, -40, 40], [104, 60, 300, 100, 330, -60, 40], [-60, -50, -150, -230, -120, -268, 26], [62, -50, 160, -220, 128, -262, 26]];
    tent.forEach(([x0, y0, mx, my, x1, y1, w], i) => tentacle(g, x0, y0, mx, my + Math.sin(t * 2 + i) * 16, x1 + Math.cos(t * 1.6 + i * 2) * 14, y1, w, t, i * 1.7, 18, '#12061f', i < 4));
    const sil = blob([[0, -96], [70, -110], [150, -84], [138, -16], [106, 40], [120, 180], [-120, 180], [-106, 40], [-138, -16], [-150, -84], [-70, -110]], .6);
    g.lineWidth = 9; g.strokeStyle = '#ff3d8e'; g.stroke(sil); g.fillStyle = '#12061f'; g.fill(sil);
    const skull = blob([[0, -218], [46, -202], [58, -150], [34, -98], [-34, -98], [-58, -150], [-46, -202]], .75);
    g.save(); g.translate(sway, 0);
    // boynuz tacı, saplı gözler ve antenler: insan olmayan silüet
    for (const [a, len] of [[-2.8, 92], [-2.35, 112], [-1.57, 100], [-.8, 112], [-.35, 92]]) { const c = Math.cos(a), n = Math.sin(a), horn = poly([[c * 40 - n * 11, -158 + n * 40 + c * 11], [c * len, -158 + n * len], [c * 40 + n * 11, -158 + n * 40 - c * 11]]); g.lineWidth = 7; g.strokeStyle = '#ff3d8e'; g.stroke(horn); g.fillStyle = '#12061f'; g.fill(horn); }
    for (const s of [-1, 1]) {
      const x = s * (176 + Math.sin(t * 2 + s) * 9), y = -126 + Math.cos(t * 2.4 + s) * 8;
      limb(g, [[s * 100, -76], [s * 172, -82], [x, y]], 8, '#12061f', '#ff3d8e', 2.5);
      g.fillStyle = '#12061f'; g.fill(oval(x, y, 17, 14)); g.lineWidth = 2.5; g.strokeStyle = '#ff3d8e'; g.stroke(oval(x, y, 17, 14));
      if (lit > 0) { g.globalAlpha = lit; g.fillStyle = MAG; g.fill(oval(x - 3, y, 6, 8)); g.fillStyle = '#ffffff'; g.fill(oval(x - 5, y - 3, 2)); g.globalAlpha = 1; }
    }
    g.lineWidth = 9; g.strokeStyle = '#ff3d8e'; g.stroke(skull); g.fillStyle = '#12061f'; g.fill(skull);
    if (lit > 0) {
      // yalnız gözler parlar
      const ex = (face?.eye?.x ?? 37) * .72, blink = k > .86 && k < .885 ? .15 : 1;
      for (const s of [-1, 1]) { glow(g, s * ex, -156, 34 * lit, '#eaffb0', lit); g.fillStyle = '#f8ffd8'; g.fill(poly([[s * (ex - 15), -154 - 2 * blink], [s * (ex + 16), -154 - 13 * blink], [s * (ex + 11), -154 + 3 * blink], [s * (ex - 8), -154 + 6 * blink]])); }
    }
    g.restore();
    if (lit > 0) {
      // fotokopi dişleri
      const open = 18 + Math.sin(t * 6) * 4;
      glow(g, 0, -10, 130 * lit, ACID, lit * .8);
      g.globalAlpha = lit; g.fillStyle = '#eaffc8';
      for (let i = 0; i < 8; i++) { const x = -68 + i * 17; g.fill(poly([[x, -10 - open], [x + 15, -10 - open], [x + 7.5, -10 - open + 20 + (i % 3) * 3]])); if (i < 7) g.fill(poly([[x + 8, -4 + open], [x + 23, -4 + open], [x + 15.5, -20 + open - (i % 2) * 4]])); }
      g.globalAlpha = 1;
    }
    // kravatını düzeltir
    if (beat > 0) {
      const fix = Math.sin(seg(k, .78, .96) * Math.PI * 5) * 9 * (1 - seg(k, .92, .98));
      const tie = poly([[-11 + fix, -84], [11 + fix, -84], [8 + fix * .6, -68], [17, -26], [0, -8], [-17, -26], [-8 + fix * .6, -68]]);
      g.globalAlpha = beat; g.lineWidth = 7; g.strokeStyle = GOO; g.stroke(tie); g.fillStyle = PAL.red; g.fill(tie);
      const reach = ease(seg(k, .74, .82)) * (1 - smooth(seg(k, .94, 1)));
      tentacle(g, -120, 30, -110, -20, lerp(-190, -12 + fix, reach), lerp(20, -70, reach), 24, t, 3.2, 3, '#1d0a30', true);
      g.globalAlpha = 1;
    }
    g.restore();
  }
  // önde İstanbul çatıları: baca, anten, martı, ışığı yanan pencere
  g.globalAlpha = dim;
  g.fillStyle = '#1a0a38'; g.strokeStyle = '#7a4ad0'; g.lineWidth = 2.5;
  for (let x = -20, i = 0; x < W; x += 112, i++) {
    const hh = 66 + hash(i + 21) * 62, top = 470 - hh, q = poly([[x, 540], [x, top], [x + 30, top - 24 * (i % 2)], [x + 60, top], [x + 78, top], [x + 78, top - 18], [x + 90, top - 18], [x + 90, top], [x + 114, top], [x + 114, 540]]);
    g.fillStyle = i % 2 ? '#1a0a38' : '#220e44'; g.fill(q); g.stroke(q);
    stroke(g, [[x + 100, top], [x + 100, top - 34]], 2, '#4a2a80'); stroke(g, [[x + 91, top - 30], [x + 109, top - 30]], 2, '#4a2a80');
    for (let j = 0; j < 2; j++) { const on = hash(i * 3 + j) > .5 && k < .2 + hash(i + j * 9) * .4; g.fillStyle = on ? '#ffd870' : '#38206a'; g.fillRect(x + 20 + j * 46, top + 24, 18, 24); g.fillStyle = '#1a0a38'; g.fillRect(x + 28 + j * 46, top + 24, 2.5, 24); }
  }
  // sokak lambaları tek tek söner (sönmeden önce titrer)
  [.07, .15, .23, .31].forEach((off, i) => lamp(g, W * (.08 + i * .24) - 20, k > off ? 0 : k > off - .05 ? (Math.sin(t * 70 + i) > 0 ? 1 : .15) : 1, t));
  g.globalAlpha = 1;
  if (beat > 0) {
    // sessiz komik an: asansör lambası "ding"
    const ex = cx - 352, ey = 232, pop = back(seg(k, .76, .84));
    g.save(); g.translate(ex, ey); g.scale(pop, pop);
    cel(g, rr(-34, -20, 68, 40, 8), { fill: '#d9d4f6', shade: '#7f74c0', light: '#ffffff', lw: 3.5, d: 6 }); cel(g, rr(-27, -13, 54, 26, 4), { fill: GOO, lw: 2 });
    glow(g, -10, 0, 30, ACID); g.fillStyle = ACID; g.fill(poly([[-18, 7], [-10, -8], [-2, 7]])); label(g, '13', 13, 1, 17, ACID, 'center', null, 0);
    g.restore();
    label(g, 'DING!', ex, ey - 46 - ease(seg(k, .76, 1)) * 10, 30 * pop, PAL.goldL);
  }
  g.globalAlpha = seg(k, .95, 1); g.fillStyle = '#14062e'; g.fillRect(0, 0, W, H);
  g.restore();
}

/* ---------------- Tanıtım kartı (1,8 sn) ---------------- */
export function drawIntroCard(g, W, k, face, t) {
  k = clamp(k, 0, 1);
  if (k <= 0 || k >= 1) return;
  face = face || DEFAULT_FACE;
  const inn = back(seg(k, 0, .2)), out = seg(k, .86, 1) ** 2, pop = back(seg(k, .16, .34)), sub = back(seg(k, .28, .46));
  const cut = W * .47, H = 540;
  g.save(); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = '#14062e'; g.globalAlpha = .9 * Math.min(1, k * 8) * (1 - out); g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  // sol yarı: alttan aydınlatılmış yakın plan yüz
  g.save(); g.translate(-(1 - inn) * W * .6 - out * W * .75, 0);
  const left = poly([[-60, 0], [cut + 70, 0], [cut - 70, H], [-60, H]]);
  g.clip(left); g.fillStyle = lin(g, 0, 0, 0, H, ['#12062c', '#3a1468', '#0f6a68']); g.fill(left);
  const fx = cut * .5, fy = 262;
  g.fillStyle = '#8dff6a'; g.globalAlpha = .13; g.beginPath();
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + t * .4; g.moveTo(fx, fy + 280); g.arc(fx, fy + 280, 900, a, a + TAU / 36); } g.fill(); g.globalAlpha = 1;
  glow(g, fx, fy - 40, 260, '#ff2f7e', .8); glow(g, fx, H + 20, 260, ACID, .7);
  g.save(); g.translate(fx, fy + 6); const z = 1.66 + k * .22; g.scale(z, z);
  zoomed(1.25, () => put(g, crown(), 0, 6, Math.sin(t * 2) * .04, 1.25)); g.save(); g.scale(1.2, 1.2); antennae(g, 0, 0, t, 0); g.restore();
  // yaka ve takım omuzları
  const sh = blob([[-44, 80], [-108, 104], [-124, 180], [124, 180], [108, 104], [44, 80], [0, 92]], .5);
  g.lineWidth = 6; g.strokeStyle = CYAN; g.stroke(sh); cel(g, sh, { fill: SUIT, shade: SUITD, light: SUITL, lw: 2.2, d: 8 });
  litHead(g, face, { expr: k > .55 ? 'shout' : 'angry', look: { x: 0, y: 0 }, mouth: k > .55 ? 1 : 0, blink: 0, t }, 0, 0, Math.sin(t * 2.4) * .02, 1, 1);
  put(g, collar(), 0, 108, 0, 1.05);
  g.restore(); g.restore();
  // sağ yarı: başlık
  g.save(); g.translate((1 - inn) * W * .6 + out * W * .75, 0);
  const right = poly([[cut + 70, 0], [W + 60, 0], [W + 60, H], [cut - 70, H]]);
  g.clip(right);
  g.fillStyle = lin(g, 0, 0, 0, H, ['#1a0638', '#6a0f54', '#b81c4c']); g.fill(right);
  for (let i = 0; i < 26; i++) {
    const y = hash(i) * H, len = 80 + hash(i + 1) * 220, x = W + 200 - ((t * (900 + hash(i + 2) * 900) + hash(i + 3) * 2000) % (W - cut + 500));
    g.globalAlpha = .12 + hash(i + 4) * .25; g.fillStyle = i % 3 ? '#ff7ab8' : ACID;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y - 3); g.lineTo(x + len, y + 3); g.fill();
  }
  g.globalAlpha = 1;
  // başlığın üstüne kapanan dokunaçlar
  const close = ease(seg(k, .1, .8)), tx = (cut + W) / 2;
  const T = [[W + 60, 40, W - 40, -30, tx + 110, 92], [W + 60, 300, W - 10, 190, W - 74, 292], [W + 60, 540, W - 70, 400, tx + 150, 446], [tx - 40, 620, tx - 190, 520, tx - 165, 430], [tx - 20, -60, tx - 140, 0, tx - 175, 108]];
  T.forEach(([x0, y0, mx, my, x1, y1], i) => tentacle(g, x0, y0, mx, my, lerp(x0, x1, close), lerp(y0, y1, close), 52, t * 1.6, i * 1.7, 16, i % 2 ? '#6a2f92' : '#3c2286'));
  g.restore();
  // çapraz yırtık şerit
  g.save(); g.translate(-(1 - inn) * W * .6 - out * W * .75, 0);
  const rip = new Path2D(); for (let i = 0; i <= 14; i++) { const u = i / 14; rip[i ? 'lineTo' : 'moveTo'](cut + 76 - 152 * u + (i % 2 ? 11 : -11), -10 + u * (H + 20)); }
  g.lineWidth = 26; g.strokeStyle = GOO; g.stroke(rip); g.lineWidth = 12; g.strokeStyle = MAG; g.stroke(rip); g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.stroke(rip);
  g.restore();
  const cx = (cut + W) / 2 + out * W * .8, room = W - cut - 80;
  if (pop > 0 && k > .16) {
    g.save(); g.translate(cx, 214); g.rotate(-.075); const s = lerp(2.6, 1, pop) * (1 + Math.sin(t * 9) * .012); g.scale(s, s);
    const size = Math.min(140, room / 4);
    label(g, 'PATRON', 7, 10, size, MAG, 'center', MAG, size * .24);
    label(g, 'PATRON', 0, 0, size, PAL.yellow, 'center', GOO, size * .17);
    g.restore();
  }
  if (sub > 0 && k > .28) {
    g.save(); g.translate(cx + (1 - sub) * 400, 350); g.rotate(-.075);
    const line = 'Mesai bitmeden çıkamazsın!';
    g.font = `38px ${FONT}`;
    const w = g.measureText(line).width + 44, s = Math.min(1, room / w); g.scale(s, s);
    cel(g, poly([[-w / 2 - 8, -27], [w / 2 + 12, -29], [w / 2 - 6, 27], [-w / 2 - 16, 24]]), { fill: PAL.white, shade: '#d9c4f2', lw: 5, d: 7 });
    label(g, line, 0, 0, 38, PAL.ink, 'center', null, 0);
    g.restore();
  }
  const flash = 1 - Math.abs(k - .19) / .05;
  if (flash > 0) { g.globalAlpha = flash * .7; g.fillStyle = '#e8ffd8'; g.fillRect(0, 0, W, H); }
  g.restore();
}

// Dev final patron: yıkık ofis penceresinden gece şehrinin üstüne eğilen canavar.
import { PAL, sprite, put, rr, oval, poly, blob, lin, cel, glow, label, clamp, lerp, ease, hash } from '../gfx.js';
import { CYAN, MAG, ACID, GOO, SUIT, SUITD, SUITL, headPos, handPos, stroke, drawer, collar, icon, tentacle, neck, stalkEye, head, burst, crisp, halo } from './monster-parts.js';

const rnd = i => hash(i * 7.31 + 2);

// kırık pencere boşluğu: gece göğü, şehir, köprü ışıkları, cam kırıkları
const windowHole = g => {
  const edge = [[-360, -250], [-270, -300], [-180, -268], [-60, -316], [70, -286], [190, -322], [300, -290], [372, -318], [372, 238], [-300, 238], [-366, 160], [-326, 60], [-378, -30], [-330, -130]];
  const hole = poly(edge);
  g.save(); g.clip(hole);
  g.fillStyle = lin(g, 0, -320, 0, 240, ['#0b0630', '#2a1466', '#7a2a86', '#e0567a']); g.fillRect(-390, -320, 780, 600);
  g.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) g.fillRect(-370 + rnd(i) * 740, -310 + rnd(i + 200) * 300, 2 + rnd(i + 90) * 2, 2);
  glow(g, -270, -190, 80, '#bfe0ff', .7); g.fillStyle = '#eef6ff'; g.fill(oval(-270, -190, 28)); g.fillStyle = '#c8d8f4'; g.fill(oval(-262, -196, 8)); g.fill(oval(-280, -180, 5));
  // uzaktaki köprü
  stroke(g, [[-390, 120], [390, 112]], 6, '#160a3c');
  for (const x of [-240, -40]) { g.fillStyle = '#160a3c'; g.fillRect(x - 6, 20, 12, 140); }
  g.beginPath(); g.moveTo(-390, 100); g.quadraticCurveTo(-320, 110, -240, 22); g.quadraticCurveTo(-140, 140, -40, 22); g.quadraticCurveTo(60, 120, 180, 108); g.lineWidth = 3; g.strokeStyle = '#ffd36a'; g.stroke();
  g.fillStyle = '#ffef9a'; for (let x = -380; x < 380; x += 26) g.fillRect(x, 108, 4, 4);
  // yakın binalar ve pencereleri
  let x = -384;
  for (let i = 0; x < 380; i++) {
    const w = 44 + rnd(i) * 40, h = 60 + rnd(i + 30) * 130;
    g.fillStyle = i % 2 ? '#150a38' : '#22104e'; g.fillRect(x, 240 - h, w, h);
    g.fillStyle = i % 3 ? '#ffd86a' : '#6af0ff';
    for (let a = 0; a < w - 14; a += 13) for (let b = 10; b < h - 8; b += 16) if (rnd(i * 50 + a + b) > .62) g.fillRect(x + 8 + a, 240 - h + b, 6, 8);
    x += w + 3;
  }
  g.restore();
  // duvar kenarı, kırık cam ve eğilmiş doğramalar
  g.lineWidth = 16; g.strokeStyle = PAL.ink; g.stroke(hole); g.lineWidth = 6; g.strokeStyle = '#8a7ad0'; g.stroke(hole);
  for (let i = 0; i < edge.length; i++) {
    const [ax, ay] = edge[i], [bx, by] = edge[(i + 1) % edge.length]; if (ay > 200 && by > 200) continue;
    const mx = (ax + bx) / 2, my = (ay + by) / 2, d = Math.hypot(mx, my) || 1, len = 40 + rnd(i) * 56;
    const q = poly([[lerp(ax, mx, .35), lerp(ay, my, .35)], [mx - mx / d * len, my - my / d * len], [lerp(bx, mx, .35), lerp(by, my, .35)]]);
    g.fillStyle = '#bfe8ff66'; g.fill(q); g.lineWidth = 3; g.strokeStyle = '#eafaff'; g.stroke(q);
    stroke(g, [[mx, my], [mx + mx / d * 40 + (rnd(i + 4) - .5) * 40, my + my / d * 40]], 3, PAL.ink);
  }
  for (const pts of [[[-190, -290], [-168, -190], [-196, -130]], [[250, -300], [226, -210], [262, -150]], [[372, -20], [300, 4], [280, 40]]]) { stroke(g, pts, 15, PAL.ink); stroke(g, pts, 7, '#9a92d8'); }
  glow(g, -40, -110, 240, MAG, .34);
};

// kablo tacı
const CROWN = [[-90, -96, -200, -190, -176, -268], [-58, -112, -100, -240, -66, -292], [-18, -122, -6, -262, 6, -300], [36, -116, 80, -240, 88, -284], [80, -100, 180, -200, 190, -250]];
const crownSprite = () => sprite('giant-crown', 440, 240, 220, 310, g => {
  CROWN.forEach(([x0, y0, cx, cy, x1, y1], i) => {
    const q = new Path2D(); q.moveTo(x0, y0); q.quadraticCurveTo(cx, cy, x1, y1);
    g.lineWidth = 24; g.strokeStyle = PAL.ink; g.stroke(q); g.lineWidth = 16; g.strokeStyle = i % 2 ? '#3a2a92' : '#6a2f92'; g.stroke(q); g.lineWidth = 4; g.strokeStyle = '#b8a8ff'; g.stroke(q);
    cel(g, rr(x1 - 13, y1 - 15, 26, 28, 6), { fill: '#d9e4ff', shade: '#6a74b8', light: '#ffffff', lw: 4, d: 6 });
    g.fillStyle = i % 2 ? CYAN : ACID; g.fillRect(x1 - 7, y1 - 9, 14, 8);
  });
  const band = new Path2D(); band.moveTo(-96, -86); band.quadraticCurveTo(0, -150, 96, -90);
  g.lineWidth = 26; g.strokeStyle = PAL.ink; g.stroke(band); g.lineWidth = 17; g.strokeStyle = PAL.gold; g.stroke(band); g.lineWidth = 4; g.strokeStyle = PAL.goldL; g.stroke(band);
}, .9);

function crownFx(g, x, y, sc, t, flare) {
  g.save(); g.translate(x, y); g.scale(sc, sc);
  put(g, crownSprite(), 0, 0);
  g.setLineDash([16, 34]); g.lineDashOffset = -t * 120; g.lineWidth = 6; g.strokeStyle = '#ffffff';
  g.beginPath(); for (const [x0, y0, cx, cy, x1, y1] of CROWN) { g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); } g.stroke(); g.setLineDash([]);
  CROWN.forEach((c, i) => glow(g, c[4], c[5], 26 + flare * 14 + Math.sin(t * 9 + i * 2) * 6, i % 2 ? CYAN : ACID, .9));
  g.restore();
}

// dev gövde: klavye tuşları, klasör sırtları, omuzlar
const giantTorso = () => sprite('giant-torso', 640, 340, 310, 140, g => {
  const q = blob([[-80, -90], [-170, -96], [-262, -46], [-272, 30], [-208, 64], [-180, 170], [30, 190], [190, 170], [216, 60], [284, 22], [276, -58], [180, -108], [80, -96], [0, -70]], .6);
  g.lineWidth = 18; g.strokeStyle = lin(g, -200, -100, 200, 180, [CYAN, '#7a5cff', MAG]); g.stroke(q);
  cel(g, q, { fill: SUIT, shade: SUITD, light: SUITL, lw: 7, d: 26 });
  g.save(); g.clip(q);
  // yakadan taşan gömlek ve alttaki klasör kaburgalar
  g.fillStyle = '#f4efff'; g.fill(poly([[-92, -86], [0, 70], [84, -86]])); g.fillStyle = '#b9a8e4'; g.fill(poly([[0, 70], [84, -86], [42, -86]]));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = s * (128 + i * 8), y = 26 + i * 38;
    g.save(); g.translate(x, y); g.rotate(-s * (.16 + i * .05));
    cel(g, rr(-58, -15, 116, 30, 6), { fill: ['#ff5a5a', '#ffb428', '#2fd8a8', '#3a8cff'][i], shade: GOO, lw: 4, d: 7 });
    cel(g, rr(-26, -8, 52, 16, 3), { fill: PAL.white, lw: 2.5 }); stroke(g, [[-18, 0], [18, 0]], 3, '#8d86c8'); g.restore();
  }
  // yakalar
  for (const s of [-1, 1]) stroke(g, [[s * 96, -96], [s * 116, -10], [s * 70, -2], [s * 92, 34], [s * 6, 130]], 6, PAL.ink);
  // omuz pulları: klavye tuşları
  for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) {
    const x = s * (112 + i * 26 + r * 13), y = -82 + r * 24 + i * i * 2.4;
    cel(g, rr(x - 12, y - 10, 23, 21, 5), { fill: '#d9e4ff', shade: '#6a74b8', light: '#ffffff', lw: 3, d: 5 });
  }
  g.restore();
  label(g, 'ESC', -240, -28, 13, PAL.ink, 'center', null, 0); label(g, 'DEL', 250, -30, 13, PAL.ink, 'center', null, 0);
});

// kâğıt öğütücü ağzın metal dişli çeneleri
const shredJaw = up => sprite('giant-jaw' + (up ? 1 : 0), 280, 110, 140, 55, g => {
  const d = up ? 1 : -1;
  for (let i = 0; i < 9; i++) {
    const x = -112 + i * 28, len = 26 + (i % 2) * 14 + (i === 0 || i === 8 ? 16 : 0);
    cel(g, poly([[x - 13, 0], [x + 13, 0], [x + 1, d * len]]), { fill: '#eef4ff', shade: '#8e9cc8', light: '#ffffff', lw: 3.5, d: 5 });
  }
  cel(g, rr(-134, -d * 34 - 17, 268, 40, 12), { fill: '#8d86c8', shade: '#4a4490', light: '#cfc9f4', lw: 6, d: 10 });
  for (let x = -116; x <= 116; x += 29) cel(g, oval(x, -d * 34, 5), { fill: PAL.gold, lw: 2 });
  if (up) { cel(g, rr(-42, -48, 84, 20, 5), { fill: PAL.navyD, lw: 3 }); label(g, 'ÖĞÜTÜCÜ', 0, -37.5, 13, '#7dffb0', 'center', null, 0); }
});

const form = () => sprite('giant-form', 92, 116, 46, 58, g => {
  cel(g, rr(-38, -50, 76, 100, 4), { fill: '#fffaf0', shade: '#e0d0f4', lw: 3.5, d: 8 });
  label(g, 'İZİN', 0, -30, 20, PAL.ink, 'center', null, 0); label(g, 'FORMU', 0, -11, 18, PAL.ink, 'center', null, 0);
  for (let i = 0; i < 4; i++) stroke(g, [[-28, 6 + i * 11], [28 - (i % 2) * 14, 6 + i * 11]], 3, '#8d86c8');
  cel(g, oval(20, 36, 11), { fill: '#ff5a6a55', lw: 2.5 });
});

function shredder(g, p) {
  const t = p.t, open = clamp(p.jaw, 0, 1.2), top = 38 - open * 14, bot = 82 + open * 44, dead = p.name === 'beaten';
  g.fillStyle = PAL.ink; g.fill(rr(-124, top - 6, 248, bot - top + 12, 20));
  if (p.charge > 0) glow(g, 0, (top + bot) / 2, 104 + p.charge * 40, p.mood, .9);
  else halo(g, p.base, 0, (top + bot) / 2, 104, p.mood, dead ? .3 : .9); glow(g, 0, (top + bot) / 2, 48, '#ffffff', dead ? .1 : .5);
  // izin formu yutulur, altından şerit şerit çıkar
  const u = dead ? .45 : (t * .42) % 1;
  if (u < .7) put(g, form(), lerp(-190, -14, ease(u / .7)), lerp(150, (top + bot) / 2, u / .7) - Math.sin(u / .7 * Math.PI) * 90, -1.1 + u * 1.7, 1 - u * .35);
  if (p.icon) { g.save(); g.translate(20, (top + bot) / 2); g.scale(1.1 + p.charge, 1.1 + p.charge); icon(g, p.icon, t); g.restore(); }
  put(g, shredJaw(true), 0, top + (p.name === 'idle' ? Math.abs(Math.sin(t * 6)) * 3 : 0));
  put(g, shredJaw(false), 0, bot);
  for (let i = 0; i < 9; i++) {
    const v = (t * (.8 + rnd(i) * .5) + rnd(i + 3)) % 1, x = -100 + i * 25;
    g.save(); g.translate(x + Math.sin(t * 3 + i) * 6 * v, bot + 40 + v * 70); g.rotate(Math.sin(t * 2 + i * 2) * .3); g.globalAlpha = 1 - v * v;
    g.fillStyle = '#fffaf0'; g.fillRect(-4, -20, 8, 40); g.fillStyle = '#8d86c8'; g.fillRect(-4, -8, 8, 3); g.fillRect(-4, 6, 8, 3); g.restore();
  }
  g.globalAlpha = 1;
}

// dosya dolabı el (sağdaki aynalanır)
export const cabinetHand = (m = 0) => sprite('giant-hand' + m, 260, 250, 130, 120, g => {
  // aynalanan elde yazılar ters basılmasın
  const text = (s, x, y, size) => { g.save(); g.translate(x, y); if (m) g.scale(-1, 1); label(g, s, 0, 0, size, PAL.ink, 'center', null, 0); g.restore(); };
  const drawerFace = (x, y, w, h, tag) => {
    cel(g, rr(x, y, w, h, 7), { fill: '#8fa0d8', shade: '#4c5698', light: '#d4deff', lw: 4.5, d: 9 });
    cel(g, rr(x + w / 2 - 22, y + 9, 44, 17, 3), { fill: PAL.white, lw: 2.5 }); text(tag, x + w / 2, y + 18, 11);
    cel(g, rr(x + w / 2 - 24, y + h - 20, 48, 9, 4), { fill: '#eef2ff', shade: '#8e9cc8', lw: 2.5, d: 3 });
  };
  const body = rr(-62, -86, 150, 172, 16);
  g.lineWidth = 14; g.strokeStyle = CYAN; g.stroke(body);
  // parmaklar: dolaptan uzayan çekmece boğumları
  [['A-F', -80, -.1], ['G-M', -36, -.03], ['N-S', 8, .04], ['T-Z', 52, .12]].forEach(([tag, y, a], i) => {
    g.save(); g.translate(-46, y + 20); g.rotate(a);
    const w = 66 - Math.abs(i - 1.5) * 8;
    cel(g, rr(-w, -19, w + 16, 38, 9), { fill: '#a8b6e8', shade: '#5a64a8', light: '#e4ecff', lw: 4.5, d: 8 });
    cel(g, poly([[-w, -18], [-w - 30, -2], [-w - 34, 14], [-w - 16, 8], [-w, 18]]), { fill: '#d9e4ff', shade: '#6a74b8', light: '#ffffff', lw: 4, d: 5 });
    text(tag, -w + 12, 0, 12); g.restore();
  });
  cel(g, body, { fill: '#7686c4', shade: '#3c4484', light: '#b4c2f4', lw: 5.5, d: 14 });
  drawerFace(-52, -76, 130, 46, 'ARŞİV'); drawerFace(-52, -24, 130, 46, 'BORDRO'); drawerFace(-52, 28, 130, 48, 'ZAM: YOK');
  cel(g, blob([[-44, 84], [-104, 108], [-118, 90], [-70, 60], [-40, 60]], .5), { fill: '#a8b6e8', shade: '#5a64a8', light: '#e4ecff', lw: 4.5, d: 8 });
});

const tinyMug = () => sprite('giant-mug', 34, 30, 15, 16, g => {
  g.beginPath(); g.arc(9, 1, 6, -1.4, 1.4); g.lineWidth = 6; g.strokeStyle = PAL.ink; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = PAL.white; g.stroke();
  cel(g, rr(-11, -10, 21, 23, 4), { fill: PAL.white, shade: '#d9c4f2', lw: 2.5, d: 4 }); label(g, '#1', -.5, 2, 12, PAL.redD, 'center', null, 0);
});

// uzaylılaşmış saksı bitkisi
function alienPlant(g, x, y, p) {
  const t = p.t, look = p.look || { x: -1, y: 0 };
  [[-42, -66, 0], [6, -96, 2], [40, -54, 4]].forEach(([dx, dy, i]) => {
    const sx = dx + Math.sin(t * 2.3 + i) * 8, sy = dy + Math.cos(t * 1.9 + i) * 6;
    g.beginPath(); g.moveTo(0, 0); g.moveTo(x, y - 14); g.quadraticCurveTo(x + dx * .2, y + dy * .9, x + sx, y + sy); g.lineWidth = 12; g.strokeStyle = PAL.ink; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#3ec06a'; g.stroke();
    g.fillStyle = '#eaffc0'; g.fill(oval(x + sx, y + sy, 14)); g.lineWidth = 3.5; g.strokeStyle = PAL.ink; g.stroke(oval(x + sx, y + sy, 14));
    g.fillStyle = MAG; g.fill(oval(x + sx + look.x * 5, y + sy + look.y * 4, 6, 8)); g.fillStyle = PAL.ink; g.fill(oval(x + sx + look.x * 6, y + sy + look.y * 5, 2, 6));
  });
  put(g, plantPot(), x, y + 8);
}
const plantPot = () => sprite('giant-pot', 80, 60, 40, 30, g => {
  cel(g, poly([[-28, -16], [28, -16], [20, 24], [-20, 24]]), { fill: '#e8763a', shade: '#a84a20', light: '#ffb070', lw: 4, d: 7 });
  cel(g, rr(-32, -23, 64, 13, 4), { fill: '#f08a48', shade: '#a84a20', lw: 3.5, d: 4 });
  g.fillStyle = PAL.ink; g.fill(oval(-9, 3, 4, 5)); g.fill(oval(9, 3, 4, 5)); stroke(g, [[-10, 15], [-4, 11], [2, 16], [10, 11]], 2.5, PAL.ink);
});

export function bolt(g, x0, y0, x1, y1, seed, w) {
  const pts = [[x0, y0]];
  for (let i = 1; i < 7; i++) pts.push([lerp(x0, x1, i / 7) + (hash(seed + i) - .5) * 70, lerp(y0, y1, i / 7) + (hash(seed * 3 + i) - .5) * 30]);
  pts.push([x1, y1]);
  stroke(g, pts, w * 3.5, '#9ad8ff55'); stroke(g, pts, w, '#ffffff'); stroke(g, [pts[3], [pts[3][0] + 50, pts[3][1] + 40], [pts[3][0] + 44, pts[3][1] + 84]], w * .6, '#dff2ff');
}

const arm = (g, x0, y0, x1, y1, bend, t, ph) => {
  tentacle(g, x0, y0, lerp(x0, x1, .5) + bend, Math.min(y0, y1) - 70, x1, y1, 78, t * .7, ph, 9, '#4c2f9a', false);
};

export function giantBody(g, b, p) {
  const t = p.t, dead = p.name === 'beaten', tr = p.name === 'transform', grow = tr ? clamp(p.grow, 0, 1.12) : 1;
  const rise = .5 + .5 * grow;
  // şimşek: ara ara, dönüşümde arka arkaya
  const cyc = t % 2.7, flash = dead ? 0 : tr ? (p.k > .6 && Math.sin(t * 38) > .2 ? 1 : 0) : cyc < .16 || (cyc > .26 && cyc < .34) ? 1 : 0;
  if (grow > .05) {
    const open = .3 + .7 * Math.min(1, grow * 1.3);
    g.save(); g.translate(0, 80); g.scale(open, open);
    crisp(g, open === 1 ? p.base : null, 0, -80, 'giant-window', 780, 600, 390, 320, windowHole);
    g.restore();
  }
  if (flash) { const seed = Math.floor(t / 2.7) * 9 + (tr ? Math.floor(t * 12) : 0); bolt(g, -250 + hash(seed) * 70, -296, -214, 30, seed, 5); if (tr) bolt(g, 270, -300, 232, -20, seed + 5, 5); glow(g, -200, -150, 220, '#bfe4ff', .6); }
  g.save(); g.translate(0, (1 - grow) * 150); g.scale(rise, rise);
  const a = handPos(p), h = headPos(p);
  stalkEye(g, -200, -40, -262, -186 + Math.sin(t * 1.8) * 10, p, 0);
  stalkEye(g, 150, -70, 214, -232 + Math.sin(t * 2.2) * 10, p, 2.4);
  tentacle(g, -180, 120, -340, 60, -300 + Math.sin(t * 1.3) * 20, -90, 40, t, 1.2, 18);
  tentacle(g, 200, 130, 300, 40, 252 + Math.sin(t * 1.5) * 16, -80, 40, t, 3.4, 18, '#6a2f92');
  put(g, giantTorso(), p.x * .2, 56 + Math.sin(t * 2) * 4, 0, 1 + Math.sin(t * 2) * .012, 1 - Math.sin(t * 2) * .01);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(g, drawer(), s * (158 + p.dr * 30 + Math.sin(t * 3 - i + s) * 10), 130 + i * 28, -s * .1, -s * 1.4, 1.4);
  alienPlant(g, 168, -40, p);
  g.save(); g.translate(0, 56); shredder(g, p); g.restore();
  burst(g, p);
  neck(g, -20, 10, h.x + 14, h.y + 70, t);
  put(g, collar(), h.x * .5 - 4, 50, p.hr * .3, 1.7);
  crownFx(g, h.x, h.y, p.hs, t, flash);
  if (flash) glow(g, h.x - 110, h.y - 30, 90, '#dff2ff', .9);
  head(g, b, p);
  // kollar ve dolap eller
  arm(g, 210, -30, a.rx + 40, a.ry - 30, 90, t, 2.2);
  put(g, cabinetHand(1), a.rx + 16, a.ry - 6, p.ra + .06, -.92, .92);
  arm(g, -225, -24, a.lx + 56, a.ly - 24, -110, t, .4);
  put(g, cabinetHand(), a.lx, a.ly, p.la + Math.sin(t * 1.4) * .04, 1, 1);
  // minik kupa en üst parmağın ucunda, serçe parmak kibarlığıyla
  g.save(); g.translate(a.lx, a.ly); g.rotate(p.la + Math.sin(t * 1.4) * .04);
  put(g, tinyMug(), -122, -74, Math.sin(t * 2.6) * .14 - .08, 1.25, 1.25);
  g.restore();
  if (p.charge > .1) for (const [x, y] of [[a.lx - 30, a.ly], [a.rx + 30, a.ry]]) glow(g, x, y, 130 * p.charge, p.mood, .8);
  g.restore();
}

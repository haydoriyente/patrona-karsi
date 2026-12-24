// Portre çizimi: fotoğraftan izlenmiş biçim (ton bölgeleri, göz, kaş, burun, dudak, saç) oyunun kalemi ve paletiyle.
import { PAL, getRes, sprite, put, dropSprites, oval, clamp, lerp, hash } from '../gfx.js';
import { mix, lum, alpha, skinTones, hairTones, curve, line, brush, stroke, quad } from './pen.js';

/* ------------------------------------------------ kısa metinden kontura ------------------------------------------------ */
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', D64 = Object.fromEntries([...B64].map((c, i) => [c, i]));
const unpack = s => s ? s.split(' ').map(t => { const o = []; for (let i = 0; i + 3 < t.length; i += 4) o.push([(D64[t[i]] * 64 + D64[t[i + 1]]) / 8 - 256, (D64[t[i + 2]] * 64 + D64[t[i + 3]]) / 8 - 256]); return o; }) : [];
/** Konturları (istenirse bükerek) yumuşak kapalı eğrilere çevirir */
function shapes(L, w) {
  const p = new Path2D(), m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  for (let P of L) { if (w) P = P.map(w); const n = P.length; if (n < 3) continue; let q = m(P[n - 1], P[0]); p.moveTo(q[0], q[1]); for (let i = 0; i < n; i++) { q = m(P[i], P[(i + 1) % n]); p.quadraticCurveTo(P[i][0], P[i][1], q[0], q[1]); } p.closePath(); }
  return p;
}
const SG = { x: -110, y: -130, d: 5, w: 45, h: 49 }, CHIN = 110;

/* ------------------------------------------------ görünüm: portre ölçülerini ortak parçaların diline çevir ------------------------------------------------ */
const memo = new WeakMap(), recent = [];
function build(f, K) {
  let b = memo.get(f); if (b) return b;
  const s = JSON.stringify(f); let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  const p = f.p, W = f.w, e = p.e, V = { ...f, w: 1, oval: p.o.map(([x, y]) => [x * W, y]), eyeY: e.y, eye: { ...f.eye, x: e.x * W, w: e.w, h: 14 }, nose: { ...f.nose, w: p.n.w * W, y: p.n.n[1] }, mouth: { ...f.mouth, y: p.m.y, w: p.m.w * W, up: p.m.up[0][1], lo: p.m.lo[0][1] } };
  const own = f.hair.style === 'photo' && p.h, y0 = p.o[0][1], x0 = p.o[0][0] * W;
  if (own) { V.top = clamp(p.h.top + 15, -120, -72); const q = (V.top - y0) / (-120 - y0); V.dome = [[x0 * .9, y0 - 24 * q], [x0 * .68, y0 - 50 * q], [x0 * .36, V.top + 5]]; }
  else if (p.sk) { const at = i => { const t = Math.PI * (1.12 + .76 * i / 8); return [Math.cos(t) * p.sk[i] * W, -4 + Math.sin(t) * p.sk[i]]; }; V.top = at(4)[1]; V.dome = [7, 6, 5].map(at); }
  else { const hw = V.oval[2][0], at = i => { const t = Math.PI * (1.12 + .76 * i / 8), r = hw * lerp(1.02, 1.36, Math.sin(Math.PI * (.12 + .76 * i / 8))); return [Math.cos(t) * r, -4 + Math.sin(t) * r]; }; V.top = at(4)[1]; V.dome = [7, 6, 5].map(at); }
  V.ear = { show: 1, s: p.ear || 1 };
  if (f.glasses.type !== 'none') V.glasses = { ...f.glasses, w: Math.min(31, e.x * W - 5), h: clamp(f.glasses.h, 20, 25) };
  const H = K.headGeo(V), GP = own && !p.h.mid ? K.hairGeo({ ...V, hair: { ...f.hair, photo: { ...f.hair.photo, out: p.h.r, line: p.h.n, tex: 'short' } } }, H) : null, G = own ? null : K.hairGeo(V, H), key = 'port:' + (h >>> 0).toString(36) + ':', sc = L => W === 1 ? L : L.map(P => P.map(([x, y]) => [x * W, y]));
  const T = Object.fromEntries(Object.entries(p.t).map(([k, v]) => [k, sc(unpack(v))])), grid = new Float32Array(SG.w * SG.h); for (let i = 0; i < grid.length; i++) grid[i] = D64[p.g[i]] / 29 - 1.4;
  const tr = own && { ...p.h, o: sc(unpack(p.h.o)), l: sc(unpack(p.h.l)), d: sc(unpack(p.h.d)), s: sc(unpack(p.h.s)) }; if (tr) { tr.path = GP ? K.frontPath(GP) : shapes(tr.o); tr.pen = !!GP; }
  b = { ahead: 0, V, H, G, tr, key, T, grid, W, skin: lum(f.skin) < .45 ? { ...skinTones(f.skin), light: mix(f.skin, '#ffbe7a', .34) } : skinTones(f.skin), hair: hairTones(f.hair.color), front: tr ? tr.path : G && !G.st.scarf ? K.frontPath(G) : null, bd: p.bd && { type: p.bd.type, s: sc(unpack(p.bd.s)), c: sc(unpack(p.bd.c)) } };
  memo.set(f, b); return b;
}

/* ------------------------------------------------ mimik: bütün yüz aynı alanla bükülür ------------------------------------------------ */
const bell = (x, y, cx, cy, a, b) => Math.exp(-(((x - cx) / a) ** 2 + ((y - cy) / b) ** 2));
function bender(b, m) {
  const { V, f } = b, p = b.p, bx = b.V.eye.x, by = p.b.p[4][1], ey = p.e.y, mw = V.mouth.w, my = V.mouth.y, ny = p.n.n[1], cut = ny + 4, kj = .2 * m.jaw, up = Math.max(0, m.mc), dn = Math.max(0, -m.mc);
  return ([x, y]) => {
    let dx = 0, dy = 0; const s = x < 0 ? -1 : 1, ax = Math.abs(x);
    const br = bell(ax, y, bx, by, 30, 13); dy += br * (m.by * .8 + (s < 0 ? -m.bs : m.bs * .35) * .8 + m.ba * (bx - ax) * .75); dx -= s * br * m.ba * 5 * clamp(1.3 - ax / bx, 0, 1);
    const ck = bell(ax, y, mw + 16, my - 24, 19, 17); dy -= ck * (up * .75 + m.low * 3 + dn * .2); dx += s * ck * up * .22;
    const co = bell(ax, y, mw, my, 15, 13); dy -= co * m.mc * .75; dx += s * co * (m.mw - 1) * mw * .8;
    dy += bell(x, y, 0, ny - 4, 26, 15) * m.ny; dy -= bell(ax, y, bx, ey + 17, 22, 9) * Math.max(0, m.low) * 4;
    y += dy; if (y > cut) y = cut + (y - cut) * (1 + kj); return [x + dx, y];
  };
}

/* ------------------------------------------------ baş ------------------------------------------------ */
/** Ten tonu: 0 taban, eksi mor gölge, artı ılık ışık */
function ramp(t, c) { return t >= 0 ? mix(c.base, c.light, clamp(t / .75, 0, 1) * .8) : t > -.7 ? mix(c.base, c.shade, -t / .7 * .95) : mix(c.shade, c.deep, clamp((-t - .7) / .8, 0, 1) * .6); }
function softLayer(b, w) {
  const n = 2, W = (SG.w - 1) * n + 1, H = (SG.h - 1) * n + 1, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), d = g.createImageData(W, H), lut = [];
  for (let i = 0; i < 64; i++) { const h = ramp(i / 29 - 1.4, b.skin); lut.push([1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16))); }
  const at = (x, y) => { x = clamp(x, 0, SG.w - 1.001); y = clamp(y, 0, SG.h - 1.001); const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * SG.w + i, q = b.grid; return (q[k] * (1 - u) + q[k + 1] * u) * (1 - v) + (q[k + SG.w] * (1 - u) + q[k + SG.w + 1] * u) * v; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = SG.x + i * SG.d / n, y = SG.y + j * SG.d / n, [X, Y] = w([x, y]), t = at((2 * x - X) / b.W / SG.d - SG.x / SG.d, (2 * y - Y - SG.y) / SG.d), k = clamp((t + 1.4) * 29, 0, 62.99), a = lut[k | 0], z = lut[(k | 0) + 1], u = k % 1, o = (j * W + i) * 4; for (let q = 0; q < 3; q++) d.data[o + q] = lerp(a[q], z[q], u); d.data[o + 3] = 255; }
  g.putImageData(d, 0, 0); return c;
}
function drawHead(g, b, m, K) {
  const { V, H, T, skin: t } = b, w = bender(b, m), p = b.p, warm = P => P.map(w), out = line(warm(curve([...H.pts, H.pts[0]], 170)), true);
  K.drawEars(g, V, H, t);
  g.save(); g.fillStyle = t.base; g.fill(out); g.clip(out); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(softLayer(b, w), SG.x - SG.d / 4, SG.y - SG.d / 4, SG.d * (SG.w - 1) + SG.d / 2, SG.d * (SG.h - 1) + SG.d / 2);
  // keskin, elle boyanmış gibi duran ton bölgeleri
  const lay = (k, c, a) => { g.fillStyle = alpha(c, a); g.fill(shapes(T[k], w), 'evenodd'); };
  lay('s', t.shade, .5); lay('d', mix(t.shade, t.deep, .6), .55); lay('l', t.light, .42); lay('h', mix(t.light, lum(t.base) < .45 ? '#ffd9a0' : '#ffffff', .3), .34);
  const soft = (x, y, a, c, k, z = .7) => { [x, y] = w([x, y]); g.save(); g.translate(x, y); g.scale(a, a * z); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, alpha(c, k)); r.addColorStop(.5, alpha(c, k * .6)); r.addColorStop(1, alpha(c, 0)); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };
  for (const s of [-1, 1]) soft(s * (V.eye.x + 17), p.n.n[1] - 8, 27, t.blush, .34 * b.f.blush); soft(0, p.n.t[1], 15, t.blush, .26 * b.f.blush);
  if (m.flush > .02) { g.save(); g.globalAlpha = m.flush * .5; const r = g.createLinearGradient(0, -100, 0, 90); r.addColorStop(0, '#ff2038'); r.addColorStop(.6, '#ff203870'); r.addColorStop(1, '#ff203800'); g.fillStyle = r; g.fillRect(-140, -140, 280, 290); g.restore(); }
  // kırışık ve kıvrımlar; mimik derinleştirir
  const push = clamp(Math.abs(m.mc) / 14 + m.jaw * .35, 0, 1); g.fillStyle = alpha(t.line, .62 + .2 * push); g.fill(shapes(T.f, w), 'evenodd');
  if (push > .15) for (const s of [-1, 1]) { g.fillStyle = alpha(t.line, .5 * push); g.fill(brush(warm(quad([s * (V.nose.w + 3), p.n.n[1] - 6], [s * (V.mouth.w + 9), p.n.n[1] + 4], [s * (V.mouth.w + 10), V.mouth.y - 3])), 3, .6, .1)); }
  // sağ kenarda ılık yansıma
  g.save(); const rim = new Path2D(); rim.rect(-300, -300, 600, 600); rim.addPath(out, new DOMMatrix([1, 0, 0, 1, -5.4, -3])); g.clip(rim, 'evenodd'); g.fillStyle = alpha(mix(t.light, '#ff9a5a', .45), .38); g.fillRect(0, -90, 150, 220); g.restore();
  beardLayer(g, b, w, K); noseInk(g, b, w);
  if (b.front) { g.fillStyle = alpha(mix(t.shade, t.deep, .35), .6); g.save(); g.translate(2.5, 7); g.fill(b.front, 'evenodd'); g.restore(); }
  g.restore();
  g.lineJoin = 'round'; stroke(g, out, PAL.ink, 3.5); g.save(); g.translate(.9, 1); g.globalCompositeOperation = 'destination-over'; stroke(g, out, PAL.ink, 4.4); g.restore();
}
function noseInk(g, b, w) {
  const n = b.p.n, t = b.skin, W = b.W;
  for (const s of [-1, 1]) {
    const at = (x, y) => w([s * (x * W), y]), [q0, q1, q2, q3] = n.a, z = curve([at(q0[0] - 4.5, q0[1] + .5), at(q1[0] - .2, q1[1] - 1.6), at(q2[0] + 1.6, q2[1] - .6), at(q3[0] + 1.2, q3[1] + .9), at(q3[0] - 3.6, q3[1] + 2)], 26); g.fillStyle = PAL.ink; g.fill(brush(z, 3.4, .05, .12));
    const [x, y] = w([s * n.n[0] * W, n.n[1] + .4]); g.fillStyle = '#4a1238'; g.fill(oval(x, y, n.n[2] + 1.2, 2.5, s * -.28));
    const c = n.b.map(([x, y]) => w([s * x * W, y + 1.4])); g.fillStyle = mix(t.line, PAL.ink, .4); g.fill(brush(quad(c[0], [(c[0][0] + c[1][0]) / 2, Math.max(c[0][1], c[1][1]) + 1.6], c[1]), 2.8, .5, .6));
  }
}
function beardLayer(g, b, w, K) {
  const B = b.bd, type = b.f.beard.type; if (type === 'none') return;
  if (!B || B.type !== type) { K.beard(g, b.V, b.H, b.skin); return; }
  const c = hairTones(b.f.beard.color), S = shapes(B.s, w);
  g.save(); g.clip(S, 'evenodd'); g.fillStyle = alpha(mix(b.f.beard.color, '#3b3a78', .3), type === 'stubble' ? .24 : .22); g.fillRect(-140, -40, 280, 200);
  g.fillStyle = alpha(c.deep, type === 'stubble' ? .5 : .55); for (let i = 0; i < 640; i++) { const x = (hash(i * 3 + 1) - .5) * 200, y = -10 + hash(i * 7 + 2) * 122, l = 1.8 + 1.6 * hash(i); g.save(); g.translate(x, y); g.rotate(-x * .006); g.fillRect(-.55, 0, 1.1, l); g.restore(); } g.restore();
  if (type === 'stubble') return;
  const C = shapes(B.c, w); g.fillStyle = c.base; g.fill(C, 'evenodd'); g.save(); g.clip(C, 'evenodd');
  for (let i = 0; i < 260; i++) { const x = (hash(i * 5 + 3) - .5) * 190, y = 20 + hash(i * 11 + 1) * 90, l = 8 + 7 * hash(i * 3), dx = x * .05 + (y < b.V.mouth.y ? x * .2 : 0); g.fillStyle = i % 5 === 0 ? c.light : i % 2 ? c.shade : c.deep; g.fill(brush(quad([x, y], [x + dx * .5 + 1, y + l * .5], [x + dx, y + l], 6), 1.9, .8, .1)); }
  g.restore(); stroke(g, C, alpha(PAL.ink, .75), 1.7);
}

/* ------------------------------------------------ izlenen saç ------------------------------------------------ */
const OG = { x: -196, y: -208, d: 8, w: 50, h: 52 };
/** Tel yönü (radyan); açılar 180° belirsiz olduğundan çift açıda harmanlanır */
function flowAt(a, x, y) {
  const u = clamp((x - OG.x) / OG.d, 0, OG.w - 1.01), v = clamp((y - OG.y) / OG.d, 0, OG.h - 1.01), i = u | 0, j = v | 0; let c = 0, s = 0;
  for (const [p, q, w] of [[0, 0, (1 - u + i) * (1 - v + j)], [1, 0, (u - i) * (1 - v + j)], [0, 1, (1 - u + i) * (v - j)], [1, 1, (u - i) * (v - j)]]) { const t = (D64[a[(j + q) * OG.w + i + p]] + .5) / 64 * Math.PI * 2; c += Math.cos(t) * w; s += Math.sin(t) * w; } return Math.atan2(s, c) / 2;
}
function strand(a, W, x, y, n, step, dir) { const P = [[x, y]]; let ux = 0, uy = dir; for (let k = 0; k < n; k++) { const t = flowAt(a, x / W, y); let vx = Math.cos(t), vy = Math.sin(t); if (vx * ux + vy * uy < 0) { vx = -vx; vy = -vy; } ux = vx; uy = vy; x += vx * step; y += vy * step; P.push([x, y]); } return P; }
/** Kökte dolgun, uçta sivri tutam */
function leaf(P, w) { const a = [], b = [], n = P.length; P.forEach((p, i) => { const q = P[Math.min(n - 1, i + 1)], o = P[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, t = i / (n - 1), k = w / 2 * Math.min(1, .3 + t * 3) * (1 - t) ** .75; a.push([p[0] - dy / l * k, p[1] + dx / l * k]); b.unshift([p[0] + dy / l * k, p[1] - dx / l * k]); }); return line([...a, ...b], true); }
/** Siluet boyunca akan birkaç iri tutam: kökü saçın içinde, ucu tepeden uzağa doğru dışarı kıvrılır */
function locks(b) {
  const h = b.tr, W = b.W, out = []; let id = 0;
  for (const P of h.o) {
    const C = curve([...P, P[0]], Math.max(40, P.length * 6)), n = C.length - 1, S = [0]; for (let i = 0; i < n; i++) S.push(S[i] + Math.hypot(C[i + 1][0] - C[i][0], C[i + 1][1] - C[i][1])); let ar = 0; for (let i = 0; i < n; i++) ar += C[i][0] * C[i + 1][1] - C[i + 1][0] * C[i][1];
    const s = ar > 0 ? 1 : -1, len = S[n], at = d => { d = (d % len + len) % len; let i = 0, j = n; while (j - i > 1) { const m = i + j >> 1; if (S[m] <= d) i = m; else j = m; } const k = (d - S[i]) / (S[j] - S[i] || 1); return [lerp(C[i][0], C[j][0], k), lerp(C[i][1], C[j][1], k)]; }, nor = d => { const p = at(d - 5), q = at(d + 5), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l * s, (p[0] - q[0]) / l * s]; };
    for (let d = 0; d < len;) {
      id++; const [x, y] = at(d), N = nor(d), L = 34 + 18 * hash(id * 3), p0 = at(d - 6), p1 = at(d + 6), t = flowAt(h.a, x / W, y); d += 46 + 34 * hash(id * 7); if (N[0] * x + N[1] * (y + 10) < 20 || y > 60) continue;
      // akış yönünde, tepeden aşağı doğru
      const tx = p1[0] - p0[0], ty = p1[1] - p0[1], dir = Math.abs(x) < 26 ? (Math.cos(t) * tx + Math.sin(t) * ty) * (Math.cos(t) || 1) > 0 ? Math.sign(tx) || 1 : -(Math.sign(tx) || 1) : (tx * x + ty * 40 > 0 ? 1 : -1), e = d - (46 + 34 * hash(id * 7)), m = at(e + dir * L * .55), z = at(e + dir * L), Nm = nor(e + dir * L * .55), Nz = nor(e + dir * L), amp = 6 + 5 * hash(id);
      if (Nz[0] * N[0] + Nz[1] * N[1] < .84) continue;
      out.push(leaf(quad([x - N[0] * 6, y - N[1] * 6], [m[0] + Nm[0] * amp * .5, m[1] + Nm[1] * amp * .5], [z[0] + Nz[0] * amp, z[1] + Nz[1] * amp], 20), 13 + 4 * hash(id * 11)));
    }
  }
  return out;
}
function drawTraced(g, b) {
  const h = b.tr, c = b.hair, W = b.W, path = h.path, band = (dx, dy, col) => { const q = new Path2D(); q.rect(-400, -400, 800, 800); q.addPath(path, new DOMMatrix([1, 0, 0, 1, dx, dy])); g.fillStyle = col; g.fill(q, 'evenodd'); };
  const L = h.pen ? [] : locks(b); g.lineJoin = 'round'; stroke(g, path, PAL.ink, 7.4); g.lineJoin = 'miter'; g.miterLimit = 5; for (const p of L) stroke(g, p, PAL.ink, 6.4); g.lineJoin = 'round';       // önce kontur, sonra dolgu: tutamlar siluete kaynaşır
  g.fillStyle = c.base; g.fill(path, 'evenodd'); for (const p of L) g.fill(p);
  g.save(); g.clip(path, 'evenodd'); g.fillStyle = alpha(c.shade, .5); g.fill(shapes(h.d), 'evenodd'); g.fillStyle = alpha(mix(c.base, c.light, .55), .75); g.fill(shapes(h.l), 'evenodd');
  for (let i = 0; i < 520; i++) {                       // teller: gerçek tarama yönünde akan ince fırça darbeleri
    const x = (hash(i * 3 + 1) - .5) * 330, y = -165 + hash(i * 7 + 5) * 330, k = i % 9, P = strand(h.a, W, x, y, 9 + (hash(i) * 8 | 0), 3, hash(i * 5) < .5 ? 1 : -1), up = -.5 * x - .55 * y > 10;
    g.fillStyle = k < 4 ? alpha(c.shade, .8) : k < 6 ? alpha(c.deep, .7) : alpha(up ? c.light : mix(c.base, c.light, .5), .75); g.fill(brush(P, 1.2 + 1.5 * hash(i * 11), .1, .1));
  }
  g.fillStyle = alpha(mix(c.light, c.shine, .5), .8); g.fill(shapes(h.s), 'evenodd');
  band(-7, -6, alpha(c.shade, .5)); band(3, 3.4, alpha(c.light, .8)); g.restore();
}
function drawTracedBack(g, b) {
  const h = b.tr, c = b.hair, W = b.W, B = h.bk, L = B.map(([y, l]) => [(l + 5) * W, y]), R = B.map(([y, , r]) => [(r - 5) * W, y]).reverse(), yb = L[L.length - 1][1], xl = L[L.length - 1][0], xr = R[0][0], tip = Array.from({ length: 29 }, (_, i) => { const u = (i + .5) / 29; return [lerp(xl, xr, u), yb + 5 * Math.sin(u * 31) + 4 * Math.sin(u * 13 + 1)]; }), p = line([...curve([[-60, 0], ...L], 40), ...tip, ...curve([...R, [60, 0]], 40)], true);
  g.fillStyle = c.shade; g.fill(p); g.save(); g.clip(p); g.fillStyle = c.deep; g.fill(oval(0, 70, 92, 95)); for (let i = 0; i < 40; i++) { const x = (hash(i * 3) - .5) * 220; g.fillStyle = i % 2 ? alpha(c.shade, .7) : alpha(PAL.ink, .3); g.fill(brush(quad([x, 60 + 30 * hash(i)], [x * 1.05, 110], [x * 1.02, 150 + 20 * hash(i * 5)]), 2.4)); } g.restore(); stroke(g, p, PAL.ink, 3.4);
}

/* ------------------------------------------------ gözler ------------------------------------------------ */
const fan = (P, t) => { t = clamp(t, 0, 1) * (P.length - 1); const i = Math.min(P.length - 2, t | 0), k = t - i; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; };
function drawIris(g, r, c) {
  g.fillStyle = mix(c, PAL.ink, .72); g.fill(oval(0, 0, r)); g.fillStyle = mix(c, PAL.ink, .18); g.fill(oval(0, 0, r - 1.1)); g.save(); g.clip(oval(0, 0, r - 1.1));
  g.fillStyle = mix(c, '#ffe6a0', .42); g.fill(oval(0, r * .42, r * .8, r * .55));
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + hash(i) * .1; g.fillStyle = alpha(i % 2 ? mix(c, '#fff0c0', .55) : mix(c, PAL.ink, .5), .55); g.fill(brush([[Math.cos(a) * r * .42, Math.sin(a) * r * .42], [Math.cos(a) * r * .68, Math.sin(a) * r * .68], [Math.cos(a) * r * .95, Math.sin(a) * r * .95]], .9, .4, .4)); }
  g.fillStyle = alpha(PAL.ink, .3); g.fill(oval(0, -r * .95, r * 1.1, r * .62)); g.restore();
}
function drawEye(g, b, s, m, S, layer) {
  const e = b.p.e, t = b.skin, h = 10.5, es = 1 + (m.es - 1) * 1.1, wink = s > 0 ? m.shut : 0, bl = Math.max(S.blink, wink), lid = clamp(m.lid * .75, -.3, .9), c = clamp(bl + (1 - bl) * lid, -.3, 1), N = 17, sl = m.slant * h * (1 - Math.max(0, c)) * .8;
  g.save(); g.translate(s * e.x * b.W, e.y); g.scale(s, 1);
  const lowUp = clamp(m.low, -.3, 1) * .5 + (c > .85 ? .25 : 0), L = Array.from({ length: N }, (_, i) => { const a = i / (N - 1), [x, y] = fan(e.l, a), base = lerp(e.l[0][1], e.l[8][1], a); return [x * es, (base + (y - base) * (1 - lowUp)) * es]; });
  const U = Array.from({ length: N }, (_, i) => { const a = i / (N - 1), [x, y] = fan(e.u, a), k = Math.max(c, -.3), bell = Math.sin(a * Math.PI); let Y = lerp(y * es, L[i][1] - .6, k); if (k < 0) Y = y * es + k * h * bell * .9; return [x * es, Math.min(L[i][1] - (bell > 0 ? .3 : 0), Y + sl * bell * (1.25 - 1.6 * a))]; });
  const eye = line([...U, ...L.slice().reverse()], true);
  // kapak düzlemi: göz ile kıvrım arası
  const fold = e.fold || 3.2, thin = e.fold ? 1 : .35, cr = U.map(([x, y], i) => { const a = i / (N - 1), q = Math.sin(a * Math.PI) ** .7; return [x * 1.03, y - q * lerp(fold, fold * .55 + 1.5, clamp(c, 0, 1)) - .6]; });
  g.fillStyle = alpha(t.shade, .5); g.fill(line([...U, ...cr.slice().reverse()], true)); g.fillStyle = alpha(mix(t.line, PAL.ink, .25), .75 * thin + .1); g.fill(brush(cr.slice(1), 2.4, .15, .3));
  if (c < .95) {
    g.fillStyle = '#fffaf4'; g.fill(eye); g.save(); g.clip(eye); g.scale(s, 1);
    if (m.dizzy < .5) {
      const r = e.r * (.6 + .4 * m.es), x = S.look.x * (e.w - r * .5) - s * .6, y = S.look.y * 3 + .4; put(g, layer('iris', q => drawIris(q, e.r, b.f.eye.iris)), x, y, 0, r / e.r);
      g.fillStyle = '#170a26'; g.fill(oval(x, y, r * .44 * m.ps + .8)); g.fillStyle = '#fff'; g.fill(oval(x - r * .34, y - r * .36, r * .27, r * .3)); g.fill(oval(x + r * .36, y + r * .4, r * .12));
    } else stroke(g, line(Array.from({ length: 40 }, (_, i) => { const a = i * .42 + S.t * 5 * s, q = i / 39 * h * .95; return [Math.cos(a) * q, Math.sin(a) * q]; })), PAL.ink, 2.1);
    g.scale(s, 1); g.fillStyle = '#7a3a9c4a'; g.fill(line([...U, ...U.map(([x, y]) => [x, y + 3.6]).reverse()], true)); g.fillStyle = '#f0a0a0'; g.fill(oval(U[0][0] + 1.4, U[0][1] + .3, 1.9, 1.3)); g.restore();
    g.fillStyle = alpha(mix(t.line, PAL.ink, .3), .85); g.fill(brush(L.slice(2), 1.7, .1, .9));
  }
  const la = b.f.eye.lash, th = 3.2 + 1.3 * la, top = U.map(([x, y], i) => [x, y - th * (.3 + .7 * Math.min(1, i / 9))]);
  g.fillStyle = PAL.ink; g.fill(line([[U[0][0] - .8, U[0][1] + .6], ...top, [U[16][0] + 2 + 3.6 * la, U[16][1] - 1 - 3.6 * la], [U[16][0] + .8, U[16][1] + 1.2], ...U.slice().reverse()], true));
  if (la > .5) for (const i of [10, 12, 14]) { const [x, y] = U[i]; g.fill(brush(quad([x, y - 1], [x + 2, y - 4.5], [x + 3.6 + 2 * la, y - 5 - 3.4 * la], 6), 2.3, .9, .1)); }
  g.restore();
}

/* ------------------------------------------------ kaş ------------------------------------------------ */
/** Kaşın gerçek biçimi + kıl kıl fırça darbeleri; iç uç 0,0 */
function browSprite(g, b, th) {
  const B = b.p.b.p, W = b.W, [x0, y0] = B[0], P = B.map(([x, y, h]) => [(x - x0) * W, y - y0, h * th]), col = b.f.brow.color, dk = mix(col, PAL.ink, .38), lt = mix(col, '#ffd9a8', .22);
  const C = curve(P.map(p => [p[0], p[1]]), 30), wd = i => { const k = i / 29 * 11, j = Math.min(10, k | 0); return lerp(P[j][2], P[j + 1][2], k - j) / 2; };
  const body = line([...C.map(([x, y], i) => [x, y - wd(i)]), ...C.map(([x, y], i) => [x, y + wd(i)]).reverse()], true);
  g.fillStyle = alpha(col, .82); g.fill(body);
  for (let i = 0; i < 90; i++) {
    const k = hash(i * 5 + 2) * 25, j = k | 0, [x, y] = C[j], q = C[Math.min(29, j + 3)], w = wd(j), a = k / 29, side = hash(i * 7) * 2 - 1, l = 7 + 6 * hash(i * 3), th0 = Math.atan2(q[1] - y, q[0] - x), dir = th0 + lerp(-.95, .05, clamp(a * 2.4, 0, 1)) - side * .22 * (1 - a), sx = x + (hash(i) - .5) * 2, sy = y + side * w * .82, X = sx + Math.cos(dir) * l, Y = sy + Math.sin(dir) * l;
    g.fillStyle = i % 4 < 2 ? dk : i % 4 === 2 ? col : alpha(lt, .8); g.fill(brush(quad([sx, sy], [(sx + X) / 2, (sy + Y) / 2 - .7], [X, Y], 8), .9 + w * .06, .5, .04));
  }
}
function drawBrow(g, b, s, m, S, layer) {
  const B = b.p.b.p, [x0, y0] = B[0], raise = s < 0 ? -m.bs : m.bs * .35, k = clamp(b.f.brow.th / b.f.brow.th0 || 1, .4, 2.6), sp = layer('brow', q => browSprite(q, b, k));
  put(g, sp, s * (x0 * b.W - m.ba * 5), y0 + m.by + raise + Math.sin(S.t * 1.7) * .4, -s * m.ba * .95, s, 1 - .25 * Math.max(0, m.ba));
}

/* ------------------------------------------------ ağız ------------------------------------------------ */
function drawMouth(g, b, m, S, dy) {
  const q = b.p.m, col = b.f.mouth.color, talk = S.mouth, o = m.mo + talk * (14 + 5 * Math.sin(S.t * 21)) * (m.mo > 20 ? .35 : 1), w = q.w * b.W * m.mw * (1 - talk * .08), r = m.mr, c = m.mc * q.w / 30, dark = mix(col, PAL.ink, .5), y0 = -o * .3 - (m.jaw > .3 ? 2 : 0), N = 25;
  const prof = (P, u) => { u = clamp(u, 0, 1); for (let i = 1; i < P.length; i++) if (u <= P[i][0] || i === P.length - 1) { const k = clamp((u - P[i - 1][0]) / (P[i][0] - P[i - 1][0] || 1), 0, 1), e = k * k * (3 - 2 * k) * .5 + k * .5; return lerp(P[i - 1][1], P[i][1], e); } return 0; };
  const ln = u => { const k = clamp(u, 0, 1) * 5, i = Math.min(4, k | 0); return lerp(q.ln[i], q.ln[i + 1], k - i); };
  g.save(); g.translate(0, q.y + dy);
  const Lp = [-w, -c + m.ma * .5], Rp = [w, -c - m.ma * .75], mid = (Lp[1] + Rp[1]) / 2, calm = clamp(1 - o / 8, 0, 1);
  const span = (yy, k) => Array.from({ length: N }, (_, i) => { const a = i / (N - 1), e = lerp(Lp[1], Rp[1], a), u = Math.abs(2 * a - 1), z = Math.max(0, 1 - u ** k) ** (r > .5 ? .62 : .85); return [lerp(Lp[0], Rp[0], a), lerp(e, yy, z) + Math.sin(a * 19 + S.t * 7) * m.wave * z + ln(u) * calm]; });
  const flat = mid * .15 + c * .28, U = span(y0 + flat * .5, 2 + r), D = span(y0 + o + flat, 2.2 + r * .5), th = 1 - .22 * clamp(o / 34, 0, 1);
  const bow = U.map(([x, y], i) => [x, y - prof(q.up, Math.abs(2 * i / (N - 1) - 1)) * th]), low = D.map(([x, y], i) => [x, y + prof(q.lo, Math.abs(2 * i / (N - 1) - 1)) * th + .4]);
  g.fillStyle = col; g.fill(line([...bow, ...low.slice().reverse()], true)); g.fillStyle = mix(col, PAL.ink, .2); g.fill(line([...bow, ...U.slice().reverse()], true));
  g.fillStyle = alpha(mix(col, PAL.ink, .45), .35); g.fill(line([...low.map(([x, y], i) => [x, lerp(D[i][1], y, .72)]), ...low.slice().reverse()], true));
  if (q.lo[0][1] > 3.5) { g.fillStyle = alpha(mix(col, '#fff4e4', .6), .9); g.fill(brush(low.slice(7, 13).map(([x, y], i) => [x, lerp(D[i + 7][1], y, .42)]), q.lo[0][1] * .3)); g.fillStyle = alpha(mix(col, '#fff4e4', .5), .5); g.fill(brush(bow.slice(8, 12).map(([x, y], i) => [x, lerp(y, U[i + 8][1], .4)]), 1.5)); }
  g.fillStyle = alpha(dark, .8); g.fill(brush(low.slice(4, -4), 2.5, .1, .1)); g.fill(brush(bow, 1.6, .3, .3));
  if (o > 1.2) {
    const inn = line([...U, ...D.slice().reverse()], true); g.fillStyle = '#4c0c2e'; g.fill(inn); g.save(); g.clip(inn);
    const tg = m.tongue + talk * .5; if (tg > .05) { g.fillStyle = '#e8566f'; g.fill(oval(w * .04, y0 + o + 5 - o * .12 * Math.min(1, tg), w * .62, Math.max(4, o * .44 * Math.min(1.2, tg)))); g.fillStyle = '#ff8a9c'; g.fill(oval(-w * .12, y0 + o + 1 - o * .16, w * .24, o * .09)); }
    const tt = clamp(m.teeth, 0, 1), full = clamp(m.teeth - 1, 0, 1);
    if (tt > .05 || talk > .2) {
      const hT = lerp(Math.min(o * .34, 9), o * 1.2, full) * Math.max(tt, talk * .6), edge = U.map(([x, y], i) => [x, y + hT * (1 - .1 * Math.abs(Math.sin(i / (N - 1) * Math.PI * 4)))]), T = line([...U, ...edge.slice().reverse()], true); g.fillStyle = '#fffaf2'; g.fill(T); g.save(); g.clip(T);
      for (const [i, x] of [-.86, -.62, -.38, -.16, .06, .28, .5, .74].entries()) stroke(g, line([[x * w, y0 - 14], [x * w * .97, y0 + o + 14]]), i === 3 ? '#bd9cc0' : '#cfb4d2', 1);
      g.fillStyle = '#8a5fa055'; g.fill(line([...U, ...U.map(([x, y]) => [x, y + 2.6]).reverse()], true));
      if (full > .1) stroke(g, line(U.map(([x, y], i) => [x, lerp(y, D[i][1], .54)])), '#94699c', 1.5 * full); g.restore();
    }
    g.restore(); stroke(g, inn, PAL.ink, 2.5);
  } else { g.fillStyle = PAL.ink; g.fill(brush(U, 3.4, .35, .35)); }
  for (const [p, s] of [[Lp, -1], [Rp, 1]]) { const k = c > 1 ? -1 : c < -3 ? 1 : 0; g.fillStyle = PAL.ink; g.fill(brush(quad([p[0] - s * 5, U[s < 0 ? 2 : N - 3][1]], [p[0], p[1] + .3], [p[0] + s * 3.4, p[1] + k * 1.6], 9), 2.5, .5, .05)); g.fillStyle = alpha(b.skin.line, .35); g.fill(brush(quad([p[0] + s * 3.4, p[1] - 4], [p[0] + s * 5.4, p[1]], [p[0] + s * 3.6, p[1] + 4], 9), 1.8)); }
  g.restore();
}

/* ------------------------------------------------ gözlük: izlenen çerçeve ------------------------------------------------ */
function drawFrame(g, b, arms, K) {
  const L = b.p.gl, G = b.f.glasses; if (!L || G.type !== G.own) { K.drawGlasses(g, b.V, b.H, arms); return; }
  const c = G.color, n = L.r.length, P = L.r.map((r, i) => { const a = i / n * 6.2832; return [L.c[0] * b.W + Math.cos(a) * r, L.c[1] + Math.sin(a) * r]; }), lens = s => shapes([P.map(([x, y]) => [s * x, y])]), out = P[n - 2], inn = P[Math.round(n / 2) + 1], y = out[1];
  if (arms) { for (const s of [-1, 1]) { const p = line([[s * (out[0] - 1), y], [s * (b.H.edge(0) + 2), y + 2]]); stroke(g, p, PAL.ink, 8); stroke(g, p, c, 4); } return; }
  const all = new Path2D(); all.addPath(lens(-1)); all.addPath(lens(1)); all.addPath(line(quad([-inn[0], inn[1]], [0, inn[1] - 6], [inn[0], inn[1]])));
  for (const s of [-1, 1]) { g.save(); g.clip(lens(s)); g.fillStyle = G.tint ? alpha(G.tint, .72) : '#ffffff1c'; g.fillRect(-130, -90, 260, 160); g.fillStyle = G.tint ? '#ffffff30' : '#ffffff40'; const x = s * L.c[0]; g.fill(line([[x - 6, -60], [x + 8, -60], [x - 16, 50], [x - 30, 50]], true)); g.fill(line([[x + 13, -60], [x + 17, -60], [x - 7, 50], [x - 11, 50]], true)); g.restore(); }
  stroke(g, all, PAL.ink, 6.4); stroke(g, all, c, 3.4); g.save(); g.translate(-.6, -.9); stroke(g, all, mix(c, '#ffffff', .55), 1); g.restore();
}

/* ------------------------------------------------ birleştirme ------------------------------------------------ */
const BIG = [420, 470, 210, 215], HEAD = [300, 300, 150, 135], GL = [290, 120, 145, 66], BOX = { back: BIG, front: BIG, brow: [84, 50, 14, 25], iris: [40, 40, 20, 20], glass: GL, arms: GL };
const AHEAD = ['angry', 'shout', 'hurt', 'shock', 'beaten'];
export function drawPortrait(g, f, st, K) {
  const b = build(f, K); b.f = f; b.p = f.p; const { V, H, G, key, hair } = b, m = K.pose(st), S = { t: st.t || 0, mouth: clamp(st.mouth || 0, 0, 1), blink: clamp(st.blink || 0, 0, 1), look: { x: clamp(st.look?.x || 0, -1, 1), y: clamp(st.look?.y || 0, -1, 1) } };
  if (!recent.includes(key)) { recent.push(key); if (recent.length > 3) dropSprites(recent.shift()); }
  const layer = (n, draw, [w, h, ox, oy] = BOX[n], q = 1.15) => sprite(key + n, w, h, ox, oy, draw, q);
  g.save(); g.lineJoin = g.lineCap = 'round'; g.translate(0, CHIN); g.rotate(m.rot); g.scale(m.sx, m.sy); g.translate(0, -CHIN);
  if (b.tr && b.tr.bk.length > 3) put(g, layer('back', q => drawTracedBack(q, b)), 0, 0);
  if (G && (G.long || G.st.bun)) put(g, layer('back', q => K.drawBackHair(q, V, G, hair)), 0, 0);
  // Baş her mimik için bir kez bükülüp pişirilir; geçişte iki hâl birbirine erir
  const cut = V.nose.y + 4, k = 1 + .07 * S.mouth, dy = (V.mouth.y - cut) * (.2 * m.jaw + k - 1), head = x => { const s = layer('head-' + x, q => drawHead(q, b, K.pose({ expr: x }), K), HEAD), r = s.img.width / s.w, y = (cut + s.oy) * r; if (k < 1.004) { g.drawImage(s.img, -s.ox, -s.oy, s.w, s.h); return; } g.drawImage(s.img, 0, 0, s.img.width, y + 3, -s.ox, -s.oy, s.w, cut + s.oy + 3 / r); g.drawImage(s.img, 0, y, s.img.width, s.img.height - y, -s.ox, cut, s.w, (s.h - cut - s.oy) * k); };
  // savaşta mimik değişince takılmasın: eksik hâller her karede bir tane önceden pişirilir
  if (getRes() <= 3.2 && b.ahead < AHEAD.length) { const e = AHEAD[b.ahead++]; layer('head-' + e, q => drawHead(q, b, K.pose({ expr: e }), K), HEAD); }
  const to = st.expr || 'smug', kk = st.from && st.from !== to && st.k !== undefined ? clamp(st.k, 0, 1) : 1; if (kk < 1) { head(st.from); g.save(); g.globalAlpha *= kk * kk * (3 - 2 * kk); head(to); g.restore(); } else head(to);
  drawMouth(g, b, m, S, dy); for (const s of [-1, 1]) drawEye(g, b, s, m, S, layer);
  if (f.glasses.type !== 'none') put(g, layer('arms', q => drawFrame(q, b, 1, K)), 0, m.ny * .4);
  if (b.tr) put(g, layer('front', q => drawTraced(q, b)), 0, m.by * .12);
  if (G) put(g, layer('front', q => G.st.scarf ? K.drawScarf(q, V, H, G, hair) : K.drawFrontHair(q, V, G, hair, b.front)), 0, m.by * .12);
  if (m.ba > .2) { const a = clamp((m.ba - .2) / .2, 0, 1), y = f.p.b.p[0][1] + m.by; g.fillStyle = alpha(b.skin.line, .85 * a); for (const s of [-1, 1]) g.fill(brush(quad([s * 6, y + 12], [s * 3, y + 4], [s * 4.6, y - 7]), 2.8)); }
  for (const s of [-1, 1]) drawBrow(g, b, s, m, S, layer);
  if (f.glasses.type !== 'none') put(g, layer('glass', q => drawFrame(q, b, 0, K)), 0, m.dizzy * 6 + m.ny * .4, m.dizzy * -.1);
  g.restore();
}

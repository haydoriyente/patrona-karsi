// Patronun yüzü: küçük bir JSON'dan oyunun çizgi film stilinde, canlı mimikli baş çizer. Fotoğraf pikseli kullanmaz.
import { PAL, sprite, put, dropSprites, cel, oval, rr, clamp, lerp, hash } from '../gfx.js';

/* ------------------------------------------------ renk ------------------------------------------------ */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => lerp(v, q[i], k))); };
const lum = h => { const [r, g, b] = rgb(h); return (.3 * r + .59 * g + .11 * b) / 255; };
const alpha = (h, a) => h + Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0');
/** Bir ten renginden gölge, çizgi, ışık ve allık türetir; ana ton hiç değişmez. */
function skinTones(c) {
  const l = lum(c);
  return { base: c, shade: mix(c, l > .45 ? '#a02a6c' : '#3a0f4a', .27), deep: mix(c, '#5c1145', .5), line: mix(c, '#3a0c3c', .68), light: mix(c, '#fff2cf', l > .45 ? .5 : .26), blush: mix(c, '#ff2f55', .42) };
}
function hairTones(c) {
  const l = lum(c);
  return { base: c, shade: mix(c, PAL.ink, l > .5 ? .34 : .42), deep: mix(c, PAL.ink, .62), light: mix(c, l > .5 ? '#fffbe6' : l > .2 ? '#ffc48a' : '#8f86d8', l > .5 ? .6 : .34), shine: mix(c, l > .2 ? '#fff6dc' : '#cdd3ff', l > .5 ? .85 : .5) };
}

/* ------------------------------------------------ eğri yardımcıları ------------------------------------------------ */
/** Catmull-Rom ile noktalardan geçen eğriyi n eşit aralıklı noktaya örnekler. */
function curve(P, n) {
  const raw = [], m = 14;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; raw.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); }
  }
  raw.push(P[P.length - 1]);
  const S = [0]; for (let i = 1; i < raw.length; i++) S.push(S[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const out = []; let j = 0;
  for (let i = 0; i < n; i++) { const s = S[S.length - 1] * i / (n - 1); while (j < S.length - 2 && S[j + 1] < s) j++; const k = (s - S[j]) / (S[j + 1] - S[j] || 1); out.push([lerp(raw[j][0], raw[j + 1][0], k), lerp(raw[j][1], raw[j + 1][1], k)]); }
  return out;
}
const line = (pts, close) => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (close) p.closePath(); return p; };
/** Ucu incelen fırça darbesi */
function brush(pts, w, w0 = .1, w1 = .1) {
  const a = [], b = [], n = pts.length;
  pts.forEach((p, i) => { const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, t = i / (n - 1), k = w / 2 * (t < .5 ? lerp(w0, 1, Math.sin(t * Math.PI)) : lerp(w1, 1, Math.sin(t * Math.PI))); a.push([p[0] - dy / l * k, p[1] + dx / l * k]); b.unshift([p[0] + dy / l * k, p[1] - dx / l * k]); });
  return line([...a, ...b], true);
}
const stroke = (g, p, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
const quad = (a, b, c, n = 14) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });

/* ------------------------------------------------ kafa ------------------------------------------------ */
const TOP = -120, CHIN = 110;
/** Yarım yüz konturundan tam baş: şakaktan tepeye kubbe, aşağıda ölçülen çene hattı. */
function headGeo(f) {
  const half = f.oval.map(([x, y]) => [x * f.w, y]), s = half[0], dome = [[s[0] * .93, s[1] - 26], [s[0] * .74, s[1] - 55], [s[0] * .42, TOP + 6]];
  const right = [...dome.reverse(), ...half], ring = [[0, TOP], ...right, [0, CHIN + .5], ...right.map(([x, y]) => [-x, y]).reverse(), [0, TOP]];
  const pts = curve(ring, 150), edge = y => { let b = 87; for (let i = 1; i < 75; i++) if ((pts[i][1] - y) * (pts[i - 1][1] - y) <= 0) b = pts[i][0]; return b; };
  const radius = (t, cy) => { const c = Math.cos(t), s = Math.sin(t); let b = 0; for (const [x, y] of pts) { const d = x * c + (y - cy) * s; if (Math.abs((y - cy) * c - x * s) < 5 && d > b) b = d; } return b; };
  return { path: line(pts, true), edge, radius, HW: edge(0) };
}

/* ------------------------------------------------ saç ------------------------------------------------ */
// Hazır biçimler, fotoğraftan ölçülenle aynı dilde: dış siluet (13 ışın), saç çizgisi (9 sütun), yanlar [y, dış, iç]. Birim: yüz yarı genişliği
const dome = (side, top, bump = 0) => Array.from({ length: 13 }, (_, i) => { const t = i / 12 * Math.PI, k = Math.sin(t) ** 1.3; return lerp(side, top, k) + bump * Math.sin(t * 2); });
const burn = (y = .12) => [[y, 1.03, .9]];
const STYLES = {
  bald: null,
  fringe: { out: dome(1.09, 1.26), line: [1.62, 1.7, 1.7, 1.7, 1.7, 1.7, 1.7, 1.7, 1.62], side: [burn(.2), burn(.2)], tex: 'short', part: 0, flow: 'back', crown: 1 },
  short: { out: dome(1.09, 1.56), line: [.62, .92, .97, .95, .97, .99, .97, .92, .62], side: [burn(), burn()], tex: 'short', part: -.1, flow: 'back' },
  side: { out: dome(1.1, 1.66, .06), line: [.6, .92, 1.08, .98, .84, .74, .68, .66, .5], side: [burn(), burn()], tex: 'sleek', part: -.45, flow: 'along' },
  slick: { out: dome(1.08, 1.54), line: [.66, 1.02, 1.1, 1.08, 1.02, 1.08, 1.1, 1.02, .66], side: [burn(), burn()], tex: 'sleek', part: 0, flow: 'back' },
  curly: { out: dome(1.24, 1.78), line: [.56, .8, .86, .82, .86, .82, .86, .8, .56], side: [[[.3, 1.24, .9]], [[.3, 1.24, .9]]], tex: 'curly', part: 0, flow: 'back' },
  bob: { out: dome(1.25, 1.62), line: [.36, .56, .72, .84, .92, .8, .62, .5, .32], side: [[[.4, 1.3, .84], [.85, 1.28, .82], [1.12, 1.16, .8]], [[.4, 1.3, .84], [.85, 1.28, .82], [1.12, 1.16, .8]]], tex: 'sleek', part: -.05, flow: 'along' },
  long: { out: dome(1.22, 1.62), line: [.42, .7, .9, 1, .98, .86, .72, .56, .34], side: [[[.4, 1.28, .8], [.9, 1.34, .9], [1.4, 1.38, .8], [1.85, 1.28, .9]], [[.4, 1.28, .82], [.9, 1.36, .92], [1.4, 1.36, .82], [1.85, 1.3, .92]]], tex: 'wavy', part: -.25, flow: 'along' },
  bun: { out: dome(1.07, 1.48), line: [.6, .94, 1.06, 1.08, 1.06, 1.08, 1.06, .94, .6], side: [burn(.1), burn(.1)], tex: 'sleek', part: 0, flow: 'back', bun: 1 },
  scarf: { out: dome(1.17, 1.52), line: [.62, .86, .98, 1.02, 1.03, 1.02, .98, .86, .62], side: [[], []], tex: 'none', part: 0, scarf: 1 }
};
const TOPN = 170, SIDEN = 40;
/** Kontura saç dokusu verir. Düz saçta siluet akıcı kalır, yalnızca ayrımdan dışa yatan birkaç iri tutam taşar. */
function texture(O, tex, part) {
  const n = O.length; let s = 0; if (tex === 'none') return O;
  if (tex === 'short' && Math.abs(part) < .3) part = -.42;           // kısa saç tek yöne yatar
  const S = O.map((p, i) => i ? s += Math.hypot(p[0] - O[i - 1][0], p[1] - O[i - 1][1]) : 0), mid = S[clamp(Math.round(n * (part + 1) / 2), 1, n - 2)];
  const nrm = i => { const a = O[Math.max(0, i - 3)], b = O[Math.min(n - 1, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; };
  const wave = { wavy: [5, 46], curly: [9, 26], fine: [2.5, 15] }[tex];
  if (wave) return O.map((p, i) => {
    let d = Math.abs(S[i] - mid) + wave[1] * .4, j = 0, L; while (d > (L = wave[1] * (.8 + .45 * hash(j * 3 + 1)))) { d -= L; j++; }
    const t = d / L, e = wave[0] * (.7 + .5 * hash(j * 5 + 2)) * (tex === 'curly' ? Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) : tex === 'wavy' ? Math.sin(t * Math.PI) ** 1.2 : t), N = nrm(i); return [p[0] + N[0] * e, p[1] + N[1] * e];
  });
  const at = d => { let i = 0; while (i < n - 1 && S[i + 1] < d) i++; return i; }, cut = [];
  for (const dir of [-1, 1]) for (const [d, len, amp] of tex === 'short' ? [[14, 38, 13], [66, 36, 12], [118, 34, 10], [172, 32, 8]] : [[70, 44, 9], [150, 40, 8]]) {
    const a = mid + dir * d, b = a + dir * len; if (Math.min(a, b) < 26 || Math.max(a, b) > s - 26) continue;
    const i0 = at(Math.min(a, b)), i1 = at(Math.max(a, b)), root = dir > 0 ? i0 : i1, end = dir > 0 ? i1 : i0, tip0 = O[at(b + dir * 9)], N = nrm(end), M = nrm(at((a + b) / 2)), mp = O[at((a + b) / 2)], tip = [tip0[0] + N[0] * amp, tip0[1] + N[1] * amp];
    const q = [...quad(O[root], [mp[0] + M[0] * amp * .75, mp[1] + M[1] * amp * .75], tip, 12), ...quad(tip, [O[end][0] + N[0] * amp * .35, O[end][1] + N[1] * amp * .35], O[at(b - dir * 7)], 8).slice(1)];
    cut.push([dir > 0 ? i0 : at(b - dir * 7), dir > 0 ? at(b - dir * 7) : i1, dir > 0 ? q : q.reverse()]);
  }
  cut.sort((x, y) => x[0] - y[0]); const out = []; let i = 0;
  for (const [a, b, q] of cut) { if (a < i) continue; out.push(...O.slice(i, a), ...q); i = b + 1; }
  out.push(...O.slice(i)); return out;
}
function hairGeo(f, H) {
  const h = f.hair, st = h.style === 'photo' ? h.photo : STYLES[h.style]; if (!st) return null;
  const u = H.HW, cy = f.eyeY, vol = h.style === 'photo' ? 1 : h.vol || 1, flip = h.style !== 'photo' && h.flip, fx = a => flip ? [...a].reverse() : a, part = flip ? -st.part : st.part;
  const sides = fx(st.side), lineY = fx(st.line), r = fx(st.out).map((v, i) => { const t = Math.PI * (1 + i / 12); return Math.max(1 + (v - 1) * vol, H.radius(t, cy) / u + (st.crown ? .03 : .09)); });       // saç kafatasının içine düşmesin
  const side = (k, col) => sides[k].map(q => [(k ? 1 : -1) * q[col] * u, cy + q[0] * u]);
  const arc = r.map((v, i) => { const t = Math.PI * (1 + i / 12); return [Math.cos(t) * v * u, cy + Math.sin(t) * v * u]; });
  const inn = lineY.map((v, i) => { const x = (i - 4) * .2 * u * 1.06; return [x, Math.max(cy - v * u, TOP + 3 + (x / u) ** 2 * 22)]; });
  const edgeIn = k => [(k ? 1 : -1) * Math.min(H.edge(cy - .12 * u) - 7, sides[k].length ? sides[k][0][2] * u + 3 : 1e3), cy - .12 * u];
  // Üç parçayı ayrı örnekle ki dış ve iç kontur aynı t'de eşleşsin
  const L = side(0, 1).reverse(), R = side(1, 1), Li = side(0, 2).reverse(), Ri = side(1, 2), join = (A, m, B) => { const all = curve([...A, ...m, ...B], TOPN + 2 * SIDEN); return all; };
  const O = join(L, arc, R), I = join([...Li, edgeIn(0)], inn, [edgeIn(1), ...Ri]);
  const len = Math.max(...sides.flat().map(q => q[0]), 0), tex = st.tex;
  return { st, O, T: texture(O, tex, part), I, part, tex, flow: st.flow, long: len > .6 ? len : 0, u, cy, sides };
}
/** Tutam uçları: a'dan b'ye aşağı sivrilen dişler */
function tips(a, b, n, amp) {
  const o = [a]; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, m = lerp(t0, t1, .5), k = amp * (.7 + .6 * hash(i + n)); o.push(...quad([lerp(a[0], b[0], t0), lerp(a[1], b[1], t0)], [lerp(a[0], b[0], m), lerp(a[1], b[1], m) + k * .5], [lerp(a[0], b[0], m), lerp(a[1], b[1], m) + k], 5), ...quad([lerp(a[0], b[0], m), lerp(a[1], b[1], m) + k], [lerp(a[0], b[0], lerp(m, t1, .8)), lerp(a[1], b[1], m) + k * .6], [lerp(a[0], b[0], t1), lerp(a[1], b[1], t1)], 5)); }
  return o;
}
const q2 = (G, t, q) => { const n = G.O.length - 1, x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), k = x - i, a = [lerp(G.O[i][0], G.O[i + 1][0], k), lerp(G.O[i][1], G.O[i + 1][1], k)], b = [lerp(G.I[i][0], G.I[i + 1][0], k), lerp(G.I[i][1], G.I[i + 1][1], k)]; return [lerp(b[0], a[0], q), lerp(b[1], a[1], q)]; };

function frontPath(G) {
  if (G.st.crown) {                                        // tepesi açık: yalnız iki yanda saç
    const w = Math.round(G.O.length * .2), p = new Path2D(), L = [...G.O.slice(0, w), ...quad(G.O[w - 1], G.O[w + 4], G.I[w - 6], 6), ...G.I.slice(0, w - 6).reverse(), ...tips(G.I[0], G.O[0], 1, 7).slice(1, -1)];
    p.addPath(line(L, true)); p.addPath(line(L.map(([x, y]) => [-x, y]), true)); return p;
  }
  const a = G.T[0], b = G.I[0], c = G.T[G.T.length - 1], d = G.I[G.I.length - 1], n = G.long ? 2 : 1, amp = G.long ? 11 : 7;
  return line([...G.T, ...tips(c, d, n, amp).slice(1), ...[...G.I].reverse(), ...tips(b, a, n, amp).slice(1, -1)], true);
}
function drawBackHair(g, f, G, c) {
  if (!G) return;
  if (G.st.scarf) return;
  if (G.st.bun) { const p = oval(0, TOP - 34, 33, 28); cel(g, p, { fill: c.base, shade: c.shade, light: c.light, lw: 4, d: 9 }); stroke(g, line(quad([-20, TOP - 30], [0, TOP - 54], [20, TOP - 40])), c.deep, 2.6); stroke(g, line(quad([-16, TOP - 18], [4, TOP - 38], [24, TOP - 26])), c.deep, 2.6); }
  if (!G.long) return;
  const n = G.T.length, L = G.T[0], R = G.T[n - 1], y = Math.max(L[1], R[1]) - 4;
  const pts = [...G.T, ...tips([R[0], R[1]], [R[0] * .3, y], 3, 14).slice(1), ...tips([L[0] * .3, y], [L[0], L[1]], 3, 14).slice(0, -1)];
  const p = line(pts, true); cel(g, p, { fill: c.shade, lw: 4 });
  g.save(); g.clip(p); g.fillStyle = c.deep; g.fill(oval(0, 60, G.u * .98, 90)); g.restore();
}
function drawFrontHair(g, f, G, c, path) {
  g.save(); cel(g, path, { fill: c.base, shade: c.shade, light: c.light, lw: 0, d: 9 });
  g.clip(path);
  const tp = (G.part + 1) / 2;
  if (G.tex === 'curly') {                                // lüle lüle: iç içe yaylar
    for (let i = 0; i < 46; i++) {
      const t = hash(i * 7 + 1), q = .12 + .8 * hash(i * 5 + 3), p = q2(G, t, q), r = 7 + 6 * hash(i), a0 = 3.4 + hash(i + 9), lit = p[0] < 10 && q > .45 && i % 3 === 0;
      const arc = Array.from({ length: 12 }, (_, k) => [p[0] + Math.cos(a0 + k * .32) * r, p[1] + Math.sin(a0 + k * .32) * r]); g.fillStyle = lit ? c.shine : c.shade; g.fill(brush(arc, lit ? 4 : 3.6));
    }
  } else if (G.flow === 'along') {                        // ayrımdan iki yana akan teller
    for (const [dir, m] of [[-1, 7], [1, 8]]) for (let i = 0; i < m; i++) {
      const q = (i + .5) / m, end = dir < 0 ? 0 : 1, a = lerp(tp, end, .04 + .1 * hash(i + dir)), b = lerp(tp, end, .5 + .48 * hash(i * 3 + 4 + dir)), wob = G.tex === 'wavy' ? 3 : 0;
      const s = Array.from({ length: 26 }, (_, k) => { const t = k / 25, p = q2(G, lerp(a, b, t), clamp(q + (t - .5) * .1, .03, .97)); return [p[0] + Math.sin(t * 11 + i) * wob, p[1]]; });
      g.fillStyle = i % 3 ? c.shade : c.deep; g.fill(brush(s, 2.4 + 2.2 * hash(i + 2)));
    }
    const pa = q2(G, tp, 0), pb = q2(G, tp, .8); g.fillStyle = c.deep; g.fill(brush(quad(pa, [pa[0] + 3, (pa[1] + pb[1]) / 2], pb), 4, .8, .1));
  } else {
    for (const s of [0, 1]) for (let i = 0; i < 4; i++) {  // şakaklarda aşağı inen teller
      const q = .2 + i * .19, a = .02 + .05 * hash(i + s), b = .2 + .09 * hash(i * 2 + s), S = Array.from({ length: 14 }, (_, k) => q2(G, s ? 1 - lerp(a, b, k / 13) : lerp(a, b, k / 13), q)); g.fillStyle = i % 2 ? c.shade : c.deep; g.fill(brush(S, 2.6));
    }
    for (let i = 0; i < 13; i++) {                         // alından geriye taranmış teller
      const t = .26 + .48 * (i + .5) / 13, a = q2(G, t, .02), b = q2(G, t + (t - tp) * .07, .55 + .4 * hash(i * 3)), bend = (t - .5) * 10;
      g.fillStyle = i % 3 ? c.shade : c.deep; g.fill(brush(quad(a, [(a[0] + b[0]) / 2 + bend, (a[1] + b[1]) / 2 - 4], b), 2.4 + 2 * hash(i), .9, .1));
    }
  }
  if (G.tex !== 'curly') {                                // parlak bant: sol üstte, tellere dik kümelenmiş
    const c0 = G.flow === 'along' ? clamp(tp - .17, .24, .4) : .36;
    for (let i = 0; i < 4; i++) {
      const q = .4 + i * .15, k = [.022, .05, .06, .03][i], o = (hash(i * 9) - .5) * .02;
      const s = Array.from({ length: 12 }, (_, j) => q2(G, c0 + o + lerp(-k, k, j / 11), q + (G.flow === 'along' ? 0 : (j / 11 - .5) * .05))); g.fillStyle = c.shine; g.fill(brush(s, 4.4, .2, .2));
    }
    const s = Array.from({ length: 9 }, (_, j) => q2(G, .7 + lerp(-.025, .025, j / 8), .62)); g.fillStyle = c.light; g.fill(brush(s, 4.5));
  }
  g.restore(); g.lineJoin = 'round'; stroke(g, path, PAL.ink, 3.8);
}
function drawScarf(g, f, H, G, c) {
  const u = G.u, bot = 124, O = [[0, 131], [-u * .5, bot + 3], [-u * .9, 100], [-u * 1.13, 50], ...G.O.filter((_, i) => i % 17 === 8), [u * 1.13, 50], [u * .9, 100], [u * .5, bot + 3], [0, 131]];
  const face = [[0, -92], [u * .5, -82], [H.edge(-30) - 7, -38], [H.edge(20) - 7, 20], [H.edge(66) - 8, 66], [H.edge(94) - 5, 92], [0, 106]], L = face.slice(1, -1).map(([x, y]) => [-x, y]).reverse();
  const p = line(curve(O, 130), true), hole = curve([...face, ...L, face[0]], 100);
  p.addPath(line(hole, true));
  g.save(); g.fillStyle = c.base; g.fill(p, 'evenodd'); g.clip(p, 'evenodd');
  const cut = (dx, dy, col) => { const q = new Path2D(); q.rect(-400, -400, 800, 800); q.addPath(line(curve(O, 120), true), new DOMMatrix([1, 0, 0, 1, dx, dy])); g.fillStyle = col; g.fill(q, 'evenodd'); };
  cut(-11, -6, c.shade); cut(5, 5, c.light);
  const folds = [[[-30, -128], [-84, -90], [-92, -10]], [[20, -132], [86, -100], [96, -8]], [[-70, 60], [-52, 112], [6, 120]], [[84, 40], [64, 108], [-10, 122]], [[-94, 20], [-86, 92], [-30, 124]], [[52, -118], [100, -70], [101, 30]]];
  folds.forEach((q, i) => { g.fillStyle = i % 2 ? c.deep : c.shade; g.fill(brush(quad(...q, 22), 4.2)); });
  g.fillStyle = c.shine; g.fill(brush(quad([-62, -112], [-88, -84], [-96, -46]), 7)); g.restore();
  stroke(g, line(curve(O, 130), true), PAL.ink, 3.8); stroke(g, line(hole, true), PAL.ink, 3.4);
}

/* ------------------------------------------------ sabit katmanlar ------------------------------------------------ */
function drawEars(g, f, H, t) {
  if (!f.ear.show || f.hair.style === 'scarf') return;
  for (const s of [-1, 1]) {
    const x = s * (H.edge(8) + 3), k = f.ear.s; g.save(); g.translate(x, f.eyeY + 15); g.scale(s * k, k);
    const p = line(curve([[-8, 18], [-7, -20], [3, -26], [14, -20], [15, -4], [9, 10], [5, 22], [-3, 25], [-8, 18]], 50), true);
    cel(g, p, { fill: t.base, shade: s > 0 ? t.shade : null, light: s < 0 ? t.light : null, lw: 3.6, d: 5 });
    g.fillStyle = t.shade; g.fill(line(curve([[-4, 10], [-3, -12], [4, -18], [9, -10], [5, 0], [4, 10], [-4, 10]], 30), true));
    stroke(g, line(quad([-2, -14], [10, -20], [9, -2])), t.line, 2.2);
    g.restore();
    if (f.ring) { const ey = f.eyeY + 15 + 24 * k; stroke(g, oval(x + s * 1, ey + 9, 8.5, 10), PAL.ink, 6.4); stroke(g, oval(x + s * 1, ey + 9, 8.5, 10), f.ring, 3.2); }
  }
}
function drawHead(g, f, H, G, t, hairPath) {
  drawEars(g, f, H, t);
  const ey = f.eyeY, ex = f.eye.x, my = f.mouth.y, ny = f.nose.y, p = H.path;
  cel(g, p, { fill: t.base, shade: t.shade, light: t.light, lw: 0, d: 10 });
  g.save(); g.clip(p);
  const soft = (x, y, a, b, c, k) => { g.save(); g.translate(x, y); g.scale(a, b); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, alpha(c, k)); r.addColorStop(.55, alpha(c, k * .6)); r.addColorStop(1, alpha(c, 0)); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };
  soft(-24, -78, 52, 26, t.light, .75);                              // alın ışığı
  for (const s of [-1, 1]) { soft(s * ex, ey - 3, 36, 27, t.shade, .6); soft(s * (ex + 20), ny - 2, 30, 20, t.blush, .5 * f.blush); soft(s * (ex + 13) - 5, ny - 17, 17, 8, t.light, .6); }
  soft(4, f.mouth.y + 22, 26, 9, t.shade, .9); soft(-3, 100 - 8, 20, 9, t.light, .5);  // dudak altı ve çene
  // Yüz çizgileri: gülme kıvrımı, alın, göz altı (hepsi hafif)
  for (const s of [-1, 1]) {
    const a = [s * (f.nose.w + 7), ny - 5], b = [s * (f.mouth.w + 11), my + 1];
    if (f.line.n > .12) { g.fillStyle = alpha(t.deep, .35 + .5 * f.line.n); g.fill(brush(quad(a, [b[0] + s * 1, a[1] + 8], b), 2 + 2.6 * f.line.n, .7, .1)); }
    if (f.line.e > .05) { g.fillStyle = alpha(t.deep, .28 + .4 * f.line.e); g.fill(brush(quad([s * (ex - 14), ey + f.eye.h + 6], [s * ex, ey + f.eye.h + 14], [s * (ex + 17), ey + f.eye.h + 5]), 2.6)); }
  }
  if (f.line.f > .05) for (let i = 0; i < 2; i++) { g.fillStyle = alpha(t.deep, .22 + .4 * f.line.f); const y = f.brow.y - 19 - i * 11, w = 36 - i * 8; g.fill(brush(quad([-w, y + 2], [0, y - 5], [w, y + 2], 20), 2.8)); }
  beard(g, f, H, t);
  if (hairPath) { g.fillStyle = alpha(t.shade, .9); g.save(); g.translate(3, 10); g.fill(hairPath); g.restore(); }   // saçın alna düşen gölgesi
  g.restore(); stroke(g, p, PAL.ink, 4);
}
/** Sakal: kirli, keçi ya da tam; ağız çevresi açık kalır, tepesi yanaktan tutamlı iner. */
function beard(g, f, H, t) {
  const k = f.beard.type; if (k === 'none' || k === 'moustache') return;
  const c = hairTones(f.beard.color), my = f.mouth.y, mw = f.mouth.w, e = y => H.edge(y);
  if (k === 'stubble') {
    const area = line(curve([[-e(28), 26], [-e(28) * .8, 50], [-mw - 14, my - 8], [-f.nose.w, f.nose.y + 7], [f.nose.w, f.nose.y + 7], [mw + 14, my - 8], [e(28) * .8, 50], [e(28), 26], [120, 130], [-120, 130], [-e(28), 26]], 80), true);
    g.save(); g.clip(area); g.fillStyle = alpha(mix(f.beard.color, '#3b3a78', .35), .27); g.fillRect(-130, 0, 260, 140);
    g.fillStyle = alpha(c.deep, .5); for (let i = 0; i < 190; i++) { const x = (hash(i * 3 + 1) - .5) * 190, y = f.nose.y + 6 + hash(i * 7 + 2) * 72; g.fillRect(x, y, 1.6, 3.2); } g.restore(); return;
  }
  const goat = k === 'goatee', w = goat ? mw + 11 : 0;
  const out = goat ? [[-w, my - 8], [-w - 1, my + 14], [-w * .8, 96], [-20, 122], [20, 122], [w * .8, 96], [w + 1, my + 14], [w, my - 8]] : [[-e(0) - 6, 0], [-130, 60], [-90, 130], [90, 130], [130, 60], [e(0) + 6, 0]];
  const inn = goat ? [[mw + 1, my - 6], [mw + 3, my + 4], [mw * .55, my + 15], [0, my + 18], [-mw * .55, my + 15], [-mw - 3, my + 4], [-mw - 1, my - 6]] : [[e(0) - 11, 2], [e(30) - 15, 32], [mw + 17, my - 10], [mw + 6, my + 3], [mw * .6, my + 14], [0, my + 17], [-mw * .6, my + 14], [-mw - 6, my + 3], [-mw - 17, my - 10], [-e(30) + 15, 32], [-e(0) + 11, 2]];
  const p = line([...curve(out, 70), ...texture(curve(inn, 140), 'fine', 0)], true);
  g.fillStyle = c.base; g.fill(p); g.save(); g.clip(p);
  g.fillStyle = c.shade; const q = new Path2D(); q.rect(-300, -300, 600, 600); q.addPath(H.path, new DOMMatrix([1, 0, 0, 1, -12, -10])); g.fill(q, 'evenodd');
  for (let i = 0; i < 26; i++) { const x = lerp(-88, 88, (i + .5) / 26), y = my + 6 + 22 * hash(i * 5) - Math.abs(x) * .32; g.fillStyle = i % 4 ? c.shade : c.light; g.fill(brush(quad([x, y], [x * 1.02, y + 12], [x * .93, y + 20 + 6 * hash(i)]), 3)); }
  g.restore(); stroke(g, line(texture(curve(inn, 140), 'fine', 0)), PAL.ink, 2.6);
  if (goat) stroke(g, line(curve(out, 60)), PAL.ink, 2.6);
}
function drawMoustache(g, f) {
  const c = hairTones(f.beard.color), w = Math.max(f.mouth.w * (f.beard.type === 'moustache' ? 1.08 : .98), f.nose.w + 6), th = f.beard.type === 'moustache' ? 15 : 10;
  const R = [[0, -th * .55], [w * .3, -th * .8], [w * .72, -th * .35], [w * 1.08, th * .55], [w * .8, th * .5], [w * .42, th * .42], [0, th * .22]], p = line(curve([...R, ...R.slice(1, -1).map(([x, y]) => [-x, y]).reverse(), R[0]], 90), true);
  cel(g, p, { fill: c.base, shade: c.shade, light: c.light, lw: 3.2, d: 4.5 });
  g.save(); g.clip(p); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * w * (.14 + i * .2); g.fillStyle = c.deep; g.fill(brush(quad([x * .6, -th * .55], [x, -th * .2], [x * 1.25 + s * 3, th * .5]), 2.2)); } g.restore();
}
function drawNose(g, f, t) {
  const { w, y, tip, br } = f.nose, top = f.eyeY - 4, h = y - top, b = tip;
  const R = [[br, top], [br * .95, top + h * .35], [br + 2.5, top + h * .62], [w * .8, y - 14 * b], [w, y - 5], [w * .86, y + 3], [w * .5, y + 1.5], [w * .26, y + 5 * b], [0, y + 6.5 * b]];
  const full = curve([...R, ...R.slice(0, -1).map(([x, q]) => [-x, q]).reverse()], 100), p = line(full, true);
  g.save(); g.fillStyle = t.base; g.fill(p); g.clip(p);
  g.fillStyle = t.shade; g.fill(line([[br * .3, top + 8], [br * .45, top + h * .45], [w * .34, y - 13], [w * .42, y - 3], [w * .1, y + 9], [w * 1.3, y + 12], [w * 1.3, y - 20], [br + 6, top]], true));   // sağ yan düzlem
  g.fillStyle = t.shade; g.fill(line([[-w * 1.1, y + 1], [-w * .4, y - 1.5], [0, y + 2], [w * .4, y - 1.5], [w, y + 9], [-w, y + 9]], true));
  g.fillStyle = alpha(t.blush, .28); g.fill(oval(-1, y - 7, w * .55, 8));
  g.fillStyle = t.light; g.fill(brush(quad([-br * .35, top + h * .2], [-br * .5, top + h * .45], [-br * .4, top + h * .66]), 4.4)); g.fill(oval(-w * .24, y - 9 * b, 5.2, 3.8 * b, -.5)); g.restore();
  g.fillStyle = PAL.ink; for (const s of [-1, 1]) g.fill(oval(s * w * .44, y + 1.6, w * .17 + 1, 2.7, s * -.25));
  g.save(); g.globalCompositeOperation = 'destination-out'; const fade = g.createLinearGradient(0, top - 1, 0, top + h * .42); fade.addColorStop(0, '#000'); fade.addColorStop(1, '#0000'); g.fillStyle = fade; g.fillRect(-60, top - 8, 120, h * .42 + 8); g.restore();
  const seg = (a, z) => full.slice(Math.round(a * 99), Math.round(z * 99));
  g.fillStyle = t.line; g.fill(brush(seg(.13, .36), 3, .1, .9));
  stroke(g, line(seg(.33, .455)), PAL.ink, 3.3); stroke(g, line(seg(.545, .68)), PAL.ink, 3.3); stroke(g, line(seg(.44, .56)), t.line, 2.8);
}
function drawGlasses(g, f, H, arms) {
  const G = f.glasses, w = G.w, h = G.h, y = f.eyeY + 3, x = Math.max(f.eye.x, w + 5), c = G.color, th = 4.8;
  const lens = s => {
    const P = { round: null, square: [[-w, -h * .72], [-w * .8, -h], [w * .78, -h], [w, -h * .72], [w * .93, h * .5], [w * .6, h * .96], [-w * .55, h * .96], [-w * .9, h * .5]], cat: [[-w * .96, -h * .5], [-w * .6, -h * .8], [w * .5, -h * 1.02], [w * 1.16, -h * 1.22], [w * 1.0, -h * .1], [w * .62, h * .8], [0, h * .96], [-w * .74, h * .66]] }[G.type];
    if (!P) return oval(s * x, y, w, h * 1.12);
    return line(curve([...P, P[0]].map(([a, b]) => [s * (x + a), y + b]), 60), true);
  };
  for (const s of [-1, 1]) {
    const p = lens(s), a = [s * (x + w * (G.type === 'cat' ? 1.08 : .97)), y - h * (G.type === 'cat' ? .95 : .4)], b = [s * (H.edge(0) + 1), y - h * .25];
    if (arms) { stroke(g, line([a, b]), PAL.ink, 10.4); stroke(g, line([a, b]), c, 4.6); continue; }
    g.save(); g.clip(p); g.fillStyle = G.tint ? alpha(G.tint, .5) : '#ffffff24'; g.fillRect(-130, -90, 260, 160);
    g.fillStyle = '#ffffff4d'; g.fill(line([[s * x - w * .3, y - h * 1.3], [s * x + w * .12, y - h * 1.3], [s * x - w * .55, y + h * 1.2], [s * x - w * .97, y + h * 1.2]], true)); g.restore();
  }
  if (arms) return;
  const br = line(quad([-(x - w) - 1, y - h * .28], [0, y - h * .28 - 9], [x - w + 1, y - h * .28]));
  const all = new Path2D(); all.addPath(lens(-1)); all.addPath(lens(1)); all.addPath(br);
  stroke(g, all, PAL.ink, th + 5); stroke(g, all, c, th);
  g.save(); g.translate(-.8, -1.4); stroke(g, all, mix(c, '#ffffff', .5), 1.5); g.restore();
}

/* ------------------------------------------------ ifadeler ------------------------------------------------ */
// by: kaş yüksekliği, ba: kaş açısı (+ kızgın), bs: tek kaş kalkık, lid: üst kapak, slant: kapak eğimi, low: alt kapak, es/ps: göz ve bebek ölçeği
// mw: ağız eni, mc: köşe (+ yukarı), ma: çarpık gülüş, mo: açıklık, mr: yuvarlaklık, teeth: 0 yok 1 üst dişler 2 sıkılı, tongue, jaw: çene düşüşü
const E = {
  smug: { by: 1, ba: .12, bs: 8, lid: .3, slant: .06, low: .12, es: 1, ps: 1, mw: .98, mc: 4, ma: 6, mo: 0, mr: 0, teeth: 0, tongue: 0, jaw: 0, flush: 0, sx: 1, sy: 1, rot: -.03, ny: 0, dizzy: 0, wave: 0, shut: 0 },
  angry: { by: 7, ba: .5, bs: 0, lid: .16, slant: .5, low: .2, es: 1.02, ps: .86, mw: .92, mc: -9, ma: 0, mo: 9, mr: 0, teeth: 2, tongue: 0, jaw: .12, flush: .5, sx: 1.02, sy: .985, rot: 0, ny: -2, dizzy: 0, wave: 0, shut: 0 },
  shout: { by: 3, ba: .58, bs: 0, lid: .02, slant: .42, low: .1, es: 1.12, ps: .72, mw: 1.12, mc: -5, ma: 0, mo: 34, mr: .55, teeth: 1, tongue: 1, jaw: 1, flush: .85, sx: .985, sy: 1.02, rot: 0, ny: -4, dizzy: 0, wave: 0, shut: 0 },
  hurt: { by: 6, ba: -.12, bs: 0, lid: .2, slant: -.1, low: .4, es: .95, ps: .9, mw: 1.02, mc: -6, ma: -5, mo: 12, mr: 0, teeth: 2, tongue: 0, jaw: .1, flush: .25, sx: 1.05, sy: .95, rot: .09, ny: -3, dizzy: 0, wave: 2.5, shut: 1 },
  shock: { by: -15, ba: -.2, bs: 0, lid: -.16, slant: 0, low: -.12, es: 1.24, ps: .52, mw: .5, mc: 0, ma: 0, mo: 22, mr: 1, teeth: 0, tongue: .3, jaw: .75, flush: 0, sx: .97, sy: 1.04, rot: 0, ny: 1, dizzy: 0, wave: 0, shut: 0 },
  beaten: { by: -2, ba: -.42, bs: 5, lid: .12, slant: -.25, low: .1, es: 1.05, ps: 1, mw: 1, mc: -4, ma: 4, mo: 10, mr: .1, teeth: 0, tongue: .4, jaw: .35, flush: .1, sx: 1.02, sy: .98, rot: .13, ny: 1, dizzy: 1, wave: 3.4, shut: 0 },
  happy: { by: -6, ba: -.08, bs: 0, lid: .06, slant: -.08, low: .42, es: 1, ps: 1.06, mw: 1.18, mc: 12, ma: 0, mo: 17, mr: .1, teeth: 1, tongue: .7, jaw: .4, flush: 0, sx: 1.01, sy: .995, rot: .02, ny: -1, dizzy: 0, wave: 0, shut: 0 }
};
const KEYS = Object.keys(E.smug);
function pose(st) {
  const to = E[st.expr] || E.smug, from = st.from && E[st.from], k = from && st.k !== undefined ? clamp(st.k, 0, 1) : 1; if (!from || k === 1) return { ...to };
  const e = k * k * (3 - 2 * k), o = {}; for (const n of KEYS) o[n] = lerp(from[n], to[n], e); return o;
}

/* ------------------------------------------------ canlı parçalar ------------------------------------------------ */
function drawEye(g, f, t, s, m, st) {
  const e = f.eye, w = e.w * (1 + (m.es - 1) * .7), h = e.h * m.es, wink = s > 0 ? m.shut : 0, c = clamp(Math.max(st.blink, wink) + (1 - Math.max(st.blink, wink)) * clamp(m.lid + e.lid * .5, -.2, .9), -.2, 1);
  g.save(); g.translate(s * e.x, f.eyeY); g.rotate(-s * e.tilt); g.scale(s, 1);
  const yl = lerp(h * .86, h * .3, clamp(m.low + (c > .85 ? .35 : 0), -.2, 1)), yu = lerp(-h, yl - 1, Math.max(c, -.2)), sl = m.slant * h * (1 - Math.max(0, c)) * .9, ci = h * .18, co = -h * .06;
  // iç köşe solda (-w), dış köşe sağda (+w); s çarpanı aynalar
  const up = [[-w, ci], [-w * .72, yu * 1.32 + sl], [w * .5, yu * 1.4 - sl * .35], [w, co]], lo = [[w, co], [w * .72, yl * 1.3], [-w * .55, yl * 1.36], [-w, ci]];
  const cub = (P, n = 16) => Array.from({ length: n }, (_, i) => { const a = i / (n - 1), b = 1 - a; return [0, 1].map(k => b * b * b * P[0][k] + 3 * b * b * a * P[1][k] + 3 * b * a * a * P[2][k] + a * a * a * P[3][k]); });
  const U = cub(up), L = cub(lo), shape = line([...U, ...L], true);
  if (c < .93) {
    g.fillStyle = '#fffaf2'; g.fill(shape); g.save(); g.clip(shape);
    g.scale(s, 1);                                       // bakış ve parıltı aynalanmaz
    if (m.dizzy < .5) {
      const r = e.r * (.5 + .5 * m.es), x = st.look.x * (w - r * .55) - s * w * .03, y = st.look.y * h * .34 + h * .04;
      g.fillStyle = mix(e.iris, PAL.ink, .55); g.fill(oval(x, y, r)); g.fillStyle = e.iris; g.fill(oval(x, y, r - 2));
      g.fillStyle = mix(e.iris, '#ffe9a8', .45); g.fill(oval(x, y + r * .36, r * .62, r * .42));
      g.fillStyle = PAL.ink; g.fill(oval(x, y, r * .52 * m.ps + 1)); g.fillStyle = '#fff'; g.fill(oval(x - r * .36, y - r * .4, r * .3)); g.fill(oval(x + r * .38, y + r * .36, r * .13));
    } else {
      const sp = Array.from({ length: 40 }, (_, i) => { const a = i * .42 + st.t * 5 * s, q = i / 39 * h * .92; return [Math.cos(a) * q, Math.sin(a) * q]; }); stroke(g, line(sp), PAL.ink, 2.6);
    }
    g.scale(s, 1); g.fillStyle = '#7a3a9c3d'; g.fill(line([...U, ...U.map(([x, y]) => [x, y + h * .34]).reverse()], true)); g.restore();
  }
  // üst kapak kıvrımı, kirpik çizgisi, alt kapak
  if (c < .93) { stroke(g, line(L.slice(2, -2)), t.line, 2.1); }
  const crease = U.map(([x, y], i) => [x * 1.02, y - (3.5 + 3 * Math.sin(i / 15 * Math.PI)) - 2 * (1 - clamp(c, 0, 1))]);
  g.fillStyle = alpha(t.deep, .75); g.fill(brush(crease.slice(1), 2.4));
  const lash = 3.4 + 2.2 * e.lash, thick = U.map(([x, y], i) => [x, y - lash * (.35 + .65 * Math.min(1, i / 9))]);
  g.fillStyle = PAL.ink; g.beginPath(); g.fill(line([[-w - 1, ci + 1], ...thick, [w + 3 + 5 * e.lash, co - 2 - 7 * e.lash], [w + 1, co + 1.5], ...[...U].reverse()], true));
  if (e.lash > .5) for (const i of [11, 13]) { const [x, y] = U[i]; g.fill(brush(quad([x, y - 1], [x + 3, y - 6], [x + 5 + 3 * e.lash, y - 7 - 5 * e.lash], 6), 3.4, .9, .1)); }
  g.restore();
}
function drawBrow(g, f, s, m, t) {
  const b = f.brow, len = b.len, th = b.th, raise = s < 0 ? -m.bs : m.bs * .35, col = b.color, wig = Math.sin(t * 1.7) * .5;
  g.save(); g.translate(s * (b.x - m.ba * 5), b.y + m.by + raise + wig); g.scale(s, 1); g.rotate(b.ang * (1 - clamp(m.ba * 2, 0, 1)) - m.ba);
  const ar = -b.arch * 13 * (1 - Math.max(0, m.ba)), P = quad([0, 0], [len * .58, ar * 1.5 - 1], [len, 5], 18), n = P.length;
  const wd = i => { const k = i / (n - 1); return th * (k < .12 ? lerp(.66, 1, k / .12) : k < .5 ? 1 : lerp(1, .16, ((k - .5) / .5) ** 1.25)) / 2; };
  const jag = i => th > 15 && i % 3 === 2 && i < n - 2 ? 1 + 2.4 * hash(i) : 0;
  const p = line([...P.map(([x, y], i) => [x + (jag(i) ? 2 : 0), y - wd(i) - jag(i)]), ...P.map(([x, y], i) => [x, y + wd(i)]).reverse()], true);
  if (th > 15) stroke(g, p, PAL.ink, 4); else stroke(g, p, mix(col, PAL.ink, .5), 1.6); g.fillStyle = col; g.fill(p);
  g.save(); g.clip(p); g.translate(0, th * .42); g.fillStyle = mix(col, PAL.ink, .3); g.fill(p); g.restore(); g.restore();
}
function drawMouth(g, f, m, st, dy) {
  const q = f.mouth, talk = st.mouth, o = m.mo + talk * (15 + 5 * Math.sin(st.t * 21)) * (m.mo > 20 ? .35 : 1), w = q.w * m.mw * (1 - talk * .1), r = m.mr, c = m.mc * q.w / 30, wv = m.wave;
  const lip = q.color, dark = mix(lip, PAL.ink, .5), y0 = -o * .3 - (m.jaw > .3 ? 2 : 0);
  g.save(); g.translate(0, q.y + dy);
  const Lp = [-w, -c + m.ma * .5], Rp = [w, -c - m.ma * .75], mid = (Lp[1] + Rp[1]) / 2;
  const span = (yy, k, n = 22) => Array.from({ length: n }, (_, i) => { const a = i / (n - 1), x = lerp(Lp[0], Rp[0], a), e = lerp(Lp[1], Rp[1], a), u = Math.abs(2 * a - 1), bell = Math.max(0, 1 - u ** k) ** (r > .5 ? .62 : .85); return [x, lerp(e, yy, bell) + Math.sin(a * 19 + st.t * 7) * wv * bell]; });
  const flat = mid * .15 + c * .28, U = span(y0 + flat * .5, 2 + r), D = span(y0 + o + flat, 2.2 + r * .5);
  const bow = U.map(([x, y], i) => { const a = i / 21, u = Math.abs(2 * a - 1); return [x, y - q.up * Math.max(0, 1 - u ** 2.4) * (1 - .34 * Math.exp(-((a - .5) ** 2) * 160))]; });
  const low = D.map(([x, y], i) => { const u = Math.abs(2 * i / 21 - 1); return [x, y + q.lo * Math.max(0, 1 - u ** 2.6) + .5]; });
  // dudaklar
  const outer = line([...bow, ...low.slice().reverse()], true); g.fillStyle = lip; g.fill(outer);
  g.fillStyle = mix(lip, PAL.ink, .2); g.fill(line([...bow, ...U.slice().reverse()], true));
  g.fillStyle = mix(lip, '#fff4e4', .5); const lx = low.slice(6, 12).map(([x, y], i) => [x, lerp(D[i + 6][1], y, .52)]); if (q.lo > 4) g.fill(brush(lx, q.lo * .38));
  stroke(g, line(low.slice(3, -3)), dark, 2.3); g.fillStyle = dark; g.fill(brush(bow, 1.9));
  // ağız içi
  if (o > 1.2) {
    const inn = line([...U, ...D.slice().reverse()], true); g.fillStyle = '#5a0f33'; g.fill(inn); g.save(); g.clip(inn);
    const tg = m.tongue + talk * .5; if (tg > .05) { g.fillStyle = '#ff6d86'; g.fill(oval(w * .06, y0 + o + 5 - o * .12 * Math.min(1, tg), w * .62, Math.max(4, o * .44 * Math.min(1.2, tg)))); g.fillStyle = '#ff9aa9'; g.fill(oval(-w * .1, y0 + o + 1 - o * .16, w * .26, o * .1)); }
    const tt = clamp(m.teeth, 0, 1), full = clamp(m.teeth - 1, 0, 1);
    if (tt > .05 || talk > .2) {
      const hT = lerp(Math.min(o * .34, 9.5), o * 1.2, full) * Math.max(tt, talk * .6), T = line([...U, ...U.map(([x, y]) => [x, y + hT]).reverse()], true); g.fillStyle = '#fffaf2'; g.fill(T); g.save(); g.clip(T);
      for (let i = -3; i <= 3; i++) stroke(g, line([[i * w * .27, y0 - 14], [i * w * .25, y0 + o + 14]]), '#c9a8c8', 1.5);
      if (full > .1) stroke(g, line(U.map(([x, y], i) => [x, lerp(y, D[i][1], .52)])), '#a97fb0', 2 * full); else { g.fillStyle = '#e4cfe4'; g.fill(line([...U.map(([x, y]) => [x, y + hT * .7]), ...U.map(([x, y]) => [x, y + hT]).reverse()], true)); }
      g.restore();
    }
    g.restore(); stroke(g, inn, PAL.ink, 3.1);
  } else { g.fillStyle = PAL.ink; g.fill(brush(U, 4.4, .45, .45)); }
  // köşe kıvrımları
  g.fillStyle = PAL.ink; for (const [p, s] of [[Lp, -1], [Rp, 1]]) { const k = c > 1 ? -1 : c < -3 ? 1 : 0; g.fill(brush(quad([p[0] - s * 2, p[1]], [p[0] + s * 3.5, p[1] + k * 1], [p[0] + s * 5, p[1] + k * 5], 7), 3.2, .7, .2)); }
  g.restore();
}

/* ------------------------------------------------ birleştirme ------------------------------------------------ */
const memo = new WeakMap(), recent = [];
function build(f) {
  let b = memo.get(f); if (b) return b;
  const s = JSON.stringify(f); let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  const H = headGeo(f), G = hairGeo(f, H), key = 'face:' + (h >>> 0).toString(36) + ':';
  b = { H, G, key, skin: skinTones(f.skin), hair: hairTones(f.hair.color), front: G && !G.st.scarf ? frontPath(G) : null };
  memo.set(f, b); return b;
}
// Katman kutuları [en, boy, merkez x, merkez y]: bellek için sıkı
const BIG = [420, 460, 210, 215], HEAD = [300, 270, 150, 132], GL = [290, 112, 145, 60], BOX = { back: BIG, front: BIG, head: HEAD, flush: HEAD, nose: [120, 104, 60, 26], mus: [130, 64, 65, 32], glass: GL, arms: GL };
const Q = 1.2;                                             // boss ekranda büyüdüğünde de net kalsın

/** Başı 0,0 merkezli çizer (çene ≈ +110, tepe ≈ −120). st: {expr, from, k, look, mouth, blink, t} */
export function drawFace(g, f, st = {}) {
  const b = build(f), { H, G, key, skin, hair } = b, m = pose(st), S = { t: st.t || 0, mouth: clamp(st.mouth || 0, 0, 1), blink: clamp(st.blink || 0, 0, 1), look: { x: clamp(st.look?.x || 0, -1, 1), y: clamp(st.look?.y || 0, -1, 1) } };
  if (!recent.includes(key)) { recent.push(key); if (recent.length > 4) dropSprites(recent.shift()); }    // düzenleyicide eski denemeler birikmesin
  const layer = (n, draw, [w, h, ox, oy] = BOX[n], q = Q) => sprite(key + n, w, h, ox, oy, draw, q);
  g.save(); g.lineJoin = g.lineCap = 'round'; g.translate(0, CHIN); g.rotate(m.rot); g.scale(m.sx, m.sy); g.translate(0, -CHIN);
  if (G && (G.long || G.st.bun)) put(g, layer('back', q => drawBackHair(q, f, G, hair)), 0, 0);
  // Baş iki dilim: ağız hizasının altı çeneyle birlikte uzar
  const head = layer('head', q => drawHead(q, f, H, G, skin, b.front)), cut = f.nose.y + 4, k = 1 + .2 * m.jaw + .07 * S.mouth, px = head.img.width / head.w, sy = (cut + head.oy) * px, dy = (f.mouth.y - cut) * (k - 1);
  const slice = (i, one) => {
    if (one || k < 1.004) { g.drawImage(i, -head.ox, -head.oy, head.w, head.h); return; }
    g.drawImage(i, 0, 0, i.width, sy + 3, -head.ox, -head.oy, head.w, cut + head.oy + 3 / px); g.drawImage(i, 0, sy, i.width, i.height - sy, -head.ox, cut, head.w, (head.h - cut - head.oy) * k);
  };
  slice(head.img); put(g, layer('nose', q => drawNose(q, f, skin)), 0, m.ny);
  if (m.flush > .02) { g.globalAlpha = m.flush * .55; slice(layer('flush', q => { q.clip(H.path); const r = q.createLinearGradient(0, -100, 0, 90); r.addColorStop(0, '#ff2038'); r.addColorStop(.6, '#ff203870'); r.addColorStop(1, '#ff203800'); q.fillStyle = r; q.fillRect(-140, -140, 280, 290); }, HEAD, .5).img, true); g.globalAlpha = 1; }
  drawMouth(g, f, m, S, dy);
  if (f.beard.type !== 'none' && f.beard.type !== 'stubble') { const s = layer('mus', q => drawMoustache(q, f)), a = S.mouth * Math.sin(S.t * 21) * .05; put(g, s, 0, (f.nose.y + f.mouth.y - f.mouth.up) / 2 + 3 - m.mo * .16 - m.mc * .15, a, m.mw * .5 + .5, 1); }
  for (const s of [-1, 1]) drawEye(g, f, skin, s, m, S);
  if (f.glasses.type !== 'none') put(g, layer('arms', q => drawGlasses(q, f, H, 1)), 0, m.ny * .4);
  if (G) put(g, layer('front', q => G.st.scarf ? drawScarf(q, f, H, G, hair) : drawFrontHair(q, f, G, hair, b.front)), 0, m.by * .12);
  if (m.ba > .2) { const a = clamp((m.ba - .2) / .2, 0, 1), y = f.brow.y + m.by; g.fillStyle = alpha(skin.line, .85 * a); for (const s of [-1, 1]) g.fill(brush(quad([s * 7, y + 14], [s * 3, y + 5], [s * 5, y - 8]), 3.6)); }
  for (const s of [-1, 1]) drawBrow(g, f, s, m, S.t);
  if (f.glasses.type !== 'none') put(g, layer('glass', q => drawGlasses(q, f, H)), 0, m.dizzy * 7 + m.ny * .4, m.dizzy * -.12);
  g.restore();
}

export const DEFAULT_FACE = {
  v: 1, skin: '#f0ab80', w: 1, oval: [[78, -38], [83, -10], [87, 16], [91, 42], [90, 66], [76, 90], [48, 105], [23, 110]], eyeY: -4,
  eye: { x: 37, w: 26, h: 21, tilt: -.02, lid: .3, iris: '#3f8fc4', lash: 0, r: 14 }, brow: { x: 12, y: -34, len: 52, th: 18, ang: .1, arch: .5, color: '#6a6478' },
  nose: { w: 28, y: 39, tip: 1.35, br: 10 }, mouth: { y: 74, w: 33, up: 4, lo: 8, color: '#c96f63' }, ear: { s: 1.15, show: 1 }, blush: .9, line: { n: .7, f: .5, e: .5 },
  hair: { style: 'slick', color: '#b9b6c9' }, beard: { type: 'moustache', color: '#8b8799' }, glasses: { type: 'none', color: '#2b1240', w: 32, h: 24 }, ring: null
};

/* ------------------------------------------------ düzenleyici ------------------------------------------------ */
const col = (color, label) => ({ v: color, label, color }), chip = (v, label) => ({ v, label });
export const OPTIONS = [
  { key: 'hair', label: 'Saç', type: 'chips', values: [chip('photo', 'Fotoğraftaki'), chip('short', 'Kısa'), chip('side', 'Yana taralı'), chip('slick', 'Geriye taralı'), chip('curly', 'Kıvırcık'), chip('bob', 'Küt'), chip('long', 'Uzun'), chip('bun', 'Topuz'), chip('fringe', 'Tepesi açık'), chip('bald', 'Kel'), chip('scarf', 'Başörtüsü')] },
  { key: 'hairColor', label: 'Saç rengi', type: 'colors', values: [col('#2a1f2d', 'Siyah'), col('#4a2c20', 'Koyu kahve'), col('#7a4a28', 'Kahve'), col('#a8692f', 'Kumral'), col('#e0ae4a', 'Sarı'), col('#b8431f', 'Kızıl'), col('#8f8b99', 'Kır'), col('#dcdae6', 'Beyaz'), col('#c2286b', 'Pembe'), col('#1fa3a0', 'Turkuaz'), col('#3a55b8', 'Mavi')] },
  { key: 'skin', label: 'Ten', type: 'colors', values: [col('#fbd8c0', 'Ten 1'), col('#f5c3a0', 'Ten 2'), col('#ecab82', 'Ten 3'), col('#d99468', 'Ten 4'), col('#bd784c', 'Ten 5'), col('#965a38', 'Ten 6'), col('#6f4029', 'Ten 7'), col('#4d2c20', 'Ten 8')] },
  { key: 'glasses', label: 'Gözlük', type: 'chips', values: [chip('none', 'Yok'), chip('round', 'Yuvarlak'), chip('square', 'Köşeli'), chip('cat', 'Kedi gözü')] },
  { key: 'glassesColor', label: 'Gözlük rengi', type: 'colors', values: [col('#2b2233', 'Siyah'), col('#7a4422', 'Kemik'), col('#ffb000', 'Altın'), col('#c4c8dc', 'Gümüş'), col('#d8264a', 'Kırmızı'), col('#d83f8f', 'Pembe'), col('#2f5fd0', 'Mavi'), col('#14a89a', 'Turkuaz')] },
  { key: 'beard', label: 'Sakal ve bıyık', type: 'chips', values: [chip('none', 'Yok'), chip('stubble', 'Kirli sakal'), chip('moustache', 'Bıyık'), chip('goatee', 'Keçi sakalı'), chip('beard', 'Sakal')] },
  { key: 'brow', label: 'Kaş', type: 'chips', values: [chip(8, 'İnce'), chip(12, 'Normal'), chip(16, 'Kalın'), chip(20, 'Gür')] },
  { key: 'width', label: 'Yüz', type: 'chips', values: [chip(.93, 'İnce'), chip(1, 'Normal'), chip(1.07, 'Geniş')] },
  { key: 'ring', label: 'Küpe', type: 'chips', values: [chip('none', 'Yok'), chip('#ffc928', 'Altın'), chip('#dfe4f2', 'Gümüş')] }
];
const values = key => OPTIONS.find(o => o.key === key).values.map(v => v.v);
const near = (key, v) => values(key).reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a);
const nearCol = (key, c) => { const d = h => rgb(h).reduce((s, x, i) => s + (x - rgb(c)[i]) ** 2, 0); return values(key).reduce((a, b) => d(b) < d(a) ? b : a); };

/** Seçili değer; fotoğraftan ölçülen ara değerlerde en yakın seçenek döner. */
export function getOption(f, key) {
  switch (key) {
    case 'hair': return f.hair.style; case 'hairColor': return nearCol(key, f.hair.color); case 'skin': return nearCol(key, f.skin);
    case 'glasses': return f.glasses.type; case 'glassesColor': return nearCol(key, f.glasses.color); case 'beard': return f.beard.type;
    case 'brow': return near(key, f.brow.th); case 'width': return near(key, f.w); case 'ring': return f.ring || 'none';
  }
}
/** Yeni bir yüz döndürür, eskisine dokunmaz. */
export function setOption(f, key, v) {
  const n = structuredClone(f);
  switch (key) {
    case 'hair': if (v !== 'photo' || n.hair.photo) n.hair.style = v; n.ear.show = v === 'photo' ? +(n.hair.photo.side.some(s => s.length < 2)) : +!['bob', 'long', 'scarf'].includes(v); break;
    case 'hairColor': n.hair.color = v; if (n.hair.style !== 'scarf' && values(key).indexOf(v) < 7) { n.brow.color = mix(v, PAL.ink, lum(v) > .5 ? .42 : .25); if (n.beard.type !== 'none') n.beard.color = mix(v, PAL.ink, .12); } break;
    case 'skin': n.skin = v; n.blush = lum(v) < .4 ? .5 : .85; if (!n.mouth.paint) n.mouth.color = mix(mix(v, '#c0364e', .42), '#5c1145', .1); break;
    case 'glasses': n.glasses.type = v; delete n.glasses.tint; break; case 'glassesColor': n.glasses.color = v; break;
    case 'beard': n.beard.type = v; break; case 'brow': n.brow.th = v; break; case 'width': n.w = v; break; case 'ring': n.ring = v === 'none' ? null : v; break;
  }
  return n;
}

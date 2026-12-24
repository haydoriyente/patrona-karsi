// Fotoğraftan karikatür verisi çıkarır. Her şey telefonda çalışır, fotoğraf cihazdan çıkmaz.
import { trace } from './trace.js';

const VENDOR = new URL('../../vendor/', import.meta.url).href;
const fail = (code, msg) => Object.assign(new Error(msg), { code });

const simd = () => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 9, 1, 7, 0, 65, 0, 253, 15, 26, 11])); } catch { return false; } };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const ctx2 = c => c.getContext('2d', { willReadFrequently: true });

/** Dosyaları önbelleğe indirir; 20 sn boyunca hiç veri gelmezse vazgeçer. */
async function preload(urls, onBytes) {
  await Promise.all(urls.map(async url => {
    const stop = new AbortController(); let timer;
    const alive = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), 20000); };
    alive();
    try {
      const res = await fetch(url, { signal: stop.signal });
      if (!res.ok) throw 0;
      const rd = res.body && res.body.getReader ? res.body.getReader() : null;
      if (!rd) { await res.arrayBuffer(); return; }
      for (;;) { const { done, value } = await rd.read(); if (done) break; alive(); onBytes(value.length); }
    } catch { throw fail('load', 'Model indirilemedi'); } finally { clearTimeout(timer); }
  }));
}

/** MediaPipe çözümünü kendi iframe'inde açar: genel değişkenler oyuna sızmaz, kapatınca bellek geri gelir. */
async function openSolution(dir, script, ctor, options) {
  const fr = document.createElement('iframe');
  fr.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;border:0;opacity:0;pointer-events:none';
  fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1;
  const loaded = new Promise(r => { fr.onload = r; });
  fr.srcdoc = '<!doctype html><title>.</title><body></body>';
  document.body.appendChild(fr); await loaded;
  const w = fr.contentWindow, d = fr.contentDocument, base = VENDOR + dir + '/';
  w.alert = () => {}; w.console.log = w.console.info = w.console.warn = w.console.error = () => {};
  const close = () => { try { sol && sol.close(); } catch { /* zaten kapalı */ } fr.remove(); };
  let sol, last;
  try {
    await new Promise((ok, no) => { const s = d.createElement('script'); s.src = base + script; s.onload = ok; s.onerror = no; d.body.appendChild(s); });
    sol = new w[ctor]({ locateFile: f => base + f });
    sol.setOptions(options); sol.onResults(r => { last = r; });
    await sol.initialize();
  } catch (e) { close(); throw e; }
  return {
    close, win: w,
    async run(src) {
      const c = d.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0);
      last = null; await sol.send({ image: c }); return last;
    }
  };
}
const within = (ms, job, late) => { let t; return Promise.race([job, new Promise((_, no) => { t = setTimeout(() => { late && late(); no(fail('load', 'Zaman aşımı')); }, ms); })]).finally(() => clearTimeout(t)); };

/** Resmi (kaynak dikdörtgen) → en çok `max` piksellik tuvale çizer; kenar taşarsa beyaz-gri dolgu kalır. */
function cut(src, x, y, w, h, max) {
  const k = Math.min(max / Math.max(w, h), 4), c = canvas(w * k, h * k), g = ctx2(c);
  g.fillStyle = '#b9b9b9'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high';
  g.drawImage(src, -x * k, -y * k, src.width * k, src.height * k);
  return { c, x, y, k };
}

/** Yüzü bulur: işaret noktaları (düzeltilmiş 3B dahil), dik ve ölçekli kırpım, kişi maskesi. */
export async function detect(source, onProgress = () => {}) {
  const W = source.naturalWidth || source.width, Ht = source.naturalHeight || source.height;
  if (!W || !Ht) throw fail('no-face', 'Resim okunamadı');
  const src = cut(source, 0, 0, W, Ht, 1600).c;
  const fast = simd(), kind = fast ? 'simd_wasm_bin' : 'wasm_bin';
  const files = ['facemesh/face_mesh.js', 'facemesh/face_mesh.binarypb', 'facemesh/face_mesh_solution_packed_assets.data', 'facemesh/face_mesh_solution_packed_assets_loader.js', `facemesh/face_mesh_solution_${kind}.js`, `facemesh/face_mesh_solution_${kind}.wasm`];
  if (fast) files.push('selfie/selfie_segmentation.js', 'selfie/selfie_segmentation.binarypb', 'selfie/selfie_segmentation.tflite', 'selfie/selfie_segmentation_solution_simd_wasm_bin.js', 'selfie/selfie_segmentation_solution_simd_wasm_bin.wasm');
  let got = 0; const total = fast ? 16.6e6 : 10.5e6;
  onProgress(.02);
  await preload(files.map(f => VENDOR + f), n => { got += n; onProgress(.02 + .58 * Math.min(1, got / total)); });

  let mesh, lm, tris;
  try {
    mesh = await within(20000, openSolution('facemesh', 'face_mesh.js', 'FaceMesh', { maxNumFaces: 4, refineLandmarks: true, minDetectionConfidence: .5 }));
  } catch (e) { throw e.code ? e : fail('load', 'Yüz modeli açılamadı'); }
  try {
    onProgress(.72);
    const w = src.width, h = src.height, find = async (x, y, cw, ch, max) => {
      const c = cut(src, x, y, cw, ch, max), r = await within(12000, mesh.run(c.c)), all = (r && r.multiFaceLandmarks) || [];
      let best = -1, size = 0;
      all.forEach((p, i) => { const s = Math.hypot((p[454].x - p[234].x) * c.c.width, (p[454].y - p[234].y) * c.c.height) / c.k; if (s > size) { size = s; best = i; } });
      if (best < 0) return null;
      const s = c.c.width / c.k;                       // z de x ile aynı ölçekte
      return { size, pts: all[best].map(p => [c.x + p.x * s, c.y + p.y * c.c.height / c.k, p.z * s]) };
    };
    // Önce tamamı, sonra kenar boşluklu, sonra parça parça (uzaktaki küçük yüzler için)
    const tries = [[0, 0, w, h], [-w * .35, -h * .35, w * 1.7, h * 1.7], [w * .2, 0, w * .6, h * .6], [0, 0, w * .6, h * .6], [w * .4, 0, w * .6, h * .6], [w * .2, h * .3, w * .6, h * .6]];
    let f = null;
    for (const t of tries) { f = await find(...t, 960); if (f) break; }
    if (!f) throw fail('no-face', 'Fotoğrafta yüz bulunamadı');
    // Yüzü ortalayıp ikinci kez bak: noktalar çok daha isabetli olur
    const b = f.pts, cx = (b[234][0] + b[454][0]) / 2, cy = (b[10][1] + b[152][1]) / 2, R = f.size * 1.75;
    const g = await find(cx - R, cy - R, R * 2, R * 2, 720);
    lm = (g || f).pts;
    const e = mesh.win.FACEMESH_TESSELATION || []; tris = []; for (let i = 0; i + 2 < e.length; i += 3) tris.push(e[i][0], e[i][1], e[i + 1][1]);
  } finally { mesh.close(); }
  onProgress(.84);

  // Dik, sabit ölçekli çalışma karesi: göz ortası (160,170), yüz yarı genişliği 64 piksel
  const e1 = lm[33], e2 = lm[263], roll = Math.atan2(e2[1] - e1[1], e2[0] - e1[0]);
  const mid = [(e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2], half = Math.max(8, faceWidth(lm) / 2), k = 64 / half;
  // hd: aynı karenin iki kat ayrıntılısı (yüzün biçimi ve saç telleri buradan okunur)
  const hd = canvas(NW * 2, NH * 2), v = ctx2(hd), valid = canvas(NW, NH), norm = canvas(NW, NH), g = ctx2(norm), vg = ctx2(valid);
  v.imageSmoothingQuality = vg.imageSmoothingQuality = 'high'; v.scale(2, 2); v.translate(NX, NY); v.rotate(-roll); v.scale(k, k); v.translate(-mid[0], -mid[1]); v.drawImage(src, 0, 0);
  vg.drawImage(hd, 0, 0, NW, NH);
  g.fillStyle = '#b9b9b9'; g.fillRect(0, 0, NW, NH); g.drawImage(valid, 0, 0);
  const co = Math.cos(-roll), si = Math.sin(-roll);
  const pts = lm.map(p => { const x = (p[0] - mid[0]) * k, y = (p[1] - mid[1]) * k; return [NX + x * co - y * si, NY + x * si + y * co, p[2] * k]; });

  let mask = null;
  if (fast) {
    try {
      const seg = await within(20000, openSolution('selfie', 'selfie_segmentation.js', 'SelfieSegmentation', { modelSelection: 0 }));
      try {
        const r = await within(12000, seg.run(norm));
        if (r && r.segmentationMask) { mask = canvas(NW, NH); ctx2(mask).drawImage(r.segmentationMask, 0, 0, NW, NH); }
      } finally { seg.close(); }
    } catch { mask = null; }                            // maske olmadan da renkten gidilebilir
  }
  onProgress(.95);
  return { norm, valid, hd, mask, pts, tris, res: half };
}
const NW = 320, NH = 400, NX = 160, NY = 170;
const faceWidth = p => Math.hypot(p[454][0] - p[234][0], p[454][1] - p[234][1], p[454][2] - p[234][2]);

/* ------------------------------------------------ renk ------------------------------------------------ */
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const gam = v => Math.round(255 * Math.min(1, Math.max(0, v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)));
const LIN = Float32Array.from({ length: 256 }, (_, i) => lin(i)), fl = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
function rgb2lab(r, g, b) {
  r = LIN[r]; g = LIN[g]; b = LIN[b];
  const x = fl((.4124 * r + .3576 * g + .1805 * b) / .9505), y = fl(.2126 * r + .7152 * g + .0722 * b), z = fl((.0193 * r + .1192 * g + .9505 * b) / 1.089);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function lab2hex([L, a, b]) {
  const y = (L + 16) / 116, f = t => t > .2069 ? t ** 3 : (t - 16 / 116) / 7.787, X = f(y + a / 500) * .9505, Y = f(y), Z = f(y - b / 200) * 1.089;
  return '#' + [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z].map(v => gam(v).toString(16).padStart(2, '0')).join('');
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, avg = a => a.reduce((s, v) => s + v, 0) / a.length;
const pick = (a, q = .5) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[clamp(Math.round((s.length - 1) * q), 0, s.length - 1)]; };
const med3 = (a, q = .5) => [pick(a.map(p => p[0]), q), pick(a.map(p => p[1])), pick(a.map(p => p[2]))];
const r2 = v => Math.round(v * 100) / 100;

/* ------------------------------------------- geometri: önden görünüm ------------------------------------------- */
// Ortalama yüzün sabit noktaları [sol nokta, sağ nokta, x, y, z]; baş dönüklüğünü bulmak için
const CANON = [[33, 263, 4.92, -2.49, -3.09], [133, 362, 1.94, -2.34, -3.6], [127, 356, 8.12, -2.59, 1.54], [234, 454, 8.09, -.96, 1.93], [93, 323, 8.01, .74, 1.93], [48, 278, 1.99, .95, -5.79], [116, 345, 6.84, -1, -1.96], [117, 346, 5.56, -.96, -3.12], [123, 352, 6.81, .36, -2.14], [21, 251, 7.37, -5.41, -.53], [54, 284, 6.52, -6.42, -1.64], [67, 297, 3.65, -7.47, -3.82], [168, 168, 0, -2.81, -5.17], [6, 6, 0, -2.03, -5.61], [195, 195, 0, -.77, -6.64], [4, 4, 0, .54, -7.46], [2, 2, 0, 1.79, -5.86], [9, 9, 0, -4.35, -5.23], [151, 151, 0, -6, -4.94], [10, 10, 0, -7.61, -4.57]];

/** Horn yöntemi: fotoğraftaki noktaları ortalama yüzün duruşuna geri döndürür. */
function frontal(pts) {
  const P = [], Q = [];
  for (const [l, r, x, y, z] of CANON) { P.push([-x, y, z]); Q.push(pts[l]); if (r !== l) { P.push([x, y, z]); Q.push(pts[r]); } }
  const mean = A => [0, 1, 2].map(i => avg(A.map(p => p[i]))), cp = mean(P), cq = mean(Q), S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  let pp = 0, qq = 0;
  P.forEach((p, n) => { for (let i = 0; i < 3; i++) { pp += (p[i] - cp[i]) ** 2; qq += (Q[n][i] - cq[i]) ** 2; for (let j = 0; j < 3; j++) S[i][j] += (Q[n][i] - cq[i]) * (p[j] - cp[j]); } });
  const [[a, b, c], [d, e, f], [g, h, i]] = S, N = [[a + e + i, f - h, g - c, b - d], [f - h, a - e - i, b + d, g + c], [g - c, b + d, e - a - i, f + h], [b - d, g + c, f + h, i - a - e]];
  const sh = Math.sqrt(pp * qq); let q = [1, 0, 0, 0];
  for (let n = 0; n < 80; n++) { const v = N.map((r, k) => r.reduce((s, x, m) => s + x * q[m], 0) + sh * q[k]), l = Math.hypot(...v); q = v.map(x => x / l); }
  const [w, x, y, z] = q, R = [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
  const s = Math.sqrt(pp / qq);
  return { s, yaw: Math.asin(clamp(R[2][0], -1, 1)), pitch: Math.asin(clamp(-R[2][1], -1, 1)), F: pts.map(p => { const v = p.map((t, k) => t - cq[k]); return R.map((r, k) => s * (r[0] * v[0] + r[1] * v[1] + r[2] * v[2]) + cp[k]); }) };
}
const OVAL = [[109, 338], [67, 297], [103, 332], [54, 284], [21, 251], [162, 389], [127, 356], [234, 454], [93, 323], [132, 361], [58, 288], [172, 397], [136, 365], [150, 379], [149, 378], [176, 400], [148, 377]];

function geometry(pts) {
  const { F, s, yaw, pitch } = frontal(pts), wl = clamp(.5 - yaw * 1.1, .12, .88);        // kameraya dönük taraf daha güvenilir
  const X = (l, r) => -F[l][0] * wl + F[r][0] * (1 - wl), Y = (l, r = l) => F[l][1] * wl + F[r][1] * (1 - wl), P = (l, r) => [X(l, r), Y(l, r)];
  const gap = Math.max(0, F[14][1] - F[13][1]), corner = (F[13][1] + F[14][1]) / 2 - Y(61, 291);
  const wide = X(61, 291) - .5 * (X(48, 278) + X(33, 263)) * .8;
  return {
    F, s, yaw, pitch, wl, gap, corner, wide,
    oval: OVAL.map(p => P(...p)), chin: F[152][1], top: F[10][1],
    eyeIn: P(133, 362), eyeOut: P(33, 263), lidUp: P(159, 386), lidLo: P(145, 374), lidUpIn: P(158, 385), lidUpOut: P(161, 388),
    iris: X(468, 473),
    brow: [[107, 336], [66, 296], [105, 334], [63, 293], [70, 300]].map(p => P(...p)), browLo: [[55, 285], [65, 295], [52, 282], [53, 283], [46, 276]].map(p => P(...p)),
    noseW: X(64, 294), noseA: X(48, 278), noseTip: F[1], noseB: F[2], bridge: X(193, 417), nasion: F[168], tipW: X(45, 275),
    mouthW: X(61, 291), lipT: F[0][1], lipUi: F[13][1], lipLi: F[14][1], lipB: F[17][1], mouthY: Y(61, 291), bow: Y(37, 267)
  };
}

/* ------------------------------------------------ pikseller ------------------------------------------------ */
const HALF = 64;
/** Çalışma karesini Lab düzlemlerine açar; fotoğrafın dışında kalan yerler geçersiz sayılır. */
function planes({ norm, mask, valid }) {
  const n = NW * NH, px = ctx2(norm).getImageData(0, 0, NW, NH).data, L = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n), ok = new Uint8Array(n), who = new Float32Array(n).fill(1);
  const v = ctx2(valid).getImageData(0, 0, NW, NH).data, m = mask && ctx2(mask).getImageData(0, 0, NW, NH).data;
  for (let i = 0; i < n; i++) {
    const c = rgb2lab(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]); L[i] = c[0]; A[i] = c[1]; B[i] = c[2];
    ok[i] = v[i * 4 + 3] > 250 ? 1 : 0; if (m) who[i] = m[i * 4 + 3] / 255;
  }
  if (m) {                                                // bazı tarayıcılar maskeyi saydamlık yerine kırmızı kanalda verir
    let lo = 1; for (let i = 0; i < n; i += 5) lo = Math.min(lo, who[i]); if (lo > .98) for (let i = 0; i < n; i++) who[i] = m[i * 4] / 255;
  }
  let on = 0; for (let y = -30; y < 50; y += 5) for (let x = -30; x <= 30; x += 5) if (who[(NY + y) * NW + NX + x] > .5) on++;
  if (!m || on < 104) {                                   // maske yok ya da bozuk: üst köşelerin rengine benzeyen yer arka plandır
    const corner = x0 => { const o = []; for (let y = 4; y < 90; y += 3) for (let x = 0; x < 45; x += 3) { const i = (y * NW) + x0 + x; if (ok[i]) o.push([L[i], A[i], B[i]]); } return o.length > 20 ? med3(o) : null; }, back = [corner(3), corner(NW - 48)].filter(Boolean);
    for (let i = 0; i < n; i++) { const dx = (i % NW - NX) / (HALF * 1.75), dy = ((i / NW | 0) - NY) / (HALF * 2.1); who[i] = dy < 1 && dx * dx + (dy < 0 ? dy * dy : 0) > 1 || back.some(c => dist(c, [L[i], A[i], B[i]]) < 11) ? 0 : 1; }
  }
  const at = (x, y) => { x = Math.round(x); y = Math.round(y); return x < 0 || y < 0 || x >= NW || y >= NH ? -1 : y * NW + x; };
  const lab = i => [L[i], A[i], B[i]];
  const disc = (x, y, r) => { const o = []; for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (j * j + k * k <= r * r + .5) { const i = at(x + k, y + j); if (i >= 0 && ok[i]) o.push(lab(i)); } return o; };
  const poly = ids => {                                   // çokgenin içindeki pikseller
    const o = [], x0 = Math.floor(Math.min(...ids.map(p => p[0]))), x1 = Math.ceil(Math.max(...ids.map(p => p[0]))), y0 = Math.floor(Math.min(...ids.map(p => p[1]))), y1 = Math.ceil(Math.max(...ids.map(p => p[1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = at(x, y); if (i >= 0 && ok[i] && inside(ids, x, y)) o.push(i); }
    return o;
  };
  return { L, A, B, ok, who, at, lab, disc, poly };
}
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const dist = (p, q) => Math.hypot((p[0] - q[0]) * .55, (p[1] - q[1]) * 1.5, (p[2] - q[2]) * .9);

/** Ten rengi: yanak, alın ve burun kenarından. raw: fotoğraftaki hali, skin: ışığa göre düzeltilmişi. */
function readSkin(R, p, geo) {
  const spots = [50, 280, 205, 425, 101, 330, 117, 346, 36, 266, 187, 411, 151, 108, 337, 69, 299, 9].map(i => R.disc(p[i][0], p[i][1], 4)).filter(d => d.length > 20);
  if (!spots.length) return { raw: [65, 14, 18], skin: [68, 14, 18], grey: false, cast: [0, 0], black: 0 };
  const mids = spots.map(d => med3(d)), m = med3(mids), keep = spots.filter((_, i) => dist(mids[i], m) < 16), use = keep.length > 3 ? keep : spots, um = use.map(d => med3(d));
  const raw = [pick(um.map(s => s[0]), .62), pick(um.map(s => s[1])), pick(um.map(s => s[2]))], grey = pick(um.map(s => chr(s))) < 5;
  // Aydınlık yüz pikselleri: çizimin kendi gölgesi var, taban renk gölgede kalmış yanaktan okunmamalı
  const all = use.flat(), bright = pick(all.map(c => c[0]), .86), lit = all.filter(c => Math.abs(c[0] - bright) < 5), base = [mix(raw[0], bright, .85), ...(lit.length > 20 ? med3(lit) : raw).slice(1)];
  // Işık ölçüsü: göz akı ve görünen dişler; bunlar tenden parlak değilse güvenilmez, karenin beyazına bakılır
  const white = [];
  for (const [ring, iris] of [[[33, 160, 158, 133, 153, 144], 468], [[263, 387, 385, 362, 380, 373], 473]]) {
    const r = Math.hypot(p[iris + 1][0] - p[iris][0], p[iris + 1][1] - p[iris][1]) * 1.15;
    for (const i of R.poly(ring.map(k => p[k]))) if (Math.hypot(i % NW - p[iris][0], (i / NW | 0) - p[iris][1]) > r) white.push(R.lab(i));
  }
  const teeth = geo.gap > .35 ? R.poly([78, 81, 13, 311, 308, 402, 14, 178].map(k => p[k])).map(R.lab) : [];
  const frame = []; for (let i = 0; i < R.L.length; i += 7) if (R.ok[i]) frame.push(R.L[i]);
  const spec = pick(R.poly(FACE.map(i => p[i])).map(i => R.L[i]), .985);
  const eyeL = white.length > 20 ? pick(white.map(w => w[0]), .8) : 0, toothL = teeth.length > 30 ? pick(teeth.map(w => w[0]), .85) : 0, wl = Math.max(eyeL, toothL), src = eyeL >= toothL ? white : teeth;
  const sure = clamp((wl - base[0] * .9) / (base[0] * .16 + 1), 0, 1), dim = clamp((92 - spec) / 26, 0, 1), black = pick(frame, .02);
  const gain = mix(1 + dim * clamp((74 - base[0]) / 74, 0, .34), clamp(84 / Math.max(wl, 1), 1, 1.36), sure);
  const tint = src.filter(w => w[0] >= wl - 6), t = tint.length > 6 ? med3(tint) : [0, 5, 6], cast = grey || chr(t) > chr(raw) * .75 ? [0, 0] : [clamp((t[1] - 5) * .5, -5, 4), clamp((t[2] - 8) * .5, -8, 5)];
  return { raw, spec, skin: [Math.min(base[0] * gain, Math.max(base[0], 82)), base[1] - cast[0], base[2] - cast[1]], gain, grey, cast, black };
}

const RING = [234, 127, 162, 21, 54, 103, 67, 109, 10, 338, 297, 332, 284, 251, 389, 356, 454];
const FACE = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];

/** Saç: kişi maskesi − ten; tepeden başlayıp taşarak bağlı bölgeyi bulur, dış siluet ve saç çizgisini ölçer. */
function readHair(R, p, skin) {
  const cx = (p[127][0] + p[356][0]) / 2, cy = NY + 2, oval = FACE.map(i => p[i]), chinY = p[152][1];
  const person = i => i >= 0 && R.ok[i] && R.who[i] > .5;
  const seeds = [], tops = []; let bare = 0;
  RING.forEach((id, n) => {
    const top = n > 4 && n < 12;
    for (let k = 1.05; k < 1.42; k += .04) {
      const i = R.at(cx + (p[id][0] - cx) * k, cy + (p[id][1] - cy) * k); if (!person(i)) continue;
      const c = R.lab(i), far = dist(c, skin) > 13; if (far) seeds.push(c); if (top) { tops.push(far ? 1 : 0); if (!far) bare++; }
    }
  });
  const cover = tops.length ? 1 - bare / tops.length : 0;           // tepenin ne kadarı saçlı
  if (seeds.length < 12) return { cover, none: true };
  let H = med3(seeds);
  const near = seeds.filter(s => dist(s, H) < 26); if (near.length > 10) H = med3(near);
  const spread = clamp(pick(near.map(s => Math.abs(s[0] - H[0])), .7), 7, 20);
  const like = c => Math.hypot((c[0] - H[0]) / (spread * 1.5), (c[1] - H[1]) / 9, (c[2] - H[2]) / 11), skinLike = c => Math.hypot((c[0] - skin[0]) / 15, (c[1] - skin[1]) / 7, (c[2] - skin[2]) / 9);
  // Aday pikseller: kişi maskesinde, tene değil saça yakın; göz-ağız bölgesi baştan elenir
  const n = NW * NH, cand = new Uint8Array(n), hair = new Uint8Array(n), stack = [], x127 = p[127][0], x356 = p[356][0], browY = Math.min(p[105][1], p[334][1]);
  for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) {
    const i = y * NW + x; if (!person(i)) continue;
    const c = R.lab(i), h = like(c), s = skinLike(c), inn = inside(oval, x, y);
    if (inn && y > browY - 3 && x > x127 + 7 && x < x356 - 7) continue;
    let bias = 0; if (!inn && y < cy - 8) bias = -1.1; else if (inn) bias = .25;
    if (y > chinY) { if (h > 1.7) continue; bias += .5; }
    if (h + bias < s && h < 4.2) cand[i] = 1;
  }
  for (const id of RING.slice(2, 15)) for (let k = 1.04; k < 1.4; k += .03) { const i = R.at(cx + (p[id][0] - cx) * k, cy + (p[id][1] - cy) * k); if (i >= 0 && cand[i] && !hair[i]) { hair[i] = 1; stack.push(i); } }
  while (stack.length) { const i = stack.pop(), x = i % NW; for (const j of [x ? i - 1 : -1, x < NW - 1 ? i + 1 : -1, i - NW, i + NW]) if (j >= 0 && j < n && cand[j] && !hair[j]) { hair[j] = 1; stack.push(j); } }
  let px = []; for (let i = 0; i < n; i += 3) if (hair[i]) px.push(R.lab(i));
  if (px.length < 40) return { cover, none: true };
  const pure = px.filter(c => dist(c, skin) > 17); if (pure.length > px.length * .25) px = pure;         // tenle karışan kenar pikselleri rengi bozmasın
  const has = (x, y) => { let c = 0; for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const i = R.at(x + k, y + j); if (i >= 0 && hair[i]) c++; } return c > 4; };
  const open = (x, y) => { const i = R.at(x, y); return i >= 0 && R.ok[i]; };

  // Dış siluet: kulak hizasından tepeye 13 ışın, yüz yarı genişliğine oranla
  const out = [];
  for (let a = 0; a < 13; a++) {
    const t = Math.PI * (1 + a / 12), dx = Math.cos(t), dy = Math.sin(t); let r = 0, end = 0;
    for (let q = 50; q < 210; q++) { const X = cx + dx * q, Y = cy + dy * q; if (!open(X, Y)) { end = q; break; } if (has(X, Y)) r = q; }
    out.push({ r: r / HALF, cut: !!end && r > end - 13, end: (end || 210) / HALF });
  }
  // Yanlardan sarkan saç: yüzün dışında, kulak hizasından omuza inen satırlar
  const sides = [-1, 1].map(s => [.15, .5, .85, 1.2, 1.55, 1.9].map(v => {
    const Y = cy + v * HALF; let o = 0, inn = 0, c = 0, lost = 0;
    for (let q = 0; q < 150; q++) { const X = cx + s * q; if (!open(X, Y)) { lost = 1; break; } if (has(X, Y)) { if (!c) inn = q; c++; o = q; } }
    return { o: o / HALF, i: inn / HALF, w: c / HALF, cut: !!lost };
  }));
  // Saç çizgisi: alında 9 sütun, kaştan yukarı ilk saç
  const line = [-.8, -.6, -.4, -.2, 0, .2, .4, .6, .8].map(v => {
    const X = cx + v * (x356 - x127) / 2; let y = browY + 2, run = 0;
    for (; y > 20; y--) { if (!open(X, y)) return null; if (has(X, y)) { if (++run > 3) return (cy - (y + 3)) / HALF; } else run = 0; if (R.who[R.at(X, y)] < .4) break; }
    return (cy - y) / HALF + .02;
  });
  // Kulak: yüzün hemen dışında ten rengi görünüyorsa saç kulağı örtmüyordur
  const ear = [[234, -1], [454, 1]].map(([id, s]) => { let c = 0, t = 0; for (let y = -4; y < 26; y += 2) for (let x = 5; x < 15; x += 2) { const i = R.at(p[id][0] + s * x, cy + y); if (i < 0 || !R.ok[i]) continue; t++; if (person(i) && !hair[i] && skinLike(R.lab(i)) < 2.6) c++; } return t ? c / t : 0; });
  const top = pick(px.map(c => c[0]), .9), low = pick(px.map(c => c[0]), .15), col = med3(px, H[0] < 50 ? .48 : .55);
  return { cover, H: col, light: top, dark: low, out, sides, ear, line, hair, cx, cy };
}

/** Çerçeve izi: göz altında ve burun köprüsünde ince, tenden keskin ayrılan çizgi arar. */
function readGlasses(R, p, skin) {
  const eye = [[33, 133, 145, 159, 117, 105], [263, 362, 374, 386, 346, 334]].map(([o, i, lo, up, ck, br]) => ({ o: p[o], i: p[i], lo: p[lo], up: p[up], ck: p[ck], br: p[br], c: [(p[o][0] + p[i][0]) / 2, (p[o][1] + p[i][1]) / 2], w: Math.abs(p[o][0] - p[i][0]) }));
  const ridge = (x, y, dx, dy) => {                    // çizgiye dik yönde: merkez, iki yanından ne kadar farklı
    const g = k => { const i = R.at(x + dx * k, y + dy * k); return i >= 0 ? R.lab(i) : null; }, c = g(0), a = g(-4), b = g(4);
    if (!a || !b || !c) return { s: 0 }; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    return { s: Math.min(dist(c, a), dist(c, b), dist(c, m) * 1.1), c, d: c[0] - m[0] };
  };
  const cols = [], hits = []; let n = 0;
  for (const e of eye) for (let t = -.1; t <= 1.1; t += .1) {
    const x = mix(e.o[0], e.i[0], t), y0 = e.lo[1] + e.w * .14, y1 = e.lo[1] + e.w * .72; let best = { s: 0 }, by = 0;
    for (let y = y0; y <= y1; y++) { const r = ridge(x, y, 0, 1); if (r.s > best.s) { best = r; by = y; } }
    n++; if (best.s > 8) { hits.push({ e, y: (by - e.c[1]) / e.w, s: best.s, t }); cols.push(best); }
  }
  const my = hits.length ? pick(hits.map(h => h.y)) : 0, flat = hits.filter(h => Math.abs(h.y - my) < .14).length / n;
  let br = 0, bn = 0; const bc = [];
  for (let t = .3; t <= .7; t += .1) { const x = mix(p[133][0], p[362][0], t), y = mix(p[133][1], p[362][1], t); let b = { s: 0 }; for (let k = -14; k <= 7; k++) { const r = ridge(x, y + k, 0, 1); if (r.s > b.s) b = r; } bn++; if (b.s > 8) { br++; bc.push(b); } }
  // Koyu cam: göz çukurunun tamamı tekdüze koyu
  const shade = (k, d) => eye.every(e => pick(R.disc(e.c[0], e.c[1] + e.w * k, Math.round(e.w * .2)).map(c => c[0]), .75) < skin[0] - d);
  const score = flat * .65 + br / bn * .35, sun = score > .55 ? shade(0, 20) && shade(.12, 20) : shade(0, 27) && shade(.3, 27);
  // Çerçeve ince olduğundan pikseli tenle karışır: en belirgin üçte biri al, tenden biraz daha uzaklaştır
  const f = [...cols, ...bc].sort((a, b) => b.s - a.s), c = f.length ? med3(f.slice(0, Math.max(3, Math.ceil(f.length / 3))).map(q => q.c)) : [30, 5, 5];
  const end = pick(hits.filter(h => h.t < .1 || h.t > .9).map(h => h.y)), mid = pick(hits.filter(h => h.t > .3 && h.t < .7).map(h => h.y));
  return { score, sun, y: my, round: end && mid ? mid - end : 0, col: c.map((v, i) => v + (v - skin[i]) * [.15, .3, .6][i]) };
}

/** Sakal-bıyık: bölgelerin üst yanağa göre koyuluğu ve saça yakınlığı. */
function readBeard(R, p, skin, hair) {
  const ref = med3([50, 280, 101, 330].flatMap(i => R.disc(p[i][0], p[i][1], 4))), mid = (a, b, t = .5) => [mix(p[a][0], p[b][0], t), mix(p[a][1], p[b][1], t)];
  const drop = pts => { const d = pts.map(q => med3(R.disc(q[0], q[1], 3))).filter(c => c[0]); if (!d.length) return { d: 0, c: ref }; const c = med3(d); return { d: ref[0] - c[0], a: ref[1] - c[1], c }; };
  return {
    ref, mus: drop([mid(2, 0, .55), mid(98, 40, .6), mid(327, 270, .6), mid(165, 40, .4), mid(391, 270, .4)]),
    soul: drop([mid(17, 200, .3), mid(17, 200, .45)]), chin: drop([p[199], p[175], mid(200, 199), p[208], p[428]]),
    jaw: drop([p[135], p[364], p[214], p[434], p[138], p[367], p[192], p[416]].map(q => [q[0], q[1]])), cheek: drop([p[187], p[411], p[205], p[425]])
  };
}

/* ------------------------------------------------ ölçüm → karikatür ------------------------------------------------ */
// Ortalama yüz (43 farklı örnekten): sapmalar bunun üstüne EX katı abartılır
const AVG = { chin: 7.7, eye: -2.55, browX: 1.57, browOut: 6, browY: -4.8, browA: .56, arch: .54, mouth: 3.55, nose: 1.82, nW: 2.22, tip: .71, br: .91, eyX: 3.43, eyW: 1.43, eyR: .302, tilt: .066, mw: 2.72, up: .57, lo: .88, oval: [[6.96, -4.88], [7.43, -2.15], [7.39, -.74], [7.32, .68], [7.09, 2.18], [6.63, 3.75], [5.97, 4.99], [5.19, 5.89], [4.22, 6.7], [3.4, 7.28], [2.53, 7.78], [1.5, 8.14]] };
const OV = [4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], EX = 1.45, U = 11.5, EY = -4;

const hueOf = c => Math.atan2(c[2], c[1]) * 57.3, chr = c => Math.hypot(c[1], c[2]);
const polar = (L, c, h) => [L, c * Math.cos(h / 57.3), c * Math.sin(h / 57.3)];
/** Ten rengi gerçek ten aralığında tutulur; açıklık-koyuluk asla değiştirilmez, yalnızca renk canlılığı oyuna uyar. */
function skinColour(s) { const L = clamp(s.skin[0] + clamp(chr(s.raw) - 38, 0, 16) * .55, 22, 87); const usual = L > 60 ? mix(31, 19, (L - 60) / 27) : mix(20, 31, (L - 22) / 38);                 // bu açıklıkta bir tenin olağan canlılığı
  return s.grey ? polar(L, usual, 54) : polar(L, clamp(mix(usual, chr(s.skin), .3), 17, 33), clamp(mix(53, hueOf(s.skin), .7), 45, 61)); }

function eyeColour(R, p, skinL, cast, haze, clear) {
  const px = [];
  for (const c of [468, 473]) { const r = Math.hypot(p[c + 1][0] - p[c][0], p[c + 1][1] - p[c][1]); for (let a = 0; a < 40; a++) { const t = a / 40 * 6.283, i = R.at(p[c][0] + Math.cos(t) * r * .62, p[c][1] + Math.sin(t) * r * .5 + r * .15); if (i >= 0 && R.ok[i]) px.push(R.lab(i)); } }
  if (px.length < 20) return '#6a3f22';
  const c = med3(px, .6); c[1] -= cast[0] * 1.2; c[2] -= cast[1] * 1.4 - 1 - haze; const warm = c[2] - Math.max(0, c[1]) * .2, lightish = c[0] > skinL * .52 && c[0] > 30;
  if (!clear) return c[0] > skinL * .55 ? '#6f4322' : '#4a2a1c';
  if (lightish && c[2] < 1) return '#3f86c0'; if (lightish && c[1] < 1 && c[2] < 14) return '#3f9a72'; if (lightish && c[1] < 5) return '#7a8a3c';
  return c[0] > 34 && warm > 8 ? '#96601f' : c[0] > 22 ? '#6f4322' : '#4a2a1c';
}
function hairColour(h, sk, len) {
  const [L0, a0, b0] = h.H, a = a0 - sk.cast[0] * .4, b = b0 - sk.cast[1] * .6, bk = sk.black * .6, c = Math.hypot(a, b), white = c < 6 && L0 > 47 && h.dark - bk > 40;
  const L = (mix(L0, h.dark, white ? 0 : len < 1 ? .45 : len < 3 ? .3 : 0) + (white || len < 1 ? 0 : (h.light - L0) * .16) - bk) / (100 - bk) * 100 * (.6 + .4 * sk.gain);        // kısa saçta altından ten görünür, gerçek renk daha koyudur
  if (c < 9 || sk.grey) { if (L < 14) return '#241b28'; if (L < 23) return '#33222a'; }
  if (sk.grey) return L < 40 ? '#45291f' : L < 60 ? '#7a4d2e' : '#d2ab66';
  if (white) return lab2hex([clamp(L * 1.08, 48, 86), 2.5, -4]);                        // kır ya da beyaz
  return lab2hex(polar(clamp(L * 1.08 + 3, 27, 82), clamp(c * (L < 34 ? 1.9 : 1.5), L < 40 ? 14 : 20, 54), clamp(mix(54, hueOf([0, a, b]), clamp((c - 4) / 8, .2, 1)), 30, L > 58 ? 78 : 71)));
}

/** Kaşın ağırlığı: boyunca dikey kesitlerde tenden koyuluk toplamı. w kalınlık, c tene göre karşıtlık. */
function browRead(R, p) {
  const o = [], col = [];
  for (const [ids, lo] of [[[107, 66, 105, 63], [55, 65, 52, 53]], [[336, 296, 334, 293], [285, 295, 282, 283]]]) ids.forEach((id, n) => {
    const x = (p[id][0] + p[lo[n]][0]) / 2, run = [];
    for (let y = p[id][1] - 5; y <= p[lo[n]][1] + 3; y++) { const d = [-1, 0, 1].map(k => R.at(x + k, y)).filter(i => i >= 0 && R.ok[i]); if (d.length) run.push(med3(d.map(R.lab))); }
    if (run.length < 6) return; const ref = pick(run.map(c => c[0]), .92), dark = Math.min(...run.map(c => c[0]));
    o.push([run.reduce((s, c) => s + Math.max(0, ref - c[0] - 3), 0) / Math.max(25, ref), (ref - dark) / Math.max(25, ref)]); col.push(...run.filter(c => c[0] < mix(dark, ref, .3)));
  });
  if (!o.length) return { w: 1.4, c: .3, col: [30, 8, 10] };
  const s = o.map(q => q[0]).sort((a, b) => a - b), k = o.map(q => q[1]).sort((a, b) => a - b);          // saç/gözlük karışan kesitleri at
  return { w: avg(s.slice(1, -1)), c: avg(k.slice(1, -1)), col: med3(col) };
}

/** Saç ölçümünü çizim diline (yüz yarı genişliği birimi) çevirir. */
function hairShape(h, geo, rough) {
  const YS = [.15, .5, .85, 1.2, 1.55, 1.9], side = h.sides.map(s => {
    const o = []; for (let k = 0; k < 6; k++) { const q = s[k]; if (q.w < (k < 3 ? .23 : .15) || q.o < (k < 3 ? 1.13 : .95) || q.i > 1.45) break; o.push([YS[k], clamp(q.o, 1.05, 1.62), clamp(q.i, .78, 1)]); }
    const c = s[o.length]; if (o.length > 2 && c && c.cut && s[o.length - 1].w > .3) while (o.length < 5) o.push([YS[o.length], o[o.length - 1][1], o[o.length - 1][2]]);
    return o;
  });
  // Kameraya dönük yan belirler: kulağın arkasındaki karanlık zemin ya da koyu ceket saç sayılmaz
  const n = side.map(s => s.length), vis = geo.wl > .5 ? 0 : 1, sure = Math.abs(geo.yaw) > .1;
  if (h.ear[vis] > .45 && (Math.max(...n) < 3 || h.dark < 12)) side[0] = side[1] = []; else if (sure && Math.abs(n[0] - n[1]) > 1) side[1 - vis] = side[vis].map(q => [...q]); else if (n[0] !== n[1] && Math.min(...n) === 0) { const a = n[0] ? 0 : 1; side[a] = []; }
  // önden çekimde yalnız bir yanda uzun görünen, ince saç çoğu kez arka plandır
  if (!sure && Math.abs(side[0].length - side[1].length) > 1) { const a = side[0].length > side[1].length ? 0 : 1, w = avg(h.sides[a].slice(1, side[a].length).map(q => q.w)); if (w < .42) side[a].length = side[1 - a].length; }
  if (Math.max(side[0].length, side[1].length) < 3) { const thin = Math.min(h.sides[0][0].w, h.sides[1][0].w) < .36 && Math.abs(geo.yaw) < .3, k = thin ? 0 : Math.min(side[0].length, side[1].length); side[0].length = side[1].length = k; }
  const len = Math.max(side[0].length, side[1].length), long = len > 2;
  const base = i => mix(1.05, 1.54, Math.sin(i / 12 * Math.PI) ** 1.3), roof = i => mix(len ? 1.56 : 1.13, 1.8, Math.sin(i / 12 * Math.PI) ** (len ? 1 : .8));
  let r = h.out.map((o, i) => o.r < .6 ? null : o.cut ? Math.max(o.r, base(i) + .03) : o.r);
  if (r.filter(v => v != null).length < 5) return null;
  r = r.map((v, i) => v ?? base(i)); const turn = clamp(Math.abs(geo.yaw) * 1.3, .3, .8);
  r = r.map((v, i) => mix(v, (v + r[12 - i]) / 2, turn));
  for (let k = 0; k < 2; k++) r = r.map((v, i) => .25 * r[Math.max(0, i - 1)] + .5 * v + .25 * r[Math.min(12, i + 1)]);
  r = r.map((v, i) => r2(clamp(v, mix(1.04, 1.36, Math.sin(i / 12 * Math.PI)), roof(i))));
  let line = h.line.map(v => v == null ? null : clamp(v, .3, 1.32)); const mid = line.filter(v => v != null); if (!mid.length) return null;
  line = line.map((v, i) => v ?? line[8 - i] ?? avg(mid)); line = line.map((v, i) => mix(v, (v + line[8 - i]) / 2, turn * .6)); line = line.map((v, i) => .2 * line[Math.max(0, i - 1)] + .6 * v + .2 * line[Math.min(8, i + 1)]);
  line = line.map((v, i) => { const x = Math.abs(i - 4) / 4.6, top = Math.max(...line); return Math.min(v, top * Math.sqrt(1 - x * x * .92) + .05); });      // alın kemeri: köşe yapmasın
  for (let i = 3; i < 10; i++) { const t = i / 12 * Math.PI, x = -Math.cos(t) * r[i], q = clamp(4 + x / .2, 0, 8), l = mix(line[Math.floor(q)], line[Math.ceil(q)], q % 1); r[i] = r2(Math.max(r[i], (l + .17) / Math.sin(t))); }       // tepede saç kalınlığı kalsın
  const fin = side.map((s, k) => {
    if (!s.length) return [[.12, 1.03, .9]]; const e = s[s.length - 1];
    return s.length > 2 ? s.filter((_, i) => i !== 1 || s.length < 4) : [...s.slice(0, -1), [e[0], mix(e[1], 1, .06), e[2]], [e[0] + .16, mix(e[1], 1, .3), .9], [e[0] + .32, mix(e[1], 1, .8), .95]];
  }).map(s => s.map(q => q.map(r2)));
  const top = Math.max(...line), wide = line.indexOf(top), skew = avg(line.slice(0, 4)) - avg(line.slice(5)), bangs = avg(line.slice(3, 6)) < .62;
  const along = long || Math.abs(skew) > .1 || bangs, part = Math.abs(skew) < .05 && !bangs ? (long ? .02 : 0) : clamp((wide - 4) * .16, -.5, .5);
  return { out: r, line: line.map(r2), side: fin, part: r2(part), flow: along ? 'along' : 'back', tex: rough > .62 ? 'curly' : long ? (rough > .4 ? 'wavy' : 'sleek') : along ? 'sleek' : 'short', len };
}
/** Tellerin düzensizliği (0 düz … 1 kıvırcık): yerel yön tutarlılığından */
function curl(R, h) {
  const v = []; for (let y = 24; y < NH - 24; y += 9) for (let x = 24; x < NW - 24; x += 9) {
    let n = 0, xx = 0, yy = 0, xy = 0; for (let j = -5; j <= 5; j++) for (let k = -5; k <= 5; k++) { const i = (y + j) * NW + x + k; if (!h.hair[i] || !h.hair[i + 1] || !h.hair[i - 1] || !h.hair[i + NW] || !h.hair[i - NW]) continue; const gx = R.L[i + 1] - R.L[i - 1], gy = R.L[i + NW] - R.L[i - NW]; xx += gx * gx; yy += gy * gy; xy += gx * gy; n++; }
    if (n > 90 && xx + yy > 60) v.push(1 - Math.hypot(xx - yy, 2 * xy) / (xx + yy));
  }
  return v.length > 8 ? avg(v) : .45;
}

/** Ham algılamadan oyunun yüz verisini üretir. Yaş, cinsiyet, köken tahmini yoktur: yalnızca görünen çizgiler. */
export function measure(raw) {
  const p = raw.pts, g = geometry(p), R = planes(raw), sk = readSkin(R, p, g), h = readHair(R, p, sk.raw), gl = readGlasses(R, p, sk.raw), bd = readBeard(R, p, sk.raw), br = browRead(R, p);
  const A = AVG, pit = (g.pitch * 57.3 - 4) / 100, z = (v, m, k = EX) => m + (v - m) * k, skin = lab2hex(skinColour(sk)), S = lab => lab2hex(lab);
  const smile = clamp((g.corner - .12) / .6, 0, 1), chin = clamp(g.chin - .88 * g.gap + 2.9 * pit, 6.7, 8.9), eye = clamp((g.eyeIn[1] + g.eyeOut[1]) / 2, -2.85, -2.3);
  const cx = z(chin, A.chin, 1.5), v = (110 - EY) / (cx - A.eye), Y = y => EY + (y - A.eye) * v, thin = clamp((v / 11.12) ** .55, .9, 1.1);
  // Yüz hattı: elmacık, çene köşesi ve çene ucu ortalamadan sapması kadar abartılır
  const oval = OV.map((n, i) => { const [ax, ay] = A.oval[i], q = g.oval[n], t = clamp((ay + 1) / 9, 0, 1), k = i < 4 ? 1.5 : mix(1.8, 2.5, t); const low = i > 9 ? [105.5, 109][i - 10] : -60; return [r2(clamp((ax + (q[0] + 1.25 * pit - ax) * k) * U * thin, i < 9 ? 40 : [24, 15][i - 10] || 30, 101)), r2(clamp( Y(ay + (cx - A.chin) * t + (q[1] - g.gap * .88 * t - ay - (chin - A.chin) * t) * .8), low, 109.5))]; });
  const noseY = Y(z(g.noseB[1], A.nose, 1.3)), mouthY = clamp(Y(z(g.lipUi + (smile * .12), A.mouth, 1.3)) + 3, noseY + 19, 86);
  const ew = Math.abs(g.eyeOut[0] - g.eyeIn[0]) / 2, shy = gl.sun ? .2 : gl.score > .5 ? .7 : 1, er = (g.lidLo[1] - g.lidUp[1]) / (2 * ew), open = (er * (1 + .12 * smile) / A.eyR - 1) * shy, tilt = (g.eyeIn[1] - g.eyeOut[1]) / (2 * ew);
  const lashC = med3([159, 158, 160, 386, 385, 387].flatMap(i => R.disc(p[i][0], p[i][1] - .5, 1)), .3), lash = gl.sun ? .1 : clamp((sk.raw[0] - lashC[0] - 38) / 16, 0, 1);
  const eyeF = { x: r2(clamp(37 + (z((g.eyeIn[0] + g.eyeOut[0]) / 2, A.eyX, 1.8) - A.eyX) * U, 32.5, 41)), w: r2(clamp(26 * (1 + (ew / A.eyW - 1) * 1.6), 22, 30)), h: r2(clamp(20.5 * (1 + open * 1.1), 15, 26)), tilt: r2(clamp(.03 + (tilt - A.tilt) * 1.5 * shy, -.12, .2)), lid: r2(clamp(.2 - open * .9, .02, .42)), iris: gl.sun || sk.grey ? '#5a3a26' : eyeColour(R, p, sk.raw[0], sk.cast, Math.max(0, 13 - sk.raw[2]), sk.black < 14 && sk.spec > 68), lash: r2(lash), r: 14.4 };
  // Kaş: yeri, eğimi, kavisi noktadan; kalınlığı ve rengi pikselden
  const bA = g.brow[0][1] - g.brow[4][1], by = avg([g.brow[1][1], g.brow[2][1], g.brow[3][1]]), shape = h.none ? null : hairShape(h, g, curl(R, h)), hc = h.none || h.cover < .12 ? null : hairColour(h, sk, shape ? shape.len : 0);
  // Belirgin kaş koyu, silik kaş yumuşak ve açık kalır; rengi ılık kahve ya da kır
  const browL = skinColour(sk)[0] * (1 - clamp(.4 + br.c * .95, .42, .84)), ash = chr(br.col) < 5 && !sk.grey && browL > 30, browC = ash ? [browL + 6, 3, -3] : [browL, 9, clamp(browL * .42, 4, 17)], brow = { x: r2(clamp(z(g.brow[0][0], A.browX, 1.5) * 8.2, 8, 19)), y: r2(clamp(-35 + (by - A.browY - (eye - A.eye)) * U * 1.25, -48, -28)), len: r2(clamp(48 * (g.brow[4][0] - g.brow[0][0]) / 4.43, 42, 54)), th: r2(gl.sun ? 11 : clamp(5.8 + br.w * 2.6, 6.5, 18)), ang: r2(clamp(.09 + (-bA - A.browA) * .32, -.12, .24)), arch: r2(clamp(.7 + ((g.brow[0][1] + g.brow[4][1]) / 2 - g.brow[2][1] - A.arch) * 4.5, .1, 1.6)), color: S(browC) };
  const nose = { w: r2(clamp(24 * (1 + (g.noseW / A.nW - 1) * 2), 17, 33)), y: r2(clamp(noseY, 31, 50)), tip: r2(clamp(1.05 + (g.tipW / A.tip - 1) * .9 + (-g.noseTip[2] - 7.8) * .5, .65, 1.7)), br: r2(clamp(8.4 * (1 + (g.bridge / A.br - 1) * 1.2), 6.5, 11)) };
  // Dudak: gülümseme ve açık ağız etkisi geri alınır
  const lipPx = R.poly([61, 40, 37, 0, 267, 270, 291, 269, 13, 39].map(i => p[i])).concat(R.poly([61, 91, 84, 17, 314, 321, 291, 402, 14, 178].map(i => p[i]))).map(R.lab), lip = lipPx.length > 12 ? med3(lipPx) : sk.raw, red = lip[1] - sk.raw[1];
  const paint = !sk.grey && red > 13 && chr(lip) > 30, lipC = S(sk.grey ? polar(sk.skin[0] * .72, 30, 28) : paint ? [clamp(lip[0], 28, 60), clamp(lip[1] * 1.25, 34, 66), clamp(lip[2], 4, 34)] : (c => [c[0] - 13 - (sk.skin[0] < 45 ? -4 : 0), c[1] + 13 + clamp(red, 0, 8), c[2] - 3])(skinColour(sk)));
  const mouth = { y: r2(mouthY), w: r2(clamp(30.5 * (1 + (g.mouthW * (1 - .13 * smile) / A.mw - 1) * 1.4), 23, 40)), up: r2(clamp(5.6 * (1 + (g.lipUi - g.lipT + .1 * smile - A.up) / A.up * 1.35), 2.5, 12)), lo: r2(clamp(8.6 * (1 + (g.lipB - g.lipLi - A.lo) / A.lo * 1.35), 4, 15)), color: lipC, paint };
  // Sakal-bıyık
  const M = bd.mus.d - Math.max(0, bd.cheek.d) * .5, C = Math.min(bd.soul.d, bd.chin.d), J = bd.jaw.d, dark = Math.max(M, C); let type = 'none';
  const hairyTone = c => c && (c[1] < sk.raw[1] - 2.5 || chr(c) < chr(sk.raw) * .82);
  if (M > 20 && hairyTone(bd.mus.c) && !paint) type = C > 10 ? (J > 17 && bd.cheek.d > 4 ? 'beard' : 'goatee') : 'moustache'; else if (M > 14 && C > 12 && J > 9 && hairyTone(bd.chin.c) && !paint) type = 'stubble';
  const bc = type === 'none' ? null : bd.mus.c, beard = { type, color: bc ? S([clamp(bc[0] * .8, 14, 70), clamp(bc[1] * .6, 1, 12), clamp(bc[2] * .6, -3, 18)]) : brow.color };
  // Saç
  const bald = h.none || (h.cover < .2 && !(shape && shape.len > 2)), covered = !bald && shape;
  const hair = { style: covered ? 'photo' : h.none ? 'bald' : 'fringe', color: hc || (h.H ? hairColour(h, sk, 0) : '#5d3d2c') }; const hairLen = shape ? shape.len : 0; if (covered) { delete shape.len; hair.photo = shape; }
  // Gözlük
  const has = gl.sun || gl.score > .5, gc = gl.col, glasses = { type: !has ? 'none' : gl.round > .2 && !gl.sun ? 'round' : 'square', color: S([clamp(gc[0], 14, 62), clamp(gc[1] * 1.25, -45, 66), clamp(gc[2], -45, 45)]), w: 32, h: r2(clamp(16 + gl.y * 15, 20, 26)) }; if (gl.sun) { glasses.tint = '#2b1240'; glasses.color = '#2b2233'; }
  const line = { n: r2(clamp((bd.cheek.d - 3) / 14 - smile * .3, 0, .6)), f: 0, e: 0 };
  const ears = hair.photo && hair.photo.side.every(s => s.length > 1) ? 0 : 1;
  const face = { v: 2, look: 'port', skin, w: 1, oval, eyeY: EY, eye: eyeF, brow, nose, mouth, ear: { s: 1.05, show: ears }, blush: sk.skin[0] < 45 ? .5 : .85, line, hair, beard, glasses, ring: null };
  return portrait(face, raw, { g, R, sk, h, gl, paint, side: covered ? hair.photo.side : null, out: covered ? hair.photo.out : null, len: hairLen });
}
/** Karikatür verisine fotoğrafın kendi biçimini (p) ekler; izleme başarısız olursa yüz eski çizimle kalır. */
function portrait(face, raw, { g, R, sk, h, gl, paint, side, out, len }) {
  let t; try { t = trace(raw, { F: g.F, wl: g.wl, yaw: g.yaw, gap: g.gap, R, sk, h, sun: gl.sun, paint, side, out, len, lab: rgb2lab }); } catch { face.look = 'toon'; return face; }
  // uzun saçın rengi kütlenin içinden okunur; kısa saçta alttan ten göründüğü için ilk okuma daha doğrudur
  const { p, type, glass } = t; face.p = p; face.hairSil = 1; face.hair.own = face.hair.style; if (p.h && p.h.col && len > 0) face.hair.color = hairColour({ ...h, ...p.h.col }, sk, len); if (p.h) delete p.h.col; face.brow.th0 = face.brow.th;
  if (glass) {
    const r = p.gl.r, y = a => r[a] * Math.sin(a / 16 * Math.PI), x = a => r[a] * Math.cos(a / 16 * Math.PI), cat = y(28) < y(24) - 1.5 && x(28) > 19, rnd = Math.max(...r) / Math.min(...r) < 1.28; face.glasses.type = face.glasses.own = cat ? 'cat' : rnd ? 'round' : 'square';
    if (!gl.sun && p.glCol) { const [T, A, B] = p.glCol, L = 116 * (2 ** T) ** (1 / 3) - 16, q = clamp(chr([0, A, B]) * 1.35, 0, 66), hu = hueOf([0, A, B]); face.glasses.color = lab2hex(polar(clamp(L * (.7 + .3 * sk.gain), 14, 62), chr([0, A, B]) < 9 ? 5 : q, hu)); }
  } else { face.glasses.type = 'none'; delete face.glasses.tint; }
  if (p.ring) face.ring = '#ffc928'; delete p.ring; delete p.glCol; if (type !== 'none' || face.beard.type !== 'none') { if (type !== 'none' && face.beard.type === 'none') face.beard.color = lab2hex([clamp(sk.raw[0] * .34, 14, 40), 4, 7]); face.beard.type = type; }
  return face;
}

/**
 * Fotoğraf → karikatür verisi. source: EXIF yönü uygulanmış tuval ya da resim; onProgress(0..1).
 * Hata: code 'no-face' (yüz yok) ya da 'load' (model yüklenemedi).
 */
export async function analyse(source, onProgress = () => {}) {
  const raw = await detect(source, onProgress), face = measure(raw); onProgress(1); return face;
}

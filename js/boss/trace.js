// Portre: fotoğraftaki yüzün biçimini (ton bölgeleri, göz, kaş, burun, dudak, sakal, saç) çizim koordinatında sade vektöre çevirir.
// Fotoğraf pikseli saklanmaz; geriye yalnız kısa kontur dizileri kalır.
const MEAN = 'fQovfQjKfQlAdhcjfQhHfQebfQYDQ0XdfQTbfQQ0fQGXfQpYfQp9fQqXfQqdfQrQfQsFfQtDfQusfQkJdLkIJTP3WiY7UmZFSqZCP_YDYKYkTgTqVzT7RZT_QCUwOcZQXux6QCW8ImYmMMYAU2g-cgoccvp7Z7pDYPprapqBZFqOV2rWdkjGdUhGNZTMZIcKYsiPYkhHOqgjdZeoSPRQPZR1LQMSa8TJXwUzUHqkKjqSaKjgb1kGWJqdWzqfOWQqYki-WBRlVuQCTXHfMzOaUuLkMMSZKuRPckpQaRpmYpp-aoj0Whp8XbpxW8qfbNjCZcqYa_qSc6qRccumcZs2cgr5csrIc6qWZcp2ZEqoYnqlYQrIWfoIIdhifQkrYSpgX4qmcgk1ZNkIcLkeW_dLTleYYMh6OcJbP_MdRmPyXksqaYQrZpLWYzGiQ-YvMXakZMYNOJVoaka_Z-hsKEcDNvb0QWcdUKcKW7bbY9andTYiKJgDMnVZeLkFZOeHIAYiafZvX_iBPLW_Z5gTJJmTZHXnbnfQO3tyPFwNIeg_MOrWJkUoXX0DeNkkXXfcKeYXS4YBUlYFXBqAKXkFbD2wU70VSQyqfQLYfQ3DWMX9XsXxYqXtLLVCXUWIVoVeT4VVSLVnRHWIITTwRrXyfQmXYenCaMjPcUmbfQVpRzwSUfyNa91QMotZYiXCb9bpfQ1jXw1xJDlWa-qIanq2aRrVaCsMZqt0XxqYXWqSW-qJU3pcM8k8b-ZqasWNZYWYYLqdM0pqclWEYpvxfQcQdaaofQaPaeenfQzbfQw6b2wxUIsNWUjmWNuSRfjQUalpPumZbOzMZOfnSat5VFwESPqnK6niPlqqKJpNSwn9aoc3amipZUi_bihXZKUdV8TJTCSzQoTLO8UGN7XeIScxPjaBRpaiUUafWyaFYpZjZ8ZCIMdBZVjab8dbcFi1dFjycCjLZ1j8dhj9dukaZ2Xsa-YEbrYWQgWjPMVug_cjtsXdhVkI1NP3n-Y7p6ZFr2ZCuhYDmWYkrATqotT7tHT_ueUwwEZQmyx6ueW816YmyUYApqg-iAochxp7klpDmRprj3qBlbqOoqrWg8jGhMhGxHTMlYcKl0iPl8hHv2gjhHeosRRQvHR1zQMSjkTJmwUzqZqkz9qSkWjgirkGoXqdntqfwKQql8i-ofRloyQCrJHfxtOapyLkyUSZzyRPh8pQkPpml3p-j4j0n_p8nFpxnkqfjTjClEqYjhqShmqRiEumiHs2iAr5h0rIhmqWlEp2lcqol5qlmQrIoBoI2DhimOpgmoqmiAk1lTkIiVkenhdLq7eYmUh6wEJbuhMds6Pym8sqkIQrk3LWltGitiYvyJaklUYNwXVoj8a_kihs0ccDwxb0uKcdqWcKnlbbljanhNYi0XgDx5VZgVkFlSeH2gYikBZvmhiBvVW_kngT1XmTlZXni5fQvptyvbwN2Cg_ySrW08UonJ0DgTkknJfc0CYXroYBp7YFnfqA0JkFjd2wpl0VsQyqoUX9m0Xxl2XtzVVCnMWIo4VeqoVVsVVntZWI2NTws1XymCnCkUjPiMmbstwSqByNjj1Qx4tZl-XCijbpmw1x1dlWjiqIj5q2kPrVkesMk2t0mvqYnKqSniqJpppcxkk8iiZqj0WNlIWYmVqdxspqh7WEl3vxhGaokCeniqwxqYsNoMjmoTuStBjQqGlpuymZjSzMlSfnsGt5pbwEsRqnzmniu7qq0XpNrwn9j4c3j6iplMi_i-hXlWUdokTJreSzt4TLvkUGwlXe2Ocxu9aBs3aiqMafnuaFl3ZjkkZC2UdBlLjaikdbibi1hbjyiejLkrj8g_j9gykakqXsjiYEi1YWuAWjvUVu';
const MIR = 'AAABACD4AEAFAGD5AIAJAKALAMANAOAPAQARASATD6D7D8D9D-D_EAEBECEDEEEFEGEHEIEJEKELEMENEOEPEQERESETEUEVEWEXEYEZEaEbEcEdEeEfEgEhEiEjEkElEmEnEoEpEqErEsEtEuEvEwExEyEzE0E1E2E3E4E5E6E7E8E9E-E_FAFBFCFDBeFEFFFGFHFIFJFKFLFMFNFOFPFQFRFSFTFUFVFWFXFYFZFaFbFcFdFeFfFgFhFiFjFkFlFmFnFoFpFqFrFsFtFuFvFwFxFyFzF0F1F2F3F4F5F6F7CXCYF8F9F-F_GAGBGCGDGEGFGGCkGHGIGJCoGKGLGMGNGOGPCvGQGRGSGTGUGVGWGXGYGZGaGbGcGdGeGfGgGhGiDDGjDFGkDHDIGlGmGnGoGpGqGrGsGtGuGvGwGxGyGzG0G1G2G3G4G5G6G7G8G9G-G_HAHBHCHDHEHFHGHHHIHJHKHLHMHNHOHPHQHRHSHTADAHAUAVAWAXAYAZAaAbAcAdAeAfAgAhAiAjAkAlAmAnAoApAqArAsAtAuAvAwAxAyAzA0A1A2A3A4A5A6A7A8A9A-A_BABBBCBDBEBFBGBHBIBJBKBLBMBNBOBPBQBRBSBTBUBVBWBXBYBZBaBbBcBdBfBgBhBiBjBkBlBmBnBoBpBqBrBsBtBuBvBwBxByBzB0B1B2B3B4B5B6B7B8B9B-B_CACBCCCDCECFCGCHCICJCKCLCMCNCOCPCQCRCSCTCUCVCWCZCaCbCcCdCeCfCgChCiCjClCmCnCpCqCrCsCtCuCwCxCyCzC0C1C2C3C4C5C6C7C8C9C-C_DADBDCDEDGDJDKDLDMDNDODPDQDRDSDTDUDVDWDXDYDZDaDbDcDdDeDfDgDhDiDjDkDlDmDnDoDpDqDrDsDtDuDvDwDxDyDzD0D1D2D3';
const PRIOR = 'ikbs3zzB141be--rXXedZZXYVBUWPULagAXbzijfaddehwXsknttcdilLcTeYXagjM1rkyZYbcZaWbcchl-gad--hgcedVbfgahZz1lnpth12yNjUMmlgouvtoqfWctUjlAmUPmWNZTWUbxcNUZZPKL6QTOOYCCEBAQIeheg1TTYOJnaNWkjdchdaYZekZPfcmkyrynnppimiuiinpeekYhVfoghmYTcdWKbhlligfYhndZbfaaWdgAEsBZZXYVBUWPULagAXbzijfaddehwXsknttcdilLcTeYXagjM1rkyZYbcZaWbcchl-gad--hgcedVfgahZz1lnpth12yNjUMmlgouvtoqfWctUjlAmUPmWNZTWUbxcNUZZPKLTOOYCCEBAQIhegTTYOJnNWkjdchdaYZekZPfcmkrnpimiuiinpeekYhVfoghmYTcdWKbhlligfYhndZbfaaWdgAE';
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', n2 = (s, i) => B64.indexOf(s[i]) * 64 + B64.indexOf(s[i + 1]);
const NP = 468, mean = Array.from({ length: NP }, (_, i) => [n2(MEAN, i * 4) / 200 - 10, n2(MEAN, i * 4 + 2) / 200 - 10]), mir = Array.from({ length: NP }, (_, i) => n2(MIR, i * 2)), prior0 = [...PRIOR].map(c => (B64.indexOf(c) - 40) / 36);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, sm = v => (v = clamp(v, 0, 1)) * v * (3 - 2 * v), avg = a => a.reduce((s, v) => s + v, 0) / (a.length || 1), r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const pick = (a, q = .5) => { if (!a.length) return 0; const s = Float32Array.from(a).sort(); return s[clamp(Math.round((s.length - 1) * q), 0, s.length - 1)]; };

/* ------------------------------------------------ biçim: 468 nokta → çizim koordinatı ------------------------------------------------ */
const RIM = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const LOWLIP = new Set([146, 91, 181, 84, 17, 314, 405, 321, 375, 95, 88, 178, 87, 14, 317, 402, 318, 324, 77, 90, 180, 85, 16, 315, 404, 320, 307, 76]);
const EYE = [[33, 246, 161, 160, 159, 158, 157, 173, 133], [33, 7, 163, 144, 145, 153, 154, 155, 133]], EY = -4;
/** Nötr ifade + simetri + ortalama yüzden sapmayı abartma + çizgi film ölçüsü. */
function shape(F, wl, gap) {
  const N = F.slice(0, NP).map(p => [...p]), y0 = F[13][1];
  if (gap > 0) for (let i = 0; i < NP; i++) N[i][1] -= gap * (LOWLIP.has(i) ? 1 : sm((N[i][1] - y0 + .25) / (1.3 + 1.7 * gap)) * (1 - .2 * clamp(Math.abs(N[i][0]) / 7, 0, 1)));
  const lift = [61, 291].map(c => y0 + .05 - N[c][1]), smile = clamp(avg(lift) / .6, 0, 1);
  [61, 291].forEach((c, n) => { const [cx, cy] = N[c]; for (const q of N) { const e = Math.exp(-(((q[0] - cx) ** 2 + (q[1] - cy) ** 2) / 2.9)); q[1] += lift[n] * .85 * e; q[0] -= cx * .12 * smile * e; } });
  const S = mean.map((m, i) => { const j = mir[i], a = N[i], b = N[j]; if (i === j) return [0, a[1], a[2]]; const k = m[0] < 0 ? wl : 1 - wl, x = Math.abs(a[0]) * k + Math.abs(b[0]) * (1 - k); return [Math.sign(m[0]) * x, a[1] * k + b[1] * (1 - k), a[2] * k + b[2] * (1 - k)]; });
  // dış hat yavaş değişir: tek noktadaki sapma (el, bardak, saç) yüzü eğmesin
  for (let n = 0; n < 3; n++) { const d = RIM.map(i => [S[i][0] - mean[i][0], S[i][1] - mean[i][1]]), l = RIM.length; RIM.forEach((i, k) => { for (const c of [0, 1]) S[i][c] = mean[i][c] + (d[(k + l - 1) % l][c] + 2 * d[k][c] + d[(k + 1) % l][c]) / 4; }); }
  // karikatür: ortalamadan sapma ~1.4 kat, ama inanılır sınırda
  const soft = (d, l) => l * Math.tanh(d * 1.4 / l), P = S.map((s, i) => { const m = mean[i], far = Math.abs(m[0]) > 5.5 || m[1] > 5; return [m[0] + soft(s[0] - m[0], far ? 1.5 : .8), m[1] + soft(s[1] - m[1], far ? 1.6 : .9)]; });
  const ids = [...EYE[0], ...EYE[1]], ec = [-avg(ids.map(i => P[i][0])), avg(ids.map(i => P[i][1]))];
  for (const p of P) for (const s of [-1, 1]) { const dx = p[0] - s * ec[0], dy = p[1] - ec[1], e = .4 * Math.exp(-(((dx * dx + dy * dy) / 6.4) ** 2)); p[0] += dx * e; p[1] += dy * e; }
  const v = 114 / (P[152][1] - ec[1]), u = 11.1 * (v / 11.1) ** .8;
  return { D: P.map(([x, y]) => [x * u, EY + (y - ec[1]) * v]), S, smile, u, v };
}

/* ------------------------------------------------ yüz haritası ------------------------------------------------ */
const GS = 1.5, GX = -120, GY = -135, GW = 360, GH = 390, GN = GW * GH;
const px2 = (x, y) => [(x - GX) * GS, (y - GY) * GS];
/** hd kareyi doğrusal parlaklık (log2, "durak") + Lab renk düzlemlerine açar */
function layers(hd, planes) {
  const w = hd.width, h = hd.height, d = hd.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, n = w * h, T = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n), ok = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const c = planes(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); T[i] = Math.log2(Math.max(.004, ((c[0] + 16) / 116) ** 3)); A[i] = c[1]; B[i] = c[2]; ok[i] = d[i * 4 + 3] > 250 ? 1 : 0; }
  return { w, h, T, A, B, ok };
}
const samp = (H, a, x, y) => { x = clamp(x, 0, H.w - 1.01); y = clamp(y, 0, H.h - 1.01); const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * H.w + i; return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + H.w] * (1 - u) + a[k + H.w + 1] * u) * v; };
/** Yüz ağının dışı (saç, kulak, alın üstü) için düzgün devam eden ters eşleme: çizim → fotoğraf */
function outside(D, Q) {
  const n = NP; let a = 0, b = 0, c = 0, d = 0, e = 0; const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], V = [[0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < n; i++) { const r = [D[i][0], D[i][1], 1]; for (let j = 0; j < 3; j++) { for (let k = 0; k < 3; k++) M[j][k] += r[j] * r[k]; V[0][j] += r[j] * Q[i][0]; V[1][j] += r[j] * Q[i][1]; } }
  [[a, b, c], [, d, e]] = M; const f = M[2][2], det = a * (d * f - e * e) - b * (b * f - e * c) + c * (b * e - d * c);
  const solve = v => [(v[0] * (d * f - e * e) - b * (v[1] * f - e * v[2]) + c * (v[1] * e - d * v[2])) / det, (a * (v[1] * f - e * v[2]) - v[0] * (b * f - e * c) + c * (b * v[2] - v[1] * c)) / det, (a * (d * v[2] - v[1] * e) - b * (b * v[2] - v[1] * c) + v[0] * (b * e - d * c)) / det];
  const X = solve(V[0]), Y = solve(V[1]), A = (x, y) => [X[0] * x + X[1] * y + X[2], Y[0] * x + Y[1] * y + Y[2]], res = RIM.map(i => { const q = A(...D[i]); return [D[i][0], D[i][1], Q[i][0] - q[0], Q[i][1] - q[1]]; });
  return (x, y) => { let s = 0, rx = 0, ry = 0, m = 1e9; for (const r of res) { const q = (x - r[0]) ** 2 + (y - r[1]) ** 2, w = 1 / (q + 3) ** 1.6; s += w; rx += r[2] * w; ry += r[3] * w; if (q < m) m = q; } const k = Math.exp(-m / 9000) / s, q = A(x, y); return [q[0] + rx * k, q[1] + ry * k]; };
}
/** Fotoğrafı üçgen üçgen çizim koordinatına taşır */
function warp(D, Q, S, tris, H, prior) {
  const C = { T: new Float32Array(GN), A: new Float32Array(GN), B: new Float32Array(GN), W: new Float32Array(GN), P: new Float32Array(GN), R: new Float32Array(GN), X: new Float32Array(GN), Y: new Float32Array(GN) };
  // Köşe normallerinden oyunun ışığı (sol üst)
  const nr = S.map(() => [0, 0, 0]);
  for (let i = 0; i < tris.length; i += 3) { const [a, b, c] = [S[tris[i]], S[tris[i + 1]], S[tris[i + 2]]], u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]); let q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (q[2] > 0) q = q.map(v => -v); for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) nr[tris[i + k]][j] += q[j]; }
  const key = nr.map(q => { const l = Math.hypot(...q) || 1; return (-.46 * q[0] - .52 * q[1] - .72 * q[2]) / l; });
  for (let i = 0; i < tris.length; i += 3) {
    const t = [tris[i], tris[i + 1], tris[i + 2]], d = t.map(k => px2(...D[k])), s = t.map(k => Q[k]), ar = (d[1][0] - d[0][0]) * (d[2][1] - d[0][1]) - (d[2][0] - d[0][0]) * (d[1][1] - d[0][1]); if (Math.abs(ar) < .02) continue;
    const as = ((s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[2][0] - s[0][0]) * (s[1][1] - s[0][1])) / ar, vis = clamp((as * .9 - .12) / .5, 0, 1);
    const x0 = Math.max(0, Math.floor(Math.min(d[0][0], d[1][0], d[2][0]))), x1 = Math.min(GW - 1, Math.ceil(Math.max(d[0][0], d[1][0], d[2][0]))), y0 = Math.max(0, Math.floor(Math.min(d[0][1], d[1][1], d[2][1]))), y1 = Math.min(GH - 1, Math.ceil(Math.max(d[0][1], d[1][1], d[2][1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const b = ((x - d[0][0]) * (d[2][1] - d[0][1]) - (d[2][0] - d[0][0]) * (y - d[0][1])) / ar, c = ((d[1][0] - d[0][0]) * (y - d[0][1]) - (x - d[0][0]) * (d[1][1] - d[0][1])) / ar, a = 1 - b - c; if (a < -.01 || b < -.01 || c < -.01) continue;
      const j = y * GW + x, X = s[0][0] * a + s[1][0] * b + s[2][0] * c, Y = s[0][1] * a + s[1][1] * b + s[2][1] * c;
      C.X[j] = X; C.Y[j] = Y; C.T[j] = samp(H, H.T, X, Y); C.A[j] = samp(H, H.A, X, Y); C.B[j] = samp(H, H.B, X, Y); C.W[j] = H.ok[Math.round(Y) * H.w + Math.round(X)] ? Math.max(.001, vis) : 0;
      C.P[j] = prior ? prior[t[0]] * a + prior[t[1]] * b + prior[t[2]] * c : 0; C.R[j] = key[t[0]] * a + key[t[1]] * b + key[t[2]] * c;
    }
  }
  return C;
}

/* ------------------------------------------------ süzgeçler ------------------------------------------------ */
function box(a, w, h, r) {
  const o = new Float32Array(a.length), t = new Float32Array(a.length), n = 2 * r + 1;
  for (let y = 0; y < h; y++) { let s = 0; const k = y * w; for (let x = -r; x <= r; x++) s += a[k + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { t[k + x] = s / n; s += a[k + Math.min(w - 1, x + r + 1)] - a[k + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
  return o;
}
/** Üç kutu süzgeciyle Gauss; s piksel cinsinden */
function blur(a, w, h, s) { let o = a; const f = s * 1.02, r = Math.max(0, Math.floor(f - .5)), k = clamp(f - .5 - r, 0, 1); for (let i = 0; i < 3; i++) { const lo = r ? box(o, w, h, r) : o; if (k < .06) o = lo; else { const hi = box(o, w, h, r + 1), q = new Float32Array(a.length); for (let j = 0; j < q.length; j++) q[j] = mix(lo[j], hi[j], k); o = q; } } return o; }
/** Eksik yerleri çevresinden dolduran ağırlıklı Gauss */
function fillBlur(a, W, w, h, s, back = 0) { const t = new Float32Array(a.length); for (let i = 0; i < t.length; i++) t[i] = a[i] * W[i]; const p = blur(t, w, h, s), q = blur(W, w, h, s), o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = q[i] > 1e-3 ? p[i] / q[i] : back; return o; }
/** Çokgeni 1/0 olarak karta işler */
function paint(M, w, h, P, v = 1) {
  let y0 = 1e9, y1 = -1; for (const p of P) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.max(0, Math.ceil(y0)); y <= Math.min(h - 1, y1); y++) { const xs = []; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); } xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k])); x <= Math.min(w - 1, xs[k + 1]); x++) M[y * w + x] = v; }
}
const grow = (P, k, d) => { const c = [avg(P.map(p => p[0])), avg(P.map(p => p[1]))]; return P.map(([x, y]) => { const l = Math.hypot(x - c[0], y - c[1]) || 1; return [c[0] + (x - c[0]) * (k + d / l), c[1] + (y - c[1]) * (k + d / l)]; }); };

/* ------------------------------------------------ ton: hangi piksel gerçekten ten? ------------------------------------------------ */
const LIPS = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
const eyeRing = (D, s) => { const f = i => s < 0 ? D[i] : D[mir[i]]; return [...EYE[0].map(f), ...EYE[1].slice(1, -1).map(f).reverse()]; };
/** Özelliklerin (göz, kaş, dudak, burun deliği, gözlük) altını boş bırakan ten ağırlığı */
function skinWeight(C, D, m) {
  const M = new Uint8Array(GN), W = new Float32Array(GN), add = P => paint(M, GW, GH, P.map(p => px2(...p)));
  for (const s of [-1, 1]) {
    add(grow(eyeRing(D, s), 1.12, 2.6)); const f = i => s < 0 ? D[i] : D[mir[i]];
    const up = [107, 66, 105, 63, 70].map(f), lo = [55, 65, 52, 53, 46].map(f); add([...up.map(([x, y]) => [x, y - 3.5]), [lo[4][0] + s * 5, lo[4][1]], ...lo.reverse().map(([x, y]) => [x, y + 2.5]), [lo[4][0] - s * 2, lo[4][1]]]);
    const n = [98, 97, 240, 75].map(f), c = [avg(n.map(p => p[0])), avg(n.map(p => p[1]))]; add(Array.from({ length: 12 }, (_, i) => [c[0] + 6 * Math.cos(i * .5236), c[1] + 3.4 * Math.sin(i * .5236)]));
  }
  add(grow(LIPS.map(i => D[i]), 1.03, 2.2)); for (const P of m.mask || []) add(P);
  for (let i = 0; i < GN; i++) {
    if (C.W[i] <= 0 || M[i]) continue; const k = (Math.round(C.Y[i] / 2) * 320 + Math.round(C.X[i] / 2)); if (m.hair && m.hair[k] || m.who && m.who[k] < .5) continue;
    const l = 2 ** clamp((C.T[i] - m.t0) * .33, -.6, .3), d = Math.hypot(C.A[i] - m.a * l, (C.B[i] - m.b * l) * .9); W[i] = C.W[i] * clamp((27 - d) / 9, 0, 1);
  }
  const rim = blur(C.W.map(v => v > 0 ? 1 : 0), GW, GH, 5 * GS); for (let i = 0; i < GN; i++) W[i] *= sm((rim[i] - .55) / .3);       // yüz kenarına saç, kulak ve arka plan bulaşır
  const E = blur(W, GW, GH, 1.4); for (let i = 0; i < GN; i++) W[i] = W[i] && E[i] > .5 * W[i] ? W[i] : 0;   // özellik kenarına bulaşan pikselleri at
  return W;
}

/* ------------------------------------------------ ton: yüzün kendi ışık-gölge biçimi ------------------------------------------------ */
/** Kenar koruyan yumuşatma (iki taraflı süzgeç); tek tük parlama ve gren gider, büyük gölge biçimleri kalır */
function bilateral(a, w, h, rad, ss, sr, on) {
  const o = new Float32Array(a.length), gs = [], G = 256, tab = new Float32Array(G); for (let i = 0; i < G; i++) tab[i] = Math.exp(-((i / 80 / sr) ** 2) / 2);
  for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) if (x * x + y * y <= rad * rad + 1) gs.push([x, y, Math.exp(-(x * x + y * y) / (2 * ss * ss))]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = a[y * w + x]; if (!on[y * w + x]) { o[y * w + x] = c; continue; } let s = 0, t = 0; for (const [dx, dy, g] of gs) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const v = a[Y * w + X], q = Math.min(G - 1, Math.abs(v - c) * 80 | 0), k = g * tab[q]; s += v * k; t += k; } o[y * w + x] = s / t; }
  return o;
}
/** t: temizlenmiş, simetrik, ışığı düzeltilmiş ton (durak); fine: ince çizgi (kırışık, kıvrım) haritası */
function tones(C, W, m) {
  const w = GW, h = GH, N = GN, inn = new Float32Array(N); for (let i = 0; i < N; i++) inn[i] = C.W[i] > 0 ? 1 : 0;
  const ref = []; for (let i = 0; i < N; i += 3) if (W[i] > .4) ref.push(C.T[i]); const t0 = pick(ref);
  let R = new Float32Array(N); for (let i = 0; i < N; i++) R[i] = W[i] > 0 ? clamp(C.T[i] - t0, -2, .75) - C.P[i] : 0;
  const fl = fillBlur(R, W, w, h, 2.2), wide = fillBlur(R, W, w, h, 9), far = fillBlur(R, W, w, h, 34), sup = blur(W, w, h, 2.2), sup2 = blur(W, w, h, 9);
  for (let i = 0; i < N; i++) R[i] = W[i] > .3 ? R[i] : mix(mix(far[i], wide[i], clamp(sup2[i] * 6, 0, 1)), fl[i], clamp(sup[i] * 4, 0, 1));
  // 1) çok geniş farklar aydınlatmadır; 2) sağ-sol farkının geniş kısmı yandan gelen ışıktır
  const flip = i => { const x = i % w; return i - x + (w - x) % w; };       // x=0 sütunu simetri ekseninin tam karşılığı
  for (let i = 0; i < N; i++) R[i] -= .85 * far[i];
  const anti = new Float32Array(N), sym = new Float32Array(N); let one = 0, on = 0;
  for (let i = 0; i < N; i++) { const j = flip(i), a = R[i], b = R[j], wa = W[i] + .02, wb = W[j] + .02; if (W[i] > .3 && W[j] > .3) { one += Math.abs(a - b); on++; }
    // uyuşmayan yerde (el, saç gölgesi, parlama) olağana yakın taraf kazanır
    const da = Math.exp(-Math.abs(a) * 1.1), db = Math.exp(-Math.abs(b) * 1.1), k = Math.abs(a - b) > .5 ? 1 : .35, qa = wa * mix(1, da, k), qb = wb * mix(1, db, k); sym[i] = (a * qa + b * qb) / (qa + qb); anti[i] = W[i] > .3 && W[j] > .3 ? (a - b) / 2 : 0; }
  const uneven = on ? one / on : 0, al = blur(anti, w, h, 14), keep = clamp(.75 - uneven * 1.6, .1, .6);
  for (let i = 0; i < N; i++) R[i] = sym[i] + clamp(anti[i] - al[i], -.35, .35) * keep;
  // 3) ince çizgiler: çevresinden dar bir şerit hâlinde koyu yerler
  const S1 = blur(R, w, h, .9 * GS), S2 = blur(R, w, h, 3.6 * GS), fine = new Float32Array(N), near = blur(inn, w, h, 4); for (let i = 0; i < N; i++) fine[i] = Math.max(0, S2[i] - S1[i] - .02) * m.q * clamp((near[i] - .8) * 6, 0, 1) * clamp(sup[i] * 1.4, 0, 1);
  // kaş arası çatıklığı ifadedir, nötr yüze taşınmaz; çene ve şakak kenarındaki koyuluk çoğu kez ışıktır
  const hw = m.hw; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = Math.abs(x / GS + GX), Y = y / GS + GY, i = y * w + x; if (X < 20 && Y > m.gl[1] - 26 && Y < m.gl[1] + 16) { const k = sm((20 - X) / 9) * sm((Y - m.gl[1] + 26) / 8) * sm((m.gl[1] + 16 - Y) / 8); fine[i] *= 1 - k; if (R[i] < 0) R[i] *= 1 - .75 * k; }
    if (X < 26 && Y > m.gl[1] + 14 && Y < m.tip - 12) fine[i] *= 1 - .75 * sm((26 - X) / 6);
    const e = sm((X / hw - .55) / .3); if (e && R[i] < 0) R[i] = Math.max(R[i], -mix(1.2, .22, e)); fine[i] *= 1 - sm((X / hw - .6) / .16) * (Y > -2 && Y < 80 ? .9 : .5);
  }
  // 4) kişiye özgü biçimi abart, ortalama gölgelendirme + oyunun ışığıyla birleştir
  let T = new Float32Array(N); for (let i = 0; i < N; i++) { const r = clamp(R[i], -1.2, .6); T[i] = inn[i] ? .8 * C.P[i] + r * (.72 + .63 * m.q) + (C.R[i] - .74) * .95 : 0; }
  const D0 = fillBlur(T, inn, w, h, 5); for (let i = 0; i < N; i++) if (!inn[i]) T[i] = D0[i];
  T = bilateral(T, w, h, 5, 3.2, .3, inn); T = bilateral(T, w, h, 4, 2.8, .22, inn);
  return { T: blur(T, w, h, 1.5), fine: blur(fine, w, h, .8), t0, uneven, R };
}

/* ------------------------------------------------ kontur ------------------------------------------------ */
/** Yürüyen kareler: f>lev bölgelerinin kapalı sınırları (piksel). f'in kenarı düşük kabul edilir. */
function contours(f, w, h, lev) {
  const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? lev - 1 : f[y * w + x], seg = new Map(), W1 = w + 2;
  const id = (x, y, v) => ((y + 1) * W1 + x + 1) * 2 + v, P = new Map(), pt = (x, y, v) => { const k = id(x, y, v); if (!P.has(k)) { const a = at(x, y), b = v ? at(x, y + 1) : at(x + 1, y), t = clamp((lev - a) / (b - a || 1e-9), 0, 1); P.set(k, v ? [x, y + t] : [x + t, y]); } return k; };
  for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) {
    const a = at(x, y) > lev, b = at(x + 1, y) > lev, c = at(x + 1, y + 1) > lev, d = at(x, y + 1) > lev, k = a | b << 1 | c << 2 | d << 3; if (!k || k === 15) continue;
    const t = () => pt(x, y, 0), r = () => pt(x + 1, y, 1), bo = () => pt(x, y + 1, 0), l = () => pt(x, y, 1), go = (p, q) => seg.set(p, seg.has(p) ? [seg.get(p), q].flat() : q);
    // içerisi hep solda kalacak yönde
    ({ 1: () => go(t(), l()), 2: () => go(r(), t()), 3: () => go(r(), l()), 4: () => go(bo(), r()), 5: () => { go(t(), l()); go(bo(), r()); }, 6: () => go(bo(), t()), 7: () => go(bo(), l()), 8: () => go(l(), bo()), 9: () => go(t(), bo()), 10: () => { go(r(), t()); go(l(), bo()); }, 11: () => go(r(), bo()), 12: () => go(l(), r()), 13: () => go(t(), r()), 14: () => go(l(), t()) })[k]();
  }
  const out = []; while (seg.size) { const s = seg.keys().next().value, L = []; let k = s; for (;;) { const n = seg.get(k); if (n === undefined) break; L.push(P.get(k)); if (Array.isArray(n)) { const q = n.pop(); if (n.length === 1) seg.set(k, n[0]); k = q; } else { seg.delete(k); k = n; } if (k === s) break; } if (L.length > 5) out.push(L); }
  return out;
}
const area = P => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return s / 2; };
/** Kapalı eğriyi yay boyunca yumuşatır, sonra gereksiz noktaları atar */
function tidy(P, s, tol, closed = true) {
  const n = P.length, r = Math.ceil(s * 2.5), g = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * s * s))), t = g.reduce((a, b) => a + b, 0);
  const Q = s ? P.map((_, i) => { let x = 0, y = 0; for (let k = -r; k <= r; k++) { const p = P[closed ? ((i + k) % n + n) % n : clamp(i + k, 0, n - 1)]; x += p[0] * g[k + r]; y += p[1] * g[k + r]; } return [x / t, y / t]; }) : P;
  if (!closed) { Q[0] = P[0]; Q[n - 1] = P[n - 1]; }
  const keep = new Uint8Array(n), rdp = (a, b) => { let m = 0, k = -1; const A = Q[a], B = Q[b % n], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy); for (let i = a + 1; i < b; i++) { const p = Q[i % n], d = l > 1e-6 ? Math.abs((p[0] - A[0]) * dy - (p[1] - A[1]) * dx) / l : Math.hypot(p[0] - A[0], p[1] - A[1]); if (d > m) { m = d; k = i; } } if (m > tol) { keep[k % n] = 1; rdp(a, k); rdp(k, b); } };
  keep[0] = 1; if (closed) { let f = 0, m = 0; Q.forEach((p, i) => { const d = Math.hypot(p[0] - Q[0][0], p[1] - Q[0][1]); if (d > m) { m = d; f = i; } }); keep[f] = 1; rdp(0, f); rdp(f, n); } else { keep[n - 1] = 1; rdp(0, n - 1); }
  return Q.filter((_, i) => keep[i]);
}
/** Noktalar → metin: her koordinat 1/8 birim hassasiyetle iki harf; konturlar boşlukla ayrılır */
const c2 = v => { v = clamp(Math.round((v + 256) * 8), 0, 4095); return B64[v >> 6] + B64[v & 63]; };
const pack = L => L.map(P => P.map(p => c2(p[0]) + c2(p[1])).join('')).join(' ');
const span = P => { let m = 0; for (let i = 0; i < P.length; i += 2) for (let j = i + 2; j < P.length; j += 3) m = Math.max(m, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1])); return m; };
/** f>lev bölgelerini çizim biriminde, küçükleri atılmış, yumuşatılmış olarak paketler */
function region(f, w, h, lev, o) {
  const L = contours(f, w, h, lev).map(P => [P, area(P)]).filter(([, a]) => Math.abs(a) > (o.min || 40) * o.s * o.s).filter(([, a], _, all) => !o.hole || a * Math.sign(all.reduce((m, q) => Math.abs(q[1]) > Math.abs(m) ? q[1] : m, 0)) > 0 || Math.abs(a) > o.hole * o.s * o.s).filter(([P, a]) => !o.thin || span(P) ** 2 > 3.4 * Math.abs(a) && span(P) > 8 * o.s).map(([P]) => tidy(P, (o.sm || 1.2) * o.s, (o.tol || .3) * o.s).map(([x, y]) => [x / o.s + o.x, y / o.s + o.y])).filter(P => P.length > 3);
  return pack(L);
}
const CH = { s: GS, x: GX, y: GY };

/* ------------------------------------------------ gözlük ------------------------------------------------ */
const NA = 32;
/** Göz çevresinde kutupsal, kapalı en iyi yol: gerçek çerçeve biçimi. Dönen: {s: belirginlik, r: 32 yarıçap, c: merkez, col} */
function traceFrame(at, D) {
  const ring = eyeRing(D, 1), cx = avg(ring.map(p => p[0])), cy = avg(ring.map(p => p[1])) + 4, R0 = 13, RN = 36, S = [];
  const d = (p, q) => Math.hypot((p[0] - q[0]) * 20, (p[1] - q[1]) * 1.3, (p[2] - q[2]) * .8);
  for (let a = 0; a < NA; a++) { const t = a / NA * Math.PI * 2, u = Math.cos(t), v = Math.sin(t), row = []; for (let i = 0; i < RN; i++) { const r = R0 + i, e = []; for (const s of [-1, 1]) { const g = k => at(s * (cx + u * (r + k)), cy + v * (r + k)), c = g(0), lo = g(-4), hi = g(4); if (c && lo && hi) e.push(Math.min(d(c, lo), d(c, hi), 30) * (c[0] < Math.max(lo[0], hi[0]) + .05 || Math.hypot(c[1] - hi[1], c[2] - hi[2]) > 9 ? 1 : .4)); }
    row.push(e.length ? (e.length > 1 ? Math.sqrt(Math.max(.01, e[0]) * Math.max(.01, e[1])) * .6 + (e[0] + e[1]) * .2 : e[0] * .6) : 0); } S.push(row); }
  const low0 = Array.from({ length: NA }, (_, a) => { const t = a / NA * Math.PI * 2; let m = 0; for (const [x, y] of ring) { const X = x - cx, Y = y - cy + 0, c = X * Math.cos(t) + Y * Math.sin(t); if (Math.abs(-X * Math.sin(t) + Y * Math.cos(t)) < 5) m = Math.max(m, c); } return m * 1.12 + 6.5; });
  // Beklenen genişlik çevresini hafifçe kolla; kaşa ve göz kapağına yapışmasın
  const pri = (a, i) => { const t = a / NA * Math.PI * 2, r = R0 + i, x = Math.abs(Math.cos(t) / 35) ** 2.8, y = Math.abs(Math.sin(t) / (Math.sin(t) < 0 ? 23 : 27)) ** 2.8, e = 1 / (x + y) ** (1 / 2.8); return r < low0[a] ? -60 : -.02 * (r - e) ** 2; };
  let best = null; for (let s0 = 2; s0 < RN - 2; s0 += 2) {
    let V = new Float32Array(RN).fill(-1e9); V[s0] = 0; const B = [];
    for (let a = 1; a <= NA; a++) { const N = new Float32Array(RN).fill(-1e9), b = new Int8Array(RN); for (let i = 0; i < RN; i++) for (let k = -5; k <= 5; k++) { const j = i + k; if (j < 0 || j >= RN) continue; const v = V[j] - .32 * k * k; if (v > N[i]) { N[i] = v; b[i] = k; } } for (let i = 0; i < RN; i++) N[i] += S[a % NA][i] + pri(a % NA, i); V = N; B.push(b); }
    let e = s0; if (V[e] < -1e8) continue; if (!best || V[e] > best.v) { const r = new Array(NA); let i = e; for (let a = NA; a >= 1; a--) { r[a % NA] = i; i += B[a - 1][i]; } best = { v: V[e], r }; }
  }
  const sc = best.r.map((i, a) => S[a][i]), low = sc.filter((_, a) => a > 1 && a < 15), cols = [];
  best.r.forEach((i, a) => { if (sc[a] < pick(sc, .5)) return; const t = a / NA * Math.PI * 2; for (const s of [-1, 1]) { const c = at(s * (cx + Math.cos(t) * (R0 + i)), cy + Math.sin(t) * (R0 + i)); if (c) cols.push(c); } });
  return { s: pick(sc, .5), low: pick(low, .4), cover: sc.filter(v => v > 5).length / NA, r: best.r.map(i => i + R0), c: [cx, cy], col: cols.length ? [0, 1, 2].map(k => pick(cols.map(c => c[k]), k ? .5 : .3)) : null };
}

/* ------------------------------------------------ göz, kaş, burun, dudak ------------------------------------------------ */
const UPR = [133, 173, 157, 158, 159, 160, 161, 246, 33], LWR = [133, 155, 154, 153, 145, 144, 163, 7, 33];
/** hide: 0 göz açıkça görünüyor … 1 koyu cam arkasında (ortalama göz çizilir) */
function eyes(D, sh, hide, fine) {
  const cx = -(D[33][0] + D[133][0]) / 2, cy = (D[33][1] + D[133][1]) / 2, M = mean.map(([x, y]) => [x * sh.u * 1.37, y * sh.v * 1.37]), mx = -(M[33][0] + M[133][0]) / 2, my = (M[33][1] + M[133][1]) / 2;
  const get = (ids, P, x, y) => ids.map(i => [-P[i][0] - x, P[i][1] - y]), bl = (a, b) => a.map((p, i) => [mix(p[0], b[i][0], hide), mix(p[1], b[i][1], hide)]), U = bl(get(UPR, D, cx, cy), get(UPR, M, mx, my)), L = bl(get(LWR, D, cx, cy), get(LWR, M, mx, my));
  const w = (U[8][0] - U[0][0]) / 2, open = (avg(L.slice(3, 6).map(p => p[1])) - avg(U.slice(3, 6).map(p => p[1]))) / (2 * w), want = clamp(open < .13 ? .29 : open * (1 + .14 * sh.smile), .22, .42) * 1.12, k = want / Math.max(.05, open), f = ([x, y], i) => { const a = i / 8, b = mix(U[0][1], U[8][1], a); return [r1(x), r1(b + (y - b) * k)]; };
  // Kapak kıvrımı: gözle kaş arasında en belirgin yatay çizgi
  let fold = 0; if (hide < .5) { const v = []; for (const id of [159, 160, 158]) { const [x, y] = D[id]; let m = 0, at = 0; for (let q = 3; q < 13; q += .5) { let s = 0; for (const e of [-1, 1]) { const [X, Y] = px2(e * x, y - q); s += fine[Math.round(Y) * GW + Math.round(X)]; } if (s > m) { m = s; at = q; } } if (m > .1) v.push(at); } if (v.length > 1) fold = r1(avg(v)); }
  return { x: r1(mix(cx, mx, hide * .5)), y: r1(cy), w: r1(w), u: U.map(f), l: L.map(f), r: r1(.58 * sh.u * 1.4 * 1.14), fold };
}
/** Kaşın üst ve alt sınırını 12 kesitte pikselden okur */
function brows(C, D, m) {
  const pr = [[107, 55], [66, 65], [105, 52], [63, 53], [70, 46]].map(([a, b]) => [-(D[a][0] + D[b][0]) / 2, (D[a][1] + D[b][1]) / 2]), K = 12, th0 = avg([[66, 65], [105, 52]].map(([a, b]) => D[b][1] - D[a][1])), P = [];
  const at = t => { t = clamp(t, -.12, 1.1) * 4; const i = clamp(Math.floor(t), 0, 3), k = t - i; return [mix(pr[i][0], pr[i + 1][0], k), mix(pr[i][1], pr[i + 1][1], k)]; };
  const col = (x, y, e) => { const [X, Y] = px2(e * x, y), i = Math.round(Y) * GW + Math.round(X); if (!(C.W[i] > .25)) return null; const k = Math.round(C.Y[i] / 2) * 320 + Math.round(C.X[i] / 2); return m.who && m.who[k] < .5 ? null : C.T[i]; };
  for (let k = 0; k < K; k++) { const t = mix(.02, 1.1, k / (K - 1)), [x, y] = at(t), v = []; for (let q = -13; q <= 11; q++) { const a = [-1, 1].flatMap(e => [-1, 0, 1].map(d => col(x + d, y + q, e)).filter(c => c != null)); v.push(a.length ? avg(a) : null); } const ok = v.filter(c => c != null); if (ok.length < 16) { P.push([x, y, null]); continue; }
    // vadi derinliği: hem üstündeki alından hem altındaki göz kapağından koyu olan kısım
    const up = [], dn = []; let mx = -9; v.forEach((c, i) => { if (c != null) mx = Math.max(mx, c); up[i] = mx; }); mx = -9; for (let i = v.length - 1; i >= 0; i--) { if (v[i] != null) mx = Math.max(mx, v[i]); dn[i] = mx; } const d = v.map((c, i) => c == null ? 0 : Math.max(0, Math.min(up[i], mix(dn[i], up[i], .25)) - c)); let j = 13, b = 0; for (let q = 6; q <= 17; q++) { const s = (d[q - 1] + d[q] + d[q + 1]) / 3 * (1 - .035 * Math.abs(q - 13)); if (s > b) { b = s; j = q; } } P.push([x, y, d, j, b]); }
  const pk = pick(P.slice(1, 9).filter(p => p[2]).map(p => p[4]), .6), cut = Math.max(.1, pk * .35);
  const R = P.map(([x, y, d, j, b]) => { if (!d || b < cut) return [x, null, 0, b || 0]; const e = Math.max(.08, b * .45); let a = j, z = j; while (a > 0 && d[a - 1] > e) a--; while (z < d.length - 1 && d[z + 1] > e && z - j < 8) z++; return [x, y + (a + z) / 2 - 13, z - a + 1, b]; });
  const good = R.filter(r => r[1] != null); if (good.length < 5 || pk < .1) return null;
  R.forEach((r, i) => { if (r[1] == null) { const n = good.reduce((a, b) => Math.abs(b[0] - r[0]) < Math.abs(a[0] - r[0]) ? b : a); r[1] = at(mix(.02, 1.1, i / (K - 1)))[1] + (n[1] - at(mix(.02, 1.1, R.indexOf(n) / (K - 1)))[1]); r[2] = n[2] * .35; } });
  const s3 = (k, j) => (R[Math.max(0, k - 1)][j] + 2 * R[k][j] + R[Math.min(K - 1, k + 1)][j]) / 4, w = clamp((pk - .2) / .9, 0, 1);
  let S = R.map((_, k) => [R[k][0], s3(k, 1), Math.min(s3(k, 2), th0 * 1.55)]); const mt = pick(S.map(q => q[2]), .7), f = clamp(mt * (.8 + .42 * w), 3.6, 17) / mt; S = S.map(([x, y, h], k) => [r1(x), r1(y), r1(clamp(h * f, k > 9 ? 1 : 2, 18) * (k > 9 ? [.7, .35][k - 10] : k === 0 ? .62 : k === 1 ? .9 : 1))]);
  return { p: S, c: r2(pk), t: r1(mt * f) };
}
function nose(D) { const f = i => [r1(-D[i][0]), r1(D[i][1])], n = [98, 97, 240, 75].map(f); return { a: [49, 129, 64, 98].map(f), b: [97, 2].map(f), n: [r1(avg(n.map(p => p[0]))), r1(avg(n.map(p => p[1]))), r1(Math.abs(D[98][0] - D[97][0]) * .36)], t: f(4), w: r1(-D[129][0]) }; }
/** Dudak: ortadan köşeye 6 kesitte üst ve alt dudak kalınlığı ile kapanma çizgisi */
function lips(D) {
  const uo = [0, 37, 39, 40, 185, 61], ui = [13, 82, 81, 80, 191, 78], li = [14, 87, 178, 88, 95, 78], lo = [17, 84, 181, 91, 146, 61], w = -D[61][0] * 1.06, y = (D[13][1] + D[61][1]) / 2, f = (o, i) => o.map((q, k) => [r2(-D[q][0] * 1.06 / w), r1(Math.abs(D[q][1] - D[i[k]][1]) * (k === 5 ? 0 : 1.12))]);
  return { w: r1(w), y: r1(y), up: f(uo, ui), lo: f(lo, li), ln: ui.map(i => r1(clamp(D[i][1] - y, -2.5, 2.5))) };
}

/* ------------------------------------------------ sakal ------------------------------------------------ */
/** Alt yüzde kılın yoğunluğu 0..1: olağan gölgeden koyu + ten renginden soluk */
function beardMap(C, D, m) {
  const Z = new Float32Array(GN), WB = new Float32Array(GN), M = new Uint8Array(GN), nb = D[2][1], hw = -D[234][0]; paint(M, GW, GH, grow(LIPS.map(i => D[i]), 1, .6).map(p => px2(...p)));
  const ch0 = Math.hypot(m.a, m.b), ck = []; for (const id of [50, 280, 101, 330, 36, 266]) { const [X, Y] = px2(...D[id]), i = Math.round(Y) * GW + Math.round(X); if (C.W[i] > .3) ck.push(C.T[i] - C.P[i]); } const c0 = pick(ck, .5), sideT = s => { const v = []; for (let y = -2; y < 40; y += 3) for (let x = hw * .35; x < hw * .8; x += 4) { const [X, Y] = px2(s * x, y), i = Math.round(Y) * GW + Math.round(X); if (C.W[i] > .3) v.push(C.T[i] - C.P[i]); } return v.length > 20 ? pick(v, .6) : null; }, sl = sideT(-1), sr = sideT(1), tilt = sl != null && sr != null ? (sr - sl) / (hw * 1.15) : 0;
  const lit = x => clamp(tilt * x, -1.2, 1.2) * .9;
  for (let i = 0; i < GN; i++) {
    if (!(C.W[i] > .1) || M[i]) continue; const x = Math.abs(i % GW / GS + GX), y = (i / GW | 0) / GS + GY, k = Math.round(C.Y[i] / 2) * 320 + Math.round(C.X[i] / 2); if (m.who && m.who[k] < .5) continue;
    const zone = Math.max(sm((y - nb + 1) / 5), sm((x - hw * .84) / 8) * sm((y + 6) / 14)); if (!zone) continue; WB[i] = C.W[i];
    const l = 2 ** clamp((C.T[i] - m.t0) * .33, -.6, .3), cd = 1 - Math.hypot(C.A[i], C.B[i]) / Math.max(4, ch0 * l); Z[i] = zone * clamp(clamp(c0 + lit(i % GW / GS + GX) + C.P[i] - C.T[i] - .22, 0, 1.5) * .62 + (m.grey ? 0 : clamp(cd - .12, 0, .8) * .8), 0, 1.2);
  }
  const f = fillBlur(Z, WB, GW, GH, 2.4), sv = blur(WB, GW, GH, 9), o = new Float32Array(GN); for (let i = 0; i < GN; i++) { const x = i % GW, j = i - x + (GW - x) % GW; const ka = sv[i] + .02, kb = sv[j] + .02, one = (f[i] * ka + f[j] * kb) / (ka + kb), two = Math.min(f[i], f[j]) * .75 + Math.max(f[i], f[j]) * .25; o[i] = mix(one, two, clamp(Math.min(sv[i], sv[j]) * 2, 0, 1)); if (!(C.W[i] > 0)) o[i] = 0; }
  const z = (x0, x1, y0, y1) => { const v = []; for (let y = y0; y <= y1; y += 1.5) for (let x = x0; x <= x1; x += 1.5) for (const s of [-1, 1]) { const [X, Y] = px2(s * x, y), i = Math.round(Y) * GW + Math.round(X); if (C.W[i] > 0 && !M[i]) v.push(o[i]); } return pick(v, .55); }, my = D[13][1], lb = D[17][1], cy = 110, lw = -D[61][0];
  return { o, M, mus: z(4, lw * .75, nb + 4, D[0][1] - 2), chin: z(0, lw * .5, lb + 4, cy - 6), jaw: z(lw * 1.25, lw * 2, lb - 2, cy - 14), side: z(hw * .86, hw * .95, 14, my - 6), cheek: z(lw * 1.1, lw * 1.8, nb + 2, my - 8) };
}

/* ------------------------------------------------ saç: gerçek siluet, saç çizgisi, tutamlar ve tel yönü ------------------------------------------------ */
const HX = -200, HY = -215, HWD = 400, HHT = 440, HN = HWD * HHT, OG = { x: -196, y: -208, d: 8, w: 50, h: 52 };
/** hm: {h: saç okuması, side: iki yanda saçın indiği yer, len, who, q} ; dönen: konturlar (o dış, l ışık, d gölge, s parlak), a yön ızgarası */
function hairTrace(C, H, D, out, hm) {
  const { h, side, who } = hm, G = 4, gw = HWD / G + 2, gh = HHT / G + 2, MX = new Float32Array(gw * gh), MY = new Float32Array(gw * gh), M = new Float32Array(HN), T = new Float32Array(HN), un = new Uint8Array(HN), PX = new Float32Array(HN), PY = new Float32Array(HN);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const q = out(HX + i * G, HY + j * G); MX[j * gw + i] = q[0]; MY[j * gw + i] = q[1]; }
  const lim = side.map(s => h.cy + 64 * (s[s.length - 1][0] + (s.length > 1 ? .2 : .05)));
  for (let y = 0; y < HHT; y++) for (let x = 0; x < HWD; x++) {
    const i = y * HWD + x, X0 = HX + x, Y0 = HY + y, [cu, cv] = px2(X0, Y0), ci = cu >= 0 && cv >= 0 && cu < GW - 1 && cv < GH - 1 ? Math.round(cv) * GW + Math.round(cu) : -1; let X, Y;
    if (ci >= 0 && C.W[ci] > 0) { X = C.X[ci]; Y = C.Y[ci]; } else { const u = x / G, v = y / G, a = u | 0, b = v | 0, p = u - a, q = v - b, k = b * gw + a, f = A => (A[k] * (1 - p) + A[k + 1] * p) * (1 - q) + (A[k + gw] * (1 - p) + A[k + gw + 1] * p) * q; X = f(MX); Y = f(MY); }
    PX[i] = X; PY[i] = Y; if (X < 1 || Y < 1 || X > H.w - 2 || Y > H.h - 2 || !H.ok[(Y | 0) * H.w + (X | 0)]) { un[i] = 1; continue; }
    const k = Math.min(399, Math.round(Y / 2)) * 320 + Math.min(319, Math.round(X / 2)); T[i] = samp(H, H.T, X, Y); if (h.hair[k] && (!who || who[k] > .4)) { const over = Y / 2 - lim[X0 < 0 ? 0 : 1]; M[i] = over > 6 ? 0 : over > 0 ? 1 - over / 6 : 1; }
  }
  const cap = (X, Y) => { if (Y < -4) { const a = clamp((Math.atan2(Y + 4, X) + Math.PI) / Math.PI * 12, 0, 12), i = Math.min(11, a | 0); return mix(hm.out[i], hm.out[i + 1], a - i) * hw * 1.05 + 3; } const s = side[X < 0 ? 0 : 1], v = (Y + 4) / hw; let o = s[0][1]; for (let i = 1; i < s.length; i++) if (v > s[i - 1][0]) o = mix(s[i - 1][1], s[i][1], clamp((v - s[i - 1][0]) / (s[i][0] - s[i - 1][0]), 0, 1)); return Math.hypot(Math.max(o, 1.02) * hw * 1.08 + 4, Y + 4); }, hw = -D[234][0];
  for (let i = 0; i < HN; i++) { if (!M[i]) continue; const X = HX + i % HWD, Y = HY + (i / HWD | 0), o = Math.hypot(X, Y + 4) - cap(X, Y); if (o > 0) M[i] = Math.max(0, 1 - o / 5); }       // koyu arka plan saça karışmasın
  // Saç kütlesi içindeki delikleri (parlama, karanlık zemin) düzgün siluete göre kapat; ten görünen yer açık kalır
  const [ra, rb, rc] = hm.skin; for (let y = 0; y < 211; y++) for (let x = 0; x < HWD; x++) { const i = y * HWD + x; if (M[i] > .5 || un[i]) continue; const X = HX + x, Y = HY + y, r = Math.hypot(X, Y + 4); if (r > (cap(X, Y) - 3) * .97 || r < hw * .9) continue; const [u, v] = px2(X, Y), c = u >= 0 && v >= 0 && u < GW && v < GH ? C.W[Math.round(v) * GW + Math.round(u)] : 0; if (c > 0) continue; const k = (PY[i] | 0) * H.w + (PX[i] | 0), d = Math.hypot((H.T[k] - ra) * 14, (H.A[k] - rb) * 1.4, (H.B[k] - rc)); if (d > 13 && hm.brow.every(q => Math.hypot((H.T[k] - q[0]) * 14, (H.A[k] - q[1]) * 1.2, H.B[k] - q[2]) > 13)) M[i] = 1; }
  // Kadraj saçı kesmişse: merkezden gelen ışın saçtan çıkıp boşluğa giriyorsa kubbeyi tamamla; uzun saçta aşağı doğru uzat
  const long = hm.len > 2;
  for (let y = 0; y < HHT; y++) for (let x = 0; x < HWD; x++) {
    const i = y * HWD + x; if (!un[i]) continue; const X = HX + x, Y = HY + y; if (Y < 25) { const r = Math.hypot(X, Y + 4), s = -(Y + 4) / r, dome = Math.min(cap(X, Y) - 3, hw * mix(1.07, 1.62, Math.max(0, s) ** 1.3)); if (r > dome) continue; let a = x, b = y, n = 0; const sx = -X / r * 1.5, sy = -(Y + 4) / r * 1.5; while (n++ < 90 && a >= 0 && b >= 0 && a < HWD && b < HHT && un[Math.round(b) * HWD + Math.round(a)]) { a += sx; b += sy; } let c = 0; for (let k = 1; k < 20; k++) { const j = Math.round(b + sy * k) * HWD + Math.round(a + sx * k); if (M[j] > .5) c++; } if (c > 1) M[i] = 1; }
    else if (long && Y < 178) { let b = y; while (b > 0 && un[b * HWD + x]) b--; if (M[Math.max(0, b - 3) * HWD + x] > .5) M[i] = 1; }
  }
  // Baş dönükse uzak yan güvenilmez: yakın yanın aynası alınır. Kaşın altında saç yüzün içine girmez
  const farS = Math.abs(hm.yaw) > .17 ? (hm.wl > .5 ? 1 : -1) : 0, k0 = clamp((Math.abs(hm.yaw) - .17) / .1, 0, 1);
  if (farS) for (let y = 0; y < HHT; y++) { const Y = HY + y, k = k0 * sm((Y + 105) / 45); if (!k) continue; for (let q = 4; q < 199; q++) { const i = y * HWD + (-HX + farS * q), j = y * HWD + (-HX - farS * q); M[i] = mix(M[i], M[j], k * sm(q / 22)); } }
  for (let y = 200; y < 330; y++) for (let x = 0; x < HWD; x++) { const X = Math.abs(HX + x), Y = HY + y, lim2 = hw * mix(.8, .86, sm((Y + 12) / 20)) * (Y > 40 ? 1 - .3 * sm((Y - 40) / 70) : 1); if (X < lim2) M[y * HWD + x] *= 1 - sm((Y + 14) / 10) * sm((lim2 - X) / 5); }
  // Saç ile baş arasında gökyüzü görünmesin: her satırda en dıştaki saçtan yüze kadar doldur
  const rim = RIM.map(i => D[i]); for (let y = 95; y < (long ? 330 : 235); y++) { const Y = HY + y; for (const s of [-1, 1]) { let e = 0; for (let i = 0; i < rim.length; i++) { const p = rim[i], q = rim[(i + 1) % rim.length]; if (p[0] * s > 0 && (p[1] - Y) * (q[1] - Y) <= 0 && p[1] !== q[1]) e = Math.max(e, s * (p[0] + (Y - p[1]) * (q[0] - p[0]) / (q[1] - p[1]))); } if (!e) e = hw * .8; const at = x => M[y * HWD + clamp(Math.round(s * x - HX), 0, HWD - 1)]; let o = 0; for (let x = e; x < 195; x++) if (at(x) > .5) o = x; if (o > e + 3) for (let x = e - 4; x < o; x++) M[y * HWD + clamp(Math.round(s * x - HX), 0, HWD - 1)] = 1; } }
  if (long) for (let y = 300; y < HHT; y++) for (let x = 0; x < HWD; x++) { const Y = HY + y, k = Math.abs(HX + x) / hw; if (Y > 96 && k < .62) M[y * HWD + x] = 0; }       // boynun önüne düşen parça çizimde kravat gibi duruyor
  if (long) for (let y = 370; y < HHT; y++) for (let x = 0; x < HWD; x++) { const e = HY + y - (168 + 7 * Math.sin(x * .33) + 5 * Math.sin(x * .81)); if (e > 0) M[y * HWD + x] = 0; }
  for (let y = 275; y < HHT; y++) for (let x = 1; x < HWD - 1; x++) { const i = y * HWD + x, u = i - HWD; M[i] = Math.min(M[i], Math.max(M[u], M[u - 1], M[u + 1]));  }       // yukarıdan beslenmeyen parça saç değildir
  const S0 = blur(M, HWD, HHT, 3.2), S = blur(S0.map(v => v > .5 ? 1 : 0), HWD, HHT, 4), O = { s: 1, x: HX, y: HY }, L = contours(S, HWD, HHT, .5).map(P => [P, area(P)]).filter(([, a]) => Math.abs(a) > 420).map(([P]) => P); if (!L.length) return null;
  const big = Math.max(...L.map(P => Math.abs(area(P)))); if (big < 1500) return null;
  // tepedeki dar yarıkları kapat
  for (let y = 20; y < 165; y++) { let last = -99; for (let x = 60; x < 340; x++) if (S[y * HWD + x] > .5) { if (x - last > 1 && x - last < 36) for (let k = last + 1; k < x; k++) S[y * HWD + k] = .62; last = x; } }
  // Şapka, bant ya da kötü maske: tepede kesintisiz saç yoksa bu izi kullanma
  let good = 0, cols = 0; for (let x = 160; x <= 240; x += 4) { let runs = 0, len = 0, on = false; for (let y = 10; y < 190; y++) { const v = S[y * HWD + x] > .5; if (v && !on) runs++; if (v) len++; on = v; } cols++; if (runs === 1 && len > 9) good++; } if (good / cols < .7) return null;
  const o = pack(L.map(P => tidy(P, 2.4, .35).map(([x, y]) => [x + HX, y + HY])).filter(P => P.length > 4)), inn = new Float32Array(HN); for (let i = 0; i < HN; i++) inn[i] = S[i] > .5 && !un[i] ? 1 : 0;
  // Tel yönü: ışık geçişlerinin yapı tensörü; belirsiz yerde tepeden dökülen olağan akış
  const T1 = fillBlur(T, inn, HWD, HHT, 1.1), Jx = new Float32Array(HN), Jy = new Float32Array(HN), E = new Float32Array(HN);
  for (let y = 1; y < HHT - 1; y++) for (let x = 1; x < HWD - 1; x++) { const i = y * HWD + x; if (!inn[i] || !inn[i - 2] || !inn[i + 2] || !inn[i - 2 * HWD] || !inn[i + 2 * HWD]) continue; const a = T1[i + 1] - T1[i - 1], b = T1[i + HWD] - T1[i - HWD]; Jx[i] = a * a - b * b; Jy[i] = 2 * a * b; E[i] = a * a + b * b; }
  const jx = blur(Jx, HWD, HHT, 4), jy = blur(Jy, HWD, HHT, 4), e = blur(E, HWD, HHT, 4), em = pick(e.filter((v, i) => i % 7 === 0 && inn[i]), .5) || 1e-6, ox = new Float32Array(HN), oy = new Float32Array(HN); let coh = 0, cn = 0;
  let px = 0, pn = 0; h.line.forEach((v, i) => { if (v != null && v > (Math.max(...h.line.filter(q => q != null)) - .05)) { px += (i - 4) * .2 * hw; pn++; } }); const part = pn ? px / pn : 0;
  for (let i = 0; i < HN; i++) { const x = HX + i % HWD, y = HY + (i / HWD | 0), dx = x - part * .6, dy = y + 92, fl = Math.atan2(y > -40 ? Math.max(dy, 40) : dy < 0 ? -dy * .7 + 18 : dy, (y > -40 ? .35 : 1) * dx || .01), m = Math.hypot(jx[i], jy[i]) / (e[i] + 1e-7), k = inn[i] ? clamp(m * 1.5, 0, 1) * clamp(e[i] / em, 0, 1) * hm.q : 0; if (inn[i] && i % 5 === 0) { coh += m; cn++; } const a = Math.atan2(jy[i], jx[i]) + Math.PI; ox[i] = k * Math.cos(a) + .12 * Math.cos(2 * fl); oy[i] = k * Math.sin(a) + .12 * Math.sin(2 * fl); }
  const fx = blur(ox, HWD, HHT, 5), fy = blur(oy, HWD, HHT, 5); let a = ''; for (let j = 0; j < OG.h; j++) for (let i = 0; i < OG.w; i++) { const k = clamp(OG.y + j * OG.d - HY, 0, HHT - 1) * HWD + clamp(OG.x + i * OG.d - HX, 0, HWD - 1); let t = Math.atan2(fy[k], fx[k]) / 2; if (t < 0) t += Math.PI; a += B64[Math.floor(t / Math.PI * 63.99)]; }
  // Tutamlar: parlaklığı tel boyunca ortala, sonra ışık ve gölge kümelerini izle
  const wide = fillBlur(T, inn, HWD, HHT, 26), Z = new Float32Array(HN), far = fillBlur(T, inn, HWD, HHT, 9); for (let i = 0; i < HN; i++) Z[i] = inn[i] ? clamp(T1[i] - wide[i], -1.2, 1.2) : (S[i] > .3 ? clamp(far[i] - wide[i], -1, 1) : 0);
  const comb = Z => { const Q = new Float32Array(HN); for (let y = 0; y < HHT; y++) for (let x = 0; x < HWD; x++) { const i = y * HWD + x; if (S[i] < .4) continue; let s = Z[i], n = 1; for (const d of [-1, 1]) { let X = x, Y = y, t = Math.atan2(fy[i], fx[i]) / 2, ux = Math.cos(t) * d, uy = Math.sin(t) * d; for (let k = 0; k < 11; k++) { X += ux * 1.6; Y += uy * 1.6; const j = Math.round(Y) * HWD + Math.round(X); if (!(S[j] > .45)) break; s += Z[j]; n++; t = Math.atan2(fy[j], fx[j]) / 2; let vx = Math.cos(t), vy = Math.sin(t); if (vx * ux + vy * uy < 0) { vx = -vx; vy = -vy; } ux = vx; uy = vy; } } Q[i] = s / n; } return Q; }, Q = comb(comb(Z));       // iki tur: kümeler tel boyunca uzar
  const val = []; for (let i = 0; i < HN; i += 5) if (inn[i]) val.push(Q[i]); const mid = pick(val), sd = Math.max(.05, (pick(val, .84) - pick(val, .16)) / 2), gain = Math.min(1 / sd, 9);
  const R = blur(Q.map((v, i) => { if (S[i] < .4) return 0; const x = HX + i % HWD, y = HY + (i / HWD | 0); return clamp((v - mid) * gain, -2.5, 2.5) * .85 + (-.5 * x / 95 - .55 * (y + 30) / 100) * .55 - .1; }), HWD, HHT, 1.9), ng = R.map(v => -v);
  const lay = (f, t, min) => region(f, HWD, HHT, t, { ...O, min, sm: 2.6, tol: .3 });
  // Kısa saçta kalem çizgisi için aynı siluetin ölçüsü: 13 ışın + 9 sütun saç çizgisi
  const isH = (x, y) => S[clamp(Math.round(y - HY), 0, HHT - 1) * HWD + clamp(Math.round(x - HX), 0, HWD - 1)] > .5, r = Array.from({ length: 13 }, (_, a) => { const t = Math.PI * (1 + a / 12); let e = hw * 1.04; for (let q = hw * .9; q < hw * 2.1; q++) if (isH(Math.cos(t) * q, -4 + Math.sin(t) * q)) e = q; return e / hw; }), n = Array.from({ length: 9 }, (_, i) => { const X = (i - 4) * .2 * hw * 1.06; let run = 0; for (let y = -26; y > -130; y--) { if (isH(X, y)) { if (++run > 3) return (-4 - y - 3) / hw; } else run = 0; } return null; });
  n.forEach((v, i) => { if (v == null) n[i] = n[8 - i] ?? .9; }); const sm3 = L => L.map((v, i) => r2(.22 * L[Math.max(0, i - 1)] + .56 * v + .22 * L[Math.min(L.length - 1, i + 1)]));
  // Uzun saçta boynun arkası
  const bk = []; if (long) for (let y = 40; y <= 160; y += 12) { const k = (y - HY) * HWD; let l = 0, r = 0; for (let x = 0; x < HWD; x++) if (S[k + x] > .5) { if (!l) l = x; r = x; } if (l && l + HX < 0 && r + HX > 0) bk.push([y, l + HX, r + HX]); }
  let top = 0; for (let y = 0; y < HHT && !top; y++) for (let x = 170; x < 230; x++) if (S[y * HWD + x] > .5) { top = y + HY; break; }
  // saç rengi yalnız kütlenin içinden okunur
  const core = blur(inn, HWD, HHT, 4), cl = []; for (let i = 0; i < HN; i += 3) if (core[i] > .93) { const k = (PY[i] | 0) * H.w + (PX[i] | 0); cl.push([116 * (2 ** H.T[k]) ** (1 / 3) - 16, H.A[k], H.B[k]]); } const q3 = q => pick(cl.map(c => c[0]), q), col = cl.length > 120 ? { H: [q3(.5), pick(cl.map(c => c[1])), pick(cl.map(c => c[2]))], dark: q3(.15), light: q3(.9) } : null;
  return { col, o, r: sm3(r), n: sm3(n), mid: hm.len > 0 ? 1 : 0, l: lay(R, .6, 70), d: lay(ng, .75, 70), s: lay(R, 1.35, 30), a, bk, long: long ? 1 : 0, top: r1(top), coh: r2(coh / Math.max(1, cn)) };
}
/** Kel ya da çok seyrek saçta gerçek kafa kubbesi: kişi maskesinin üst sınırı (9 ışın) */
function skull(C, H, D, out, who) {
  const hw = -D[234][0], r = Array.from({ length: 9 }, (_, i) => { const t = Math.PI * (1.12 + .76 * i / 8), c = Math.cos(t), s = Math.sin(t); let last = 0; for (let q = hw * .8; q < hw * 1.75; q += 1.5) { const [X, Y] = out(c * q, -4 + s * q); if (X < 1 || Y < 1 || X > H.w - 2 || Y > H.h - 2 || !H.ok[(Y | 0) * H.w + (X | 0)]) return null; if (who[Math.round(Y / 2) * 320 + Math.round(X / 2)] > .5) last = q; else if (q - last > 8) break; } return last || null; });
  const ok = r.filter(v => v); if (ok.length < 5) return null; const base = r.map((_, i) => hw * mix(1.02, 1.36, Math.sin(Math.PI * (.12 + .76 * i / 8)))), m = pick(r.map((v, i) => v && v / base[i]).filter(Boolean)); let q = r.map((v, i) => { const a = v || r[8 - i], b = r[8 - i] || a; return clamp(a ? (a + b) / 2 / base[i] : m, .92, 1.08); }); for (let n = 0; n < 3; n++) q = q.map((v, i) => (q[Math.max(0, i - 1)] + 2 * v + q[Math.min(8, i + 1)]) / 4); return q.map((v, i) => r1(v * base[i]));
}
/** Kulak: yüz ağının hemen dışında ten rengi görünen şeridin genişliği */
function ears(C, H, D, out, hm, k) {
  const v = [-1, 1].map(s => { const w = []; for (let y = 2; y <= 30; y += 4) { let e = -D[234][0]; let q = 2, hit = 0; for (; q < 34; q += 1.5) { const [X, Y] = out(s * (e + q), y); if (X < 1 || Y < 1 || X > H.w - 2 || Y > H.h - 2) break; const i = Math.round(Y / 2) * 320 + Math.round(X / 2), A = samp(H, H.A, X, Y), B = samp(H, H.B, X, Y); if (hm.who[i] < .5 || hm.h.hair && hm.h.hair[i] || Math.hypot(A - k.a, B - k.b) > 13) break; hit = q; } w.push(hit); } return pick(w, .6); });
  const m = Math.max(...v); return m > 4 ? r2(clamp(.55 + m / 26, .8, 1.35)) : 1;
}
/** Altın halka küpe: kulak memesi altında, ten ve saçtan belirgin sarı, küçük ve derli toplu bir leke arar */
function hoop(at, D, m) {
  const sk = m.sk.raw, hs = Math.atan2(sk[2], sk[1]) * 57.3, H = m.h.H || [0, 0, 0], e = -D[132][0]; let hit = 0;
  for (const s of [-1, 1]) {
    let n = 0, x0 = 99, x1 = -99, y0 = 999, y1 = -999, edge = 0, all = 0;
    for (let y = 24; y <= 84; y++) for (let x = Math.round(e) - 4; x <= e + 34; x++) {
      const c = at(s * x, y); if (!c) continue; all++; const L = 116 * (2 ** c[0]) ** (1 / 3) - 16, hu = Math.atan2(c[2], c[1]) * 57.3; if (L < 38 || Math.hypot(c[1], c[2]) < 26 || hu < Math.max(62, hs + 14) || hu > 98 || Math.hypot(L - H[0], (c[1] - H[1]) * 1.4, c[2] - H[2]) < 22) continue;
      n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (x > e + 32 || y > 82 || y < 26) edge++;
    }
    if (n > 14 && n < 260 && y1 - y0 < 34 && y1 - y0 > 5 && x1 - x0 < 28 && edge < 7 && all > 500) hit++;
  }
  return hit > 1 ? 1 : 0;       // tek yanda sarı leke çoğu kez arka plandır
}

/* ------------------------------------------------ hepsi bir arada ------------------------------------------------ */
const DEF_BROW = D => { const pr = [[107, 55], [66, 65], [105, 52], [63, 53], [70, 46]].map(([a, b]) => [-(D[a][0] + D[b][0]) / 2, (D[a][1] + D[b][1]) / 2]); return { p: Array.from({ length: 12 }, (_, k) => { const t = k / 11 * 4, i = Math.min(3, t | 0), u = t - i; return [r1(mix(pr[i][0], pr[i + 1][0], u)), r1(mix(pr[i][1], pr[i + 1][1], u)), r1(7.5 * (k < 1 ? .7 : k < 7 ? 1 : mix(1, .25, (k - 7) / 4)))]; }), c: .8, t: 7.5 }; };
/** Çerçeveyi temizler: izlenen yolu en yakın yuvarlatılmış dikdörtgenle (süperelips) harmanlar */
function lensShape(fr) {
  let r = fr.r; for (let n = 0; n < 2; n++) r = r.map((v, i) => .25 * r[(i + NA - 1) % NA] + .5 * v + .25 * r[(i + 1) % NA]);
  const P = r.map((v, a) => { const t = a / NA * Math.PI * 2; return [Math.cos(t) * v, Math.sin(t) * v]; }), x0 = pick(P.map(p => p[0]), .06), x1 = pick(P.map(p => p[0]), .94), y0 = pick(P.map(p => p[1]), .06), y1 = pick(P.map(p => p[1]), .94), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = (x1 - x0) / 2, h = Math.max((y1 - y0) / 2, w * .66), Q = P.map(([x, y]) => [x - cx, y - cy]);
  let best = null; for (let n = 2.4; n <= 5; n += .4) for (const sc of [.96, 1, 1.04]) { const e = avg(Q.map(([x, y]) => { const l = Math.hypot(x, y), c = x / l, s = y / l; return Math.abs(l - 1 / (Math.abs(c / (w * sc)) ** n + Math.abs(s / (h * sc)) ** n) ** (1 / n)); })); if (!best || e < best.e) best = { e, n, sc }; }
  const c = [fr.c[0] + cx, fr.c[1] + cy], R = Array.from({ length: NA }, (_, a) => { const t = a / NA * Math.PI * 2, co = Math.cos(t), si = Math.sin(t); let real = 0, bd = 9; Q.forEach(([x, y]) => { const d = Math.abs(Math.atan2(y * co - x * si, x * co + y * si)); if (d < bd) { bd = d; real = Math.hypot(x, y); } }); return mix(1 / (Math.abs(co / (w * best.sc)) ** best.n + Math.abs(si / (h * best.sc)) ** best.n) ** (1 / best.n), real, .62); });
  return { r: R.map((v, i) => r1(.2 * R[(i + NA - 1) % NA] + .6 * v + .2 * R[(i + 1) % NA])), c: c.map(r1) };
}
/** Yumuşak gölgelendirme ızgarası: 5 birimde bir, 64 basamak */
const SG = { x: -110, y: -130, d: 5, w: 45, h: 49 };
/**
 * raw: detect() çıktısı; m: {F, wl, gap, R (planes), sk (ten), h (saç okuması), sun, lab (rgb→Lab)}
 * Dönen p küçük bir JSON'dur (birkaç KB metin kontur).
 */
export function trace(raw, m) {
  const sh = shape(m.F, m.wl, m.gap), { D } = sh, H = layers(raw.hd, m.lab), Q = raw.pts.map(p => [p[0] * 2, p[1] * 2]), C = warp(D, Q, sh.S, raw.tris, H, prior0), out = outside(D, Q);
  const t0 = Math.log2(((m.sk.raw[0] + 16) / 116) ** 3), k = { t0, a: m.sk.raw[1], b: m.sk.raw[2], who: m.R.who, grey: m.sk.grey, q: clamp((raw.res - 40) / 90, .3, 1) * clamp((m.sk.raw[0] - 18) / 32, .35, 1), mask: [], gl: D[9], tip: D[4][1], hw: -D[234][0] };
  const at = (x, y) => { const [u, v] = px2(x, y), i = Math.round(v) * GW + Math.round(u); let X, Y; if (C.W[i] > 0) { X = C.X[i]; Y = C.Y[i]; } else [X, Y] = out(x, y); return X < 1 || Y < 1 || X > H.w - 2 || Y > H.h - 2 || !H.ok[Math.round(Y) * H.w + Math.round(X)] ? null : [samp(H, H.T, X, Y), samp(H, H.A, X, Y), samp(H, H.B, X, Y)]; };
  // gözlük: çerçeveyi iz, altındaki şeridi ten okumasından çıkar
  const fr = traceFrame(at, D), glass = m.sun || fr.s + fr.low > 34 && fr.low > 12; if (glass) for (const s of [-1, 1]) { const ring = o => fr.r.map((r, a) => { const t = a / NA * Math.PI * 2; return [s * (fr.c[0] + Math.cos(t) * (r + o)), fr.c[1] + Math.sin(t) * (r + o)]; }); for (let a = 0; a < NA; a++) { const b = (a + 1) % NA, p = ring(-4.5), q = ring(4.5); k.mask.push([p[a], p[b], q[b], q[a]]); } k.mask.push([[s * 2, fr.c[1] - 16], [s * (fr.c[0] - fr.r[16] + 4), fr.c[1] - 20], [s * (fr.c[0] - fr.r[16] + 4), fr.c[1] - 4], [s * 2, fr.c[1] - 5]]); if (m.sun) k.mask.push(ring(2)); }
  // sakal önce: bulunduğu yer gölge sayılmasın
  const B = beardMap(C, D, k), lo = Math.min(B.mus, B.chin), soft = (B.mus + B.chin + B.jaw) / 3, type = m.paint ? 'none' : B.mus > .5 && B.chin > .33 ? B.jaw > .45 && B.side > .5 ? 'beard' : 'goatee' : B.mus > .55 ? 'moustache' : lo > .165 && soft > .2 ? 'stubble' : 'none';
  const W = skinWeight(C, D, { ...k, hair: m.h.hair }); if (type !== 'none') { const c = type === 'stubble' ? .16 : .3; for (let i = 0; i < GN; i++) if (B.o[i] > c) W[i] = 0; }
  if (m.sun) for (const s of [-1, 1]) for (let y = -34; y < 24; y += .6) for (let x = 6; x < 74; x += .6) { const [u, v] = px2(s * x, y), i = Math.round(v) * GW + Math.round(u); if (i >= 0 && i < GN) W[i] = 0; }
  const X = tones(C, W, k), neg = X.T.map(v => -v), p = { sh: { u: r1(sh.u), v: r1(sh.v) } };
  p.o = [21, 127, 234, 93, 132, 58, 172, 136, 150, 149, 176, 148].map(i => [r1(-D[i][0]), r1(D[i][1])]);
  // çene hattı içbükey olmasın (açık ağız ve el izi çukur bırakabiliyor)
  for (let n = 0; n < 6; n++) for (let i = 3; i < 12; i++) { const a = p.o[i - 1], b = p.o[i + 1] || [0, 110], q = p.o[i], t = clamp((q[1] - a[1]) / (b[1] - a[1] || 1), 0, 1), x = mix(a[0], b[0], t); if (q[0] < x + .6) q[0] = r1(x + .6); }
  p.t = { d: region(neg, GW, GH, .84, { ...CH, min: 60, sm: 1.6 }), s: region(neg, GW, GH, .36, { ...CH, min: 95, sm: 1.6 }), l: region(X.T, GW, GH, .27, { ...CH, min: 55, sm: 1.5 }), h: region(X.T, GW, GH, .5, { ...CH, min: 30, sm: 1.4 }), f: region(X.fine, GW, GH, .12, { ...CH, min: 13, sm: .8, tol: .22, thin: 1 }) };
  { const g = blur(X.T, GW, GH, 3.6); let s = ''; for (let j = 0; j < SG.h; j++) for (let i = 0; i < SG.w; i++) { const [u, v] = px2(SG.x + i * SG.d, SG.y + j * SG.d); s += B64[clamp(Math.round((g[clamp(Math.round(v), 0, GH - 1) * GW + clamp(Math.round(u), 0, GW - 1)] + 1.4) * 29), 0, 63)]; } p.g = s; }
  p.e = eyes(D, sh, m.sun ? 1 : glass ? .35 : 0, X.fine); p.b = (!m.sun && brows(C, D, k)) || DEF_BROW(D); p.n = nose(D); p.m = lips(D);
  if (type !== 'none') { const o = B.o, full = new Float32Array(GN), lw = -D[61][0]; for (let i = 0; i < GN; i++) { const x = Math.abs(i % GW / GS + GX), y = (i / GW | 0) / GS + GY; full[i] = B.M[i] ? 0 : o[i] * (type === 'beard' || type === 'stubble' ? 1 : 1 - sm((x - lw * mix(.98, 1.25, sm((y - D[13][1]) / 14))) / 11)); } p.bd = { type, s: region(blur(full, GW, GH, type === 'stubble' ? 14 : 4), GW, GH, type === 'stubble' ? .085 : .18, { ...CH, min: 90, sm: 2.4, tol: .5, hole: 200 }) }; if (type !== 'stubble') p.bd.c = region(blur(full.map((v, i) => { const y = (i / GW | 0) / GS + GY; return v / clamp(mix(B.mus, B.chin, sm((y - D[0][1]) / (D[17][1] - D[0][1]))), .35, 1); }), GW, GH, 1.3), GW, GH, .58, { ...CH, min: 80, sm: 1.8, hole: 150 }); }
  if (glass) { p.gl = lensShape(fr); p.glCol = fr.col; }
  const hm = { h: m.h, side: m.side, out: m.out, wl: m.wl, yaw: m.yaw, len: m.len, who: m.R.who, q: k.q, skin: [t0, k.a, k.b], brow: [at(...D[10]), at(...D[109]), at(...D[338]), at(...D[151])].filter(Boolean) }; if (m.side) p.h = hairTrace(C, H, D, out, hm) || undefined; else { const r = skull(C, H, D, out, m.R.who); if (r) p.sk = r; }
  p.ear = ears(C, H, D, out, hm, k); p.ring = hoop(at, D, m);
  return { p, type, glass };
}

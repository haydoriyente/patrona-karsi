// Patrona Karşı — besteler. Tümü özgündür. La hicaz / La kürdi; yalnız final sahnesi La majör.
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = s => SEMI[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12 * (+s.at(-1) + 1);
const bar = s => s.trim().split(/\s+/).map(x => x === '.' ? 0 : midi(x));
export const CHORD = {
  A: ['A3', 'C#4', 'E4'], Bb: ['Bb3', 'D4', 'F4'], Gm: ['G3', 'Bb3', 'D4'], Dm: ['A3', 'D4', 'F4'],
  F: ['A3', 'C4', 'F4'], C: ['G3', 'C4', 'E4'], Am: ['A3', 'C4', 'E4'],
  Dm9: ['F3', 'C4', 'E4'], Gm7: ['F3', 'Bb3', 'D4'], A7: ['G3', 'C#4', 'E4'], BbM7: ['A3', 'D4', 'F4'],
  AM: ['A3', 'C#4', 'E4'], DM: ['A3', 'D4', 'F#4'], EM: ['G#3', 'B3', 'E4'], Fsm: ['A3', 'C#4', 'F#4'],
};
for (const k in CHORD) CHORD[k] = CHORD[k].map(midi);
export const ROOT = { A: 33, Bb: 34, Gm: 31, Dm: 38, F: 29, C: 36, Am: 33, Dm9: 38, Gm7: 31, A7: 33, BbM7: 34, AM: 33, DM: 38, EM: 28, Fsm: 30 };

const RUN_A = [
  'A4 . A4 Bb4 C#5 . Bb4 . A4 . . E4 A4 . . .', 'Bb4 . Bb4 C#5 D5 . C#5 . Bb4 . A4 . Bb4 . . .',
  'C#5 . C#5 D5 E5 . D5 C#5 Bb4 . . . C#5 . D5 .', 'E5 . . D5 C#5 . Bb4 . A4 . . . . . E5 .',
  'A4 . A4 Bb4 C#5 . E5 . F5 . E5 . C#5 . . .', 'D5 . D5 F5 E5 . D5 . C#5 . Bb4 . D5 . . .',
  'G5 . F5 E5 D5 . Bb4 . D5 . E5 . F5 . G5 .', 'E5 . C#5 . Bb4 C#5 Bb4 . A4 . . . A4 . . .',
].map(bar);
const RUN_B = [
  'F5 . . D5 F5 . G5 . A5 . . . F5 . D5 .', 'E5 . . C5 E5 . F5 . G5 . . . E5 . C5 .',
  'D5 . . Bb4 D5 . E5 . F5 . E5 . D5 . Bb4 .', 'C#5 . D5 . E5 . . . C#5 . Bb4 . A4 . . .',
  'F5 F5 . D5 F5 . G5 . A5 . G5 . F5 . D5 .', 'E5 E5 . C5 E5 . G5 . F5 . E5 . D5 . C5 .',
  'D5 . Bb4 . D5 . F5 . E5 . D5 . C#5 . Bb4 .', 'A4 . C#5 . E5 . G5 . F5 E5 D5 C#5 Bb4 . A4 .',
].map(bar);
const RUN_CH = 'A Bb A A A Bb Gm A Dm C Bb A Dm C Bb A'.split(' ');
// trance: kendi yazdığımız iki ölçülük döngü bas + seyrek, süslü ezgi [adım, nota, uzunluk, kaynak]
const OST = [
  'A2 . . E2 . . G2 . A2 . . . Bb2 . G2 .', 'A2 . . E2 . . D2 . C#2 . . D2 E2 . . .',
].map(bar);
const phrase = s => s.split(',').map(x => x.trim().split(' ')).map(([at, n, len, from]) => [+at, midi(n), +len, from && midi(from)]);
const LEAD = [
  '0 E5 7 D5, 8 F5 1, 9 E5 5', '2 C#5 2, 4 D5 2, 6 C#5 1, 7 Bb4 2, 9 A4 6 Bb4',
  '0 A4 3 G4, 6 C#5 2, 8 E5 8 C#5', '4 G5 2, 6 F5 1, 7 E5 1, 8 D5 6 E5',
  '0 A5 9 E5, 12 G5 2, 14 F5 2', '0 E5 3 F5, 4 D5 2, 6 E5 1, 7 D5 1, 8 C#5 7',
  '0 Bb4 4 A4, 4 C#5 2, 6 E5 2, 8 G5 7 F5', '0 F5 1, 1 E5 3, 4 D5 2 E5, 6 C#5 2, 8 Bb4 2 C#5, 10 A4 6 Bb4',
].map(phrase);
// boss saldırı ezgisi (theremin), [adım, nota, uzunluk, kaynak]
const ALIEN = [
  '0 A5 6 E5, 8 Bb5 6', '0 A5 4, 6 E5 2, 8 C#6 7 A5',
  '0 D6 6 A5, 8 C#6 4, 12 Bb5 3', '0 A5 3, 4 Bb5 3, 8 C#6 3, 12 E6 4 C#6',
].map(phrase);

const MENU_M = [
  'A4 . . . C5 . D5 . E5 . . . . . D5 .', 'C5 . . . Bb4 . . . A4 . . . . . . .',
  'F4 . . . A4 . Bb4 . C5 . . . D5 . C5 .', 'Bb4 . . . . . A4 . G4 . . . E4 . . .',
].map(bar);
const MENU_CH = 'Am Gm F C Am Gm Bb Am'.split(' ');
const WIN_JINGLE = [
  'A4 . C#5 . E5 . A5 . . . E5 . A5 . . .', 'Bb5 . . A5 . . G5 . A5 . . . . . . .',
].map(bar);
const WIN_M = [
  'C#5 . . . E5 . . . D5 . . . Bb4 . . .', 'C#5 . . . . . . . A4 . . . . . . .',
  'D5 . . . F5 . . . E5 . . . D5 . . .', 'E5 . . . . . C#5 . A4 . . . . . . .',
].map(bar);
const WIN_CH = 'A Bb A A Dm Bb A A'.split(' ');

// ---------- Kahramanın imzası: 1-2-3-5, kısa-kısa-kısa-uzun. Her parçada döner ----------
const HOOK = { home: [69, 70, 73, 76], minor: [69, 70, 72, 76], major: [69, 71, 73, 76] };
function hook(I, b, t, d, s, kind, play) {
  const k = [0, 2, 3, 6].indexOf(s);
  if (k >= 0) play(HOOK[kind][k], [2, 1, 3, 8][k]);
}
// 4 ölçülük A ve B ezgileri; 16 ölçü = A A B B, 8. ve 16. ölçüde imza
const song = (a, b, chA, chB) => {
  const A = a.map(phrase), B = b.map(phrase), ca = chA.split(' '), cb = chB.split(' ');
  return (i, len = 16) => {
    const s = i % len, n = (i / len | 0) % 16, part = n >= 8;
    return { s, n, B: part, ch: (part ? cb : ca)[n % 8], notes: n % 8 === 7 ? [] : (part ? B : A)[n % 4].filter(e => e[0] === s) };
  };
};

const KOPRU = song([
  '0 D5 2, 2 E5 2, 4 F5 2, 6 A5 5, 12 G5 2, 14 F5 2', '0 E5 3, 4 D5 2, 6 C#5 2, 8 D5 6',
  '0 F5 3, 3 F5 1, 4 G5 2, 6 F5 2, 8 D5 4, 12 Bb4 4', '0 C#5 2, 2 E5 2, 4 G5 2, 6 F5 2, 8 E5 8',
], [
  '0 A5 6, 6 F5 2, 8 C6 6, 14 A5 2', '0 G5 6, 6 E5 2, 8 C6 4, 12 Bb5 4',
  '0 A5 3, 3 F5 3, 6 D5 3, 9 F5 3, 12 A5 4', '0 Bb5 2, 2 A5 2, 4 G5 2, 6 F5 2, 8 E5 2, 10 D5 2, 12 C#5 4',
], 'Dm Dm Bb A Dm C Bb A', 'F C Dm A Bb C F A');
const RAY = song([
  '0 E5 4, 10 F5 2, 12 E5 4', '6 C5 6', '0 D5 3, 3 Bb4 8', '8 A4 8',
], [
  '0 A5 6, 8 G5 2, 10 F5 6', '4 E5 2, 6 D5 8', '0 F5 4, 6 D5 4, 12 Bb4 4', '0 C#5 6, 8 E5 8',
], 'Am Am Bb Am Am Am Gm A', 'Dm Dm Bb Bb Gm Gm A A');
const DENIZ = song([ // 9/8: ölçüde 18 adım
  '0 A4 2, 2 C#5 2, 4 E5 3, 8 D5 2, 10 C#5 2, 12 Bb4 2, 14 C#5 4', '0 E5 6 D5, 8 F5 2, 10 E5 2, 12 C#5 6',
  '0 D5 2, 2 F5 2, 4 Bb5 7 A5, 12 A5 2, 14 G5 2, 16 F5 2', '0 E5 4 F5, 4 D5 2, 6 C#5 2, 8 Bb4 4, 12 A4 6 Bb4',
], [
  '0 A5 7 F5, 8 G5 2, 10 F5 2, 12 E5 2, 14 F5 4', '0 E5 4, 4 G5 4, 8 C6 4, 12 A5 6 G5',
  '0 Bb5 4 A5, 4 G5 4, 8 D5 4, 12 F5 2, 14 G5 4', '0 A5 2, 2 G5 2, 4 F5 2, 6 E5 2, 8 D5 2, 10 C#5 2, 12 E5 6',
], 'A A Bb A A Gm Bb A', 'Dm Dm C F Bb Gm Bb A');
const ASANSOR = song([
  '0 A5 6, 6 F5 2, 8 E5 8', '0 D5 4, 4 F5 4, 10 Bb5 6', '0 G5 6, 8 E5 2, 10 G5 6', '0 A5 4, 4 C6 4, 8 A5 8',
], [
  '0 F5 3, 3 A5 3, 6 D6 6, 12 C6 4', '0 Bb5 6, 6 A5 2, 8 G5 8', '0 F5 6, 8 E5 3, 11 D5 5', '0 C#5 4, 4 E5 4, 8 G5 4, 12 Bb5 4',
], 'Dm9 Gm7 C F Dm9 Gm7 A7 Dm9', 'BbM7 C F Dm9 Gm7 A7 Dm9 A7');
const KABLO = song([
  '0 A4 3, 3 Bb4 3, 6 A4 4, 12 E4 4', '0 A4 3, 3 Bb4 3, 6 C#5 8', '0 D5 3, 3 C#5 3, 6 Bb4 6, 12 A4 4', '0 G4 3, 3 Bb4 3, 6 E4 8',
], [
  '0 E5 8, 8 F5 8', '0 E5 8, 8 C#5 8', '0 G5 8 E5, 8 F5 8', '0 Bb5 14 A5',
], 'Am Am Bb Am Am Am Gm A', 'A A Bb Bb Gm Gm A A');
const DEV = song([
  '0 E5 8, 8 A5 8', '0 A5 6, 6 G5 2, 8 F5 8', '0 D5 8, 8 F5 8', '0 E5 12, 12 C#5 4',
], [
  '0 A5 8, 8 D6 8', '0 C6 8, 8 G5 8', '0 Bb5 8, 8 F5 8', '0 E5 4, 4 G5 4, 8 Bb5 4, 12 C#6 4',
], 'Am F Dm A Am Bb Gm A', 'Dm C Bb A Dm F Bb A');
const SON_CH = 'AM Fsm DM EM AM Fsm DM EM DM EM AM Fsm DM EM AM AM'.split(' ');
const SON = [
  '0 E5 8, 8 C#5 8', '0 A4 6, 8 C#5 8', '0 D5 6, 6 F#5 2, 8 A5 8', '0 G#5 8, 8 B5 8',
].map(phrase);

export const TRACKS = {
  run: {
    bpm: 132, swing: 0.1,
    step({ I }, b, i, t, x, d) {
      const s = i % 16, n = (i / 16 | 0) % 16, ch = RUN_CH[n], B = n >= 8;
      const m = (B ? RUN_B : RUN_A)[n % 8][s];
      if (s === 0 || s === 8 || s === 10 || (B && (s === 4 || s === 12))) I.kick(b, t, 0.34);
      if (s === 4 || s === 12) I.snare(b, t, x > 0.25 ? 0.22 : 0.15);
      // düm tek: maksum kalıbı
      if (s === 0 || s === 8) I.dum(b, t, 0.2);
      if (s === 2 || s === 6 || s === 12) I.tek(b, t, 0.15);
      // funk bas: kök, oktav, senkop
      const bs = [0, -1, -1, 0, -1, -1, 12, -1, 0, -1, 0, -1, -1, 7, 12, 10][s];
      if (bs >= 0) I.bass(b, t, ROOT[ch] + (bs === 10 ? (ch === 'Gm' || ch === 'Dm' ? 10 : 12) : bs), d * (bs ? 1 : 1.8));
      if (s === 2 || s === 6 || s === 11 || s === 14) I.stab(b, t, ch, d * 0.9, x > 0.5 ? 0.052 : 0.04);
      if (m) I.pluck(b, t, m, 0.5);
      if (x > 0.25 && n % 8 === 3) hook(I, b, t, d, s, 'home', (m4, len) => I.bell(b, t, m4 + 12, d * len, 0.05));
      if (x > 0.25) I.hat(b, t, s % 4 === 2 ? 0.11 : s % 2 ? 0.035 : 0.06, s % 4 === 2 ? 0.07 : 0.03);
      if (x > 0.5) {
        if (s === 3 || s === 7 || s === 10 || s === 15) I.tek(b, t, 0.07);
        if (n % 4 === 3 && s >= 12) I.tek(b, t + d / 2, 0.11);
        if (s === 0 && n % 2 === 0) I.pad(b, t, ch, d * 30, 0.015);
      }
      if (x > 0.75) {
        if (m && s % 2 === 0) I.pluck(b, t, m - 12, 0.2);
        if (s === 14 && n % 8 === 7) for (let k = 0; k < 4; k++) I.snare(b, t + k * d / 2, 0.08 + k * 0.04);
        if (s === 0 && n % 4 === 0) I.brass(b, t, ROOT[ch] + 24, d * 5, 0.05);
      }
    },
  },
  trance: {
    bpm: 108, swing: 0.14, glide: 32, // ilk iki ölçüde önceki parçanın hızından süzülür
    step({ I, tone, noise }, b, i, t, x, d) {
      const s = i % 16, bars = i / 16 | 0, n = bars % 8, lvl = bars < 16 ? bars : 8 + (bars - 16) % 8;
      const o = OST[n % 2][s];
      if (o) I.bass(b, t, o, d * 2.6, 0.2);
      // kuru, sabit davul
      if (s === 0 || s === 7 || s === 10) I.kick(b, t, s ? 0.26 : 0.34);
      if (s === 4 || s === 12) noise(b, t, { dur: 0.09, f: 1500, q: 0.9, vol: 0.2 });
      if (s % 2 === 0) I.hat(b, t, s % 4 ? 0.07 : 0.04, 0.025);
      if (lvl >= 2) {
        if (s % 2) I.hat(b, t, 0.022, 0.05); // çalkalayıcı
        if (s === 14) I.tek(b, t, 0.08);
      }
      if (s === 0 && n % 2 === 0) I.drone(b, t, lvl >= 8 && n >= 4 ? 46 : 45, d * 31, 0.012 + Math.min(lvl, 14) * 0.0014);
      if (n === 7) hook(I, b, t, d, s, 'home', (m4, len) => I.lead(b, t, m4, d * len * 1.3, 0, 0.11));
      if (lvl >= 4 && n !== 7) for (const [at, m, len, from] of LEAD[n]) if (at === s) {
        I.lead(b, t, m, d * len * 1.05, from);
        if (lvl >= 12) I.pluck(b, t, m - 12, 0.16);
      }
      if (lvl >= 6 && (s === 3 || s === 11)) I.dum(b, t, 0.13);
      if (lvl >= 8 && (s === 6 || s === 9 || s === 15)) I.tek(b, t, 0.07);
      if (lvl >= 10 && s % 4 === 2) I.pluck(b, t, s === 14 ? 70 : 69, 0.13, 0.2);
      if (lvl >= 12) { // gerilim: tırmanan nefes + saat
        if (s % 4 === 0) I.type(b, t, 0.05);
        if (s === 0 && n % 2 === 0) noise(b, t, { dur: d * 31, f: 300, f2: 4200, q: 3, vol: 0.05, a: d * 28 });
      }
    },
  },
  boss: {
    bpm: 142, swing: 0, gain: 1.35,
    step({ I, noise, tone }, b, i, t, x, d) {
      const s = i % 16, n = (i / 16 | 0) % 8, B = (i / 128 | 0) % 2 === 1;
      if (n === 7) hook(I, b, t, d, s, 'minor', (m4, len) => (b.full ? I.brass : I.theremin)(b, t, b.full ? m4 - 12 : m4, d * len, 0, b.full ? 0.08 : 0.035));
      if (s === 0 || b.full === undefined) b.full = x >= 0.7; // durum ölçü başında değişir
      if (!b.full) { // sinsi takip
        if (s === 0 && n % 2 === 0) { I.drone(b, t, 33, d * 34, 0.09); I.drone(b, t, n % 4 ? 46 : 45, d * 34, 0.05); }
        if (s % 4 === 0) noise(b, t, { dur: 0.03, f: s % 8 ? 2100 : 3000, q: 9, vol: 0.3, rvb: 0.3 }); // saat
        if (s === 0 && n % 2 === 1) { // nefes al - ver
          noise(b, t, { dur: d * 7, f: 500, f2: 1100, q: 2.5, vol: 0.14, a: d * 5, rvb: 0.3 });
          noise(b, t + d * 8, { dur: d * 7, f: 900, f2: 350, q: 2.5, vol: 0.11, a: d, rvb: 0.3 });
        }
        if (s === 0 || (s === 3 && n % 2)) I.dum(b, t, s ? 0.14 : 0.22);
        if (s === 10 && n % 4 === 2) { I.tek(b, t, 0.1); I.tek(b, t + d / 2, 0.06); }
        if (s === 8 && n % 2 === 0) I.bass(b, t, n % 4 ? 34 : 33, d * 5, 0.13);
        if (s === 4 && n === 5) I.theremin(b, t, 76, d * 10, 69, 0.045);
        if (s === 8 && n === 3) I.phone(b, t, 0.022);
        if (x > 0.35 && (s === 6 || s === 7) && n % 2) I.type(b, t, 0.05);
        return;
      }
      if (s % 4 === 0 || s === 11) I.kick(b, t, 0.34);
      if (s === 4 || s === 12) I.snare(b, t, 0.2);
      if (s === 3 || s === 6 || s === 10) I.dum(b, t, 0.18);
      I.type(b, t, s % 4 === 2 ? 0.1 : 0.05);
      // trance döngüsü geri döner: bozuk ve ağır
      const o = OST[n % 2][s];
      if (o) {
        I.growl(b, t, o - 12, d * 2.8, 0.17);
        tone(b, t, { f: I.hz(o + 12), dur: d * 2, type: 'sawtooth', vol: 0.09, lp: 3000, lp2: 700, via: 'drv' });
      }
      if (s === 0 || (s === 7 && n % 2)) for (const m of n % 4 === 3 ? [58, 62, 65] : [57, 61, 64]) I.brass(b, t, m, d * 2.5, 0.04);
      for (const [at, m, len, from] of ALIEN[n % 4]) if (at === s && n >= 2 && n < 7) I.theremin(b, t, m, d * len, from, 0.075);
      // B bölümü: üflemeli karşı ezgi
      if (B && (s === 0 || s === 8) && n < 7) I.brass(b, t, [[64, 69], [65, 70], [69, 73], [70, 74], [74, 69], [73, 76], [70, 67]][n][s / 8], d * 7, 0.06);
      if (s === 8 && n % 4 === 1) I.phone(b, t, 0.04);
      if (s === 14 && n % 4 === 3) tone(b, t, { f: I.hz(100), dur: 0.5, vol: 0.09, rvb: 0.3 }); // satır sonu zili
      if (s === 12 && n === 7) for (let k = 0; k < 8; k++) I.type(b, t + k * d / 2, 0.08 + k * 0.012);
    },
  },
  kopru: { // metrobüs: hızlı surf-funk, korna vuruşları, turnike bipleri
    bpm: 152, swing: 0,
    step({ I, noise }, b, i, t, x, d) {
      const { s, n, B, ch, notes } = KOPRU(i), r = ROOT[ch];
      if (s === 0 || s === 6 || s === 8 || s === 10) I.kick(b, t, s % 8 ? 0.22 : 0.34);
      if (s === 4 || s === 12) I.snare(b, t, 0.22);
      if (s % 2 === 0) I.beep(b, t, s % 4 ? 100 : 96, s % 4 ? 0.022 : 0.012); // turnike
      if (s % 2 === 0) I.bass(b, t, r + [0, 0, 7, 7, 12, 12, 7, s === 14 && (ch === 'Dm' || ch === 'Gm') ? 10 : 12][s / 2], d * 1.7, 0.17);
      for (const [, m, len] of notes) { // surf: tremololu mızrap
        for (let k = 0; k < len; k += 2) I.pluck(b, t + k * d, m, k ? 0.27 : 0.4, d * 2.4);
        if (B || x > 0.6) I.brass(b, t, m - 12, d * len * 0.8, 0.05);
      }
      if (n % 8 === 7) hook(I, b, t, d, s, 'home', (m, len) => { I.brass(b, t, m, d * len, 0.08); I.pluck(b, t, m, 0.3); });
      if (n % 2 === 1 && (s === 10 || s === 13)) I.horn(b, t, s === 10 ? 69 : 70, d * (s === 10 ? 1.6 : 2.6), 0.05);
      if (x > 0.25) { I.hat(b, t, s % 4 === 2 ? 0.09 : 0.035); if (s === 2 || s === 11) I.stab(b, t, ch, d, 0.035); }
      if (x > 0.5) { if (s === 3 || s === 7 || s === 15) I.tek(b, t, 0.08); if (n % 4 === 3 && s >= 12) I.snare(b, t + d / 2, 0.08); }
      if (x > 0.75) {
        if (s === 0 && n % 4 === 0) noise(b, t, { dur: d * 24, type: 'highpass', f: 4000, vol: 0.07 });
        if (n % 4 === 2 && (s === 2 || s === 4)) I.horn(b, t, 76, d * 1.4, 0.04);
      }
    },
  },
  marmaray: { // denizin altı: derin dub, ta-tam ray ritmi; yüksek gerilimde ışıklar söner
    bpm: 112, swing: 0.08,
    step({ I, noise, tone }, b, i, t, x, d) {
      const { s, n, B, ch, notes } = RAY(i), r = ROOT[ch];
      if (s === 0 || b.dark === undefined) b.dark = x >= 0.7;
      if (b.dark) { // karanlık: seyrek ve ürkütücü
        if (s === 0 || s === 2) I.wheel(b, t, s ? 0.16 : 0.11);
        if (s === 0 && n % 2 === 0) I.drone(b, t, n % 4 ? 34 : 33, d * 33, 0.12);
        if (s === 8 || s === 11) I.dum(b, t, s === 8 ? 0.34 : 0.2); // kalp
        if (s === 4 && n % 2 === 1) tone(b, t, { f: I.hz(n % 4 === 1 ? 88 : 89), dur: 0.7, vol: 0.12, dly: 0.8, rvb: 0.7 }); // sonar
        if (s === 0 && n % 4 === 2) tone(b, t, { f: 1900, f2: 620, dur: d * 14, type: 'sawtooth', vol: 0.025, a: d * 7, lp: 2600, q: 7, vib: [23, 90], rvb: 0.7 }); // ray çığlığı
        if (s === 6 && n % 8 === 7) hook(I, b, t, d, s, 'minor', (m) => I.bell(b, t, m, 1.2, 0.035));
        return;
      }
      for (const k of [0, 2]) if (s % 8 === k) I.wheel(b, t, k ? 0.17 : 0.11); // ta-tam
      if (s === 0 || s === 10) I.kick(b, t, 0.3);
      if (s === 8) noise(b, t, { dur: 0.1, f: 1400, vol: 0.16, rvb: 0.6, dly: 0.3 });
      if (s === 0 || s === 3 || s === 11) I.bass(b, t, r + (s === 11 ? 7 : 0), d * (s ? 3 : 2.5), 0.2);
      if (s === 6 || (s === 14 && B)) I.dub(b, t, ch, d * 1.6, 0.045);
      for (const [, m, len] of notes) I.pluck(b, t, m, 0.3, d * len * 1.4);
      if (n % 8 === 7) hook(I, b, t, d, s, 'home', (m, len) => I.bell(b, t, m, d * len * 2, 0.075));
      if (x > 0.2) I.hat(b, t, s % 4 === 2 ? 0.07 : 0.022);
      if (x > 0.35) { if (s === 0 && n % 2 === 0) I.pad(b, t, ch, d * 30, 0.02); if (s === 7 || s === 15) I.tek(b, t, 0.07); }
      if (x > 0.5) {
        if (s === 0 && n % 4 === 3) noise(b, t, { dur: d * 16, f: 300, f2: 3000, q: 3, vol: 0.07, a: d * 13 });
        if (s % 4 === 2) I.beep(b, t, 93, 0.012);
      }
    },
  },
  vapur: { // güneşli, salınan 9/8; klarnet, akordeon, dalga ve martı
    bpm: 112, swing: 0.16, len: 18,
    step({ I, noise, tone }, b, i, t, x, d) {
      const { s, n, B, ch, notes } = DENIZ(i, 18), r = ROOT[ch];
      if (s === 0 || s === 8) I.dum(b, t, s ? 0.22 : 0.3);
      if (s === 4 || s === 12 || s === 14 || s === 16) I.tek(b, t, s === 14 ? 0.15 : 0.11);
      if (s === 0 || s === 12) I.kick(b, t, 0.26);
      if (s === 0 || s === 4 || s === 8 || s === 12 || s === 15) I.bass(b, t, r + [0, 7, 0, 12, 7][[0, 4, 8, 12, 15].indexOf(s)], d * (s === 12 ? 2.6 : 3), 0.18);
      if (s === 4 || s === 8 || s === 14) I.accord(b, t, ch, d * 2.2, x > 0.4 ? 0.026 : 0.02);
      for (const [, m, len, from] of notes) {
        I.clar(b, t, m, d * len, from, 0.13);
        if (B && x > 0.6) I.pluck(b, t, m - 12, 0.2);
      }
      if (n % 8 === 7) hook(I, b, t, d, s, 'home', (m, len) => { I.clar(b, t, m, d * len * 1.2); I.bell(b, t, m + 12, d * len, 0.03); });
      if (s === 0 && n % 2 === 0) noise(b, t, { dur: d * 34, type: 'lowpass', f: 500, f2: 1600, vol: 0.06, a: d * 16 }); // dalga
      if (s === 10 && n % 8 === 3) for (const k of [0, 3]) tone(b, t + k * d, { f: 1500, f2: 930, dur: d * 2.4, type: 'sawtooth', vol: 0.022, a: 0.03, lp: 3200, vib: [27, 55], rvb: 0.5 }); // martı
      if (x > 0.3) I.hat(b, t, s % 4 ? 0.022 : 0.055);
      if (x > 0.5 && (s === 2 || s === 6 || s === 10 || s === 17)) I.tek(b, t, 0.055);
      if (x > 0.75) { if (s % 2 === 0) I.pluck(b, t, CHORD[ch][s / 2 % 3] + 12, 0.1, d * 2); if (s >= 14 && n % 4 === 3) I.dum(b, t + d / 2, 0.14); }
    },
  },
  ofis: { // asansör bossa; gerilim arttıkça akort kayar, hızlanır, alarm çalar
    bpm: 118, swing: 0, rush: 0.3,
    step({ I, noise, tone }, b, i, t, x, d) {
      const { s, n, B, ch, notes } = ASANSOR(i), r = ROOT[ch];
      const wrong = Math.max(0, x - 0.4), bend = k => wrong * 110 * Math.sin(i * 0.37 + k);
      if (s === 0 || s === 8) I.kick(b, t, 0.22 + wrong * 0.2);
      if (s === 0 || s === 6 || s === 8 || s === 14) I.bass(b, t, r + (s === 6 || s === 14 ? 7 : 0), d * (s % 8 ? 1.8 : 4.5), 0.16);
      if ([0, 3, 6, 10, 12].includes(s)) noise(b, t, { dur: 0.025, f: 1750, q: 7, vol: 0.2 }); // rim: bossa klave
      I.hat(b, t, s % 4 === 2 ? 0.05 : 0.02, 0.04);
      if (s === 0 || s === 3 || s === 6 || s === 10 || s === 13) for (const [k, m] of CHORD[ch].entries()) I.ep(b, t, m, d * (s === 6 ? 3.5 : 1.8), 0.042, bend(k));
      for (const [, m, len] of notes) I.ep(b, t, m, d * len * 1.15, 0.12, bend(3));
      if (n % 8 === 7) hook(I, b, t, d, s, 'home', (m, len) => I.ep(b, t, m, d * len * 1.6, 0.13, bend(1)));
      // ofis gürültüsü: daktilo, zımba, klavye
      if (s === 2 || s === 7 || s === 11 || s === 15) I.type(b, t, 0.05);
      if (s === 12 && n % 2) { I.metal(b, t, 0.07); I.wheel(b, t + d / 2, 0.08); }
      if (s === 14 && n % 4 === 3) tone(b, t, { f: I.hz(100), dur: 0.6, vol: 0.06, rvb: 0.4 });
      if (x > 0.25 && s % 2 === 1) I.type(b, t, 0.028);
      if (x > 0.55) { if (s === 4 || s === 12) I.snare(b, t, 0.14); if (s === 8 && n % 2 === 0) I.phone(b, t, 0.03); }
      if (x > 0.7) { // alarm
        if (s % 8 === 0) tone(b, t, { f: I.hz(s ? 81 : 82), dur: d * 5, type: 'square', vol: 0.045, lp: 2600, hold: 0.85 });
        if (s % 4 === 2) I.dum(b, t, 0.2);
      }
      if (x > 0.85) { I.tek(b, t, 0.05); if (s === 0) I.drone(b, t, 33, d * 15, 0.05); }
    },
  },
  boss2: { // kablo patronu: karanlık, endüstriyel, ray ritmi
    bpm: 128, swing: 0, gain: 1.35,
    step({ I, noise, tone }, b, i, t, x, d) {
      const { s, n, B, ch, notes } = KABLO(i), r = ROOT[ch];
      if (s % 8 === 0 || s % 8 === 2) { I.wheel(b, t, s % 8 ? 0.16 : 0.11); I.kick(b, t, s % 8 ? 0.34 : 0.22); }
      if (s === 4 || s === 12) I.metal(b, t, 0.16);
      if ([0, 3, 6, 8, 11, 14].includes(s)) I.growl(b, t, r + (s !== 14 ? 0 : r === 33 ? 1 : r === 31 ? 2 : 0), d * 2, 0.15);
      if (s % 4 === 2) I.hat(b, t, 0.06);
      for (const [, m, len, from] of notes) {
        if (B) I.theremin(b, t, m, d * len, from, 0.07); else { I.brass(b, t, m, d * len, 0.065); I.pluck(b, t, m + 12, 0.16); }
      }
      if (n % 8 === 7) hook(I, b, t, d, s, 'minor', (m, len) => I.brass(b, t, m - 12, d * len * 1.2, 0.1));
      if (s === 0 && n % 2 === 0) I.drone(b, t, n % 4 ? 46 : 45, d * 31, 0.04);
      if (x > 0.3 && (s === 6 || s === 10)) I.dum(b, t, 0.18);
      if (x > 0.3 && s === 9 && n % 2) tone(b, t, { f: 2600, f2: 180, dur: 0.14, type: 'sawtooth', vol: 0.05, vib: [80, 300] }); // kıvılcım
      if (x > 0.6) { I.type(b, t, s % 4 === 2 ? 0.07 : 0.035); if (s === 2 || s === 10) I.stab(b, t, ch, d, 0.035); }
      if (x > 0.8) {
        if (s === 0 && n % 4 === 3) noise(b, t, { dur: d * 16, f: 400, f2: 4500, q: 3, vol: 0.09, a: d * 14 });
        if (s === 7 || s === 15) I.tek(b, t, 0.1);
      }
    },
  },
  final: { // uzaylı -> dev (şiddet 1): koro, darbuka fırtınası, minör imza, küçük bir göz kırpma
    bpm: 150, swing: 0,
    step({ I, tone }, b, i, t, x, d) {
      const { s, n, ch, notes } = DEV(i), r = ROOT[ch];
      if (s === 0 || b.giant === undefined) b.giant = x >= 0.95;
      const G = b.giant;
      if (s === 0 || s === 8 || (!G && (s === 4 || s === 12)) || (G && (s === 11))) I.kick(b, t, G ? 0.42 : 0.3);
      if (G ? s === 8 : s === 4 || s === 12) I.snare(b, t, G ? 0.3 : 0.2);
      // darbuka: devde her adımda
      if (s === 0 || s === 3 || s === 6 || s === 10 || (G && s === 14)) I.dum(b, t, G ? 0.26 : 0.18);
      if (G || s % 4 === 2) I.tek(b, t, s % 4 === 2 ? 0.12 : 0.05);
      if (s % 2 === 0) I.bass(b, t, r + (s % 8 === 6 ? 12 : 0), d * 1.8, G ? 0.19 : 0.16);
      if (s === 0) I.choir(b, t, ch, d * 15.5, G ? 0.04 : 0.02);
      for (const [, m, len, from] of notes) {
        if (G) { I.brass(b, t, m - 12, d * len, 0.085); I.brass(b, t, m, d * len, 0.035); }
        else I.theremin(b, t, m, d * len, from, 0.075);
      }
      if (n % 8 === 7) hook(I, b, t, d, s, 'minor', (m, len) => { I.brass(b, t, m, d * len * 1.3, 0.1); I.brass(b, t, m - 12, d * len * 1.3, 0.08); I.bell(b, t, m + 12, d * len, 0.05); });
      if (!G) { I.type(b, t, s % 4 === 2 ? 0.07 : 0.03); if (s === 2 || s === 10) I.growl(b, t, r, d * 2, 0.13); }
      else if (s === 0 && n % 4 === 0) { I.metal(b, t, 0.2); I.drone(b, t, 33, d * 60, 0.04); }
      if (s === 8 && n % 8 === 5) I.phone(b, t, 0.04); // göz kırpma: ofis telefonu
      if (s === 12 && n === 11) tone(b, t, { f: 500, f2: 1760, dur: d * 3, vol: 0.06, hold: 0.8 }); // düdük
    },
  },
  ending: { // 9 sn: söner, sıcak çözülme, majör imza; sonra sakin döngü
    bpm: 80, swing: 0.1,
    step({ I, noise, tone }, b, i, t, x, d) {
      const s = i % 16;
      if (i < 48) {
        if (i === 0) { // patron sönüyor
          tone(b, t, { f: I.hz(81), f2: I.hz(45), dur: d * 13, type: 'sawtooth', vol: 0.09, lp: 2400, lp2: 400, vib: [13, 28], hold: 0.7 });
          noise(b, t, { dur: d * 13, f: 2600, f2: 300, q: 3, vol: 0.13 });
        }
        if (i === 14) I.dum(b, t, 0.3);
        if (i === 16 || i === 24 || i === 32) {
          const ch = i === 16 ? 'DM' : i === 24 ? 'EM' : 'AM', len = i === 32 ? 16 : 8;
          I.pad(b, t, ch, d * len * 1.05, 0.04); I.bass(b, t, ROOT[ch], d * len * 0.9, 0.16);
          CHORD[ch].forEach((m, k) => I.ep(b, t + k * 0.05, m + 12, d * len, 0.05));
        }
        if (i >= 18 && i < 34) hook(I, b, t, d, i - 18, 'major', (m, len) => I.bell(b, t, m, d * len * 1.3, 0.12));
        if (i === 32) { I.kick(b, t, 0.35); I.bell(b, t, 81, d * 16, 0.09); }
        return;
      }
      const k = i - 48, n = (k / 16 | 0) % 16, ch = SON_CH[n];
      if (s === 0 || s === 8) I.kick(b, t, 0.2);
      if (s === 4 || s === 12) I.tek(b, t, 0.07);
      if (s % 2 === 0) I.hat(b, t, 0.022);
      if (s === 0 || s === 10) I.bass(b, t, ROOT[ch], d * (s ? 4 : 7), 0.13);
      if (s === 0) I.pad(b, t, ch, d * 15);
      if (s % 2 === 0) I.ep(b, t, CHORD[ch][[0, 1, 2, 1][s / 2 % 4]] + 12, d * 2.4, 0.045);
      if (n % 8 === 7) hook(I, b, t, d, s, 'major', (m, len) => I.bell(b, t, m, d * len * 1.5, 0.09));
      else if (n >= 8) for (const [at, m, len] of SON[n % 4]) if (at === s) I.clar(b, t, m, d * len, 0, 0.07);
    },
  },
  menu: {
    bpm: 98, swing: 0.18,
    step({ I }, b, i, t, x, d) {
      const s = i % 16, n = (i / 16 | 0) % 8, ch = MENU_CH[n], m = MENU_M[n % 4][s];
      if (s === 0 || s === 10) I.kick(b, t, 0.24);
      if (s === 4 || s === 12) I.tek(b, t, 0.14);
      if (s === 6 || s === 8) I.dum(b, t, 0.16);
      if (s % 2 === 0) I.hat(b, t, s % 4 ? 0.06 : 0.03);
      if (s === 0 || s === 6 || s === 10) I.bass(b, t, ROOT[ch], d * (s ? 2 : 4), 0.2);
      if (s === 14) I.bass(b, t, ROOT[ch] + 12, d * 1.5, 0.14);
      if (s === 0) I.pad(b, t, ch, d * 15);
      if (s === 3 || s === 11) I.stab(b, t, ch, d * 1.5, 0.022);
      if (m && n !== 7) I.pluck(b, t, n < 4 ? m : m + 12, n < 4 ? 0.42 : 0.28, 0.65);
      if (n === 7) hook(I, b, t, d, s, 'home', (m4, len) => I.pluck(b, t, m4, 0.4, d * len * 1.5));
    },
  },
  win: {
    bpm: 112, swing: 0.12,
    step({ I }, b, i, t, x, d) {
      const s = i % 16;
      if (i < 32) { // zafer cıngılı
        const n = i / 16 | 0, m = WIN_JINGLE[n][s], ch = n ? 'Bb' : 'A';
        if (m) { I.pluck(b, t, m, 0.34, 0.6); I.brass(b, t, m - 12, d * 3, 0.07); }
        if (s % 4 === 0) { I.kick(b, t, 0.45); I.bass(b, t, n && s < 8 ? 34 : 33, d * 3); }
        if (s % 8 === 4) I.snare(b, t);
        if (s % 2) I.tek(b, t, 0.07);
        if (i === 24) { I.pad(b, t, 'A', d * 10, 0.05); I.dum(b, t, 0.3); }
        else if (s === 0) I.stab(b, t, ch, d * 6, 0.04);
        return;
      }
      const k = i - 32, n = (k / 16 | 0) % 8, ch = WIN_CH[n], m = WIN_M[n % 4][s];
      if (s === 0 || s === 8) I.kick(b, t, 0.3);
      if (s === 4 || s === 12) I.tek(b, t, 0.11);
      if (s === 10) I.dum(b, t, 0.14);
      if (s % 2 === 0) I.hat(b, t, 0.03);
      if (s === 0 || s === 8 || s === 11) I.bass(b, t, ROOT[ch], d * 3, 0.17);
      if (s === 0) I.pad(b, t, ch, d * 15);
      if (m && n !== 7) I.pluck(b, t, m, 0.24, 0.65);
      if (n === 7) hook(I, b, t, d, s, 'home', (m4, len) => I.pluck(b, t, m4, 0.3, d * len * 1.5));
    },
  },
};

export function stepDur(track, i = Infinity, from = 0, x = 0) {
  const { bpm, glide, rush = 0 } = TRACKS[track];
  if (from && i < glide) return 15 / (from + (bpm - from) * i / glide);
  return 15 / (bpm * (1 + rush * Math.max(0, x - 0.4))); // rush: gerilimle hızlanır
}
export function playStep(rig, bus, track, i, t, intensity) {
  const tr = TRACKS[track], d = stepDur(track, i, 0, intensity);
  tr.step(rig, bus, i, t + (i % 2 ? d * tr.swing : 0), intensity, d);
}


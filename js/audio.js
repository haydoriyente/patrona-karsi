// Patrona Karşı — ses ve müzik. Saf WebAudio, dosyasız. Tüm müzik özgündür.
// Makam rengi: La hicaz (La Sib Do# Re Mi Fa Sol) + La kürdi (Do naturel).

const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
const MUSIC_GAIN = 0.4, SFX_GAIN = 0.95, MAX_MUSIC = 36, MAX_SFX = 24;
const clamp = (x, a, b) => Math.min(b, Math.max(a, +x || 0));
const hz = m => 440 * 2 ** ((m - 69) / 12);
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = s => SEMI[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12 * (+s.at(-1) + 1);
const bar = s => s.trim().split(/\s+/).map(x => x === '.' ? 0 : midi(x));
const CHORD = {
  A: ['A3', 'C#4', 'E4'], Bb: ['Bb3', 'D4', 'F4'], Gm: ['G3', 'Bb3', 'D4'], Dm: ['A3', 'D4', 'F4'],
  F: ['A3', 'C4', 'F4'], C: ['G3', 'C4', 'E4'], Am: ['A3', 'C4', 'E4'],
};
for (const k in CHORD) CHORD[k] = CHORD[k].map(midi);
const ROOT = { A: 33, Bb: 34, Gm: 31, Dm: 38, F: 29, C: 36, Am: 33 };

// ---------- Ses motoru (canlı veya Offline bağlamda çalışır) ----------
export function createRig(ctx) {
  const sr = ctx.sampleRate;
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const filt = (type, f, q, to) => {
    const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q;
    if (to) n.connect(to); return n;
  };

  // ana çıkış: kompresör -> yumuşak sınırlayıcı (tepe < 0.95) -> sessize alma
  const master = gain(1, ctx.destination);
  const clip = ctx.createWaveShaper();
  const curve = new Float32Array(2049);
  for (let i = 0; i < curve.length; i++) {
    const x = i / 1024 - 1, a = Math.abs(x);
    curve[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.23 * Math.tanh((a - 0.7) / 0.23));
  }
  clip.curve = curve; clip.connect(master);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -12; comp.knee.value = 8; comp.ratio.value = 5;
  comp.attack.value = 0.004; comp.release.value = 0.18;
  comp.connect(gain(0.8, clip));
  const sum = filt('highpass', 70, 0.7, comp);
  const musicBus = gain(MUSIC_GAIN, sum), sfxBus = gain(SFX_GAIN, sum);

  // üretilmiş yankı ve gecikme
  const noiseBuf = ctx.createBuffer(1, sr * 2, sr);
  let seed = 1234567;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;
  for (let i = 0, d = noiseBuf.getChannelData(0); i < d.length; i++) d[i] = rnd();
  const impulse = ctx.createBuffer(2, sr * 1.1 | 0, sr);
  for (let c = 0; c < 2; c++) {
    const d = impulse.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = rnd() * (1 - i / d.length) ** 3;
  }
  const verb = ctx.createConvolver(); verb.buffer = impulse; verb.connect(gain(0.5, sum));
  const delay = ctx.createDelay(1); delay.delayTime.value = 0.34;
  const fbLp = filt('lowpass', 2600, 0.5);
  delay.connect(fbLp); fbLp.connect(gain(0.32, delay)); fbLp.connect(gain(0.55, sum));

  const makeOut = (to, level) => ({ out: gain(level, to), dly: gain(level, delay), rvb: gain(level, verb), live: [] });
  const fx = { out: sfxBus, dly: gain(1, delay), rvb: gain(1, verb), live: [], max: MAX_SFX };
  const rig = { ctx, delay, fx, log: null };

  // doyum hatları: 'sat' bas harmonikleri, 'drv' ağır bozulma
  const DRIVE = { sat: [6, 0.3, 3000], drv: [14, 0.16, 3800] }, curves = {};
  function shaper(b, kind) {
    if (b[kind]) return b[kind];
    const [k, top, lp] = DRIVE[kind], w = ctx.createWaveShaper();
    curves[kind] ||= Float32Array.from({ length: 1025 }, (_, i) => { // asimetrik: çift harmonik
      const x = i / 512 - 1;
      return top * (Math.tanh(k * x + 0.5) - Math.tanh(0.5));
    });
    w.curve = curves[kind];
    w.connect(filt('highpass', 130, 0.7, filt('lowpass', lp, 0.6, b.out))); // temel kısılır, harmonik kalır
    return (b[kind] = w);
  }
  // ses sayısı sınırı
  const room = (b, t) => {
    const l = b.live;
    for (let i = l.length - 1; i >= 0; i--) if (l[i] <= t) l.splice(i, 1);
    return l.length < (b.max || MAX_MUSIC);
  };
  // zarf: tıklamasız giriş ve çıkış
  function env(b, t, dur, vol, a, { dly = 0, rvb = 0, hold = 0, via } = {}) {
    const g = ctx.createGain(), p = g.gain;
    p.value = 0;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(vol, t + a);
    if (hold) p.setValueAtTime(vol, t + Math.max(a, dur * hold));
    p.exponentialRampToValueAtTime(Math.max(vol * 0.002, 1e-5), t + dur);
    p.linearRampToValueAtTime(0, t + dur + 0.012);
    g.connect(via ? shaper(b, via) : b.out);
    if (dly) g.connect(gain(dly, b.dly));
    if (rvb) g.connect(gain(rvb, b.rvb));
    b.live.push(t + dur);
    return g;
  }
  const run = (src, t, end) => { src.start(t); src.stop(end + 0.03); };
  const glide = (param, f, f2, t, dur) => {
    param.setValueAtTime(f, t);
    if (f2) param.exponentialRampToValueAtTime(f2, t + dur);
  };

  // osilatör: f->f2 kayması, isteğe bağlı filtre (lp->lp2), detune kopyaları, vibrato
  function tone(b, t, { f, f2, dur = 0.2, type = 'sine', vol = 0.2, a = 0.004, lp, lp2, q = 0.8, det, vib, trem, bend, ...o }) {
    if (!room(b, t)) return;
    let into = env(b, t, dur, vol, a, o);
    if (trem) {
      const am = gain(0.72, into), l = ctx.createOscillator();
      l.frequency.value = trem; l.connect(gain(0.28, am.gain)); run(l, t, t + dur); into = am;
    }
    if (lp) { const fl = filt('lowpass', lp, q, into); glide(fl.frequency, lp, lp2, t, dur); into = fl; }
    let lfo;
    if (vib) { lfo = ctx.createOscillator(); lfo.frequency.value = vib[0]; run(lfo, t, t + dur); }
    for (const d of det || [0]) {
      const s = ctx.createOscillator(); s.type = type; s.detune.value = d;
      glide(s.frequency, f, f2, t, bend || dur);
      if (lfo) lfo.connect(gain(vib[1], s.frequency));
      s.connect(into); run(s, t, t + dur);
    }
  }
  function noise(b, t, { dur = 0.1, type = 'bandpass', f = 2000, f2, q = 1, vol = 0.2, a = 0.002, ...o }) {
    if (!room(b, t)) return;
    const fl = filt(type, f, q, env(b, t, dur, vol, a, o));
    glide(fl.frequency, f, f2, t, dur);
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.connect(fl);
    s.start(t, (t * 7.31) % 1.7); s.stop(t + dur + 0.03);
  }

  // bağlama benzeri tel: Karplus-Strong, nota başına bir kez üretilir
  const strings = new Map();
  function stringBuf(m) {
    let s = strings.get(m);
    if (s) return s;
    const f = hz(m), n = Math.max(2, Math.round(sr / f - 0.5)), len = sr * 0.7 | 0;
    const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    const fade = sr * 0.05 | 0, decay = 0.001 ** (1 / (f * 0.9));
    let prev = 0, mean = 0;
    for (let i = 0; i < n; i++) { prev = 0.55 * rnd() + 0.45 * prev; d[i] = prev; mean += prev / n; }
    let peak = 0;
    for (let i = 0; i < n; i++) { d[i] -= mean; peak = Math.max(peak, Math.abs(d[i])); }
    for (let i = 0; i < n; i++) d[i] /= peak || 1;
    for (let i = n; i < len; i++) d[i] = decay * 0.5 * (d[i - n] + d[i - n + 1 < i ? i - n + 1 : i - n]);
    for (let i = 0; i < fade; i++) d[len - 1 - i] *= i / fade;
    s = { buf, rate: f * (n + 0.5) / sr };
    strings.set(m, s);
    return s;
  }
  const note = m => (rig.log && rig.log.add(m % 12), hz(m));

  // ---------- Enstrümanlar ----------
  const I = {
    pluck(b, t, m, vol = 0.3, dur = 0.45) {
      if (!room(b, t)) return;
      note(m);
      const s = stringBuf(m), g = env(b, t, dur, vol, 0.002, { dly: 0.22, rvb: 0.15, hold: 0.45 });
      for (const d of [0, 9]) { // çift tel
        const src = ctx.createBufferSource(); src.buffer = s.buf;
        src.playbackRate.value = s.rate; src.detune.value = d; src.connect(g); run(src, t, t + dur);
      }
    },
    bass(b, t, m, dur, vol = 0.2) { // doyurulmuş testere + oktav: küçük hoparlörde de duyulur
      const f = note(m);
      tone(b, t, { f, dur, type: 'sawtooth', vol, lp: 1800, lp2: 420, q: 4, hold: 0.6, via: 'sat' });
      tone(b, t, { f: f * 2, dur, type: 'triangle', vol: vol * 0.8, lp: 2500, hold: 0.5 });
      tone(b, t, { f: f * 4, dur: dur * 0.6, type: 'triangle', vol: vol * 0.3 });
      tone(b, t, { f, dur, vol: vol * 0.18, a: 0.006, hold: 0.6 });
    },
    // tremololu, kaymalı temiz ezgi: from notasından süzülür
    lead(b, t, m, dur, from = 0, vol = 0.13) {
      const f = note(m), s = from ? note(from) : f * 0.985;
      for (const [k, type, v] of [[1, 'triangle', 1], [2, 'sine', 0.3], [3, 'sine', 0.12]]) {
        tone(b, t, { f: s * k, f2: f * k, bend: 0.09, dur, type, vol: vol * v, a: 0.012, trem: 6.4, vib: dur > 0.5 ? [5, f * k * 0.006] : 0, dly: 0.4, rvb: 0.5, hold: 0.6 });
      }
    },
    theremin(b, t, m, dur, from, vol = 0.09) {
      const f = note(m);
      tone(b, t, { f: from ? note(from) : f * 0.8, f2: f, bend: dur * 0.35, dur, vol, a: 0.05, vib: [6.5, f * 0.025], rvb: 0.5, dly: 0.25, hold: 0.8 });
    },
    drone(b, t, m, dur, vol = 0.05) {
      tone(b, t, { f: note(m), dur, type: 'sawtooth', vol, a: dur * 0.3, det: [-17, 14], lp: 380, lp2: 900, q: 6, hold: 0.7, via: 'sat' });
    },
    growl(b, t, m, dur, vol = 0.22) {
      const f = note(m);
      tone(b, t, { f, dur, type: 'sawtooth', vol, det: [-14, 13], lp: 300, lp2: 2200, q: 9, vib: [34, f * 0.12], hold: 0.7, via: 'drv' });
      tone(b, t, { f: f * 2, dur, type: 'square', vol: vol * 0.3, lp: 1600, hold: 0.6 });
    },
    type(b, t, v = 0.11) { // daktilo / zımba
      noise(b, t, { dur: 0.018, f: 3400, q: 4, vol: v * 2 });
      tone(b, t, { f: 1500, f2: 700, dur: 0.02, type: 'square', vol: v * 0.3 });
    },
    phone(b, t, v = 0.05) { // ofis telefonu: iki kısa zil
      for (const k of [0, 0.22]) for (let j = 0; j < 6; j++) tone(b, t + k + j * 0.028, { f: note(j % 2 ? 97 : 100), dur: 0.03, type: 'square', vol: v, lp: 5000, rvb: 0.2 });
    },
    stab(b, t, chord, dur, vol = 0.035) {
      for (const m of CHORD[chord]) tone(b, t, { f: note(m + 12), dur, type: 'square', vol, lp: 4200, lp2: 900, rvb: 0.25 });
    },
    brass(b, t, m, dur, vol = 0.07) {
      tone(b, t, { f: note(m), dur, type: 'sawtooth', vol, a: 0.025, lp: 500, lp2: 3200, q: 2, det: [-11, 0, 12], rvb: 0.3, hold: 0.7 });
    },
    pad(b, t, chord, dur, vol = 0.028) {
      for (const m of CHORD[chord]) tone(b, t, { f: note(m), dur, type: 'triangle', vol, a: 0.12, det: [-7, 7], rvb: 0.3, hold: 0.7 });
    },
    kick(b, t, v = 0.55) {
      tone(b, t, { f: 190, f2: 55, dur: 0.15, vol: v * 0.6 });
      tone(b, t, { f: 420, f2: 150, dur: 0.06, type: 'triangle', vol: v * 0.55 });
      noise(b, t, { dur: 0.015, f: 3500, vol: v * 0.12 });
    },
    snare(b, t, v = 0.2) {
      noise(b, t, { dur: 0.13, f: 1900, q: 0.7, vol: v, rvb: 0.25 });
      tone(b, t, { f: 230, f2: 160, dur: 0.07, type: 'triangle', vol: v * 0.6 });
    },
    hat(b, t, v = 0.08, dur = 0.035) { noise(b, t, { dur, type: 'highpass', f: 7500, vol: v }); },
    dum(b, t, v = 0.3) {
      tone(b, t, { f: 165, f2: 98, dur: 0.16, vol: v, rvb: 0.12 });
      noise(b, t, { dur: 0.04, f: 600, vol: v * 0.35 });
    },
    tek(b, t, v = 0.14) {
      noise(b, t, { dur: 0.045, f: 4200, q: 2.5, vol: v, rvb: 0.18 });
      tone(b, t, { f: 720, f2: 560, dur: 0.04, type: 'triangle', vol: v * 0.5 });
    },
  };
  I.hz = note;
  Object.assign(rig, { gain, filt, tone, noise, I, makeOut, musicBus, noiseBuf, mute: master, note, rnd });
  return rig;
}

// ---------- Müzik ----------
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
      if (lvl >= 4) for (const [at, m, len, from] of LEAD[n]) if (at === s) {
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
      const s = i % 16, n = (i / 16 | 0) % 8;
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
      for (const [at, m, len, from] of ALIEN[n % 4]) if (at === s && n >= 2) I.theremin(b, t, m, d * len, from, 0.075);
      if (s === 8 && n % 4 === 1) I.phone(b, t, 0.04);
      if (s === 14 && n % 4 === 3) tone(b, t, { f: I.hz(100), dur: 0.5, vol: 0.09, rvb: 0.3 }); // satır sonu zili
      if (s === 12 && n === 7) for (let k = 0; k < 8; k++) I.type(b, t + k * d / 2, 0.08 + k * 0.012);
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
      if (m) I.pluck(b, t, n < 4 ? m : m + 12, n < 4 ? 0.42 : 0.28, 0.65);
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
      if (m) I.pluck(b, t, m, 0.24, 0.65);
    },
  },
};

export function stepDur(track, i = Infinity, from = 0) {
  const { bpm, glide } = TRACKS[track];
  return 15 / (from && i < glide ? from + (bpm - from) * i / glide : bpm);
}
export function playStep(rig, bus, track, i, t, intensity) {
  const tr = TRACKS[track], d = stepDur(track);
  tr.step(rig, bus, i, t + (i % 2 ? d * tr.swing : 0), intensity, d);
}

// ---------- Efektler: (rig, zaman, perde, şiddet, zincir) ----------
const PENTA = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16, 17, 19, 20];
export const SFX = {
  coin(r, t, p, v, chain = 0) {
    const f = r.note(81 + PENTA[Math.min(chain, PENTA.length - 1)]) * p;
    r.tone(r.fx, t, { f, dur: 0.07, type: 'square', vol: 0.11 * v, lp: 6000 });
    r.tone(r.fx, t + 0.05, { f: f * 1.5, dur: 0.2, type: 'square', vol: 0.11 * v, lp: 7000, rvb: 0.2 });
  },
  tea(r, t, p, v) { // bardak şıngırtısı + yudum
    for (const [k, f] of [2350, 3140].entries()) r.tone(r.fx, t + k * 0.07, { f: f * p, dur: 0.25, vol: 0.14 * v, rvb: 0.3 });
    for (let k = 0; k < 3; k++) r.tone(r.fx, t + 0.12 + k * 0.07, { f: (330 + k * 110) * p, f2: (600 + k * 150) * p, dur: 0.06, vol: 0.2 * v });
  },
  ammo(r, t, p, v) {
    for (const k of [0, 0.075]) {
      r.noise(r.fx, t + k, { dur: 0.04, f: 2600 * p, q: 3, vol: 0.45 * v });
      r.tone(r.fx, t + k, { f: 520 * p, f2: 260 * p, dur: 0.05, type: 'square', vol: 0.12 * v });
    }
  },
  shield(r, t, p, v) {
    [69, 73, 76, 81].forEach((m, k) => r.tone(r.fx, t + k * 0.055, { f: r.note(m) * p, dur: 0.35, type: 'triangle', vol: 0.16 * v, det: [-8, 8], rvb: 0.4 }));
  },
  shieldBreak(r, t, p, v) {
    r.noise(r.fx, t, { dur: 0.3, type: 'highpass', f: 3000 * p, vol: 0.3 * v, rvb: 0.4 });
    for (const [k, f] of [1900, 1430, 990, 620].entries()) r.tone(r.fx, t + k * 0.045, { f: f * p, f2: f * p * 0.8, dur: 0.14, type: 'triangle', vol: 0.18 * v });
  },
  magnet(r, t, p, v) {
    r.tone(r.fx, t, { f: 220 * p, f2: 880 * p, dur: 0.45, type: 'sawtooth', vol: 0.12 * v, lp: 2500, vib: [18, 40], hold: 0.6 });
  },
  turbo(r, t, p, v) {
    r.tone(r.fx, t, { f: 110 * p, f2: 990 * p, dur: 0.6, type: 'sawtooth', vol: 0.16 * v, lp: 600, lp2: 5000, det: [-15, 15], hold: 0.7 });
    r.noise(r.fx, t, { dur: 0.7, f: 500, f2: 6000, q: 1.2, vol: 0.3 * v, a: 0.2 });
  },
  whoosh(r, t, p, v) { r.noise(r.fx, t, { dur: 0.3, f: 500 * p, f2: 2800 * p, q: 1.5, vol: 0.45 * v, a: 0.1 }); },
  grab(r, t, p, v) { // metal tak + basınç boşalması
    for (const f of [410, 1130, 1770, 2930]) r.tone(r.fx, t, { f: f * p, dur: 0.22, type: 'triangle', vol: 0.13 * v, rvb: 0.3 });
    r.noise(r.fx, t, { dur: 0.04, f: 3200, vol: 0.4 * v });
    r.noise(r.fx, t + 0.12, { dur: 0.55, type: 'highpass', f: 5000 * p, f2: 1800, vol: 0.28 * v, a: 0.02 });
  },
  step(r, t, p, v) {
    r.noise(r.fx, t, { dur: 0.05, type: 'lowpass', f: 900 * p, vol: 0.3 * v });
    r.tone(r.fx, t, { f: 130 * p, f2: 70, dur: 0.06, vol: 0.18 * v });
  },
  hurt(r, t, p, v) {
    r.tone(r.fx, t, { f: 520 * p, f2: 120 * p, dur: 0.3, type: 'square', vol: 0.2 * v, lp: 2200 });
    r.noise(r.fx, t, { dur: 0.12, f: 900, vol: 0.4 * v });
  },
  fall(r, t, p, v) {
    r.tone(r.fx, t, { f: 1100 * p, f2: 140 * p, dur: 0.8, type: 'triangle', vol: 0.22 * v, vib: [9, 25], hold: 0.7 });
    r.tone(r.fx, t + 0.8, { f: 110, f2: 42, dur: 0.3, vol: 0.5 * v });
    r.noise(r.fx, t + 0.8, { dur: 0.2, type: 'lowpass', f: 1200, vol: 0.35 * v, rvb: 0.3 });
  },
  warn(r, t, p, v) {
    for (let k = 0; k < 3; k++) r.tone(r.fx, t + k * 0.13, { f: 1245 * p, dur: 0.09, type: 'square', vol: 0.15 * v, lp: 4000, hold: 0.8 });
  },
  courier(r, t, p, v) { // motor + korna
    r.tone(r.fx, t, { f: 85 * p, f2: 120 * p, dur: 0.7, type: 'sawtooth', vol: 0.16 * v, lp: 900, vib: [32, 14], hold: 0.7 });
    for (const k of [0.1, 0.3]) for (const f of [466, 587]) r.tone(r.fx, t + k, { f: f * p, dur: 0.13, type: 'square', vol: 0.09 * v, lp: 3000, hold: 0.8 });
  },
  gull(r, t, p, v) {
    for (const [k, f] of [1500, 1350, 1250].entries()) {
      const s = t + k * 0.19;
      r.tone(r.fx, s, { f: f * p, f2: f * p * 0.62, dur: 0.17, type: 'sawtooth', vol: (0.13 - k * 0.025) * v, a: 0.025, lp: 3400, vib: [28, 60], rvb: 0.3 });
    }
  },
  zap(r, t, p, v) {
    r.tone(r.fx, t, { f: 1800 * p, f2: 90, dur: 0.22, type: 'sawtooth', vol: 0.18 * v, vib: [70, 250] });
    r.noise(r.fx, t, { dur: 0.18, type: 'highpass', f: 2500, vol: 0.2 * v });
  },
  shoot(r, t, p, v) {
    r.tone(r.fx, t, { f: 900 * p, f2: 180 * p, dur: 0.09, type: 'square', vol: 0.13 * v, lp: 4500 });
    r.noise(r.fx, t, { dur: 0.05, f: 2200 * p, vol: 0.3 * v });
  },
  hitBoss(r, t, p, v) {
    r.tone(r.fx, t, { f: 240 * p, f2: 70 * p, dur: 0.16, type: 'square', vol: 0.22 * v, lp: 1500 });
    r.noise(r.fx, t, { dur: 0.08, f: 1500 * p, vol: 0.45 * v });
  },
  bossRoar(r, t, p, v) {
    r.tone(r.fx, t, { f: 150 * p, f2: 60 * p, dur: 1.1, type: 'sawtooth', vol: 0.26 * v, a: 0.08, lp: 1400, lp2: 350, q: 5, det: [-35, 0, 40], vib: [23, 18], rvb: 0.5, hold: 0.6 });
    r.noise(r.fx, t, { dur: 1, f: 700, f2: 250, q: 1.5, vol: 0.35 * v, a: 0.1, rvb: 0.4 });
  },
  stamp(r, t, p, v) {
    r.tone(r.fx, t, { f: 180 * p, f2: 48, dur: 0.22, vol: 0.55 * v });
    r.noise(r.fx, t, { dur: 0.07, type: 'lowpass', f: 2500 * p, vol: 0.55 * v, rvb: 0.3 });
  },
  mail(r, t, p, v) {
    r.tone(r.fx, t, { f: r.note(86) * p, dur: 0.16, vol: 0.24 * v, rvb: 0.3 });
    r.tone(r.fx, t + 0.11, { f: r.note(93) * p, dur: 0.35, vol: 0.22 * v, rvb: 0.4 });
  },
  meetingWarn(r, t, p, v) { // takvim hatırlatması
    [76, 82, 76, 82].forEach((m, k) => r.tone(r.fx, t + k * 0.16, { f: r.note(m) * p, dur: 0.15, type: 'triangle', vol: 0.24 * v, rvb: 0.25 }));
  },
  meeting(r, t, p, v) {
    for (const m of [57, 58, 64]) r.tone(r.fx, t, { f: r.note(m) * p, dur: 0.8, type: 'sawtooth', vol: 0.1 * v, a: 0.03, lp: 2400, lp2: 500, det: [-9, 9], rvb: 0.4, hold: 0.5 });
  },
  clock(r, t, p, v) {
    for (let k = 0; k < 4; k++) r.noise(r.fx, t + k * 0.22, { dur: 0.03, f: (k % 2 ? 1800 : 2700) * p, q: 8, vol: 0.8 * v });
  },
  explode(r, t, p, v) {
    r.noise(r.fx, t, { dur: 0.9, type: 'lowpass', f: 4500 * p, f2: 150, vol: 0.6 * v, rvb: 0.5 });
    r.tone(r.fx, t, { f: 120 * p, f2: 35, dur: 0.6, vol: 0.55 * v });
  },
  phase(r, t, p, v) { // patron öfkeleniyor
    r.noise(r.fx, t, { dur: 0.6, f: 300, f2: 5000, q: 2, vol: 0.3 * v, a: 0.5 });
    for (const m of [45, 52, 58]) r.tone(r.fx, t + 0.55, { f: r.note(m) * p, dur: 0.7, type: 'sawtooth', vol: 0.14 * v, lp: 3000, lp2: 400, det: [-12, 12], rvb: 0.4 });
  },
  winHit(r, t, p, v) {
    for (const m of [57, 64, 69, 73, 81]) r.tone(r.fx, t, { f: r.note(m) * p, dur: 1, type: 'sawtooth', vol: 0.075 * v, lp: 5000, lp2: 900, det: [-8, 8], rvb: 0.5, hold: 0.4 });
    r.noise(r.fx, t, { dur: 0.8, type: 'highpass', f: 5000, vol: 0.2 * v, rvb: 0.4 });
    r.tone(r.fx, t, { f: 130, f2: 45, dur: 0.3, vol: 0.45 * v });
  },
  click(r, t, p, v) { r.tone(r.fx, t, { f: 1300 * p, f2: 800 * p, dur: 0.045, type: 'triangle', vol: 0.22 * v }); },
  mission(r, t, p, v) {
    [69, 73, 76, 81, 85].forEach((m, k) => r.tone(r.fx, t + k * 0.07, { f: r.note(m) * p, dur: k < 4 ? 0.12 : 0.45, type: 'square', vol: 0.1 * v, lp: 5000, rvb: 0.3 }));
  },
  count(r, t, p, v) { r.tone(r.fx, t, { f: 1050 * p, dur: 0.035, type: 'square', vol: 0.09 * v, lp: 5000 }); },
  land(r, t, p, v) {
    r.tone(r.fx, t, { f: 260 * p, f2: 80, dur: 0.12, type: 'triangle', vol: 0.4 * v });
    r.noise(r.fx, t, { dur: 0.16, type: 'lowpass', f: 2200 * p, f2: 400, vol: 0.35 * v });
  },
  lift(r, t, p, v) { // basınç tekmesi
    r.tone(r.fx, t, { f: 120 * p, f2: 380 * p, dur: 0.14, type: 'triangle', vol: 0.35 * v });
    r.noise(r.fx, t, { dur: 0.28, f: 700 * p, f2: 2600, q: 1.2, vol: 0.5 * v, a: 0.008 });
  },
  jetHit(r, t, p, v) {
    r.noise(r.fx, t, { dur: 0.18, type: 'lowpass', f: 1800 * p, f2: 500, q: 2, vol: 0.45 * v, a: 0.01 });
    r.noise(r.fx, t + 0.02, { dur: 0.1, f: 2800 * p, q: 2, vol: 0.2 * v });
  },
  person(r, t, p, v) { // komik bağırış: dört çeşitten biri
    const [a, b, c, len] = [[320, 620, 420, 0.22], [500, 850, 300, 0.3], [260, 330, 520, 0.2], [620, 440, 700, 0.26]][(r.rnd() + 1) * 2 & 3];
    const f = p * (1 + r.rnd() * 0.08);
    for (const [k, x, y] of [[0, a, b], [len * 0.45, b, c]]) {
      r.tone(r.fx, t + k, { f: x * f, f2: y * f, dur: len * 0.55, type: 'sawtooth', vol: 0.2 * v, a: 0.015, lp: 1900, lp2: 1100, q: 7, vib: [14, 16], hold: 0.6 });
    }
  },
  foamed(r, t, p, v) {
    r.noise(r.fx, t, { dur: 0.22, type: 'lowpass', f: 3500 * p, f2: 300, q: 4, vol: 0.55 * v });
    for (let k = 0; k < 4; k++) r.tone(r.fx, t + 0.05 + k * 0.045, { f: (300 + k * 130) * p, f2: (700 + k * 160) * p, dur: 0.05, vol: 0.18 * v });
  },
  tentacleWarn(r, t, p, v) {
    for (let k = 0; k < 4; k++) r.tone(r.fx, t + k * 0.14, { f: (180 + k * 55) * p, f2: (260 + k * 70) * p, dur: 0.11, type: 'sawtooth', vol: (0.12 + k * 0.03) * v, lp: 1800, q: 6, vib: [28, 40] });
  },
  tentacle(r, t, p, v) {
    r.noise(r.fx, t, { dur: 0.32, f: 300 * p, f2: 2200 * p, q: 3, vol: 0.55 * v, a: 0.14 });
    r.tone(r.fx, t + 0.05, { f: 90 * p, f2: 320 * p, dur: 0.3, type: 'sawtooth', vol: 0.16 * v, lp: 1400, q: 8, vib: [19, 45] });
  },
  lunge(r, t, p, v) { // atılış + çene kapanışı
    r.noise(r.fx, t, { dur: 0.24, f: 400, f2: 3500 * p, q: 1.5, vol: 0.45 * v, a: 0.18 });
    r.noise(r.fx, t + 0.25, { dur: 0.05, f: 2400 * p, q: 1.5, vol: 0.8 * v });
    r.tone(r.fx, t + 0.25, { f: 420 * p, f2: 90, dur: 0.12, type: 'square', vol: 0.3 * v, lp: 2500 });
  },
  transform(r, t, p, v) { // 2 sn: yırtılma + yükselen kükreme
    r.tone(r.fx, t, { f: 70 * p, f2: 420 * p, dur: 2, type: 'sawtooth', vol: 0.22 * v, a: 1.3, det: [-30, 0, 33], lp: 500, lp2: 3800, q: 5, vib: [27, 30], rvb: 0.4, hold: 0.9 });
    r.noise(r.fx, t, { dur: 2, f: 350, f2: 3200, q: 2, vol: 0.2 * v, a: 1.6, rvb: 0.3 });
    for (const k of [0.1, 0.42, 0.7, 0.93, 1.13, 1.3, 1.45, 1.58]) r.noise(r.fx, t + k, { dur: 0.09, type: 'highpass', f: 1500 + k * 1500, vol: (0.2 + k * 0.15) * v });
  },
  slime(r, t, p, v) {
    for (let k = 0; k < 5; k++) {
      const f = (240 + (r.rnd() + 1) * 160) * p;
      r.tone(r.fx, t + k * 0.06, { f, f2: f * 2.3, dur: 0.07, vol: 0.2 * v });
    }
    r.noise(r.fx, t, { dur: 0.3, type: 'lowpass', f: 1500, f2: 500, q: 6, vol: 0.25 * v });
  },
  nearMiss(r, t, p, v) {
    r.noise(r.fx, t, { dur: 0.16, f: 700 * p, f2: 3200 * p, q: 2.5, vol: 0.5 * v, a: 0.11 });
    r.noise(r.fx, t + 0.12, { dur: 0.2, f: 3000 * p, f2: 600 * p, q: 2.5, vol: 0.35 * v });
  },
  smash(r, t, p, v) {
    r.tone(r.fx, t, { f: 220 * p, f2: 55, dur: 0.2, type: 'triangle', vol: 0.45 * v });
    r.noise(r.fx, t, { dur: 0.35, f: 1400 * p, f2: 600, q: 0.6, vol: 0.6 * v, rvb: 0.35 });
    for (const [k, f] of [2100, 1600, 2700, 1250].entries()) r.tone(r.fx, t + 0.03 + k * 0.04, { f: f * p, dur: 0.09, type: 'triangle', vol: 0.12 * v });
  },
  dread(r, t, p, v) { // 1.6 sn gölge girişi, sonunda asansör "ding"
    for (const m of [45, 46, 52]) r.tone(r.fx, t, { f: r.note(m) * p, dur: 1.55, type: 'sawtooth', vol: 0.11 * v, a: 1.25, det: [-14, 15], lp: 300, lp2: 2400, q: 4, vib: [5, 3], rvb: 0.4, hold: 0.9 });
    r.noise(r.fx, t, { dur: 1.5, f: 200, f2: 1400, q: 3, vol: 0.2 * v, a: 1.3 });
    for (const k of [0, 0.62]) r.tone(r.fx, t + k, { f: 180, f2: 60, dur: 0.3, type: 'triangle', vol: 0.35 * v });
    for (const [m, q] of [[88, 0.26], [100, 0.07]]) r.tone(r.fx, t + 1.6, { f: r.note(m), dur: 0.9, vol: q * v, rvb: 0.5 });
  },
  record(r, t, p, v) {
    [69, 76, 81, 85, 88, 93].forEach((m, k) => r.tone(r.fx, t + k * 0.09, { f: r.note(m) * p, dur: k < 5 ? 0.16 : 0.8, type: 'triangle', vol: 0.2 * v, det: [-6, 6], dly: 0.3, rvb: 0.4 }));
  },
};
// efekt seviye dengesi (ölçülerek)
export const TRIM = {
  coin: 2.6, tea: 2.3, ammo: 4.0, shield: 1.6, shieldBreak: 2.8, magnet: 2.4, turbo: 1.4, whoosh: 2.6,
  grab: 1.7, step: 2.3, hurt: 3.1, fall: 1.1, warn: 1.4, courier: 1.2, gull: 2.9, zap: 3.5,
  shoot: 4.0, hitBoss: 2.8, bossRoar: 1.3, stamp: 1.8, mail: 1.4, meetingWarn: 2.3, meeting: 1.2, clock: 6.1,
  explode: 1.6, phase: 1.4, winHit: 1.9, click: 4.3, mission: 2.3, count: 5.0, record: 1.5,
  land: 2.5, lift: 2.8, jetHit: 2.6, person: 1.4, foamed: 2.5, tentacleWarn: 3.2, tentacle: 3.3,
  lunge: 1.7, transform: 1.1, slime: 2.5, nearMiss: 2.4, smash: 2.4, dread: 1.2,
};
const MIN_GAP = { coin: 0.035, step: 0.08, shoot: 0.05, hitBoss: 0.05, count: 0.035 };

// döngü yatakları: [seviye, tepe frekansı, tepe dB, alt kesim, üst kesim, dalga Hz, dalga derinliği]
export const BEDS = {
  foam: [0.16, 1100, 10, 350, 4200, 17, 350], // basınçlı, az tıslama
  jet: [0.2, 600, 8, 200, 2400, 23, 300], // yere çarpan fışkırma
};
export function makeBed(rig, name) {
  const { ctx, gain, filt } = rig, [level, peak, db, lo, hi, rate, depth] = BEDS[name];
  const g = gain(0, rig.fx.out), lp = filt('lowpass', hi, 0.7, g), hp = filt('highpass', lo, 0.6, lp);
  const bp = filt('peaking', peak, 1.1, hp);
  bp.gain.value = db;
  const src = ctx.createBufferSource(); src.buffer = rig.noiseBuf; src.loop = true; src.connect(bp);
  const lfo = ctx.createOscillator(), dg = gain(depth, bp.frequency);
  lfo.frequency.value = rate; lfo.connect(dg);
  src.start(); lfo.start();
  return {
    set(on, t) {
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(on ? level : 0, t, on ? 0.04 : 0.07);
    },
    stop(t) { src.stop(t); lfo.stop(t); src.onended = () => g.disconnect(); },
  };
}

// ---------- Oyun arayüzü ----------
let rig = null, timer = 0, cur = null, wanted = null, level = 0.5, muted = false, paused = false;
let pend = null, coinChain = 0, coinAt = -9;
const beds = {};
const lastAt = {};

const safe = fn => (...a) => { try { return fn(...a); } catch { /* ses oyunu asla durdurmaz */ } };

function fill(tr, until) {
  while (tr.next < until) {
    playStep(rig, tr.bus, tr.name, tr.i, tr.next, level);
    tr.next += stepDur(tr.name, tr.i++, tr.from);
  }
}
function tick() {
  if (!cur || !rig) return;
  const now = rig.ctx.currentTime;
  if (cur.next < now - 0.05) cur.next = now + 0.02; // sekme uyuduysa yetişmeye çalışma
  if (pend && now + 0.12 >= pend.next) { // ölçü başı geldi: yeni parçaya geç
    fill(cur, pend.next - 0.01);
    fade(cur, pend.next);
    cur = pend; pend = null;
    rig.delay.delayTime.setTargetAtTime(stepDur(cur.name) * 3, cur.next, 0.3);
  }
  fill(cur, pend ? Math.min(now + 0.12, pend.next - 0.01) : now + 0.12);
}
function fade(tr, at) { // parçayı yumuşakça kıs ve bırak
  const { out, dly, rvb } = tr.bus;
  for (const g of [out, dly, rvb]) g.gain.setTargetAtTime(0, at, 0.09);
  setTimeout(() => { out.disconnect(); dly.disconnect(); rvb.disconnect(); }, 1200);
}
function setTimer(on) {
  if (on && !timer) timer = setInterval(safe(tick), 25);
  if (!on && timer) { clearInterval(timer); timer = 0; }
}
const newTrack = (name, next, from) => ({ name, i: 0, next, from, bus: rig.makeOut(rig.musicBus, TRACKS[name].gain || 1) });
function startTrack() {
  if (!rig) return;
  if (pend && pend.name !== wanted) pend = null;
  if (pend || (cur ? cur.name : null) === wanted) return;
  const now = rig.ctx.currentTime;
  if (cur?.name === 'run' && wanted === 'trance' && !paused) { // bir sonraki ölçü başında
    const d = stepDur('run');
    pend = newTrack(wanted, cur.next + (16 - cur.i % 16) % 16 * d, TRACKS.run.bpm);
    return;
  }
  if (cur) fade(cur, now);
  cur = wanted ? newTrack(wanted, now + 0.08) : null;
  if (cur) rig.delay.delayTime.setTargetAtTime(stepDur(wanted) * 3, now, 0.02);
  setTimer(!!cur && !paused);
  if (!paused) tick();
}
function applyLoop(name) {
  if (!rig) return;
  const l = beds[name], now = rig.ctx.currentTime;
  clearTimeout(l.kill);
  if (l.on && !l.bed) l.bed = makeBed(rig, name);
  if (!l.bed) return;
  l.bed.set(l.on, now);
  if (!l.on) l.kill = setTimeout(safe(() => { l.bed.stop(rig.ctx.currentTime + 0.05); l.bed = null; }), 600);
}

export const audio = {
  get muted() { return muted; },
  unlock: safe(() => {
    if (!rig) {
      if (!AC) return;
      const ctx = new AC();
      rig = createRig(ctx);
      rig.mute.gain.value = muted ? 0 : 1;
      // iOS: dokunuş içinde bir örnek çal
      const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      s.connect(ctx.destination); s.start(0);
      startTrack(); Object.keys(beds).forEach(applyLoop);
    }
    if (!paused && rig.ctx.state !== 'running') rig.ctx.resume()?.catch(() => {});
  }),
  play: safe((name, { pitch = 1, vol = 1 } = {}) => {
    if (!rig || muted || paused || !Object.hasOwn(SFX, name)) return;
    const t = rig.ctx.currentTime + 0.005;
    if (t - (lastAt[name] ?? -9) < (MIN_GAP[name] || 0.02)) return;
    lastAt[name] = t;
    if (name === 'coin') { coinChain = t - coinAt < 0.6 ? coinChain + 1 : 0; coinAt = t; }
    SFX[name](rig, t, clamp(pitch, 0.25, 4), clamp(vol, 0, 1.5) * (TRIM[name] || 1), coinChain);
  }),
  loop: safe((name, on) => {
    if (!Object.hasOwn(BEDS, name) || !!beds[name]?.on === !!on) return;
    (beds[name] ||= {}).on = !!on;
    applyLoop(name);
  }),
  music: safe((track, { intensity } = {}) => {
    if (intensity !== undefined) level = clamp(intensity, 0, 1);
    wanted = TRACKS[track] ? track : null;
    startTrack();
  }),
  setIntensity: safe(x => { level = clamp(x, 0, 1); }),
  setMuted: safe(m => {
    muted = !!m;
    if (rig) rig.mute.gain.setTargetAtTime(muted ? 0 : 1, rig.ctx.currentTime, 0.02);
  }),
  pause: safe(() => {
    paused = true;
    setTimer(false);
    rig?.ctx.suspend()?.catch(() => {});
  }),
  resume: safe(() => {
    paused = false;
    if (!rig) return;
    rig.ctx.resume()?.catch(() => {});
    setTimer(!!cur);
  }),
};

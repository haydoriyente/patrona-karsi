// Patrona Karşı — ses motoru ve oyun arayüzü. Saf WebAudio, dosyasız.
// Besteler: audio-tracks.js, efektler: audio-sfx.js
import { CHORD, TRACKS, stepDur, playStep } from './audio-tracks.js';
import { SFX, TRIM, MIN_GAP, BEDS, ENGINES, makeBed } from './audio-sfx.js';
export { TRACKS, stepDur, playStep, SFX, TRIM, BEDS, ENGINES, makeBed };

const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
const MUSIC_GAIN = 0.4, SFX_GAIN = 0.95, MAX_MUSIC = 36, MAX_SFX = 24;
const clamp = (x, a, b) => Math.min(b, Math.max(a, +x || 0));
const hz = m => 440 * 2 ** ((m - 69) / 12);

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
  Object.assign(I, {
    bell(b, t, m, dur, vol = 0.08) { // imza çanı
      const f = note(m);
      for (const [k, v] of [[1, 1], [2, 0.35], [3.01, 0.12]]) tone(b, t, { f: f * k, dur: dur * (k > 2 ? 0.5 : 1), vol: vol * v, rvb: 0.4, dly: 0.2 });
    },
    ep(b, t, m, dur, vol = 0.1, cents = 0) { // elektrik piyano; cents: akort bozulması
      const f = note(m), det = [cents, cents + 7];
      tone(b, t, { f, dur, vol, det, rvb: 0.25, hold: 0.3 });
      tone(b, t, { f: f * 2, dur: dur * 0.5, type: 'triangle', vol: vol * 0.35, det });
    },
    horn(b, t, m, dur, vol = 0.06) { // araba kornası: iki ses birlikte
      for (const k of [m, m + 3]) tone(b, t, { f: note(k), dur, type: 'square', vol, a: 0.012, lp: 3200, hold: 0.85 });
    },
    beep(b, t, m, vol = 0.04) { tone(b, t, { f: note(m), dur: 0.045, vol, hold: 0.7 }); },
    wheel(b, t, v = 0.2) { // ray eki: tok vuruş + metal tık
      tone(b, t, { f: 170, f2: 80, dur: 0.07, type: 'triangle', vol: v });
      noise(b, t, { dur: 0.04, f: 1800, q: 2, vol: v * 0.8, rvb: 0.15 });
    },
    dub(b, t, chord, dur, vol = 0.05) {
      for (const m of CHORD[chord]) tone(b, t, { f: note(m), dur, type: 'sawtooth', vol, lp: 2400, lp2: 500, q: 3, dly: 0.7, rvb: 0.4 });
    },
    clar(b, t, m, dur, from = 0, vol = 0.12) { // klarnet: kare + süzülme + vibrato
      const f = note(m), s = from ? note(from) : f * 0.97;
      tone(b, t, { f: s, f2: f, bend: 0.07, dur, type: 'square', vol: vol * 0.7, a: 0.018, lp: 2300, q: 1.6, vib: dur > 0.3 ? [5.6, f * 0.012] : 0, rvb: 0.3, hold: 0.75 });
      tone(b, t, { f: s, f2: f, bend: 0.07, dur, type: 'triangle', vol: vol * 0.6, a: 0.018, hold: 0.75 });
    },
    accord(b, t, chord, dur, vol = 0.024) { // akordeon: titrek çift dil
      for (const m of CHORD[chord]) tone(b, t, { f: note(m + 12), dur, type: 'sawtooth', vol, a: 0.04, det: [-11, 11], trem: 5.5, lp: 2600, hold: 0.7 });
    },
    choir(b, t, chord, dur, vol = 0.04) { // koro benzeri: formant süzgeçli testereler
      for (const m of CHORD[chord]) {
        const f = note(m + 12);
        tone(b, t, { f, dur, type: 'sawtooth', vol, a: 0.18, det: [-16, 0, 15], lp: 1100, q: 5, vib: [4.8, f * 0.008], rvb: 0.6, hold: 0.75 });
      }
    },
    metal(b, t, v = 0.12) { // örs / kablo darbesi
      for (const f of [523, 1307, 2093]) tone(b, t, { f, dur: 0.11, type: 'square', vol: v * 0.35, lp: 5000, rvb: 0.25 });
      noise(b, t, { dur: 0.05, f: 2800, q: 2, vol: v });
    },
  });
  I.hz = note;
  Object.assign(rig, { gain, filt, tone, noise, I, makeOut, musicBus, noiseBuf, mute: master, note, rnd });
  return rig;
}

// ---------- Oyun arayüzü ----------
let rig = null, timer = 0, cur = null, wanted = null, level = 0.5, muted = false, paused = false;
let pend = null;
const chains = {}; // art arda çağrıda yükselen efektler
const CHAIN = { coin: 0.6, meterTick: 1.5 };
const beds = {};
const lastAt = {};

const safe = fn => (...a) => { try { return fn(...a); } catch { /* ses oyunu asla durdurmaz */ } };

function fill(tr, until) {
  while (tr.next < until) {
    playStep(rig, tr.bus, tr.name, tr.i, tr.next, level);
    tr.next += stepDur(tr.name, tr.i++, tr.from, level);
  }
}
function tick() {
  if (!cur || !rig) return;
  const now = rig.ctx.currentTime;
  if (cur.next < now - 0.05) cur.next = now + 0.02; // sekme uyuduysa yetişmeye çalışma
  if (pend && now + 0.12 >= pend.next) { // ölçü başı geldi: yeni parçaya geç
    fill(cur, pend.next - 0.01);
    fade(cur, pend.next);
    pend.next = Math.max(pend.next, now + 0.02);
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
const NOW = new Set(['menu', 'win', 'ending']); // bunlar beklemeden değişir
const newTrack = (name, next, from) => ({ name, i: 0, next, from, bus: rig.makeOut(rig.musicBus, TRACKS[name].gain || 1) });
function startTrack() {
  if (!rig) return;
  if (pend && pend.name !== wanted) pend = null;
  if (pend || (cur ? cur.name : null) === wanted) return;
  const now = rig.ctx.currentTime;
  if (cur && wanted && !paused && !NOW.has(wanted) && !NOW.has(cur.name)) { // bir sonraki ölçü başında
    const len = TRACKS[cur.name].len || 16, d = stepDur(cur.name, cur.i, cur.from, level);
    pend = newTrack(wanted, cur.next + (len - cur.i % len) % len * d, TRACKS[cur.name].bpm);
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
    let n = 0;
    if (CHAIN[name]) {
      const c = (chains[name] ||= { n: 0, at: -9 });
      n = c.n = t - c.at < CHAIN[name] ? c.n + 1 : 0;
      c.at = t;
    }
    SFX[name](rig, t, clamp(pitch, 0.25, 4), clamp(vol, 0, 1.5) * (TRIM[name] || 1), n);
  }),
  loop: safe((name, on) => {
    if (!(Object.hasOwn(BEDS, name) || Object.hasOwn(ENGINES, name)) || !!beds[name]?.on === !!on) return;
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

// Patrona Karşı — efektler ve döngü yatakları. İmza: (rig, zaman, perde, şiddet, zincir)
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
  // ---- araçlar ----
  taxiHorn(r, t, p, v) {
    for (const k of [0, 0.19]) for (const m of [69, 73]) r.tone(r.fx, t + k, { f: r.note(m) * p, dur: 0.14, type: 'square', vol: 0.12 * v, lp: 3400, hold: 0.85 });
  },
  taxiStart(r, t, p, v) { // marş + gaz
    for (let k = 0; k < 4; k++) r.tone(r.fx, t + k * 0.09, { f: 130 * p, f2: 200 * p, dur: 0.07, type: 'sawtooth', vol: 0.18 * v, lp: 1500 });
    r.tone(r.fx, t + 0.38, { f: 75 * p, f2: 240 * p, dur: 0.6, type: 'sawtooth', vol: 0.22 * v, det: [-12, 12], lp: 500, lp2: 2200, q: 4, vib: [30, 14], hold: 0.6 });
  },
  meterTick(r, t, p, v, n = 0) {
    const f = r.note(84 + PENTA[Math.min(n, PENTA.length - 1)]) * p;
    r.tone(r.fx, t, { f, dur: 0.06, type: 'square', vol: 0.11 * v, lp: 6500 });
    r.noise(r.fx, t, { dur: 0.015, f: 4000, q: 3, vol: 0.2 * v });
  },
  motoStart(r, t, p, v) {
    for (let k = 0; k < 3; k++) r.tone(r.fx, t + k * 0.08, { f: 170 * p, f2: 250 * p, dur: 0.06, type: 'square', vol: 0.13 * v, lp: 1800 });
    SFX.motoRev(r, t + 0.27, p, v);
  },
  motoRev(r, t, p, v) {
    r.tone(r.fx, t, { f: 95 * p, f2: 330 * p, dur: 0.5, type: 'sawtooth', vol: 0.19 * v, det: [-18, 18], lp: 1100, lp2: 3200, q: 3, vib: [42, 24], hold: 0.7 });
  },
  jump(r, t, p, v) { r.tone(r.fx, t, { f: 240 * p, f2: 620 * p, dur: 0.16, type: 'square', vol: 0.14 * v, lp: 3000 }); },
  doubleJump(r, t, p, v) {
    r.tone(r.fx, t, { f: 420 * p, f2: 1150 * p, dur: 0.17, type: 'square', vol: 0.13 * v, lp: 4200 });
    r.noise(r.fx, t, { dur: 0.16, f: 1200, f2: 4200, q: 2, vol: 0.2 * v, a: 0.06 });
  },
  parcel(r, t, p, v) {
    r.noise(r.fx, t, { dur: 0.06, f: 800 * p, q: 1, vol: 0.5 * v });
    r.tone(r.fx, t + 0.05, { f: 520 * p, f2: 780 * p, dur: 0.09, type: 'triangle', vol: 0.25 * v });
  },
  delivered(r, t, p, v) { // sevinçli çan + "oo!"
    [81, 85, 88].forEach((m, k) => r.tone(r.fx, t + k * 0.07, { f: r.note(m) * p, dur: 0.3, type: 'triangle', vol: 0.15 * v, rvb: 0.3 }));
    r.tone(r.fx, t + 0.27, { f: 290 * p, f2: 470 * p, dur: 0.3, type: 'sawtooth', vol: 0.17 * v, a: 0.03, lp: 900, q: 8, vib: [6, 8], hold: 0.6 });
  },
  gateBeep(r, t, p, v) { r.tone(r.fx, t, { f: r.note(96) * p, dur: 0.11, vol: 0.2 * v, hold: 0.8 }); },
  gateOk(r, t, p, v) {
    for (const [k, m] of [93, 100].entries()) r.tone(r.fx, t + k * 0.09, { f: r.note(m) * p, dur: 0.12, vol: 0.19 * v, hold: 0.7 });
  },
  gateHit(r, t, p, v) {
    r.tone(r.fx, t, { f: 180 * p, dur: 0.28, type: 'square', vol: 0.17 * v, det: [0, 80], lp: 2000, hold: 0.8 });
    r.noise(r.fx, t, { dur: 0.09, f: 1100, q: 1, vol: 0.45 * v });
  },
  busHorn(r, t, p, v) {
    for (const f of [220, 277, 330]) r.tone(r.fx, t, { f: f * p, dur: 0.7, type: 'sawtooth', vol: 0.1 * v, a: 0.03, det: [-6, 6], lp: 2000, hold: 0.85 });
  },
  roofLand(r, t, p, v) {
    for (const f of [190, 437, 713, 1180]) r.tone(r.fx, t, { f: f * p, f2: f * p * 0.93, dur: 0.3, type: 'triangle', vol: 0.15 * v, rvb: 0.3 });
    r.noise(r.fx, t, { dur: 0.07, f: 1500, q: 0.8, vol: 0.45 * v });
  },
  trainHorn(r, t, p, v) {
    for (const k of [[0, 0.3], [0.36, 0.75]]) for (const f of [311, 370, 466]) r.tone(r.fx, t + k[0], { f: f * p, dur: k[1], type: 'sawtooth', vol: 0.095 * v, a: 0.04, det: [-7, 7], lp: 2200, rvb: 0.4, hold: 0.8 });
  },
  trainPass(r, t, p, v) { // 1.2 sn doppler
    r.noise(r.fx, t, { dur: 0.6, f: 400 * p, f2: 2400 * p, q: 1, vol: 0.45 * v, a: 0.55 });
    r.noise(r.fx, t + 0.58, { dur: 0.62, f: 2200 * p, f2: 300 * p, q: 1, vol: 0.45 * v });
    for (const f of [466, 588]) r.tone(r.fx, t, { f: f * p, f2: f * p * 0.72, bend: 1.2, dur: 1.2, type: 'sawtooth', vol: 0.07 * v, a: 0.55, lp: 2600 });
    for (let k = 0; k < 8; k++) r.tone(r.fx, t + 0.1 + k * 0.13, { f: 190, f2: 80, dur: 0.05, type: 'triangle', vol: 0.2 * v });
  },
  lightsOut(r, t, p, v) {
    r.noise(r.fx, t, { dur: 0.05, f: 1600, q: 2, vol: 0.5 * v });
    r.tone(r.fx, t + 0.03, { f: 620 * p, f2: 55, dur: 0.8, type: 'sawtooth', vol: 0.18 * v, lp: 2600, lp2: 200, rvb: 0.4 });
  },
  lightsOn(r, t, p, v) {
    for (const k of [0, 0.09, 0.15]) r.noise(r.fx, t + k, { dur: 0.025, f: 3000, q: 2, vol: 0.45 * v });
    r.tone(r.fx, t + 0.17, { f: 110 * p, f2: 440 * p, dur: 0.5, type: 'triangle', vol: 0.17 * v, rvb: 0.3 });
  },
  // ---- deniz ----
  wave(r, t, p, v) { // büyük kabarma
    r.noise(r.fx, t, { dur: 2, type: 'lowpass', f: 300 * p, f2: 2600 * p, vol: 0.45 * v, a: 1.1, rvb: 0.3 });
    r.noise(r.fx, t + 1, { dur: 1.1, f: 3200, f2: 900, q: 0.7, vol: 0.25 * v, a: 0.15 });
  },
  splash(r, t, p, v) {
    r.noise(r.fx, t, { dur: 0.45, f: 2400 * p, f2: 500, q: 0.8, vol: 0.55 * v, rvb: 0.3 });
    for (let k = 0; k < 4; k++) r.tone(r.fx, t + 0.1 + k * 0.07, { f: (500 + k * 190) * p, f2: (900 + k * 240) * p, dur: 0.05, vol: 0.13 * v });
  },
  hook(r, t, p, v) { // olta: misina vınlaması + kanca tınısı
    r.noise(r.fx, t, { dur: 0.25, f: 1200 * p, f2: 5200 * p, q: 7, vol: 0.55 * v, a: 0.12 });
    for (const f of [1750, 2630]) r.tone(r.fx, t + 0.22, { f: f * p, dur: 0.22, type: 'triangle', vol: 0.14 * v, rvb: 0.3 });
  },
  // ---- ofis ----
  printer(r, t, p, v) {
    for (let k = 0; k < 9; k++) r.tone(r.fx, t + k * 0.065, { f: (k % 3 ? 520 : 700) * p, dur: 0.05, type: 'square', vol: 0.11 * v, lp: 2600, hold: 0.8 });
    r.noise(r.fx, t, { dur: 0.6, f: 2500, q: 2, vol: 0.14 * v, a: 0.05 });
  },
  chair(r, t, p, v) { // tekerlek + gıcırtı
    r.noise(r.fx, t, { dur: 0.45, f: 600 * p, f2: 1100 * p, q: 1.5, vol: 0.4 * v, a: 0.08 });
    r.tone(r.fx, t + 0.06, { f: 900 * p, f2: 1350 * p, dur: 0.22, type: 'sawtooth', vol: 0.07 * v, lp: 3000, q: 6, vib: [37, 110] });
  },
  sprinkler(r, t, p, v) {
    for (let k = 0; k < 9; k++) r.noise(r.fx, t + k * 0.09, { dur: 0.06, type: 'highpass', f: 3000 * p, vol: 0.26 * v });
    r.noise(r.fx, t, { dur: 0.9, f: 2200, q: 1, vol: 0.17 * v, a: 0.1 });
  },
  drone(r, t, p, v) { // vızz diye geçer
    r.tone(r.fx, t, { f: 260 * p, f2: 190 * p, bend: 0.8, dur: 0.8, type: 'sawtooth', vol: 0.15 * v, a: 0.38, det: [-25, 25], lp: 2600, vib: [58, 14] });
  },
  wallIn(r, t, p, v) {
    r.noise(r.fx, t, { dur: 0.4, type: 'lowpass', f: 500, f2: 2000, vol: 0.4 * v, a: 0.3 });
    r.tone(r.fx, t + 0.38, { f: 200 * p, f2: 60, dur: 0.22, type: 'triangle', vol: 0.45 * v });
    r.noise(r.fx, t + 0.38, { dur: 0.1, f: 1200, q: 0.8, vol: 0.45 * v });
  },
  slam(r, t, p, v) {
    r.tone(r.fx, t, { f: 260 * p, f2: 45, dur: 0.3, type: 'triangle', vol: 0.55 * v });
    r.noise(r.fx, t, { dur: 0.22, f: 900 * p, f2: 400, q: 0.5, vol: 0.75 * v, rvb: 0.5 });
  },
  ring(r, t, p, v) {
    for (const k of [0, 0.36]) for (let j = 0; j < 9; j++) r.tone(r.fx, t + k + j * 0.028, { f: r.note(j % 2 ? 88 : 91) * p, dur: 0.035, type: 'square', vol: 0.11 * v, lp: 5200 });
  },
  // ---- sahne ----
  giant(r, t, p, v) { // 2 sn: devleşme
    r.tone(r.fx, t, { f: 320 * p, f2: 48 * p, dur: 2, type: 'sawtooth', vol: 0.2 * v, a: 0.3, det: [-28, 0, 31], lp: 2800, lp2: 500, q: 4, vib: [11, 12], rvb: 0.5, hold: 0.85 });
    r.noise(r.fx, t, { dur: 2, f: 200, f2: 2000, q: 1.5, vol: 0.22 * v, a: 1.5, rvb: 0.3 });
    for (const [k, q] of [[0.15, 0.25], [0.6, 0.35], [1.05, 0.45], [1.5, 0.6]]) {
      r.tone(r.fx, t + k, { f: 240, f2: 50, dur: 0.28, type: 'triangle', vol: q * v });
      r.noise(r.fx, t + k, { dur: 0.12, type: 'lowpass', f: 1800, vol: q * v * 0.7 });
    }
  },
  chapter(r, t, p, v) { // bölüm başlığı: kahraman imzası
    [[69, 0, 0.14], [70, 0.16, 0.09], [73, 0.24, 0.2], [76, 0.48, 0.9]].forEach(([m, k, dur]) => {
      r.tone(r.fx, t + k, { f: r.note(m) * p, dur, type: 'sawtooth', vol: 0.13 * v, lp: 3600, det: [-8, 8], rvb: 0.4, hold: 0.6 });
      r.tone(r.fx, t + k, { f: r.note(m + 12) * p, dur, type: 'triangle', vol: 0.09 * v, rvb: 0.3 });
    });
    r.noise(r.fx, t + 0.48, { dur: 0.6, type: 'highpass', f: 5000, vol: 0.13 * v, rvb: 0.4 });
  },
  wipe(r, t, p, v) { // köpükle ekran silme
    r.noise(r.fx, t, { dur: 0.7, f: 500 * p, f2: 3600 * p, q: 0.9, vol: 0.55 * v, a: 0.35 });
    for (let k = 0; k < 6; k++) r.tone(r.fx, t + 0.15 + k * 0.07, { f: (400 + k * 170) * p, f2: (800 + k * 230) * p, dur: 0.05, vol: 0.1 * v });
  },
  unlock(r, t, p, v) {
    r.noise(r.fx, t, { dur: 0.05, f: 2400, q: 3, vol: 0.5 * v });
    [81, 82, 85, 88, 93].forEach((m, k) => r.tone(r.fx, t + 0.08 + k * 0.07, { f: r.note(m) * p, dur: k < 4 ? 0.12 : 0.55, type: 'triangle', vol: 0.17 * v, rvb: 0.4 }));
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
  meterTick: 7.0, jump: 3.5, doubleJump: 3.6, parcel: 2.7, delivered: 1.7, gateHit: 0.9, busHorn: 1.4,
  roofLand: 2.8, trainHorn: 1.4, trainPass: 1.8, lightsOut: 3.1, lightsOn: 1.7, wave: 2.0, splash: 2.6,
  hook: 2.2, printer: 1.4, chair: 3.2, sprinkler: 2.2, drone: 1.3, wallIn: 1.3, slam: 2.1,
  ring: 3.5, chapter: 1.5, wipe: 1.7, unlock: 2.2,
};
export const MIN_GAP = { coin: 0.035, step: 0.08, shoot: 0.05, hitBoss: 0.05, count: 0.035 };

// döngü yatakları: [seviye, tepe frekansı, tepe dB, alt kesim, üst kesim, dalga Hz, dalga derinliği]
// motor döngüleri: [seviye, temel Hz, ateşleme Hz, alçak geçiren]
export const ENGINES = {
  taxi: [0.12, 72, 24, 1300],
  moto: [0.11, 118, 37, 2600],
};
function makeEngine(rig, name) {
  const { ctx, gain, filt } = rig, [level, f, pulse, cut] = ENGINES[name];
  const g = gain(0, rig.fx.out), am = gain(0.65, filt('highpass', 110, 0.7, g)), lp = filt('lowpass', cut, 2, am);
  const src = [[f, 'sawtooth'], [f * 2.01, 'square'], [pulse, 'square']].map(([hz, type]) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz; o.start(); return o;
  });
  src[0].connect(lp); src[1].connect(gain(0.35, lp)); src[2].connect(gain(0.35, am.gain));
  return {
    set(on, t) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(on ? level : 0, t, on ? 0.08 : 0.07); },
    stop(t) { src.forEach(o => o.stop(t)); src[0].onended = () => g.disconnect(); },
  };
}

export const BEDS = {
  foam: [0.16, 1100, 10, 350, 4200, 17, 350], // basınçlı, az tıslama
  jet: [0.2, 600, 8, 200, 2400, 23, 300], // yere çarpan fışkırma
};
export function makeBed(rig, name) {
  if (ENGINES[name]) return makeEngine(rig, name);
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


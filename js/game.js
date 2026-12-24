// Oyunun kuralları: koşu, uçuş, araçlar, bölümler. Patron fight.js'te, çizim render.js'te.
import { PAL, clamp, lerp, rnd, ease, dropSprites } from './gfx.js';
import { nozzle, GRAB } from './hero.js';
import { wireBox } from './street-props.js';
import { VEH } from './vehicles.js';
import { nextPattern, restTime, FLOOR } from './level.js';
import { CHAPTERS } from './chapters.js';
import { CFG, DRIVE, HX, HIT, FOOT, scaled } from './config.js';
import { createFight } from './fight.js';
import { createRender } from './render.js';
import { audio } from './audio.js';

const REST = -999, POWER_SEQ = low => ['stapler', low ? 'latte' : 'tea', 'americano', 'coffee', low ? 'tea' : 'stapler', Math.random() < .5 ? 'folder' : 'magnet', 'matcha', 'stapler', 'latte', 'turbo'];

/* her bölümde kullanılan çizimler geçişte yeniden hazırlanmaz */
const KEEP = /^(hero|veh|dolmus|glow|pk-|coin|face|bm-)/;
export function createGame(hooks) {
  let G = null, press = false;
  const X = {
    W: 1100, inset: { l: 0, r: 0 }, time: 0, get G() { return G; }, world: CHAPTERS[0].world,
    say: (t, x, y, size = 30, fill = PAL.white, life = .9) => G.texts.push({ t, x, y, size, fill, l: life, L: life }),
    spark: (x, y, n, cs, sp = 320, g = 700) => { for (let i = 0; i < n; i++) { const a = rnd(6.3), v = rnd(sp * .3, sp); G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g, l: rnd(.3, .75), r: rnd(3, 8), c: cs[i % cs.length], a: rnd(6), s: i % 3 }); } },
    shake: v => { G.shake = Math.max(G.shake, v); },
    /** Darbe hissi: kısa donma + kameranın içeri vurması */
    punch: (stop, zoom) => { G.stop = Math.max(G.stop, stop); G.punch = Math.max(G.punch, zoom); },
    stat: (k, n = 1) => { G.stats[k] = (G.stats[k] || 0) + n; hooks.stat(k, G.stats[k], n); },
    later: (t, f) => G.timers.push({ t, f }),
    /** Zeminin o noktadaki yüksekliği: vapurda dalgalanır */
    ground: px => FLOOR + (G && G.ch.wave ? Math.sin((px + G.sc) * .006 + X.time * .8) * 21 + Math.sin((px + G.sc) * .0123 - X.time * .6) * 9 : 0),
    hr: () => { const h = G.hero, r = G.car ? VEH[G.car.type].hit : HIT; return { x: h.x + r.x, y: h.y + r.y, w: r.w, h: r.h }; },
    damage, release: () => { press = false; }
  };
  const { say, spark, shake, punch, stat, later, ground, hr } = X;
  const fight = createFight(X), render = createRender(X);
  const foot = () => G.car ? VEH[G.car.type].foot : FOOT;
  const stopLoops = () => ['foam', 'jet', 'taxi', 'moto'].forEach(n => audio.loop(n, false));

  /* ===== BAŞLANGIÇ VE BÖLÜM DEĞİŞİMİ ===== */
  function start({ upgrades = {}, face, quick = false, chapter = 0, boss = 0, ease: help = 0, loop = 0, carry = null, gift = null }) {
    const u = k => upgrades[k] || 0, first = chapter === 0;
    G = {
      st: first ? 'intro' : 'enter', t: 0, loop, face, up: u, first: chapter, dist: carry ? carry.dist : 0, sc: G ? G.sc : 0, speed: 300, runDur: quick ? 1.5 : 2.8, help,
      hero: { x: -70, y: first ? CFG.yMax : 300, vy: 0, pose: first ? 'run' : 'ride', k: 0, hp: 100, max: 100 + u('hp') * 20, ammo: carry ? carry.ammo : first ? 0 : 14, shield: u('shield') > 0 || gift === 'shield', inv: 0, thrust: 0, shoot: 0, hurt: 0, alpha: 1, land: 0, lift: 0, joy: 0, surf: 0, lamp: 0, speed: 300, look: { x: 1, y: 0 } },
      turbo: gift === 'turbo' ? CFG.turbo : 0, magnet: 0, shot: 0, calm: 0, coins: carry ? carry.coins : 0, cups: carry ? carry.cups : 0, stats: carry ? carry.stats : {}, combo: 0, comboT: 0,
      parts: [], texts: [], timers: [], foam: [], booms: [], shake: 0, flash: 0, slow: 0, stop: 0, punch: 0, supplyI: 0, sets: {}, setN: 0, held: quick || boss || !first ? 1 : 0, fireT: 0, foamT: 0, stepT: 0, over: false
    };
    G.hero.hp = Math.min(G.hero.max, carry ? Math.max(60, carry.hp) : G.hero.max);
    setChapter(chapter);
    if (boss) { G.bossOnly = boss; G.hero.ammo = 30; if (G.ch.zoneAt) { G.zoneN = true; G.zoneX = -Infinity; } }
  }
  /** Yeni bölümün sahnesini kurar; ekran köpükle kaplıyken çağrılır */
  function setChapter(n) {
    const ch = CHAPTERS[n];
    Object.assign(G, {
      ch, n, runT: 0, haz: [], picks: [], shots: [], att: [], warns: [], people: [], splats: [], plats: [], custs: [], parcels: [], boss: null, mood: 0, dark: 0, darkTo: 0, darkT: 12, next: REST, wave: 0,
      special: n || G.loop ? 7 : rnd(17, 21), supply: 5, personT: 1.2, car: null, carI: 0, carAt: ch.cars.length ? ch.cars[0][1] + rnd(3) : 1e9, zoneX: Infinity, zoneN: false, sent: false, music2: false, card: 0, bh: undefined
    });
    if (X.world !== ch.world) { X.world = ch.world; dropSprites('', KEEP); X.world.bake(X.W); }
    if (n !== G.first) { G.hero.hp = Math.min(G.hero.max, G.hero.hp + 30); G.hero.vy = 0; G.hero.y = 280; }
    hooks.chapter(n); audio.music(ch.music[0], { intensity: .35 });
  }
  function nextChapter() {
    if (G.wipe) return; G.wipe = { t: 0, to: G.n + 1 }; audio.play('wipe'); stopLoops(); press = false;
  }
  const speedOf = () => { const c = G.ch, k = clamp(G.runT / c.len, 0, 1); return lerp(c.speed[0], c.speed[1], k) + G.loop * CFG.speedLoop; };
  const hardness = () => clamp(lerp(G.ch.hard[0], G.ch.hard[1], clamp(G.runT / G.ch.len, 0, 1)) + G.loop * .3, 0, 1);

  /* ===== ÇARPIŞMA VE HASAR ===== */
  const circ = (a, c) => Math.hypot(clamp(c.x, a.x, a.x + a.w) - c.x, clamp(c.y, a.y, a.y + a.h) - c.y) - c.r;
  const gapOf = (a, o) => Math.min(...X.world.HAZARDS[o.t].hitsFor(o).map(q => {
    if (q.r) return circ(a, { x: o.x + q.x, y: o.y + q.y, r: q.r });
    const x = o.x + q.x, y = o.y + q.y; return Math.max(x - a.x - a.w, a.x - x - q.w, y - a.y - a.h, a.y - y - q.h);
  }), 999);

  function damage(n, src) {
    const h = G.hero;
    if (h.inv > 0 || G.turbo > 0 || G.over || G.st === 'win' || G.st === 'clear' || G.wipe) return false;
    shake(.35); G.flash = .16;
    if (G.car) { endCar(true); return true; }
    if (h.shield) { h.shield = false; h.inv = CFG.inv; audio.play('shieldBreak'); say('Klasör korudu!', h.x + 60, h.y - 70, 28, '#8dfff0'); spark(h.x, h.y, 16, [PAL.teal, PAL.white]); return true; }
    G.src = src; h.hp -= n * (1 - G.help); h.inv = CFG.inv; h.hurt = 1; stat('hits'); punch(.085, .055); G.slow = .1; audio.play('hurt'); spark(h.x, h.y, 14, [PAL.red, PAL.yellow, PAL.white]);
    if (h.hp <= 0) { h.hp = 0; G.over = true; G.st = 'dead'; G.t = 0; h.vy = -330; G.bounce = 0; punch(.14, .09); G.slow = .35; press = false; audio.play('fall'); audio.music(null); stopLoops(); }
    return true;
  }
  const sizeOf = o => o.len ? wireBox(o) : X.world.HAZARDS[o.t];
  function smash(o) {
    if (o.dead) return; o.dead = true; const b = sizeOf(o), x = o.x + b.w / 2, y = o.gy || o.y + b.h / 2;
    G.booms.push({ x, y, r: clamp(Math.max(b.w, Math.min(b.h, 260)) * .5, 62, 105), k: 0 });
    for (let i = 0; i < 6; i++) G.parts.push({ debris: 1, kind: o.t, i, x: x + rnd(-b.w, b.w) * .3, y: y + rnd(-60, 60), vx: rnd(60, 620), vy: rnd(-620, -60), g: 1700, l: 1.1, L: 1.1, a: rnd(6), w: rnd(-14, 14) });
    spark(x, y, 10, [PAL.orange, PAL.yellow, PAL.white], 480); audio.play('smash'); shake(.22); punch(.03, .02); stat('smash');
  }

  /* ===== ARAÇLAR ===== */
  function takeCar(type) {
    const h = G.hero; G.car = { type, t: 0, jump: 0, land: 0, flip: 0, meter: 0, air: true, custT: .8 }; h.inv = .6; punch(.04, .03); G.banner = { type, t: 0 }; stat('car'); stat(type);
    audio.play({ dolmus: 'turbo', taksi: 'taxiStart', kurye: 'motoStart' }[type]);
  }
  function endCar(boom) {
    const h = G.hero, c = G.car; G.car = null; h.inv = 1.6; h.vy = -380; audio.loop('taxi', false); audio.loop('moto', false);
    if (boom) { audio.play('explode'); shake(.6); spark(h.x, h.y, 36, [PAL.yellow, PAL.blue, PAL.white, PAL.orange], 520); for (const o of G.haz) if (o.x < X.W) smash(o); }
    else { audio.play('whoosh'); if (c.type !== 'taksi') say(c.type === 'dolmus' ? 'Müsait bir yerde!' : 'Vardiya bitti!', h.x + 90, h.y - 80, 28, PAL.yellow); }
    if (c.type === 'taksi') { const m = Math.floor(c.meter); G.coins += m; say('Taksimetre: +' + m, h.x + 110, h.y - 80, 34, PAL.yellow, 1.5); audio.play('count'); }
  }
  /** Araç fiziği; true dönerse zemindedir */
  function drive(dt, on, gy) {
    const h = G.hero, c = G.car, D = DRIVE[c.type]; c.t += dt; c.jump = Math.max(0, c.jump - dt * 3); c.land = Math.max(0, c.land - dt * 4); if (c.flip > 0) c.flip = c.flip >= 1 ? 0 : c.flip + dt * 2.4;
    if (c.type === 'dolmus') { if (on && !G.was) h.vy = Math.min(h.vy, -330); h.vy = clamp(h.vy + (on ? -520 : 1750) * dt, -430, 620); }
    else {
      if (on && !G.was) { if (!c.air) { h.vy = D.jump; c.jump = 1; c.dj = false; audio.play('jump'); } else if (D.jump2 && !c.dj) { h.vy = D.jump2; c.dj = true; c.flip = .01; c.jump = 1; audio.play('doubleJump'); } }
      h.vy = Math.min(h.vy + (on && h.vy < 0 ? D.hold : D.fall) * dt, 950);
    }
    if (c.type === 'taksi') { const was = Math.floor(c.meter); c.meter += dt * (2.2 + c.t * .5); if (Math.floor(c.meter) > was) audio.play('meterTick', { pitch: 1 + c.t * .03, vol: .5 }); }
    if (c.type === 'kurye' && G.st === 'run') {
      if ((c.custT -= dt) <= 0 && c.t < CFG.vehicle - 2.5) { c.custT = rnd(1.1, 1.7); G.custs.push({ x: X.W + 60, kind: rnd(4) | 0, state: 'wait', st: 0 }); }
      for (const q of G.custs) if (!q.served && q.x < h.x + 300 && q.x > h.x - 40) { q.served = true; G.parcels.push({ x0: h.x, y0: h.y - 20, to: q, t: 0 }); audio.play('parcel'); }
    }
    audio.loop('taxi', c.type === 'taksi'); audio.loop('moto', c.type === 'kurye');
    if (c.t > CFG.vehicle) endCar(false);
  }

  /* ===== TOPLANANLAR ===== */
  const drink = (snd, pitch) => { stat('iced'); audio.play(snd, { pitch }); };
  const TAKE = {
    tea: (h, p) => { h.hp = Math.min(h.max, h.hp + CFG.tea); stat('tea'); audio.play('tea'); say('+enerji', p.x, p.y - 34, 24, '#ffd0a0'); },
    latte: (h, p) => { h.hp = Math.min(h.max, h.hp + CFG.latte); drink('tea', 1.15); say('Iced latte! +enerji', p.x, p.y - 34, 26, '#ffe0b0'); },
    americano: (h, p) => { h.ammo += 4; G.shot = CFG.shot; G.ammoPop = 1; drink('ammo', .9); say('Çifte shot!', p.x, p.y - 34, 28, '#ffb070'); },
    matcha: (h, p) => { G.calm = CFG.calm; drink('tea', 1.35); say('Matcha: sakin güç', p.x, p.y - 34, 26, '#c8ff8a'); },
    coffee: (h, p) => { G.cups++; stat('coffee'); audio.play('tea', { pitch: .8 }); say('Fal hakkı!', p.x, p.y - 34, 26, PAL.goldL); },
    stapler: (h, p) => { h.ammo += CFG.ammo; stat('ammo'); G.ammoPop = 1; audio.play('ammo'); say('+' + CFG.ammo + ' zımba', p.x, p.y - 34, 24, '#a8d4ff'); },
    folder: (h, p) => { h.shield = true; audio.play('shield'); say('Klasör kalkanı', p.x, p.y - 34, 26, '#8dfff0'); },
    magnet: (h, p) => { G.magnet = CFG.magnet + G.up('magnet') * 3; audio.play('magnet'); say('Mıknatıs!', p.x, p.y - 34, 28, '#ffb3d4'); },
    turbo: () => { G.turbo = CFG.turbo; audio.play('turbo'); shake(.25); say('PRİM GELDİ!', X.W / 2, 150, 46, PAL.yellow, 1.3); stat('turbo'); }
  };
  function collect(p) {
    const h = G.hero;
    if (p.k === 'coin') {
      G.coins++; stat('coins'); h.joy = 1; G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = .5; G.coinPop = 1;
      if (p.set && --G.sets[p.set] === 0) { G.coins += 5; stat('sets'); say('Tam dizi! +5', p.x + 30, p.y - 46, 28, PAL.goldL); audio.play('coin', { pitch: 1.8 }); }
      audio.play('coin', { pitch: 1 + Math.min(G.combo, 24) * .025 }); G.parts.push({ ring: 1, x: p.x, y: p.y, l: .22, L: .22 });
      for (let i = 0; i < 2; i++) G.parts.push({ star: 1, x: p.x + rnd(-14, 14), y: p.y + rnd(-16, 16), vx: -G.speed * .55, vy: rnd(-40, 40), g: 0, l: .34, L: .34, r: rnd(5, 10), a: 0 });
      return;
    }
    if (p.k === 'car') takeCar(p.type); else TAKE[p.k](h, p);
    spark(p.x, p.y, 10, [PAL.gold, PAL.white, PAL.teal], 260);
  }

  /* ===== ÜRETİM ===== */
  function spawn(dt) {
    const W = X.W, c = G.ch, d = hardness(), left = c.len - G.runT;
    G.next -= G.speed * dt;
    if (c.zoneAt && !G.zoneN && G.runT > c.len * c.zoneAt) { G.zoneN = true; G.zoneX = W + 260; G.next = Math.max(G.next, 760); }
    if (G.next <= 0 && left > 3.2) {
      /* dalga: 3 kalıp sık, sonra bir nefes */
      const p = nextPattern(c.patterns, G.zoneX <= W + 300 ? 'B' : 'A', W + 70, d, X.world.HAZARDS, clamp(G.speed / 430, 1, 1.6)), wave = G.wave++ % 4, rest = restTime(d) * (wave === 3 ? 1.5 : .88);
      p.h.forEach(o => G.haz.push({ seed: rnd(1000), k: 0, near: 999, y0: o.y, ...o }));
      p.f.forEach(o => { G.plats.push({ seed: rnd(1000), ...o }); });
      if (p.p.length > 4) { const id = ++G.setN; G.sets[id] = p.p.length; p.p.forEach(q => { q.set = id; }); } G.picks.push(...p.p);
      G.next = p.w + rest * G.speed; G.supply -= (p.w + rest * G.speed) / G.speed;
      if (G.supply <= 0) {
        const seq = POWER_SEQ(G.hero.hp < G.hero.max * .6), k = seq[G.supplyI++ % seq.length]; G.supply = rnd(2.6, 3.8);
        if (!(k === 'turbo' && left < 12)) G.picks.push({ k, x: W + 70 + p.w + rest * .5 * G.speed, y: rnd(130, 360), bob: rnd(6) });
      }
    }
    /* uyarıyla gelenler */
    if ((G.special -= dt) <= 0 && left > 5) {
      let r = rnd(c.special.reduce((s, q) => s + q.w, 0)), q = c.special[0]; for (const z of c.special) if ((r -= z.w) <= 0) { q = z; break; }
      const n = q.lane || q.low ? 1 : q.flock ? 1 + (d > .3) + (d > .6) : d > .55 && Math.random() < .4 ? 2 : 1, hy = G.hero.y;
      for (let i = 0; i < n; i++) G.warns.push({ k: q.k, q, y: q.lane ? (hy < 250 ? 135 : 375) : q.low ? 400 : clamp(hy + (i ? (i % 2 === (hy > 260 ? 1 : 0) ? -130 : 130) : 0), 90, 400), t: -i * .3, d: q.d });
      G.special = rnd(6.5, 10) - d * 3;
    }
    if ((G.personT -= dt) <= 0) { G.personT = rnd(1.1, 2.6); const P = X.world.PEOPLE, n = !c.wave && Math.random() < .25 ? 3 : 1, dir = Math.random() < .5 ? 1 : -1; for (let i = 0; i < n; i++) G.people.push({ kind: P[rnd(P.length) | 0], x: W + 60 + i * 74, off: 2 + i % 2 * 5, y: FLOOR, dir, state: 'walk', st: rnd(2), seed: rnd(1000) }); }
    if (!G.car && G.runT > G.carAt && left > 6) { const [type] = c.cars[G.carI++]; G.picks.push({ k: 'car', type, x: W + 120, y: type === 'dolmus' ? 240 : 0, bob: 0 }); G.carAt = G.carI < c.cars.length ? c.cars[G.carI][1] + rnd(3) : 1e9; }
  }

  /* Her engelin kendine özgü hareketi */
  const swing = (o, s, a) => { o.k = Math.sin(o.tt * s + o.seed) * a; };
  const pulse = o => { const q = (o.tt * .42 + o.seed) % 1; o.k = clamp(q < .5 ? q * 9 : (1 - q) * 7 - 1.6, 0, 1); };
  const MOVE = {
    crane: o => swing(o, 1.7, .55), zincir: o => swing(o, 1.6, .5), avize: o => swing(o, 1.5, .4), levye: o => swing(o, 1.4, 1),
    gull: o => { o.y = o.y0 + Math.sin(o.tt * 4.4) * 34; }, marti: o => { o.y = o.y0 + Math.sin(o.tt * 4.4 + o.seed) * 32; }, yarasa: o => { o.y = o.y0 + Math.sin(o.tt * 6) * 46; },
    turnike: o => gate(o), kapi: o => gate(o), olta: o => { o.y = -30 + Math.sin(o.tt * 1.9 + o.seed) * 34; },
    tanker: o => { o.y = FLOOR - 64 - Math.abs(Math.sin(o.tt * 3 + o.seed)) * 190; o.k = o.tt; }, sizinti: pulse, sebil: pulse,
    dosya: o => { o.k = clamp((G.hero.x + 470 - o.x) / 330, 0, 1); },
    yunus: o => { const u = clamp((X.W + 40 - o.x) / (X.W - 20), 0, 1); o.y = ground(o.x + 60) + 10 - Math.sin(u * Math.PI * 1.5 % Math.PI) * 250; o.k = Math.cos(u * Math.PI * 1.5 % Math.PI) * -.9; },
    kagit: (o, dt) => { o.y += o.vy * dt; o.vy += 60 * dt; }, kupa: o => { o.y = o.y0 + Math.sin(o.tt * 3) * 40; o.k = o.tt; },
    yazici: (o, dt) => { if (o.x < X.W && o.x > G.hero.x + 330 && (o.cd = (o.cd ?? .3) - dt) <= 0) { o.cd = 1.15; audio.play('printer'); G.haz.push({ t: 'kagit', x: o.x - 10, y: o.y + 20, v: 210, vy: clamp((G.hero.y - o.y) * .9, -330, 20), seed: rnd(100), k: 0, near: 999, y0: 0, tt: 0 }); } }
  };
  function gate(o) { o.gy = o.gy0 + Math.sin(o.tt * 1.5 + o.seed) * (o.amp || 0); if (!o.beep && o.x < G.hero.x + 420) { o.beep = true; audio.play('gateBeep'); } if (!o.pass && o.x < G.hero.x - 70) { o.pass = true; audio.play('gateOk'); } }
  const ARRIVE = { courier: 'drone', kargo: 'drone', drone: 'drone', gull: 'gull', marti: 'gull', yarasa: 'drone', tren: 'trainPass', dalga: 'wave', yunus: 'splash', sandalye: 'chair', kupa: 'whoosh', tanker: 'land' };

  /* ===== ANA GÜNCELLEME ===== */
  function step(dt) {
    const h = G.hero, W = X.W; G.t += dt;
    G.timers = G.timers.filter(q => (q.t -= dt) > 0 || (q.f(), false));
    G.shake = Math.max(0, G.shake - dt); G.flash = Math.max(0, G.flash - dt); G.comboT -= dt; h.inv -= dt; if (G.boss) G.boss.flash = Math.max(0, G.boss.flash - dt * 8);
    h.hurt = Math.max(0, h.hurt - dt * 2.5); h.shoot = Math.max(0, h.shoot - dt * 7); h.land = Math.max(0, h.land - dt * 5); h.lift = Math.max(0, h.lift - dt * 5.5); h.joy = Math.max(0, h.joy - dt * 2.2);
    G.coinPop = Math.max(0, (G.coinPop || 0) - dt * 6); G.ammoPop = Math.max(0, (G.ammoPop || 0) - dt * 5); G.punch = Math.max(0, G.punch - G.punch * dt * 9 - dt * .01);
    if (G.banner && (G.banner.t += dt) > .95) G.banner = null; if (G.card && (G.card += dt) > 2.5) G.card = 0;
    G.mood = lerp(G.mood, G.boss && G.st !== 'win' && G.st !== 'ending' ? 1 : 0, 1 - Math.exp(-dt * 1.6));
    if (G.wipe) { const w = G.wipe; w.t += dt; if (!w.done && w.t > .8) { w.done = true; setChapter(w.to); G.st = 'run'; G.t = 0; h.pose = 'ride'; h.inv = 1.5; G.shots = []; } if (w.t > 1.6) { G.wipe = null; G.card = .01; audio.play('chapter'); } }
    const fighting = G.st === 'boss' || G.st === 'card' || G.st === 'shadow', flying = G.st === 'run' || fighting || G.st === 'clear';

    /* hız */
    let want = { intro: 300, enter: 420, dead: 0, shadow: 210, win: 160, ending: 0, run: 0 }[G.st]; if (G.st === 'run') want = speedOf(); if (want === undefined) want = G.st === 'clear' ? 420 : CFG.bossSpeed;
    if (G.turbo > 0) want *= 1.85; if (G.car) want *= DRIVE[G.car.type].speed; G.speed = lerp(G.speed, want, 1 - Math.exp(-dt * (G.st === 'dead' ? 1.5 : 3)));
    if (G.st === 'intro') G.speed = 300;
    const mv = G.speed * dt; G.sc += mv; h.speed = G.speed; h.dist = G.sc; if (G.zoneX < 1e6) G.zoneX -= mv; if (G.zoneX < -2600) G.zoneX = -Infinity;
    if (G.st !== 'dead' && G.st !== 'ending') { G.dist += mv; hooks.stat('meters', Math.floor(G.dist / CFG.unit), 0); }

    if (G.st === 'intro') intro(dt); else if (G.wall != null && (G.wall -= mv) < -120) G.wall = null;
    if (G.st === 'enter') { h.x = lerp(-90, HX, ease(clamp(G.t / .8, 0, 1))); h.thrust = 1; foamOut(dt, 1); if (G.t > .8) { G.st = 'run'; G.t = 0; h.x = HX; G.card = .01; audio.play('chapter'); h.inv = 1.2; if (G.bossOnly) G.runT = G.ch.len - .9; } }
    if (flying) fly(dt);
    lights(dt);

    if (G.st === 'run') {
      G.runT += dt; if (G.next === REST) G.next = 60; const c = G.ch, k = clamp(G.runT / c.len, 0, 1);
      if (!G.bossOnly && !G.wipe) spawn(dt);
      if (c.music[1] && !G.music2 && k > .66) { G.music2 = true; audio.music(c.music[1], { intensity: .4 }); }
      audio.setIntensity(G.music2 ? clamp((k - .66) * 3, .3, 1) : clamp(.35 + k * .65, 0, 1));
      if (G.runT >= c.len && !G.wipe) { if (c.boss) fight.begin(); else clear(); }
    } else if (G.st === 'clear') { if (G.t > 2.6) nextChapter(); }
    else fight.step(dt);

    if (G.st === 'win' && G.t > (G.n === 4 ? 4.2 : 4) && !G.wipe) { if (G.n < 4) nextChapter(); else { G.st = 'ending'; G.t = 0; G.att = []; G.picks = []; audio.music('ending'); } }
    if (G.st === 'ending' && G.t > 10 && !G.sent) { G.sent = true; hooks.end(result(true)); }
    if (G.st === 'dead') {
      const gy = ground(h.x) - FOOT; h.pose = 'fall'; h.k = clamp(G.t / 1.6, 0, 1); h.vy += CFG.gravity * .8 * dt; h.y += h.vy * dt;
      if (h.y > gy) { h.y = gy; if (h.vy > 120 && G.bounce < 3) { G.bounce++; audio.play(G.ch.wave ? 'splash' : 'land', { vol: 1 - G.bounce * .25 }); shake(.2 / G.bounce); dust(h.x, 10); } h.vy *= h.vy > 120 ? -.42 : 0; }
      if (G.t > 2.1 && !G.sent) { G.sent = true; hooks.end(result(false)); }
    }

    /* uyarılar olgunlaşınca engele dönüşür */
    G.warns = G.warns.filter(w => {
      const was = w.t; w.t += dt; if (was <= 0 && w.t > 0) audio.play(w.k === 'tren' ? 'trainHorn' : w.k === 'dalga' ? 'wave' : 'warn', { vol: w.k === 'dalga' ? .6 : 1 });
      if (w.t > 0 && w.t < w.d * .6 && !w.q.lane && !w.q.low) w.y = lerp(w.y, clamp(h.y, 90, 400), dt * 2.2);
      if (w.t < w.d) return true;
      const d = X.world.HAZARDS[w.k], y = w.q.lane ? (w.y < 250 ? 40 : 280) : w.q.low ? FLOOR - d.h : w.y - d.h / 2;
      G.haz.push({ t: w.k, x: W + 40, y, y0: y, seed: rnd(1000), k: 0, near: 999, v: w.q.v, low: w.q.low, tt: 0 }); audio.play(ARRIVE[w.k] || 'warn'); return false;
    });

    /* platformlar */
    G.plats = G.plats.filter(p => { p.x -= mv; if (G.ch.wave) p.y = ground(p.x + p.w / 2) - p.h + 4; return p.x > -p.w - 200; });

    /* engeller */
    const me = hr(), H = X.world.HAZARDS;
    G.haz = G.haz.filter(o => {
      if (o.dead) return false; o.x -= mv + (o.v || 0) * dt; o.tt = (o.tt || 0) + dt; const D = H[o.t];
      if (o.spin) { o.cx = (o.cx ?? o.x + wireBox(o).w / 2) - mv; o.cy = o.cy ?? o.y + wireBox(o).h / 2; o.ang += o.spin * dt; const b = wireBox(o); o.x = o.cx - b.w / 2; o.y = o.cy - b.h / 2; }
      if (G.ch.wave && D.place === 'floor') o.y = ground(o.x + D.w / 2) - D.h + 8; else if (G.zoneX <= o.x && o.t === 'avize') o.b = 1;
      if (MOVE[o.t]) MOVE[o.t](o, dt);
      if (o.v && !o.gone && o.x < h.x - 20) { o.gone = true; audio.play('nearMiss'); }
      if (flying && !G.wipe && o.x < HX + 320 && o.x > -1000) {
        const gap = gapOf(me, o); o.near = Math.min(o.near, gap);
        if (gap < 0) { if (G.turbo > 0) smash(o); else damage(CFG.hit, o.t); }
        else if (!o.scored && o.near < 15 && h.inv <= 0 && !G.car && G.turbo <= 0 && gap > 60 && o.x < h.x) { o.scored = true; G.coins += 3; stat('near'); say('Kıl payı! +3', h.x + 80, h.y - 70, 26, '#a7ffcf'); audio.play('nearMiss'); h.joy = 1; }
      }
      return o.x > -(D.w || 260) - 260 && o.y < 700;
    });
    things(dt, mv);
  }

  /** Açılış: koşar, tüpü duvardan kapar, süpürge gibi biner */
  function intro(dt) {
    const h = G.hero, R = G.runDur; G.wall = HX + GRAB.dx + 300 * (R + GRAB.takeK * GRAB.dur - G.t); G.taken = G.t > R + GRAB.takeK * GRAB.dur;
    if (G.t < R) { h.pose = 'run'; h.x = lerp(-70, HX, ease(clamp(G.t / (R * .7), 0, 1))); h.y = CFG.yMax; if ((G.stepT -= dt) <= 0) { G.stepT = .17; audio.play('step', { vol: .5 }); } return; }
    const k = (G.t - R) / GRAB.dur; if (h.pose !== 'grab') { h.pose = 'grab'; audio.play('grab'); }
    h.x = HX; h.k = clamp(k, 0, 1); h.y = CFG.yMax - 95 * ease(clamp((k - GRAB.burstK) / (1 - GRAB.burstK), 0, 1)); if (k > GRAB.burstK) foamOut(dt, 1.4);
    if (k >= 1) { G.st = 'run'; G.t = 0; h.pose = 'ride'; h.vy = -240; audio.play('whoosh'); shake(.15); if (G.bossOnly) G.runT = G.ch.len - 1.2; else if (!G.loop) G.card = .01; }
  }
  const dust = (x, n) => { const w = G.ch.wave, y = ground(x); if (w) G.splashes = [...(G.splashes || []).slice(-5), { x, k: 0, s: n / 10 }]; for (let i = 0; i < n; i++) G.parts.push({ x: x + rnd(-24, 24), y, vx: rnd(-240, 90) - G.speed * .2, vy: rnd(-190, -30), g: 500, l: rnd(.25, .5), r: rnd(4, 9), c: w ? (i % 2 ? '#d8fbff' : '#fff') : i % 2 ? '#e8d3ff' : PAL.cream, a: 0, s: 0 }); };

  /** Uçuş ve sürüş: dokunuşun oyuncuya döndüğü yer */
  function fly(dt) {
    const h = G.hero, on = press && !G.wipe, F = foot(); if (on) G.held += dt;
    /* basılan yer: zemin, dalga ya da bir aracın çatısı */
    let gy = ground(h.x), roof = null;
    for (const p of G.plats) if (h.x + 22 > p.x + 8 && h.x - 22 < p.x + p.w - 8) { if (h.y + F <= p.y + 26) { if (p.y < gy) { gy = p.y; roof = p; } } else if (h.x < p.x + 90) { /* ön tampona çarptı: hasar alır ama çatıya sıçrar */ damage(CFG.hit, 'tampon'); if (G.over) return; h.y = p.y - F - 4; h.vy = -260; gy = p.y; roof = p; } else { h.y = p.y - F; gy = p.y; roof = p; } }
    const base = gy - F, wasAir = G.air;
    if (G.car) { G.car.air = h.y < base - 1; drive(dt, on, base); if (!G.car) return; }
    else {
      /* basış ve bırakış anında eski hızın çoğu silinir: kontrol parmağa yapışır */
      if (on !== G.was) { if (on && h.vy > 0) h.vy *= CFG.biteUp; if (!on && h.vy < 0) h.vy *= CFG.biteDown; if (on) { h.lift = 1; audio.play('lift', { vol: h.y >= base - 1 ? 1 : .5 }); if (h.y >= base - 1) spark(h.x - 20, gy, 9, ['#fff', '#d8c4ff', PAL.cream], 260); } }
      h.vy = clamp(h.vy + (on ? -CFG.thrust : CFG.gravity) * dt, CFG.up, CFG.down);
    }
    G.was = on; h.y += h.vy * dt; G.air = h.y < base - .01 && (h.vy < 0 || h.y < base - 1);
    if (!G.air) {
      if (wasAir && h.vy > 180) { const f = clamp(h.vy / CFG.down, .3, 1); h.land = f; if (G.car) G.car.land = f; audio.play(roof ? 'roofLand' : G.ch.wave ? 'splash' : 'land', { vol: f }); dust(h.x, 8); if (roof && !roof.hit) { roof.hit = true; stat('roof'); } }
      const bounce = G.car && G.car.type === 'dolmus' && wasAir && h.vy > 180; h.y = base; h.vy = bounce ? -h.vy * .28 : 0;
      if (!G.car && !G.ch.wave && (G.stepT -= dt * G.speed / 330) <= 0) { G.stepT = .17; audio.play('step', { vol: .35 }); }
    }
    if (h.y < CFG.yMin) { h.y = CFG.yMin; h.vy = Math.max(0, h.vy); }
    const wet = G.ch.wave && !roof; h.surf = lerp(h.surf, wet && !G.air && !on ? 1 : 0, 1 - Math.exp(-dt * 14));
    h.thrust = lerp(h.thrust, on ? 1 : 0, 1 - Math.exp(-dt * 26)); h.pose = h.hurt > .15 ? 'hurt' : G.air || on || wet ? 'ride' : 'gallop'; h.k = 1 - h.hurt;
    const danger = G.haz.find(o => o.x > h.x + 60 && o.x < h.x + 420); h.look = { x: 1, y: danger ? clamp(((danger.gy || danger.y + 60) - h.y) / 160, -1, 1) : clamp(h.vy / 600, -.6, .6) };
    const jet = on && !G.car; audio.loop('foam', jet);
    if (jet) {
      foamOut(dt, .5);
      /* köpük jeti yere vurur, sıçrar, iz bırakır ve yoldakileri kardan adama çevirir */
      const reach = gy - h.y, x = h.x - 34 - reach * .42, pow = clamp(1 - reach / 430, 0, 1); audio.loop('jet', pow > .15); G.jetY = gy;
      if ((G.splatT = (G.splatT || 0) - dt) <= 0 && pow > .12) { G.splatT = .085; if (!roof) G.splats.push({ x: x + rnd(-10, 10), k: 0, seed: rnd(100), z: pow }); if (G.splats.length > 26) G.splats.shift(); }
      for (const q of G.people) if (q.state !== 'foamed' && Math.abs(q.x - x) < 46 && reach < 330 && !roof) { q.state = 'foamed'; q.st = 0; stat('foamed'); audio.play('foamed'); G.coins++; say((G.stats.foamed || 0) < 4 ? 'Köpük oldu! +1' : '+1', q.x, FLOOR - 104, 20, '#d9f3ff'); }
    } else { audio.loop('jet', false); if (!G.car) foamOut(dt, .16); }
    if (G.turbo > 0 && (G.turbo -= dt) <= 0) h.inv = Math.max(h.inv, 1); G.magnet -= dt; if (G.st === 'boss') G.shot -= dt; if (G.calm > 0) { G.calm -= dt; h.hp = Math.min(h.max, h.hp + 4 * dt); }
  }
  /** Marmaray'da ışıklar gider gelir; patron karanlıkta dövüşür */
  function lights(dt) {
    if (!G.ch.dark) { G.dark = 0; G.hero.lamp = 0; return; }
    if (G.st === 'run' && !G.wipe && (G.darkT -= dt) <= 0) { G.darkTo = G.darkTo ? 0 : 1; G.darkT = G.darkTo ? rnd(8, 10) : rnd(5.5, 7.5); audio.play(G.darkTo ? 'lightsOut' : 'lightsOn'); if (G.darkTo && !G.darkSaid) { G.darkSaid = true; say('Işıklar gitti! Farını takip et', X.W * .5, 170, 34, PAL.yellow, 1.8); } }
    const to = G.boss ? (G.st === 'win' ? 0 : .8) : G.darkTo; G.dark = clamp(G.dark + Math.sign(to - G.dark) * Math.min(Math.abs(to - G.dark), dt * 2.6), 0, 1); G.hero.lamp = Math.max(G.dark, .25);
  }
  function clear() { G.st = 'clear'; G.t = 0; stat('chapter'); G.haz.forEach(o => { if (o.x > X.W * .35) o.dead = true; }); G.warns = []; if (G.car) endCar(false); G.coins += 40; audio.play('unlock'); say('BÖLÜM GEÇİLDİ!', X.W / 2, 170, 60, PAL.yellow, 2.2); say('+40 jeton', X.W / 2, 235, 34, PAL.white, 2); }

  /** Toplananlar, yayalar, paketler, parçacıklar */
  function things(dt, mv) {
    const h = G.hero, W = X.W, pull = G.magnet > 0 || G.turbo > 0 || G.car, cx = h.x + 6, cy = h.y;
    G.picks = G.picks.filter(p => {
      if (p.fall) p.y += p.fall * dt; p.x -= mv * (p.fall ? .4 : 1); if (p.k === 'car' && p.type !== 'dolmus') p.y = ground(p.x) - VEH[p.type].foot;
      if (G.st === 'dead' || G.wipe) return p.x > -80;
      const dx = cx - p.x, dy = cy - p.y, d = Math.hypot(dx, dy);
      if ((pull || G.st === 'win') && p.k === 'coin' && d < 330) { const v = Math.min(d, (1100 - d * 1.6) * dt + mv); p.x += dx / d * v; p.y += dy / d * v; }
      if (p.k === 'car' ? Math.abs(dx) < 60 && (p.type !== 'dolmus' || Math.abs(dy) < 95) || Math.abs(dx) < 26 : d < (p.k === 'coin' ? 50 : 62)) { collect(p); return false; }
      return p.x > -90 && p.y < 620;
    });
    G.people = G.people.filter(q => { q.st += dt; q.x -= mv - (q.state === 'walk' ? (G.ch.wave ? 20 : 42) : q.state === 'panic' ? 190 : 0) * q.dir * dt; q.y = ground(q.x) + (G.ch.wave ? 4 : q.off); if (q.state === 'walk' && q.x < h.x + 270 && q.x > h.x - 200 && h.y > 210) { q.state = 'panic'; q.st = 0; q.dir = q.x > h.x ? 1 : -1; if (Math.random() < .5) audio.play('person', { pitch: rnd(.85, 1.3), vol: .7 }); } return q.x > -120 && q.x < W + 400; });
    G.custs = G.custs.filter(q => { q.x -= mv; q.st += dt; return q.x > -120; });
    G.parcels = G.parcels.filter(p => { p.t += dt / .34; const q = p.to; p.x = lerp(p.x0, q.x, p.t); p.y = lerp(p.y0, ground(q.x) - 62, p.t) - Math.sin(clamp(p.t, 0, 1) * Math.PI) * 60; if (p.t < 1) return true; q.state = 'happy'; q.st = 0; G.coins += 3; stat('delivery'); audio.play('delivered'); say('Teslim! +3', q.x, FLOOR - 118, 24, PAL.goldL); spark(q.x, FLOOR - 62, 8, [PAL.gold, PAL.white], 220); return false; });
    G.splats = G.splats.filter(q => (q.x -= mv, q.k += dt / 1.6) < 1 && q.x > -90); if (G.splashes) G.splashes = G.splashes.filter(q => (q.x -= mv * .8, q.k += dt / .55) < 1);
    G.booms = G.booms.filter(q => (q.x -= mv * .6, q.k += dt / .5) < 1);
    G.foam = G.foam.filter(f => { f.k += dt / f.L; f.x += f.vx * dt - mv * .55; f.y += f.vy * dt; f.vy += 90 * dt; const fy = ground(f.x) - 4; if (f.y > fy) { f.y = fy; f.vy *= -.2; } return f.k < 1; });
    G.parts = G.parts.filter(f => { f.l -= dt; if (!f.ring) { f.x += f.vx * dt - (f.debris ? mv * .5 : 0); f.y += f.vy * dt; f.vy += f.g * dt; f.a += dt * (f.w ?? 7); if (f.debris && f.y > FLOOR + 6 && f.vy > 0) { f.y = FLOOR + 6; f.vy *= -.35; f.w *= .5; } } return f.l > 0; });
    G.texts = G.texts.filter(q => { q.l -= dt; q.y -= 26 * dt; return q.l > 0; });
  }
  function foamOut(dt, rate) {
    G.foamT += dt * 46 * rate; const n = scaled(G.hero, nozzle(G.hero));
    while (G.foamT > 1) { G.foamT--; if (G.foam.length > 70) continue; const a = n.ang + rnd(-.28, .28), v = rnd(170, 330); G.foam.push({ x: n.x, y: n.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(9, 19) * (rate < .5 ? .6 : 1), k: 0, L: rnd(.45, .85) }); }
  }
  const result = won => ({ won, n: G.n, title: G.ch.title, meters: Math.floor(G.dist / CFG.unit), coins: G.coins, cups: G.cups, loop: G.loop, atBoss: !!G.boss, giant: !!G.boss && G.boss.kind === 'alien' && G.boss.form === 2, bossHp: G.boss ? Math.ceil(G.boss.hp * 100) : null, left: Math.ceil(Math.max(0, G.ch.len - G.runT)), src: G.src, stats: G.stats, carry: { dist: G.dist, coins: G.coins, cups: G.cups, ammo: G.hero.ammo, hp: G.hero.hp, stats: G.stats } });

  function revive() {
    const h = G.hero; G.over = false; G.sent = false; h.hp = h.max * .6; h.inv = 2.5; h.hurt = 0; h.y = 260; h.vy = -200; h.pose = 'ride'; G.haz.forEach(o => { if (o.x < X.W * .8) o.dead = true; }); G.plats = G.plats.filter(p => p.x > X.W); G.att = []; G.st = G.boss ? 'boss' : 'run'; G.t = 0;
    audio.music(G.boss ? fight.track() : G.music2 ? G.ch.music[1] : G.ch.music[0]); audio.play('turbo'); say('İkinci şans!', X.W / 2, 160, 48, PAL.yellow, 1.4);
  }
  function update(dt) {
    X.time += dt; if (!G) return;
    if (G.stop > 0) { G.stop -= dt; return; } if (G.slow > 0) { G.slow -= dt; dt *= .3; }
    for (let n = Math.ceil(dt / .017), i = 0; i < n; i++) step(dt / n);
  }
  return {
    start, update, draw: g => render.draw(g), revive, press: v => { press = v && !!G && !G.over && G.st !== 'win' && G.st !== 'ending'; },
    quit: () => { G = null; stopLoops(); if (X.world !== CHAPTERS[0].world) { X.world = CHAPTERS[0].world; dropSprites('', KEEP); X.world.bake(X.W); } },
    resize: (w, i) => { X.W = w; X.inset = i; X.world.bake(w); }, get G() { return G; }, get W() { return X.W; }, X
  };
}

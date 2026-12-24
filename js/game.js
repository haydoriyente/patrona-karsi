// Oyun döngüsü: koşu, uçuş, araç, patron dövüşü. Çizim modülleri sadece resim çizer, bütün kurallar burada.
import { H, PAL, zoomed, sprite, put, label, glow, cel, rr, oval, poly, clamp, lerp, rnd, ease, back } from './gfx.js';
import { drawHero, nozzle, muzzle, HERO_HIT, GRAB, drawExtinguisherOnWall, drawFoam, drawTurbo, drawJet, drawSplat } from './hero.js';
import { street, HAZARDS, drawWarn, PICKUPS, drawVehicle, PEOPLE, drawPerson, drawDebris, drawBoom, wireBox } from './street.js';
import { drawBoss, anchors, hitbox, drawAttack, drawIntroCard, drawShadowIntro } from './boss/monster.js';
import { nextPattern, restTime, coinRain, FLOOR } from './level.js';
import { audio } from './audio.js';

/* ===== DENGE AYARLARI: oyun hissi buradan değişir ===== */
export const CFG = {
  speed0: 440, speed1: 780, speedLoop: 60, bossSpeed: 380, runTime: 70,
  gravity: 2150, thrust: 2350, up: -570, down: 660, yMin: 74, yMax: FLOOR - 48,
  biteUp: .55, biteDown: .8,                 // basınca/bırakınca eski hızın ne kadarı kalır: küçük = daha keskin tepki
  hit: 32, tea: 18, inv: 1.7, unit: 48,
  fire: .3, dmg: 3, weak: 1.4, ammo: 6, bossHp: 285, bossLoop: .35,
  turbo: 3.4, magnet: 9, vehicle: 13, latte: 34, shot: 8, calm: 9, trance: 46   // trance: müziğin hipnotik bölüme geçtiği saniye
};
const HX = 200, REST = -999, HS = .88, FOOT = 48; // HS: kahraman ölçeği, ayak tabanı sabit kalır
const scaled = (h, p) => ({ ...p, x: h.x + (p.x - h.x) * HS, y: h.y + FOOT + (p.y - h.y - FOOT) * HS });
const HIT = { x: HERO_HIT.x * HS, y: FOOT + (HERO_HIT.y - FOOT) * HS, w: HERO_HIT.w * HS, h: HERO_HIT.h * HS };

export function createGame(hooks) {
  let W = 1100, G = null, press = false, inset = { l: 0, r: 0 }, time = 0;
  const say = (t, x, y, size = 30, fill = PAL.white, life = .9) => G.texts.push({ t, x, y, size, fill, l: life, L: life });
  const spark = (x, y, n, cs, sp = 320, g = 700) => { for (let i = 0; i < n; i++) { const a = rnd(6.3), v = rnd(sp * .3, sp); G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g, l: rnd(.3, .75), r: rnd(3, 8), c: cs[i % cs.length], a: rnd(6), s: i % 3 }); } };
  const shake = v => { G.shake = Math.max(G.shake, v); };
  /** Darbe hissi: kısa donma + kameranın içeri vurması */
  const punch = (stop, zoom) => { G.stop = Math.max(G.stop, stop); G.punch = Math.max(G.punch, zoom); };
  const stat = (k, n = 1) => { G.stats[k] = (G.stats[k] || 0) + n; hooks.stat(k, G.stats[k], n); };
  const later = (t, f) => G.timers.push({ t, f });

  function start({ upgrades = {}, face, quick = false, boss = false, ease: help = 0, loop = 0, carry = null, gift = null }) {
    const u = k => upgrades[k] || 0;
    G = {
      st: 'intro', t: 0, k: 0, loop, face, up: u, runT: 0, dist: carry ? carry.dist : 0, sc: G ? G.sc : 0, speed: 300, runDur: quick ? 1.5 : 2.8,
      hero: { x: -70, y: CFG.yMax, vy: 0, pose: 'run', k: 0, hp: 100, max: 100 + u('hp') * 20, ammo: carry ? carry.ammo : 0, shield: u('shield') > 0 || gift === 'shield', inv: 0, thrust: 0, shoot: 0, hurt: 0, alpha: 1, land: 0, lift: 0, joy: 0, speed: 300, look: { x: 1, y: 0 } },
      haz: [], picks: [], shots: [], att: [], foam: [], parts: [], texts: [], timers: [], warns: [], people: [], splats: [], booms: [], streaks: [],
      next: REST, special: loop ? 8 : rnd(17, 21), supply: 5, supplyI: 0, car: null, carAt: rnd(16, 22), carDone: false, turbo: gift === 'turbo' ? CFG.turbo : 0, magnet: 0, shot: 0, calm: 0, mood: 0,
      help, coins: carry ? carry.coins : 0, cups: carry ? carry.cups : 0, stats: carry ? carry.stats : {}, combo: 0, comboT: 0, shake: 0, flash: 0, slow: 0, stop: 0, punch: 0, kick: 0, personT: 1.2, wave: 0, air: false, jetX: null, sets: {}, setN: 0, held: quick || boss ? 1 : 0, fireT: 0, foamT: 0, stepT: 0, boss: null, bossOnly: boss, over: false
    };
    G.hero.hp = Math.min(G.hero.max, carry ? Math.max(60, carry.hp) : G.hero.max);
    if (boss) { G.hero.ammo = 30; G.runDur = 1.2; }
    audio.music('run', { intensity: .35 });
  }

  /* ---- Yardımcı kurallar ---- */
  const hr = () => { const h = G.hero, r = G.car ? { x: -78, y: -40, w: 150, h: 84 } : HIT; return { x: h.x + r.x, y: h.y + r.y, w: r.w, h: r.h }; };
  const rect = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const circ = (a, c, pad = 0) => Math.hypot(clamp(c.x, a.x, a.x + a.w) - c.x, clamp(c.y, a.y, a.y + a.h) - c.y) - c.r - pad;
  const gapOf = (a, o) => {
    return Math.min(...HAZARDS[o.t].hitsFor(o).map(q => {
      if (q.r) return circ(a, { x: o.x + q.x, y: o.y + q.y, r: q.r });
      const x = o.x + q.x, y = o.y + q.y; return Math.max(x - a.x - a.w, a.x - x - q.w, y - a.y - a.h, a.y - y - q.h);
    }));
  };

  function damage(n, src) {
    const h = G.hero;
    if (h.inv > 0 || G.turbo > 0 || G.over || G.st === 'win') return false;
    shake(.35); G.flash = .16;
    if (G.car) { endCar(true); return true; }
    if (h.shield) { h.shield = false; h.inv = CFG.inv; audio.play('shieldBreak'); say('Klasör korudu!', h.x + 60, h.y - 70, 28, '#8dfff0'); spark(h.x, h.y, 16, [PAL.teal, PAL.white]); return true; }
    h.hp -= n * (1 - G.help); h.inv = CFG.inv; h.hurt = 1; stat('hits'); punch(.085, .055); G.slow = .1; audio.play('hurt'); spark(h.x, h.y, 14, [PAL.red, PAL.yellow, PAL.white]);
    if (h.hp <= 0) { h.hp = 0; G.over = true; G.st = 'dead'; G.t = 0; h.vy = -330; G.bounce = 0; punch(.14, .09); G.slow = .35; press = false; audio.play('fall'); audio.music(null); audio.loop('foam', false); audio.loop('jet', false); G.src = src; }
    return true;
  }
  function endCar(boom) {
    const h = G.hero; G.car = null; G.carDone = true; h.inv = 1.6; h.vy = -260;
    if (boom) { audio.play('explode'); shake(.6); spark(h.x, h.y, 36, [PAL.yellow, PAL.blue, PAL.white, PAL.orange], 520); for (const o of G.haz) if (o.x < W) smash(o); }
    else { audio.play('whoosh'); say('Müsait bir yerde!', h.x + 90, h.y - 80, 28, PAL.yellow); }
  }
  function smash(o) {
    if (o.dead) return; o.dead = true; const d = HAZARDS[o.t], b = o.t === 'wires' ? wireBox(o) : d, x = o.x + b.w / 2, y = o.y + b.h / 2;
    G.booms.push({ x, y, r: clamp(Math.max(b.w, b.h) * .5, 62, 105), k: 0 });
    for (let i = 0; i < 6; i++) G.parts.push({ debris: 1, kind: o.t, i, x: x + rnd(-b.w, b.w) * .3, y: y + rnd(-b.h, b.h) * .3, vx: rnd(60, 620), vy: rnd(-620, -60), g: 1700, l: 1.1, L: 1.1, a: rnd(6), w: rnd(-14, 14) });
    spark(x, y, 10, [PAL.orange, PAL.yellow, PAL.white], 480); audio.play('smash'); shake(.22); punch(.03, .02); stat('smash');
  }

  const drink = (snd, pitch) => { stat('iced'); audio.play(snd, { pitch }); };
  function collect(p) {
    const h = G.hero;
    if (p.k === 'coin') {
      G.coins++; stat('coins'); G.hero.joy = 1; if (p.set && --G.sets[p.set] === 0) { G.coins += 5; stat('sets'); say('Tam dizi! +5', p.x + 30, p.y - 46, 28, PAL.goldL); audio.play('coin', { pitch: 1.8 }); } G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = .5; G.coinPop = 1;
      audio.play('coin', { pitch: 1 + Math.min(G.combo, 24) * .025 }); G.parts.push({ ring: 1, x: p.x, y: p.y, l: .22, L: .22 }); for (let i = 0; i < 2; i++) G.parts.push({ star: 1, x: p.x + rnd(-14, 14), y: p.y + rnd(-16, 16), vx: -G.speed * .55, vy: rnd(-40, 40), g: 0, l: .34, L: .34, r: rnd(5, 10), a: 0 });
    } else if (p.k === 'tea') { h.hp = Math.min(h.max, h.hp + CFG.tea); stat('tea'); audio.play('tea'); say('+enerji', p.x, p.y - 34, 24, '#ffd0a0'); }
    else if (p.k === 'latte') { h.hp = Math.min(h.max, h.hp + CFG.latte); drink('tea', 1.15); say('Iced latte! +enerji', p.x, p.y - 34, 26, '#ffe0b0'); }
    else if (p.k === 'americano') { h.ammo += 4; G.shot = CFG.shot; G.ammoPop = 1; drink('ammo', .9); say('Çifte shot!', p.x, p.y - 34, 28, '#ffb070'); }
    else if (p.k === 'matcha') { G.calm = CFG.calm; drink('tea', 1.35); say('Matcha: sakin güç', p.x, p.y - 34, 26, '#c8ff8a'); }
    else if (p.k === 'coffee') { G.cups++; stat('coffee'); audio.play('tea', { pitch: .8 }); say('Fal hakkı!', p.x, p.y - 34, 26, PAL.goldL); }
    else if (p.k === 'stapler') { h.ammo += CFG.ammo; stat('ammo'); G.ammoPop = 1; audio.play('ammo'); say('+' + CFG.ammo + ' zımba', p.x, p.y - 34, 24, '#a8d4ff'); }
    else if (p.k === 'folder') { h.shield = true; audio.play('shield'); say('Klasör kalkanı', p.x, p.y - 34, 26, '#8dfff0'); }
    else if (p.k === 'magnet') { G.magnet = CFG.magnet + G.up('magnet') * 3; audio.play('magnet'); say('Mıknatıs!', p.x, p.y - 34, 28, '#ffb3d4'); }
    else if (p.k === 'turbo') { G.turbo = CFG.turbo; audio.play('turbo'); shake(.25); say('PRİM GELDİ!', W / 2, 150, 46, PAL.yellow, 1.3); stat('turbo'); }
    else if (p.k === 'car') { G.car = { t: 0 }; h.shield = h.shield; h.inv = .6; audio.play('turbo', { pitch: .8 }); punch(.09, .05); G.banner = .95; stat('car'); }
    if (p.k !== 'coin') spark(p.x, p.y, 10, [PAL.gold, PAL.white, PAL.teal], 260);
  }

  /* ---- Üretim ---- */
  function spawn(dt) {
    const d = clamp(G.runT / CFG.runTime + G.loop * .35, 0, 1), left = CFG.runTime - G.runT;
    G.next -= G.speed * dt;
    if (G.next <= 0 && left > 3.2) {
      /* dalga: 3 kalıp sık, sonra bir nefes. Mesafeler hızla birlikte açılır ki geçiş süresi hep aynı kalsın */
      const p = nextPattern(W + 70, d, HAZARDS, clamp(G.speed / 430, 1, 1.6)), wave = G.wave++ % 4, rest = restTime(d) * (wave === 3 ? 1.5 : .88);
      p.h.forEach(o => G.haz.push({ seed: rnd(1000), k: 0, near: 999, ...o }));
      if (p.p.length > 4) { const id = ++G.setN; G.sets[id] = p.p.length; p.p.forEach(c => { c.set = id; }); } G.picks.push(...p.p);
      G.next = p.w + rest * G.speed;
      /* sıradaki malzeme: çay, zımba, kahve, klasör sırayla ve boşlukta */
      G.supply -= (p.w + rest * G.speed) / G.speed;
      if (G.supply <= 0) {
        const h = G.hero, low = h.hp < h.max * .6, seq = ['stapler', low ? 'latte' : 'tea', 'americano', 'coffee', low ? 'tea' : 'stapler', Math.random() < .5 ? 'folder' : 'magnet', 'matcha', 'stapler', 'latte', 'turbo'];
        const k = seq[G.supplyI++ % seq.length]; G.supply = rnd(2.6, 3.8);
        if (!(k === 'turbo' && left < 12)) G.picks.push({ k, x: W + 70 + p.w + rest * .5 * G.speed, y: rnd(130, 380), bob: rnd(6) });
      }
    }
    /* kurye ve martı: önce uyarı */
    if ((G.special -= dt) <= 0 && left > 5) {
      const gull = Math.random() < .45, n = d > .55 && Math.random() < .4 ? 2 : 1;
      for (let i = 0; i < n; i++) G.warns.push({ k: gull ? 'gull' : 'courier', y: clamp(G.hero.y + (i ? (G.hero.y > 260 ? -150 : 150) : 0), 90, 410), t: -i * .35, d: 1.35 });
      G.special = rnd(6.5, 10) - d * 3;
    }
    if ((G.personT -= dt) <= 0) { G.personT = rnd(1.1, 2.6); const n = Math.random() < .25 ? 3 : 1, dir = Math.random() < .5 ? 1 : -1; for (let i = 0; i < n; i++) G.people.push({ kind: PEOPLE[rnd(PEOPLE.length) | 0], x: W + 60 + i * 74, y: FLOOR + 2 + i % 2 * 5, dir, state: 'walk', st: rnd(2), seed: rnd(1000) }); }
    if (!G.carDone && !G.car && G.runT > G.carAt && !G.picks.some(p => p.k === 'car')) G.picks.push({ k: 'car', x: W + 120, y: 240, bob: 0 });
  }

  /* ---- Patron ---- */
  function bossIn() {
    G.st = 'shadow'; G.t = 0; G.haz.forEach(o => { if (o.x > W * .4) smash(o); }); G.warns = []; if (G.car) endCar(false); G.turbo = 0;
    audio.music(null); audio.play('dread');
    const hp = CFG.bossHp * (1 + G.loop * CFG.bossLoop);
    G.boss = { x: W + 260, y: 316, face: G.face, t: 0, form: 1, pose: 'enter', k: 0, hp: 1, HP: hp, max: hp, flash: 0, look: { x: -1, y: 0 }, scale: 1, atkT: 1.4, atkI: 0, act: null, sup: 2.5, baseY: 316 };
    G.hero.hp = Math.min(G.hero.max, G.hero.hp + 25);
  }
  const SEQ1 = ['mail', 'meeting', 'tentacle', 'clock'], SEQ2 = ['tentacle', 'lunge', 'mail', 'meeting', 'slime', 'lunge', 'clock'];
  const DUR = { lunge: 1.5, tentacle: 1.1, slime: 1 };
  function fireAttack(b, kind) {
    const a = anchors(b), h = G.hero, two = b.form === 2;
    if (kind === 'mail') {
      const n = two ? 5 : 3, ang = Math.atan2(h.y - a.mouth.y, h.x - a.mouth.x), v = (two ? 345 : 320) + G.loop * 25; audio.play('mail');
      for (let i = 0; i < n; i++) { const q = ang + (i - (n - 1) / 2) * (two ? .25 : .3); G.att.push({ kind: 'mail', x: a.chest.x - 50, y: a.chest.y, vx: Math.cos(q) * v, vy: Math.sin(q) * v, rot: 0, k: 0, r: 17, dmg: 18, W }); }
    } else if (kind === 'meeting') {
      const ys = two ? [h.y, h.y > 260 ? h.y - 190 : h.y + 190] : [h.y];
      ys.forEach(y => G.att.push({ kind: 'meeting-warn', x: b.x, y: clamp(y, 80, 425), k: 0, t: 0, W })); audio.play('meetingWarn');
    } else if (kind === 'tentacle') {
      const near = h.y > 250 ? 'floor' : 'ceil', add = (from, t) => later(t, () => { if (G.st !== 'boss') return; G.att.push({ kind: 'tentacle-warn', x: h.x + 6, from, reach: 240, k: 0, t: 0, W }); audio.play('tentacleWarn'); });
      add(near, 0); if (two) add(near === 'floor' ? 'ceil' : 'floor', .95);
    } else if (kind === 'slime') {
      audio.play('slime'); for (let i = 0; i < 4; i++) G.att.push({ kind: 'slime', x: a.chest.x - 40, y: a.chest.y, vx: -rnd(330, 480), vy: -90 - i * 130 + (h.y - 260) * .5, g: 420, rot: 0, k: 0, r: 17, dmg: 18, W });
    } else { audio.play('clock'); G.att.push({ kind: 'clock', x: a.clock ? a.clock.x : a.handL.x, y: a.clock ? a.clock.y : a.handL.y, vx: -160, vy: 0, rot: 0, k: 0, r: 24, dmg: 26, hp: 3, l: 6.5, W }); }
  }
  function bossTick(dt) {
    const b = G.boss, h = G.hero; b.t += dt;
    b.look = { x: -1, y: clamp((h.y - b.y) / 200, -1, 1) };
    const lun = b.act && b.act.kind === 'lunge' && b.k > .3 && b.k < .8; b.x = lerp(b.x, lun ? HX + 505 : W - (b.form === 2 ? 235 : 205) - inset.r * .5, 1 - Math.exp(-dt * (lun ? 6 : 2.4)));
    const amp = b.form === 2 ? 58 : 44, tempo = b.form === 2 ? 1.15 : .85;
    b.baseY = 316 + Math.sin(b.t * tempo) * amp; if (!lun) b.y = lerp(b.y, b.baseY, 1 - Math.exp(-dt * 4));
    if (b.pose === 'enter') { b.k = Math.min(1, b.t / 1.1); if (b.k >= 1) b.pose = 'idle'; return; }
    /* saldırı pozunun ilk %65'i hazırlıktır: oyuncu hangisinin geldiğini okur */
    if (b.act) {
      const A = b.act; A.t += dt;
      if (A.kind === 'transform') { b.pose = 'transform'; b.k = Math.min(1, A.t / 2); if (A.t > 1.05 && !A.done) { A.done = true; shake(.7); punch(.06, .06); G.flash = .2; } if (A.t > 2) { b.act = null; b.pose = 'idle'; b.atkT = .5; } }
      else if (A.kind === 'lunge') {
        /* uzun boyunlu hamle: önce hizalanır, sonra kilitlenip atılır */
        b.pose = 'lunge'; b.k = A.t / A.dur; const m = anchors(b).mouth; if (b.k < .42) A.y = h.y; if (b.k < .47) b.y = lerp(b.y, b.y + (A.y - 88 - m.y), 1 - Math.exp(-dt * 7));
        if (b.k > .5 && !A.done) { A.done = true; audio.play('lunge'); shake(.3); }
        if (b.k > .5 && b.k < .74) { const q = hr(); if (circ(q, { x: m.x, y: m.y, r: 54 }) < 0) damage(CFG.hit, 'patronun kendisi'); }
        if (b.k >= 1) { b.act = null; b.pose = 'idle'; b.k = 0; }
      }
      else { b.pose = A.kind; b.k = A.t / A.dur; if (b.k > .65 && !A.done) { A.done = true; fireAttack(b, A.kind); } if (b.k >= 1) { b.act = null; b.pose = 'idle'; b.k = 0; } }
    } else if ((b.atkT -= dt) <= 0) {
      const s = b.form === 2 ? SEQ2 : SEQ1; { const kind = s[b.atkI++ % s.length]; b.act = { kind, t: 0, dur: DUR[kind] || (b.form === 2 ? .95 : 1.15) }; }
      b.atkT = (b.form === 2 ? (b.act.kind === 'tentacle' ? 1.5 : .8) : 1.2) * (1 - Math.min(.35, G.loop * .1)); b.k = 0;
    }
    /* takviye */
    if ((b.sup -= dt) <= 0) { b.sup = rnd(2.3, 3); const i = b.supI = (b.supI || 0) + 1; G.picks.push({ k: ['stapler', 'americano', 'stapler', 'latte', 'stapler', 'matcha', 'stapler', 'tea'][i % 8], x: W + 40, y: rnd(110, 400), bob: rnd(6) }); }
    /* otomatik zımba */
    if ((G.fireT -= dt) <= 0) {
      const strong = h.ammo > 0, m = scaled(h, muzzle(h)); if (strong) h.ammo--; G.fireT = (strong ? CFG.fire : CFG.fire * 1.35) * (G.shot > 0 ? .55 : 1); h.shoot = 1;
      G.shots.push({ x: m.x, y: m.y, s: strong }); audio.play('shoot', { pitch: strong ? 1 : .75, vol: .7 });
    }
    const bs = hitbox(b);
    G.shots = G.shots.filter(s => {
      s.x += 900 * dt;
      for (const a of G.att) if (a.kind === 'clock' && Math.hypot(a.x - s.x, a.y - s.y) < 32) { a.hp--; spark(s.x, s.y, 4, [PAL.yellow]); return false; }
      if (bs.some(r => s.x > r.x && s.x < r.x + r.w && s.y > r.y && s.y < r.y + r.h)) {
        const d = b.act && b.act.kind === 'transform' ? 0 : (s.s ? CFG.dmg : CFG.weak) * (1 + G.up('power') * .2); b.HP -= d; b.hp = Math.max(0, b.HP / b.max); b.flash = .24; stat('dmg', d);
        spark(s.x, s.y, s.s ? 5 : 2, [PAL.yellow, PAL.white], 240); audio.play('hitBoss', { vol: s.s ? .8 : .4 });
        if (b.HP <= 0) win(); else if (b.form === 1 && b.hp < .5) { b.form = 2; b.act = { kind: 'transform', t: 0 }; b.pose = 'transform'; b.k = 0; G.att = []; shake(.4); audio.play('transform'); audio.setIntensity(1); say('MESAİ UZADI!', W * .42, 140, 48, PAL.red, 1.5); }
        return false;
      }
      return s.x < W + 40;
    });
  }
  function attacksTick(dt) {
    const h = G.hero, a0 = hr();
    G.att = G.att.filter(a => {
      if (a.kind === 'meeting-warn') { a.t += dt; a.k = a.t / (G.boss.form === 2 ? .85 : .95); if (a.k >= 1) { a.kind = 'meeting'; a.t = 0; a.k = 0; audio.play('meeting'); shake(.25); } return true; }
      if (a.kind === 'meeting') { a.t += dt; a.k = a.t / .6; if (a.k < .85 && Math.abs(h.y - a.y) < 32 + a0.h * .42) damage(CFG.hit, 'toplantı'); return a.k < 1; }
      if (a.kind === 'tentacle-warn') { a.t += dt; a.k = a.t / .9; if (a.k < .65) a.x = h.x + 6; if (a.k >= 1) { a.kind = 'tentacle'; a.t = 0; a.k = 0; audio.play('tentacle'); shake(.3); spark(a.x, a.from === 'floor' ? FLOOR : 8, 14, ['#8a6fb0', '#d8c4ff', '#3a1c5c'], 420); } return true; }
      if (a.kind === 'tentacle') { a.t += dt; a.k = a.t / .85; const y0 = a.from === 'floor' ? FLOOR - a.reach : 0; if (a.k > .1 && a.k < .72 && rect(a0, { x: a.x - 24, y: y0, w: 48, h: a.reach })) damage(CFG.hit, 'kablo'); return a.k < 1; }
      if (a.g) a.vy += a.g * dt;
      a.k += dt;
      if (a.kind === 'clock') {
        const q = Math.atan2(h.y - a.y, h.x - a.x), v = 190 + G.loop * 15; a.vx = lerp(a.vx, Math.cos(q) * v, dt * 2.5); a.vy = lerp(a.vy, Math.sin(q) * v, dt * 2.5);
        if (a.hp <= 0 || (a.l -= dt) <= 0) { spark(a.x, a.y, 16, [PAL.yellow, PAL.red]); audio.play('explode', { vol: .5 }); if (a.hp <= 0) { say('Alarm susturuldu', a.x, a.y - 40, 22, PAL.goldL); stat('clocks'); } return false; }
      }
      a.x += a.vx * dt; a.y += a.vy * dt; a.rot = Math.sin(a.k * 9) * .15;
      if (circ(a0, a) < 0) { damage(a.dmg, a.kind === 'clock' ? 'alarm' : 'e-posta'); spark(a.x, a.y, 8, [PAL.white, PAL.red]); return false; }
      return a.x > -60 && a.y > -60 && a.y < 600;
    });
  }
  function win() {
    const b = G.boss; G.st = 'win'; G.t = 0; G.slow = .8; b.HP = b.hp = 0; b.act = null; b.pose = 'beaten'; b.k = 0; G.att = []; G.shots = []; shake(.8); G.flash = .3; press = false;
    audio.play('explode'); audio.music('win'); audio.loop('foam', false); audio.loop('jet', false); stat('bossWin'); G.hero.pose = 'win'; G.hero.thrust = 0;
    for (let i = 0; i < 7; i++) later(.25 + i * .28, () => { spark(b.x + rnd(-120, 120), b.y + rnd(-140, 120), 18, [PAL.yellow, PAL.white, PAL.red, PAL.teal], 460); audio.play('explode', { vol: .5, pitch: rnd(.8, 1.3) }); shake(.25); });
    later(.7, () => say('PAYDOS!', W / 2, 170, 84, PAL.yellow, 2.6)); later(1, () => { G.picks.push(...coinRain(120, W * .6).map(c => ({ ...c, fall: rnd(150, 280) }))); });
  }

  /* ---- Ana güncelleme ---- */
  function step(dt) {
    const h = G.hero; G.t += dt; G.k += dt;
    G.timers = G.timers.filter(q => (q.t -= dt) > 0 || (q.f(), false));
    G.shake = Math.max(0, G.shake - dt); G.flash = Math.max(0, G.flash - dt); G.comboT -= dt; h.inv -= dt; if (G.boss) G.boss.flash = Math.max(0, G.boss.flash - dt * 8);
    h.hurt = Math.max(0, h.hurt - dt * 2.5); h.shoot = Math.max(0, h.shoot - dt * 7);
    G.coinPop = Math.max(0, (G.coinPop || 0) - dt * 6); G.ammoPop = Math.max(0, (G.ammoPop || 0) - dt * 5);
    G.mood = lerp(G.mood, G.boss && G.st !== 'win' ? 1 : 0, 1 - Math.exp(-dt * 1.6));
    const flying = G.st === 'run' || G.st === 'boss' || G.st === 'card' || G.st === 'shadow';
    h.land = Math.max(0, h.land - dt * 5); h.lift = Math.max(0, h.lift - dt * 5.5); h.joy = Math.max(0, h.joy - dt * 2.2); h.speed = G.speed; h.dist = G.sc; G.punch = Math.max(0, G.punch - G.punch * dt * 9 - dt * .01); G.banner = (G.banner || 0) - dt; G.kick = lerp(G.kick, 0, 1 - Math.exp(-dt * 10));
    /* hız */
    let want = G.st === 'intro' ? 300 : G.st === 'run' ? CFG.speed0 + (CFG.speed1 - CFG.speed0) * clamp(G.runT / CFG.runTime, 0, 1) + G.loop * CFG.speedLoop : G.st === 'dead' ? 0 : G.st === 'shadow' ? 210 : G.st === 'win' ? 160 : CFG.bossSpeed;
    if (G.turbo > 0) want *= 1.85; G.speed = lerp(G.speed, want, 1 - Math.exp(-dt * (G.st === 'dead' ? 1.5 : 3)));
    const mv = G.speed * dt; G.sc += mv; if (G.st !== 'dead') { G.dist += mv; hooks.stat('meters', Math.floor(G.dist / CFG.unit), 0); }

    /* tüpün asılı olduğu duvar: tam kahramanın eline denk gelecek şekilde yaklaşır */
    if (G.st === 'intro') { G.speed = 300; G.wall = HX + GRAB.dx + 300 * (G.runDur + GRAB.takeK * GRAB.dur - G.t); G.taken = G.t > G.runDur + GRAB.takeK * GRAB.dur; } else if (G.wall != null && (G.wall -= mv) < -120) G.wall = null;
    if (G.st === 'intro') {
      const R = G.runDur;
      if (G.t < R) {
        h.pose = 'run'; h.x = lerp(-70, HX, ease(clamp(G.t / (R * .7), 0, 1))); h.y = CFG.yMax;
        if ((G.stepT -= dt) <= 0) { G.stepT = .17; audio.play('step', { vol: .5 }); }
      } else {
        const k = (G.t - R) / GRAB.dur; if (h.pose !== 'grab') { h.pose = 'grab'; audio.play('grab'); }
        h.x = HX; h.k = clamp(k, 0, 1);
        h.y = CFG.yMax - 95 * ease(clamp((k - GRAB.burstK) / (1 - GRAB.burstK), 0, 1));
        if (k > GRAB.burstK) foamOut(dt, 1.4);
        if (k >= 1) { G.st = 'run'; G.t = 0; h.pose = 'ride'; h.vy = -240; audio.play('whoosh'); shake(.15); if (G.bossOnly) G.runT = CFG.runTime - 1.2; }
      }
    }
    if (flying) {
      const on = press, ground = CFG.yMax - (G.car ? 14 : 0); if (on) G.held += dt;
      /* basış ve bırakış anında eski hızın çoğu silinir: kontrol parmağa yapışır */
      if (on !== G.was) {
        G.was = on; if (on && h.vy > 0) h.vy *= CFG.biteUp; if (!on && h.vy < 0) h.vy *= CFG.biteDown;
        if (on) { h.lift = 1; G.kick = -5; if (G.car) h.vy = Math.min(h.vy, -330); audio.play('lift', { vol: h.y >= ground - 1 ? 1 : .5 }); if (h.y >= ground - 1) spark(h.x - 20, FLOOR, 9, ['#fff', '#d8c4ff', PAL.cream], 260); }
      }
      /* dolmuş: dokununca zıplar, basılı tutunca pervaneyle süzülür */
      if (G.car) h.vy = clamp(h.vy + (on ? -520 : 1750) * dt, -430, 620); else h.vy = clamp(h.vy + (on ? -CFG.thrust : CFG.gravity) * dt, CFG.up, CFG.down);
      h.y += h.vy * dt; const wasAir = G.air; G.air = h.y < ground - .01 && (h.vy < 0 || h.y < ground - 1);
      if (!G.air) {
        if (wasAir && h.vy > 180) { const f = clamp(h.vy / CFG.down, .3, 1); h.land = f; G.kick = 9 * f; audio.play('land', { vol: f }); for (let i = 0; i < 8; i++) G.parts.push({ x: h.x + rnd(-24, 24), y: FLOOR, vx: rnd(-240, 90) - G.speed * .2, vy: rnd(-170, -30), g: 500, l: rnd(.25, .5), r: rnd(4, 9), c: i % 2 ? '#e8d3ff' : PAL.cream, a: 0, s: 0 }); if (G.car) h.vy = -h.vy * .28; }
        h.y = ground; h.vy = G.car ? Math.min(0, h.vy) : 0;
        if (!G.car && (G.stepT -= dt * G.speed / 330) <= 0) { G.stepT = .17; audio.play('step', { vol: .35 }); }
      }
      if (h.y < CFG.yMin) { h.y = CFG.yMin; h.vy = Math.max(0, h.vy); }
      h.thrust = lerp(h.thrust, on ? 1 : 0, 1 - Math.exp(-dt * 26)); h.pose = h.hurt > .15 ? 'hurt' : G.air || on ? 'ride' : 'gallop'; h.k = 1 - h.hurt;
      const danger = G.haz.find(o => o.x > h.x + 60 && o.x < h.x + 420); h.look = { x: 1, y: danger ? clamp((danger.y + 60 - h.y) / 160, -1, 1) : clamp(h.vy / 600, -.6, .6) };
      const jet = on && !G.car; audio.loop('foam', jet); G.jetX = null;
      if (jet) {
        foamOut(dt, .5);
        /* köpük jeti kaldırıma vurur, sıçrar ve iz bırakır */
        const reach = FLOOR - h.y, x = h.x - 34 - reach * .42, pow = clamp(1 - reach / 430, 0, 1); G.jetX = x; audio.loop('jet', pow > .15);
        if ((G.splatT = (G.splatT || 0) - dt) <= 0 && pow > .12) { G.splatT = .085; G.splats.push({ x: x + rnd(-10, 10), k: 0, seed: rnd(100), z: pow }); if (G.splats.length > 26) G.splats.shift(); }
        for (const q of G.people) if (q.state !== 'foamed' && Math.abs(q.x - x) < 46 && reach < 330) { q.state = 'foamed'; q.st = 0; stat('foamed'); audio.play('foamed'); G.coins++; say((G.stats.foamed || 0) < 4 ? 'Köpük oldu! +1' : '+1', q.x, FLOOR - 104, 20, '#d9f3ff'); }
      } else { audio.loop('jet', false); if (!G.car) foamOut(dt, .16); }
      if (G.car) { G.car.t += dt; if (G.car.t > CFG.vehicle) endCar(false); }
      if (G.turbo > 0) { G.punch = Math.max(G.punch, .012); if ((G.turbo -= dt) <= 0) h.inv = Math.max(h.inv, 1); } G.magnet -= dt; if (G.st === 'boss') G.shot -= dt; if (G.calm > 0) { G.calm -= dt; h.hp = Math.min(h.max, h.hp + 4 * dt); }
    }
    if (G.st === 'run') {
      G.runT += dt; if (G.next === REST) G.next = 60; if (!G.bossOnly) spawn(dt); if (!G.trance && G.runT > CFG.trance) { G.trance = true; audio.music('trance', { intensity: .4 }); }
      audio.setIntensity(G.trance ? clamp((G.runT - CFG.trance) / (CFG.runTime - CFG.trance), .3, 1) : clamp(.4 + G.runT / CFG.trance * .6, 0, 1));
      if (G.runT >= CFG.runTime) bossIn();
    } else if (G.st === 'shadow') { if (G.t > 1.7) { G.st = 'card'; G.t = 0; audio.play('bossRoar'); shake(.5); punch(0, .04); } }
    else if (G.st === 'card') { if (G.t > 2) { G.st = 'boss'; G.t = 0; G.boss.t = 0; stat('bossMet'); audio.music('boss', { intensity: .5 }); } }
    else if (G.st === 'boss') bossTick(dt);
    if (G.st === 'boss') attacksTick(dt);
    if (G.st === 'win') { const b = G.boss; b.t += dt; b.k = clamp(G.t / 2.6, 0, 1); b.y += 26 * dt; G.shots = []; h.y = lerp(h.y, 250, 1 - Math.exp(-dt * 2)); h.k = clamp(G.t / .6, 0, 1); if (G.t > 5 && !G.sent) { G.sent = true; hooks.end(result(true)); } }
    if (G.st === 'dead') {
      h.pose = 'fall'; h.k = clamp(G.t / 1.6, 0, 1); h.vy += CFG.gravity * .8 * dt; h.y += h.vy * dt;
      if (h.y > CFG.yMax) { h.y = CFG.yMax; if (h.vy > 120 && G.bounce < 3) { G.bounce++; audio.play('land', { vol: 1 - G.bounce * .25 }); shake(.2 / G.bounce); spark(h.x, FLOOR, 10, [PAL.cream, '#d8c4ff', '#fff'], 260); } h.vy *= h.vy > 120 ? -.42 : 0; }
      if (G.t > 2.1 && !G.sent) { G.sent = true; hooks.end(result(false)); }
    }

    /* uyarılar -> kurye/martı */
    G.warns = G.warns.filter(w => { const was = w.t; w.t += dt; if (was <= 0 && w.t > 0) audio.play('warn'); if (w.t > 0 && w.t < w.d * .6) w.y = lerp(w.y, clamp(h.y, 90, 410), dt * 2.2); if (w.t < w.d) return true; const d = HAZARDS[w.k]; G.haz.push({ t: w.k, x: W + 30, y: w.y - d.h / 2, seed: rnd(1000), k: 0, near: 999, v: w.k === 'gull' ? 220 : 300, y0: w.y - d.h / 2 }); audio.play(w.k); return false; });

    /* engeller */
    const me = hr();
    G.haz = G.haz.filter(o => {
      if (o.dead) return false; o.x -= mv + (o.v || 0) * dt; o.tt = (o.tt || 0) + dt;
      if (o.spin) { o.cx = (o.cx ?? o.x + wireBox(o).w / 2) - mv; o.cy = o.cy ?? o.y + wireBox(o).h / 2; o.ang += o.spin * dt; const b = wireBox(o); o.x = o.cx - b.w / 2; o.y = o.cy - b.h / 2; }
      if (o.v && !o.gone && o.x < h.x - 20) { o.gone = true; audio.play('nearMiss'); G.kick = o.y > h.y ? 7 : -7; }
      if (o.t === 'crane') o.k = Math.sin(o.tt * 1.7 + o.seed) * .55; if (o.t === 'gull') o.y = o.y0 + Math.sin(o.tt * 4.4) * 34;
      if (flying && o.x < HX + 320 && o.x > -330) {
        const gap = gapOf(me, o); o.near = Math.min(o.near, gap);
        if (gap < 0) { if (G.turbo > 0) smash(o); else damage(CFG.hit, o.t); }
        else if (!o.scored && o.near < 15 && h.inv <= 0 && !G.car && G.turbo <= 0 && gap > 60 && o.x < h.x) { o.scored = true; G.coins += 3; stat('near'); say('Kıl payı! +3', h.x + 80, h.y - 70, 26, '#a7ffcf'); audio.play('nearMiss'); G.slow = Math.max(G.slow, .05); h.joy = 1; }
      }
      return o.x > -380;
    });
    /* toplananlar */
    const pull = G.magnet > 0 || G.turbo > 0 || G.car, cx = h.x + 6, cy = h.y;
    G.picks = G.picks.filter(p => {
      if (p.fall) p.y += p.fall * dt; p.x -= mv * (p.fall ? .4 : 1);
      if (G.st === 'dead') return p.x > -80;
      const dx = cx - p.x, dy = cy - p.y, d = Math.hypot(dx, dy);
      if ((pull || G.st === 'win') && p.k === 'coin' && d < 330) { const v = Math.min(d, (1100 - d * 1.6) * dt + mv); p.x += dx / d * v; p.y += dy / d * v; }
      if (d < (p.k === 'coin' ? 50 : p.k === 'car' ? 95 : 62)) { collect(p); return false; }
      return p.x > -90 && p.y < 620;
    });
    /* yayalar, köpük izleri, patlamalar */
    G.people = G.people.filter(q => { q.st += dt; q.x -= mv - (q.state === 'walk' ? 42 : q.state === 'panic' ? 190 : 0) * q.dir * dt; if (q.state === 'walk' && q.x < h.x + 270 && q.x > h.x - 200 && h.y > 210) { q.state = 'panic'; q.st = 0; q.dir = q.x > h.x ? 1 : -1; if (Math.random() < .5) audio.play('person', { pitch: rnd(.85, 1.3), vol: .7 }); } return q.x > -120 && q.x < W + 400; });
    G.splats = G.splats.filter(q => (q.x -= mv, q.k += dt / 1.6) < 1 && q.x > -90);
    G.booms = G.booms.filter(q => (q.x -= mv * .6, q.k += dt / .5) < 1);
    /* parçacıklar */
    G.foam = G.foam.filter(f => { f.k += dt / f.L; f.x += f.vx * dt - mv * .55; f.y += f.vy * dt; f.vy += 90 * dt; if (f.y > FLOOR - 4) { f.y = FLOOR - 4; f.vy *= -.2; } return f.k < 1; });
    G.parts = G.parts.filter(f => { f.l -= dt; if (!f.ring) { f.x += f.vx * dt - (f.debris ? mv * .5 : 0); f.y += f.vy * dt; f.vy += f.g * dt; f.a += dt * (f.w ?? 7); if (f.debris && f.y > FLOOR + 6 && f.vy > 0) { f.y = FLOOR + 6; f.vy *= -.35; f.w *= .5; } } return f.l > 0; });
    G.texts = G.texts.filter(q => { q.l -= dt; q.y -= 26 * dt; return q.l > 0; });
  }
  function foamOut(dt, rate) {
    G.foamT += dt * 46 * rate; const n = scaled(G.hero, nozzle(G.hero));
    while (G.foamT > 1) { G.foamT--; if (G.foam.length > 70) continue; const a = n.ang + rnd(-.28, .28), v = rnd(170, 330); G.foam.push({ x: n.x, y: n.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(9, 19) * (rate < .5 ? .6 : 1), k: 0, L: rnd(.45, .85) }); }
  }
  const result = won => ({ won, meters: Math.floor(G.dist / CFG.unit), coins: G.coins, cups: G.cups, loop: G.loop, atBoss: !!G.boss, bossHp: G.boss ? Math.ceil(G.boss.hp * 100) : null, left: Math.ceil(Math.max(0, CFG.runTime - G.runT)), src: G.src, stats: G.stats, carry: { dist: G.dist, coins: G.coins, cups: G.cups, ammo: G.hero.ammo, hp: G.hero.hp, stats: G.stats } });

  function revive() { const h = G.hero; G.over = false; G.sent = false; h.hp = h.max * .6; h.inv = 2.5; h.hurt = 0; h.y = 260; h.vy = -200; h.pose = 'ride'; G.haz.forEach(o => { if (o.x < W * .8) o.dead = true; }); G.att = []; G.st = G.boss ? 'boss' : 'run'; G.t = 0; audio.music(G.boss ? 'boss' : G.trance ? 'trance' : 'run'); audio.play('turbo'); say('İkinci şans!', W / 2, 160, 48, PAL.yellow, 1.4); }

  function update(dt) {
    time += dt; if (!G) return;
    if (G.stop > 0) { G.stop -= dt; return; } if (G.slow > 0) { G.slow -= dt; dt *= .3; }
    for (let n = Math.ceil(dt / .017); n > 0; n--) step(dt / Math.ceil(dt / .017));
  }

  /* ===== ÇİZİM ===== */
  const pill = (g, x, y, w, h) => { g.fillStyle = 'rgba(43,18,64,.62)'; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); };
  const ico = (g, k, x, y, s = .72) => { g.save(); g.translate(x, y); g.scale(s, s); PICKUPS[k].draw(g, 0, 0, 0); g.restore(); };
  function hud(g) {
    const h = G.hero, L = 16 + inset.l, R = W - 16 - inset.r;
    /* enerji */
    pill(g, L, 14, 214, 36); const k = h.hp / h.max, low = k < .36; ico(g, 'tea', L + 22, 32 + (low ? Math.sin(time * 14) * 2 : 0));
    g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.roundRect(L + 44, 24, 158, 16, 8); g.fill();
    G.sh = lerp(G.sh === undefined ? k : G.sh, k, .06); const bar = (q, c) => { if (q > .02) { g.fillStyle = c; g.beginPath(); g.roundRect(L + 44, 24, Math.max(16, 158 * q), 16, 8); g.fill(); } };
    bar(G.sh, PAL.white); bar(k, low ? (Math.sin(time * 14) > 0 ? PAL.red : PAL.orange) : PAL.green); if (k > .05) { g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.roundRect(L + 49, 26, Math.max(4, 148 * k), 4, 2); g.fill(); }
    /* zımba */
    pill(g, L, 56, 96, 32); ico(g, 'stapler', L + 22, 72, .66); label(g, h.ammo, L + 66, 72, 22 * (1 + G.ammoPop * .3), h.ammo ? PAL.white : '#c9b8d8', 'center');
    /* jeton, sağda duraklatma düğmesinin solunda */
    pill(g, R - 178, 14, 118, 36); ico(g, 'coin', R - 157, 32, .85); label(g, G.coins, R - 100, 32, 24 * (1 + G.coinPop * .25), PAL.goldL);
    if (G.st === 'boss' || G.st === 'win') {
      const b = G.boss, w = Math.min(420, W * .36), x = W / 2 - w / 2 + 10; pill(g, x - 8, 14, w + 16, 32); G.bh = lerp(G.bh === undefined ? 1 : G.bh, b.hp, .07);
      if (G.bh > .01) { g.fillStyle = PAL.white; g.beginPath(); g.roundRect(x, 21, Math.max(18, w * G.bh), 18, 9); g.fill(); } if (b.hp > .01) { g.fillStyle = b.form === 2 ? '#ff2f7d' : PAL.red; g.beginPath(); g.roundRect(x, 21, Math.max(18, w * b.hp), 18, 9); g.fill(); }
      label(g, G.loop ? 'PATRON  x' + (G.loop + 1) : 'PATRON', W / 2 + 10, 31, 19);
    } else {
      label(g, Math.floor(G.dist / CFG.unit) + ' m', W / 2 + 10, 32, 30); const w = 170, x = W / 2 - w / 2 + 10, q = clamp(G.runT / CFG.runTime, 0, 1);
      pill(g, x, 53, w, 12); g.fillStyle = PAL.yellow; g.beginPath(); g.roundRect(x + 2, 55, Math.max(8, (w - 4) * q), 8, 4); g.fill(); label(g, 'PATRON', x + w + 34, 59, 14, PAL.white, 'center');
    }
    /* süreli güçler */
    let px = L + 108; for (const [key, v, m] of [['magnet', G.magnet, CFG.magnet + G.up('magnet') * 3], ['turbo', G.turbo, CFG.turbo], ['americano', G.shot, CFG.shot], ['matcha', G.calm, CFG.calm]]) if (v > 0) { pill(g, px, 56, 88, 32); ico(g, key, px + 19, 72, .66); g.fillStyle = PAL.white; g.beginPath(); g.roundRect(px + 38, 68, 42 * clamp(v / m, 0, 1), 8, 4); g.fill(); px += 96; }
  }
  /** Kahramanı ayak tabanından ölçekler */
  const body = (g, h, fn) => { g.save(); g.translate(h.x, h.y + FOOT); g.scale(HS, HS); g.translate(-h.x, -h.y - FOOT); fn(); g.restore(); };
  function draw(g) {
    g.save();
    if (G && G.shake > 0) g.translate(rnd(-1, 1) * G.shake * 22, rnd(-1, 1) * G.shake * 16);
    if (!G) { menuScroll += .9; street.drawBack(g, W, menuScroll, time, 0); g.translate(inset.l + (W - 1020) * .3 + 118, 330 + Math.sin(time * 2) * 10); g.scale(1.75, 1.75); zoomed(1.75, () => drawHero(g, { x: 0, y: 0, pose: 'idle', t: time, k: 0, vy: 0, thrust: .3, shoot: 0, hurt: 0, alpha: 1 })); g.restore(); return; }
    const h = G.hero, z = 1 + G.punch;
    /* kamera: darbede kahramana doğru vurur, iniş ve kalkışta hafifçe esner */
    if (z > 1.001 || Math.abs(G.kick) > .3) { const cx = lerp(W / 2, h.x, .55), cy = lerp(H / 2, h.y, .5), m = 1 + Math.abs(G.kick) / H * 2.2; g.translate(cx, cy + G.kick); g.scale(z * m, z * m); g.translate(-cx, -cy); }
    street.drawBack(g, W, G.sc, time, G.mood);
    for (const q of G.splats) drawSplat(g, q.x, FLOOR + 6, q.k, q.seed);
    for (const q of G.people) if (q.x < W + 80) { g.save(); g.translate(q.x, q.y); g.scale(.84, .84); g.translate(-q.x, -q.y); drawPerson(g, q, time); g.restore(); }
    { const up = clamp((CFG.yMax - h.y) / 360, 0, 1), w = G.car ? 74 : 40; g.globalAlpha = .32 - up * .2; g.fillStyle = '#3a1450'; g.beginPath(); g.ellipse(h.x, FLOOR + 5, w * (1 - up * .45), 7 * (1 - up * .4), 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (G.wall != null) drawExtinguisherOnWall(g, G.wall, CFG.yMax + GRAB.dy, time, G.taken);
    for (const o of G.haz) { if (o.x > W + 300) continue; HAZARDS[o.t].draw(g, o, time); }
    for (const p of G.picks) { if (p.x > W + 60 || p.x < -60) continue; if (p.k === 'car') drawVehicle(g, { x: p.x, y: p.y + Math.sin(time * 3) * 10, t: time, vy: 0, k: 0 }); else PICKUPS[p.k].draw(g, p.x, p.y + (p.k === 'coin' ? 0 : Math.sin(time * 4 + (p.bob || 0)) * 6), time); }
    if (G.boss && G.st !== 'card' && G.st !== 'shadow') drawBoss(g, G.boss);
    for (const a of G.att) drawAttack(g, a, time);
    for (const s of G.shots) put(g, s.s ? staple() : clip(), s.x, s.y);
    if (h.thrust > .06 && !G.car && (G.st === 'run' || G.st === 'boss' || G.st === 'shadow' || G.st === 'card')) body(g, h, () => drawJet(g, h, time, h.thrust, h.y + FOOT + (FLOOR + 4 - h.y - FOOT) / HS));
    for (const f of G.foam) drawFoam(g, f);
    if (G.turbo > 0) body(g, h, () => drawTurbo(g, h));
    const blink = h.inv > 0 && G.st !== 'dead' && G.st !== 'win' && G.turbo <= 0 && Math.floor(time * 15) % 2;
    if (G.car) { if (!blink) drawVehicle(g, { x: h.x, y: h.y, t: time, vy: h.vy, k: 1 }); } else body(g, h, () => drawHero(g, { ...h, t: time, alpha: blink ? .45 : 1 }));
    for (const f of G.parts) { const a = clamp(f.l * 4, 0, 1); g.globalAlpha = a; if (f.debris) drawDebris(g, { kind: f.kind, i: f.i, x: f.x, y: f.y, rot: f.a, k: 1 - f.l / f.L }); else if (f.star) { const q = f.r * Math.sin(f.l / f.L * Math.PI); g.fillStyle = i2(f) ? '#fff' : PAL.goldL; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, v = i % 2 ? q * .28 : q; g.lineTo(f.x + Math.cos(a) * v, f.y + Math.sin(a) * v); } g.fill(); } else if (f.ring) { g.strokeStyle = PAL.goldL; g.lineWidth = 4 * a; g.beginPath(); g.arc(f.x, f.y, 14 + (1 - f.l / f.L) * 26, 0, 7); g.stroke(); } else { g.fillStyle = f.c; g.save(); g.translate(f.x, f.y); g.rotate(f.a); if (f.s) g.fillRect(-f.r, -f.r * .6, f.r * 2, f.r * 1.2); else { g.beginPath(); g.arc(0, 0, f.r, 0, 7); g.fill(); } g.restore(); } } g.globalAlpha = 1;
    for (const q of G.booms) drawBoom(g, q.x, q.y, q.r, q.k);
    street.drawFront(g, W, G.sc, time);
    /* hız çizgileri: tempo arttıkça belirir */
    const fast = clamp((G.speed - 560) / 420, 0, 1) * (G.st === 'run' ? 1 : 0); if (fast > .05) { g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const v = 1500 + i * 170, x = W + 300 - ((time * v + i * 733) % (W + 700)), y = 60 + ((i * 97 + Math.floor((time * v + i * 733) / (W + 700)) * 61) % 380); g.globalAlpha = fast * .3; g.fillRect(x, y, 130 + 160 * fast, 2.2); } g.globalAlpha = 1; }
    for (const w of G.warns) if (w.t > 0) drawWarn(g, W - 46 - inset.r, w.y, clamp(w.t / w.d, 0, 1), time, w.k);
    g.restore();
    if (G.banner > 0) banner(g);
    if (G.flash > 0) { g.fillStyle = `rgba(255,250,240,${clamp(G.flash * 2.6, 0, .6)})`; g.fillRect(0, 0, W, H); }
    if (h.hp / h.max < .36 && !G.over && G.st !== 'win') { g.globalAlpha = .35 + .2 * Math.sin(time * 6); put(g, vig(W), 0, 0); g.globalAlpha = 1; }
    if (G.st !== 'intro' && G.st !== 'card' && G.st !== 'shadow' && G.st !== 'dead') hud(g);
    if (G.st === 'shadow') drawShadowIntro(g, W, clamp(G.t / 1.7, 0, 1), G.face, time);
    for (const q of G.texts) { const k = clamp((q.L - q.l) / .18, 0, 1), s = back(k); g.globalAlpha = clamp(q.l * 4, 0, 1); label(g, q.t, clamp(q.x, q.t.length * q.size * .28, W - q.t.length * q.size * .28), q.y, Math.max(1, q.size * s), q.fill); } g.globalAlpha = 1;
    if (G.st === 'run' && G.held < .7) { const p = .5 + .5 * Math.sin(time * 6); label(g, 'BASILI TUT: YÜKSEL', W * .6, 230 - p * 6, 36, PAL.white); label(g, 'BIRAK: ALÇAL', W * .6, 278 + p * 6, 28, PAL.yellow); }
    if (G.st === 'card') zoomed(1.8, () => drawIntroCard(g, W, clamp(G.t / 2, 0, 1), G.face, time));
  }
  /** Araç alındığında ekranı kesen ışık bandı */
  function banner(g) {
    const k = 1 - G.banner / .95, a = clamp(k / .16, 0, 1) * clamp((1 - k) / .2, 0, 1), h = 170 * a, y = 262; if (h < 2) return;
    g.save(); g.beginPath(); g.rect(0, y - h / 2, W, h); g.clip();
    g.fillStyle = '#ff5a2e'; g.fillRect(0, y - 90, W, 180); g.fillStyle = PAL.yellow; g.fillRect(0, y - 62, W, 124); g.fillStyle = '#fff3b0';
    for (let i = 0; i < 14; i++) { const x = W + 200 - ((time * (1500 + i * 90) + i * 311) % (W + 500)); g.fillRect(x, y - 78 + i * 11, 210, 3); }
    const x = W * .3 - (1 - ease(clamp(k / .3, 0, 1))) * W * .7 + Math.max(0, k - .75) * W * 2;
    g.save(); g.translate(x, y + 8); g.scale(1.5, 1.5); zoomed(1.5, () => drawVehicle(g, { x: 0, y: 0, t: time, vy: 0, k: 1 })); g.restore();
    label(g, 'UÇAN DOLMUŞ', W * .66 + (1 - ease(clamp(k / .3, 0, 1))) * W * .7, y + 2, 66, PAL.white); g.restore();
    g.fillStyle = PAL.ink; g.fillRect(0, y - h / 2 - 5, W, 6); g.fillRect(0, y + h / 2 - 1, W, 6);
  }
  const i2 = f => f.r > 7.5;
  let menuScroll = 0;
  const staple = () => sprite('shotS', 60, 26, 30, 13, g => { g.fillStyle = 'rgba(255,240,138,.75)'; g.fill(oval(-8, 0, 20, 7)); cel(g, poly([[-6, -8], [20, -8], [20, -3], [2, -3], [2, 3], [20, 3], [20, 8], [-6, 8]]), { fill: '#eef4ff', shade: '#9fb4e6', lw: 3, d: 3 }); });
  const clip = () => sprite('shotW', 34, 18, 17, 9, g => { g.lineWidth = 6; g.strokeStyle = PAL.ink; g.stroke(rr(-11, -4, 22, 8, 4)); g.lineWidth = 2.6; g.strokeStyle = '#cfd8f5'; g.stroke(rr(-11, -4, 22, 8, 4)); });
  const vig = w => sprite('vig' + Math.round(w), w, H, 0, 0, g => { const k = g.createRadialGradient(w / 2, H / 2, H * .45, w / 2, H / 2, w * .62); k.addColorStop(0, 'rgba(255,30,70,0)'); k.addColorStop(1, 'rgba(255,30,70,.85)'); g.fillStyle = k; g.fillRect(0, 0, w, H); }, .25);

  return {
    start, update, draw, revive, press: v => { press = v && !!G && !G.over && G.st !== 'win'; }, quit: () => { G = null; audio.loop('foam', false); audio.loop('jet', false); },
    resize: (w, i) => { W = w; inset = i; street.bake(W); }, get G() { return G; }, get W() { return W; }
  };
}

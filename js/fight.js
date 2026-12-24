// Patron dövüşleri. Üç patron aynı kurallarla işler; saldırı sıraları ve güçleri farklıdır.
import { PAL, clamp, lerp, rnd } from './gfx.js';
import { muzzle } from './hero.js';
import { anchors, hitbox } from './boss/monster.js';
import { FLOOR, coinRain } from './level.js';
import { CFG, HX, scaled } from './config.js';
import { audio } from './audio.js';

const BOSS = {
  suit: { hp: 225, music: 'boss', cry: 'MESAİ UZADI!', seq: [['mail', 'meeting', 'mail', 'clock'], ['meeting', 'mail', 'clock', 'wall', 'mail']], gap: [1.25, .95] },
  cable: { hp: 245, music: 'boss2', cry: 'KABLOLAR KOPTU!', seq: [['tentacle', 'mail', 'slime', 'clock'], ['tentacle', 'meeting', 'slime', 'cam', 'mail']], gap: [1.25, .95] },
  alien: { hp: 400, music: 'final', cry: 'PERFORMANS GÖRÜŞMESİ!', seq: [['tentacle', 'lunge', 'mail', 'meeting', 'slime', 'lunge'], ['slam', 'wall', 'ring', 'meeting', 'slam', 'cam', 'wall', 'mail']], gap: [.9, .85] }
};
const DUR = { lunge: 2, tentacle: 1.1, slime: 1, wall: 1.2, slam: 1.1, ring: 1.2, cam: 1 };
const SUPPLY = ['stapler', 'americano', 'stapler', 'latte', 'stapler', 'matcha', 'stapler', 'tea'];

export function createFight(X) {
  const { say, spark, shake, punch, stat, later, damage, hr } = X;
  const rect = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const circ = (a, c) => Math.hypot(clamp(c.x, a.x, a.x + a.w) - c.x, clamp(c.y, a.y, a.y + a.h) - c.y) - c.r;
  const def = () => BOSS[X.G.boss.kind], giant = b => b.kind === 'alien' && b.form === 2;

  function begin() {
    const G = X.G, W = X.W, kind = G.ch.boss; G.st = 'shadow'; G.t = 0; G.haz.forEach(o => { o.dead = o.x > 60; }); G.plats = G.plats.filter(p => p.x < W * .6); G.warns = []; if (G.car) G.car.t = 99; G.turbo = 0;
    audio.music(null); audio.play('dread'); const hp = BOSS[kind].hp * (1 + G.loop * CFG.bossLoop);
    G.boss = { kind, x: W + 260, y: 316, face: G.face, t: 0, form: 1, pose: 'enter', k: 0, hp: 1, HP: hp, max: hp, flash: 0, look: { x: -1, y: 0 }, scale: 1, atkT: 1.4, atkI: 0, act: null, sup: 2.5, supI: 0, baseY: 316 };
    G.hero.hp = Math.min(G.hero.max, G.hero.hp + 35); if (G.hero.ammo < 12) G.hero.ammo = 12;
  }
  const track = () => def().music;

  function attack(b, kind) {
    const G = X.G, W = X.W, a = anchors(b), h = G.hero, two = b.form === 2, add = o => G.att.push({ rot: 0, k: 0, t: 0, W, ...o }), alive = f => () => { if (G.st === 'boss' && X.G === G) f(); };
    if (kind === 'mail') {
      const n = two ? 5 : 3, ang = Math.atan2(h.y - a.mouth.y, h.x - a.mouth.x), v = (two ? 345 : 320) + G.loop * 25; audio.play('mail');
      for (let i = 0; i < n; i++) { const q = ang + (i - (n - 1) / 2) * (two ? .25 : .3); add({ kind: 'mail', x: a.chest.x - 50, y: a.chest.y, vx: Math.cos(q) * v, vy: Math.sin(q) * v, r: 17, dmg: 18 }); }
    } else if (kind === 'meeting') {
      (two ? [h.y, h.y > 260 ? h.y - 190 : h.y + 190] : [h.y]).forEach(y => add({ kind: 'meeting-warn', x: b.x, y: clamp(y, 80, 425) })); audio.play('meetingWarn');
    } else if (kind === 'tentacle' || kind === 'slam') {
      const near = h.y > 250 ? 'floor' : 'ceil', big = kind === 'slam', put = (from, t) => later(t, alive(() => { add({ kind: kind + '-warn', x: h.x + 6, from, reach: big ? 268 : 240 }); audio.play('tentacleWarn'); }));
      put(near, 0); if (two) put(near === 'floor' ? 'ceil' : 'floor', big ? 1.15 : 1.25);
    } else if (kind === 'slime') { audio.play('slime'); for (let i = 0; i < (two || b.kind === 'alien' ? 4 : 3); i++) add({ kind: 'slime', x: a.chest.x - 40, y: a.chest.y, vx: -rnd(330, 480), vy: -90 - i * 130 + (h.y - 260) * .5, g: 420, r: 17, dmg: 16 }); }
    else if (kind === 'wall') { const one = off => { add({ kind: 'wall', x: W + 80, gy: clamp(h.y + off, 130, 350), gh: giant(b) ? 190 : 205, vx: -430 - G.loop * 25 }); audio.play('wallIn'); }; one(rnd() < .5 ? -110 : 110); if (giant(b)) later(1.25, alive(() => one(rnd(-150, 150)))); }
    else if (kind === 'ring') { const one = () => { const ty = clamp(h.y + (h.y > 260 ? -rnd(90, 150) : rnd(90, 150)), 100, 400); add({ kind: 'ring', x: a.mouth.x, y: a.mouth.y, r: 60, a: Math.atan2(ty - a.mouth.y, HX - a.mouth.x), w: .36 }); audio.play('ring'); }; one(); later(.95, alive(one)); }
    else if (kind === 'cam') for (let i = 0; i < 2; i++) add({ kind: 'cam', x: a.chest.x - 60, y: a.chest.y + (i ? 80 : -90), vx: -150, vy: 0, r: 20, dmg: 16, hp: 2, l: 7, home: 150 }), audio.play('drone');
    else { audio.play('clock'); const c = a.clock || a.handL; add({ kind: 'clock', x: c.x, y: c.y, vx: -160, vy: 0, r: 24, dmg: 26, hp: 3, l: 6.5, home: 190 }); }
  }

  function boss(dt) {
    const G = X.G, W = X.W, b = G.boss, h = G.hero, D = def(), two = b.form === 2; b.t += dt; b.look = { x: -1, y: clamp((h.y - b.y) / 200, -1, 1) };
    const lun = b.act && b.act.kind === 'lunge' && b.k > .3 && b.k < .8, rest = W - (giant(b) ? 250 : two ? 235 : 205) - X.inset.r * .5;
    b.x = lerp(b.x, lun ? HX + 505 : rest, 1 - Math.exp(-dt * (lun ? 6 : 2.4)));
    b.baseY = 316 + Math.sin(b.t * (two ? 1.15 : .85)) * (giant(b) ? 16 : two ? 52 : 44); if (!lun) b.y = lerp(b.y, b.baseY, 1 - Math.exp(-dt * 4));
    if (b.pose === 'enter') { b.k = Math.min(1, b.t / 1.1); if (b.k >= 1) b.pose = 'idle'; return; }
    /* saldırı pozunun ilk %65'i hazırlıktır: oyuncu hangisinin geldiğini okur */
    if (b.act) {
      const A = b.act; A.t += dt;
      if (A.kind === 'transform') { b.pose = 'transform'; b.k = Math.min(1, A.t / 2); if (A.t > 1.05 && !A.done) { A.done = true; shake(.7); punch(.06, .06); G.flash = .2; if (b.kind === 'alien') audio.play('giant'); } if (A.t > 2) { b.act = null; b.pose = 'idle'; b.atkT = .5; } }
      else if (A.kind === 'lunge') {
        /* uzun boyunlu hamle: önce hizalanır, sonra kilitlenip atılır */
        b.pose = 'lunge'; b.k = A.t / A.dur; const m = anchors(b).mouth; if (b.k < .27) A.y = h.y; else if (!A.lock) { A.lock = true; audio.play('meetingWarn'); } if (A.lock) b.target = { x: HX + 90, y: A.y - 62 }; if (b.k < .47) b.y = lerp(b.y, b.y + (A.y - 88 - m.y), 1 - Math.exp(-dt * 7));
        if (b.k > .5 && !A.done) { A.done = true; audio.play('lunge'); shake(.3); }
        if (b.k > .5 && b.k < .74 && circ(hr(), { x: m.x, y: m.y - 38, r: 64 }) < 0) damage(CFG.hit, 'patronun kendisi');
        if (b.k >= 1) { b.act = null; b.pose = 'idle'; b.k = 0; b.target = null; }
      } else { b.pose = A.kind; b.k = A.t / A.dur; if (b.k > .65 && !A.done) { A.done = true; attack(b, A.kind); } if (b.k >= 1) { b.act = null; b.pose = 'idle'; b.k = 0; } }
    } else if ((b.atkT -= dt) <= 0) {
      const s = D.seq[b.form - 1], kind = s[b.atkI++ % s.length]; b.act = { kind, t: 0, dur: DUR[kind] || (two ? .95 : 1.15) }; b.k = 0;
      b.atkT = (two && ['tentacle', 'slam', 'wall', 'ring'].includes(kind) ? 1.55 : D.gap[b.form - 1]) * (1 - Math.min(.35, G.loop * .1));
    }
    if ((b.sup -= dt) <= 0) { b.sup = rnd(2.3, 3); G.picks.push({ k: SUPPLY[++b.supI % 8], x: W + 40, y: rnd(110, 390), bob: rnd(6) }); }
    /* otomatik zımba; americano içince iki kat hızlı */
    if ((G.fireT -= dt) <= 0) {
      const s = h.ammo > 0, m = scaled(h, muzzle(h)); if (s) h.ammo--; G.fireT = (s ? CFG.fire : CFG.fire * 1.35) * (G.shot > 0 ? .55 : 1); h.shoot = 1; G.shots.push({ x: m.x, y: m.y, s }); audio.play('shoot', { pitch: s ? 1 : .75, vol: .7 });
    }
    const bs = hitbox(b);
    G.shots = G.shots.filter(s => {
      s.x += 900 * dt;
      for (const a of G.att) if (a.hp > 0 && Math.hypot(a.x - s.x, a.y - s.y) < 32) { a.hp--; spark(s.x, s.y, 4, [PAL.yellow]); return false; }
      if (bs.some(r => s.x > r.x && s.x < r.x + r.w && s.y > r.y && s.y < r.y + r.h)) {
        const d = b.act && b.act.kind === 'transform' ? 0 : (s.s ? CFG.dmg : CFG.weak) * (1 + G.up('power') * .2); b.HP -= d; b.hp = Math.max(0, b.HP / b.max); b.flash = .24; stat('dmg', d);
        spark(s.x, s.y, s.s ? 5 : 2, [PAL.yellow, PAL.white], 240); audio.play('hitBoss', { vol: s.s ? .8 : .4 });
        if (b.HP <= 0) win(); else if (b.form === 1 && b.hp < .5) { b.form = 2; b.atkI = 0; b.act = { kind: 'transform', t: 0 }; b.pose = 'transform'; b.k = 0; G.att = []; shake(.4); audio.play('transform'); audio.setIntensity(1); say(D.cry, W * .4, 140, 46, PAL.red, 1.6); }
        return false;
      }
      return s.x < W + 40;
    });
  }

  function attacks(dt) {
    const G = X.G, h = G.hero, me = hr(), two = G.boss.form === 2, turn = (a, kind) => { a.kind = kind; a.t = 0; a.k = 0; };
    G.att = G.att.filter(a => {
      a.t += dt;
      if (a.kind === 'meeting-warn') { a.k = a.t / (two ? .85 : .95); if (a.k >= 1) { turn(a, 'meeting'); audio.play('meeting'); shake(.25); } return true; }
      if (a.kind === 'meeting') { a.k = a.t / .6; if (a.k < .85 && Math.abs(h.y - a.y) < 32 + me.h * .42) damage(CFG.hit, 'toplantı'); return a.k < 1; }
      if (a.kind === 'tentacle-warn' || a.kind === 'slam-warn') { const big = a.kind[0] === 's'; a.k = a.t / (big ? 1.05 : .9); if (a.k < .65) a.x = h.x + 6; if (a.k >= 1) { turn(a, big ? 'slam' : 'tentacle'); audio.play(a.kind); shake(big ? .5 : .3); spark(a.x, a.from === 'floor' ? FLOOR : 8, 14, ['#8a6fb0', '#d8c4ff', '#3a1c5c'], 420); } return true; }
      if (a.kind === 'tentacle' || a.kind === 'slam') { const w = a.kind === 'slam' ? 96 : 48; a.k = a.t / .85; if (a.k > .1 && a.k < .72 && rect(me, { x: a.x - w / 2, y: a.from === 'floor' ? FLOOR - a.reach : 0, w, h: a.reach })) damage(CFG.hit, a.kind === 'slam' ? 'dev el' : 'kablo'); return a.k < 1; }
      if (a.kind === 'wall') { a.x += a.vx * dt; a.k = a.t; if (me.x + me.w > a.x - 40 && me.x < a.x + 40 && (me.y < a.gy - a.gh / 2 || me.y + me.h > a.gy + a.gh / 2)) damage(CFG.hit, 'evrak duvarı'); return a.x > -120; }
      if (a.kind === 'ring') { a.r += (430 + G.loop * 25) * dt; a.k = clamp(a.r / 1200, 0, 1); const cx = me.x + me.w / 2, cy = me.y + me.h / 2, d = Math.hypot(cx - a.x, cy - a.y); if (Math.abs(d - a.r) < 26) { let q = Math.atan2(cy - a.y, cx - a.x) - a.a; q = Math.atan2(Math.sin(q), Math.cos(q)); if (Math.abs(q) > a.w / 2) damage(24, 'bağırış'); } return a.r < 1300; }
      if (a.g) a.vy += a.g * dt; a.k += dt;
      if (a.home) {
        const q = Math.atan2(h.y - a.y, h.x - a.x), v = a.home + G.loop * 15; a.vx = lerp(a.vx, Math.cos(q) * v, dt * 2.5); a.vy = lerp(a.vy, Math.sin(q) * v, dt * 2.5);
        if (a.hp <= 0 || (a.l -= dt) <= 0) { spark(a.x, a.y, 16, [PAL.yellow, PAL.red]); audio.play('explode', { vol: .5 }); if (a.hp <= 0) { say(a.kind === 'cam' ? 'Kamera kapandı' : 'Alarm susturuldu', a.x, a.y - 40, 22, PAL.goldL); stat('clocks'); } return false; }
      }
      a.x += a.vx * dt; a.y += a.vy * dt; a.rot = Math.sin(a.k * 9) * .15;
      if (circ(me, a) < 0) { damage(a.dmg, { clock: 'alarm', cam: 'kamera', slime: 'toner' }[a.kind] || 'e-posta'); spark(a.x, a.y, 8, [PAL.white, PAL.red]); return false; }
      return a.x > -60 && a.y > -60 && a.y < 600;
    });
  }

  function win() {
    const G = X.G, W = X.W, b = G.boss, last = G.n === 4; G.st = 'win'; G.t = 0; G.slow = .8; b.HP = b.hp = 0; b.act = null; b.pose = 'beaten'; b.k = 0; G.att = []; G.shots = []; shake(.8); G.flash = .3; X.release();
    audio.play('explode'); audio.music('win'); audio.loop('foam', false); audio.loop('jet', false); stat('bossWin'); if (last) stat('finale'); G.hero.pose = 'win'; G.hero.thrust = 0; G.coins += 60 + G.n * 20;
    for (let i = 0; i < 7; i++) later(.25 + i * .28, () => { spark(b.x + rnd(-120, 120), b.y + rnd(-140, 120), 18, [PAL.yellow, PAL.white, PAL.red, PAL.teal], 460); audio.play('explode', { vol: .5, pitch: rnd(.8, 1.3) }); shake(.25); });
    later(.7, () => say(last ? 'PAYDOS!' : 'KAÇTI!', W / 2, 170, 84, PAL.yellow, 2.4)); if (!last) later(1.2, () => say('Ofiste görüşürüz…', W / 2, 245, 32, PAL.white, 2)); later(1, () => G.picks.push(...coinRain(120, W * .6).map(c => ({ ...c, fall: rnd(150, 280) }))));
  }

  function step(dt) {
    const G = X.G, h = G.hero;
    if (G.st === 'shadow') { if (G.t > 1.7) { G.st = 'card'; G.t = 0; audio.play('bossRoar'); shake(.5); punch(0, .04); } }
    else if (G.st === 'card') { if (G.t > 2) { G.st = 'boss'; G.t = 0; G.boss.t = 0; stat('bossMet'); audio.music(track(), { intensity: .5 }); if (G.bossOnly === 2) { G.boss.HP = G.boss.max * .52; } } }
    else if (G.st === 'boss') { boss(dt); if (G.st === 'boss') attacks(dt); }
    else if (G.st === 'win') { const b = G.boss; b.t += dt; b.k = clamp(G.t / 2.6, 0, 1); b.y += 26 * dt; if (G.n < 4 && G.t > 2) b.x += 420 * dt; G.shots = []; h.y = lerp(h.y, 250, 1 - Math.exp(-dt * 2)); h.k = clamp(G.t / .6, 0, 1); }
  }
  return { begin, step, track };
}

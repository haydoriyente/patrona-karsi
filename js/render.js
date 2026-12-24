// Sahnenin çizimi: dünya, oyuncular, karanlık, göstergeler
import { H, PAL, zoomed, sprite, put, label, cel, rr, oval, poly, clamp, lerp, rnd, back } from './gfx.js';
import { drawHero, drawExtinguisherOnWall, drawFoam, drawTurbo, drawJet, drawSplat, GRAB } from './hero.js';
import { PICKUPS } from './street-props.js';
import { drawBoom } from './street-fx.js';
import { drawVehicle, drawParcel, drawCustomer, CUSTOMERS, drawBanner, drawWipe, drawChapterCard, VEH } from './vehicles.js';
import { drawBoss, anchors, drawAttack, drawIntroCard, drawShadowIntro, drawEnding } from './boss/monster.js';
import { drawSplash } from './worlds/vapur.js';
import { FLOOR } from './level.js';
import { CFG, HS, FOOT } from './config.js';

export function createRender(X) {
  let menuScroll = 0, veil = null;
  const { ground } = X;
  const staple = () => sprite('shotS', 60, 26, 30, 13, g => { g.fillStyle = 'rgba(255,240,138,.75)'; g.fill(oval(-8, 0, 20, 7)); cel(g, poly([[-6, -8], [20, -8], [20, -3], [2, -3], [2, 3], [20, 3], [20, 8], [-6, 8]]), { fill: '#eef4ff', shade: '#9fb4e6', lw: 3, d: 3 }); });
  const clip = () => sprite('shotW', 34, 18, 17, 9, g => { g.lineWidth = 6; g.strokeStyle = PAL.ink; g.stroke(rr(-11, -4, 22, 8, 4)); g.lineWidth = 2.6; g.strokeStyle = '#cfd8f5'; g.stroke(rr(-11, -4, 22, 8, 4)); });
  const vig = w => sprite('vig' + Math.round(w), w, H, 0, 0, g => { const k = g.createRadialGradient(w / 2, H / 2, H * .45, w / 2, H / 2, w * .62); k.addColorStop(0, 'rgba(255,30,70,0)'); k.addColorStop(1, 'rgba(255,30,70,.85)'); g.fillStyle = k; g.fillRect(0, 0, w, H); }, .25);
  /** Kahramanı ayak tabanından ölçekler */
  const body = (g, h, fn) => { g.save(); g.translate(h.x, h.y + FOOT); g.scale(HS, HS); g.translate(-h.x, -h.y - FOOT); fn(); g.restore(); };
  const pill = (g, x, y, w, h) => { g.fillStyle = 'rgba(43,18,64,.62)'; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); };
  const barAt = (g, x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); };
  const ico = (g, k, x, y, s = .72) => { g.save(); g.translate(x, y); g.scale(s, s); PICKUPS[k].draw(g, 0, 0, 0); g.restore(); };

  function hud(g) {
    const G = X.G, W = X.W, t = X.time, h = G.hero, L = 16 + X.inset.l, R = W - 16 - X.inset.r;
    pill(g, L, 14, 214, 36); const k = h.hp / h.max, low = k < .36; ico(g, 'tea', L + 22, 32 + (low ? Math.sin(t * 14) * 2 : 0));
    g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.roundRect(L + 44, 24, 158, 16, 8); g.fill(); G.sh = lerp(G.sh === undefined ? k : G.sh, k, .06);
    if (G.sh > .02) barAt(g, L + 44, 24, Math.max(16, 158 * G.sh), 16, PAL.white); if (k > .02) barAt(g, L + 44, 24, Math.max(16, 158 * k), 16, low ? (Math.sin(t * 14) > 0 ? PAL.red : PAL.orange) : PAL.green); if (k > .05) barAt(g, L + 49, 26, Math.max(4, 148 * k), 4, 'rgba(255,255,255,.4)');
    pill(g, L, 56, 96, 32); ico(g, 'stapler', L + 22, 72, .66); label(g, h.ammo, L + 66, 72, 22 * (1 + G.ammoPop * .3), h.ammo ? PAL.white : '#c9b8d8', 'center');
    pill(g, R - 178, 14, 118, 36); ico(g, 'coin', R - 157, 32, .85); label(g, G.coins, R - 100, 32, 24 * (1 + G.coinPop * .25), PAL.goldL);
    const mid = W / 2 + 10;
    if (G.st === 'boss' || G.st === 'win') {
      const b = G.boss, w = Math.min(420, W * .36), x = mid - w / 2; pill(g, x - 8, 14, w + 16, 32); G.bh = lerp(G.bh === undefined ? 1 : G.bh, b.hp, .07);
      if (G.bh > .01) barAt(g, x, 21, Math.max(18, w * G.bh), 18, PAL.white); if (b.hp > .01) barAt(g, x, 21, Math.max(18, w * b.hp), 18, b.form === 2 ? '#ff2f7d' : PAL.red);
      label(g, G.n === 4 ? 'FİNAL: PATRON' : 'PATRON', mid, 31, 19);
    } else {
      label(g, Math.floor(G.dist / CFG.unit) + ' m', mid, 32, 30); const w = 170, x = mid - w / 2, q = clamp(G.runT / G.ch.len, 0, 1);
      pill(g, x, 53, w, 12); barAt(g, x + 2, 55, Math.max(8, (w - 4) * q), 8, PAL.yellow); label(g, G.ch.boss ? 'PATRON' : 'BÖLÜM ' + (G.n + 2), x + w + 38, 59, 14); label(g, G.n + 1 + '/5', x - 22, 59, 14, PAL.goldL);
    }
    let px = L + 108; for (const [key, v, m] of [['magnet', G.magnet, CFG.magnet + G.up('magnet') * 3], ['turbo', G.turbo, CFG.turbo], ['americano', G.shot, CFG.shot], ['matcha', G.calm, CFG.calm]]) if (v > 0) { pill(g, px, 56, 88, 32); ico(g, key, px + 19, 72, .66); barAt(g, px + 38, 68, 42 * clamp(v / m, 0, 1), 8, PAL.white); px += 96; }
  }

  /** Karanlık: düşük çözünürlüklü örtüde ışık delikleri açılır (yumuşak olduğu için fark edilmez, ucuzdur) */
  function darkness(g) {
    const G = X.G, W = X.W, S = .25, h = G.hero; veil = veil || document.createElement('canvas'); const w = Math.ceil(W * S), q = veil.getContext('2d'); if (veil.width !== w) { veil.width = w; veil.height = H * S; }
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, H * S); q.fillStyle = `rgba(5,7,30,${.93 * G.dark})`; q.fillRect(0, 0, w, H * S); q.setTransform(S, 0, 0, S, 0, 0); q.globalCompositeOperation = 'destination-out';
    const hole = (x, y, rx, ry = rx, a = 1) => { q.save(); q.translate(x, y); q.scale(1, ry / rx); const k = q.createRadialGradient(0, 0, 0, 0, 0, rx); k.addColorStop(0, `rgba(0,0,0,${a})`); k.addColorStop(.55, `rgba(0,0,0,${a * .75})`); k.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = k; q.fillRect(-rx, -rx, rx * 2, rx * 2); q.restore(); };
    hole(h.x, h.y, 150); hole(h.x + 330, h.y + clamp(h.vy * .08, -40, 40), 390, 175); const HZ = X.world.HAZARDS;
    for (const o of G.haz) { const D = HZ[o.t]; if (o.x < W + 200) hole(o.t === 'tren' ? o.x + 40 : o.x + D.w / 2, o.gy || o.y + Math.min(D.h, 300) / 2, D.light || 110, undefined, .9); }
    for (const p of G.picks) if (p.x < W + 40) hole(p.x, p.y, 48, 48, .8); for (const p of G.plats) if (p.x < W) hole(clamp(p.x + p.w / 2, 0, W), p.y, p.w * .7, 90, .55);
    if (G.boss && G.st !== 'shadow' && G.st !== 'card') { const a = anchors(G.boss); hole(a.chest.x, a.chest.y, 260); hole(a.mouth.x, a.mouth.y - 20, 210); }
    for (const a of G.att) if (a.kind.startsWith('meeting')) hole(W / 2, a.y, W * .6, 90, .9); else if (a.from) hole(a.x, a.from === 'floor' ? 380 : 90, 190, 240, .9); else if (a.kind === 'wall') hole(a.x, a.gy, 260); else hole(a.x, a.y, 90);
    for (const w of G.warns) hole(W - 60, w.y, 130); g.imageSmoothingEnabled = true; g.drawImage(veil, 0, 0, W, H);
  }

  function parts(g, G) {
    for (const f of G.parts) {
      const a = clamp(f.l * 4, 0, 1); g.globalAlpha = a;
      if (f.debris) X.world.drawDebris(g, { kind: f.kind, i: f.i, x: f.x, y: f.y, rot: f.a, k: 1 - f.l / f.L });
      else if (f.star) { const q = f.r * Math.sin(f.l / f.L * Math.PI); g.fillStyle = f.r > 7.5 ? '#fff' : PAL.goldL; g.beginPath(); for (let i = 0; i < 8; i++) { const z = i * Math.PI / 4, v = i % 2 ? q * .28 : q; g.lineTo(f.x + Math.cos(z) * v, f.y + Math.sin(z) * v); } g.fill(); }
      else if (f.ring) { g.strokeStyle = PAL.goldL; g.lineWidth = 4 * a; g.beginPath(); g.arc(f.x, f.y, 14 + (1 - f.l / f.L) * 26, 0, 7); g.stroke(); }
      else { g.fillStyle = f.c; g.save(); g.translate(f.x, f.y); g.rotate(f.a); if (f.s) g.fillRect(-f.r, -f.r * .6, f.r * 2, f.r * 1.2); else { g.beginPath(); g.arc(0, 0, f.r, 0, 7); g.fill(); } g.restore(); }
    } g.globalAlpha = 1;
  }

  function draw(g) {
    const G = X.G, W = X.W, t = X.time, world = X.world; g.save();
    if (!G) { menuScroll += .9; world.drawBack(g, W, menuScroll, t, 0, {}); g.translate(X.inset.l + (W - 1020) * .3 + 118, 330 + Math.sin(t * 2) * 10); g.scale(1.75, 1.75); zoomed(1.75, () => drawHero(g, { x: 0, y: 0, pose: 'idle', t, k: 0, vy: 0, thrust: .3, shoot: 0, hurt: 0, alpha: 1 })); g.restore(); return; }
    if (G.st === 'ending') { drawEnding(g, W, clamp(G.t / 9, 0, 1), G.face, t); g.restore(); return; }
    if (G.shake > 0) g.translate(rnd(-1, 1) * G.shake * 13, rnd(-1, 1) * G.shake * 9);
    const h = G.hero, z = 1 + G.punch, x = { k: clamp(G.runT / G.ch.len, 0, 1), zoneX: G.zoneX, dark: G.dark, ground };
    /* kamera yalnızca hasar ve patlamada tepki verir; dokunuşta, inişte ve kalkışta sabittir */
    if (z > 1.001) { const cx = lerp(W / 2, h.x, .55), cy = lerp(H / 2, h.y, .5); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); }
    world.drawBack(g, W, G.sc, t, G.mood, x);
    for (const q of G.splats) drawSplat(g, q.x, ground(q.x) + 6, q.k, q.seed);
    for (const q of G.people) if (q.x < W + 80) { g.save(); g.translate(q.x, q.y); g.scale(.84, .84); g.translate(-q.x, -q.y); world.drawPerson(g, q, t); g.restore(); }
    for (const p of G.plats) if (p.x < W + 60) world.PLATFORMS[p.t].draw(g, p, t);
    for (const q of G.custs) if (q.x < W + 80) drawCustomer(g, { ...q, y: ground(q.x) + 3, kind: CUSTOMERS[q.kind % CUSTOMERS.length] }, t);
    if (!G.ch.wave) { const up = clamp((CFG.yMax - h.y) / 360, 0, 1), w = G.car ? 74 : 40; g.globalAlpha = .32 - up * .2; g.fillStyle = '#3a1450'; g.beginPath(); g.ellipse(h.x, FLOOR + 5, w * (1 - up * .45), 7 * (1 - up * .4), 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (G.wall != null) drawExtinguisherOnWall(g, G.wall, CFG.yMax + GRAB.dy, t, G.taken);
    for (const o of G.haz) if (o.x < W + 300) world.HAZARDS[o.t].draw(g, o, t);
    for (const p of G.picks) { if (p.x > W + 100 || p.x < -90) continue; if (p.k === 'car') { const y = p.type === 'dolmus' ? p.y + Math.sin(t * 3) * 10 : p.y, up = Math.abs(Math.sin(t * 5)) * 8; drawVehicle(g, { type: p.type, x: p.x, y, t, vy: 0, k: 1, idle: true }); label(g, 'BİN!', p.x, y - (p.type === 'dolmus' ? 92 : 122) - up, 26, PAL.yellow, 'center'); } else PICKUPS[p.k].draw(g, p.x, p.y + (p.k === 'coin' ? 0 : Math.sin(t * 4 + (p.bob || 0)) * 6), t); }
    if (G.boss && G.st !== 'card' && G.st !== 'shadow') drawBoss(g, G.boss);
    /* patronun atılacağı şerit: kilitlendiği anda görünür */
    if (G.boss && G.boss.act && G.boss.act.lock && G.boss.act.kind === 'lunge' && G.boss.k < .56) {
      const y = G.boss.act.y, a = clamp((G.boss.k - .27) * 14, 0, 1) * (.75 + .25 * Math.sin(t * 34)), x1 = G.boss.x - 60; g.fillStyle = `rgba(255,36,72,${.24 * a})`; g.fillRect(0, y - 70, x1, 140);
      g.strokeStyle = `rgba(255,210,30,${.95 * a})`; g.lineWidth = 4; g.setLineDash([22, 14]); g.lineDashOffset = t * 260; g.beginPath(); g.moveTo(0, y - 70); g.lineTo(x1, y - 70); g.moveTo(0, y + 70); g.lineTo(x1, y + 70); g.stroke(); g.setLineDash([]);
    }
    for (const a of G.att) drawAttack(g, a, t);
    for (const s of G.shots) put(g, s.s ? staple() : clip(), s.x, s.y);
    if (h.thrust > .06 && !G.car && G.st !== 'dead' && G.st !== 'win') body(g, h, () => drawJet(g, h, t, h.thrust, h.y + FOOT + ((G.jetY || FLOOR) + 4 - h.y - FOOT) / HS));
    for (const f of G.foam) drawFoam(g, f);
    for (const p of G.parcels) drawParcel(g, { x: p.x, y: p.y, rot: p.t * 7, k: p.t });
    if (G.turbo > 0) body(g, h, () => drawTurbo(g, h));
    const blink = h.inv > 0 && !['dead', 'win', 'clear'].includes(G.st) && !G.wipe && G.turbo <= 0 && Math.floor(t * 15) % 2;
    if (G.car) { if (!blink) drawVehicle(g, { ...G.car, x: h.x, y: h.y, t, vy: h.vy, k: 1 - G.car.t / CFG.vehicle, speed: G.speed, meter: Math.floor(G.car.meter) }); } else body(g, h, () => drawHero(g, { ...h, t, alpha: blink ? .45 : 1 }));
    if (G.splashes) for (const q of G.splashes) drawSplash(g, q.x, ground(q.x), q.k, .5 + q.s * .5);
    parts(g, G); for (const q of G.booms) drawBoom(g, q.x, q.y, q.r, q.k);
    world.drawFront(g, W, G.sc, t, x);
    if (G.dark > .02) darkness(g);
    const fast = clamp((G.speed - 560) / 420, 0, 1) * (G.st === 'run' ? 1 : 0); if (fast > .05) { g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const v = 1500 + i * 170, q = t * v + i * 733, sx = W + 300 - (q % (W + 700)), sy = 60 + ((i * 97 + Math.floor(q / (W + 700)) * 61) % 380); g.globalAlpha = fast * .3; g.fillRect(sx, sy, 130 + 160 * fast, 2.2); } g.globalAlpha = 1; }
    for (const w of G.warns) if (w.t > 0) world.drawWarn(g, W - 46 - X.inset.r, w.y, clamp(w.t / w.d, 0, 1), t, w.k);
    g.restore();
    if (G.flash > 0) { g.fillStyle = `rgba(255,250,240,${clamp(G.flash * 2.6, 0, .6)})`; g.fillRect(0, 0, W, H); }
    if (h.hp / h.max < .36 && !G.over && G.st !== 'win') { g.globalAlpha = .35 + .2 * Math.sin(t * 6); put(g, vig(W), 0, 0); g.globalAlpha = 1; }
    if (['run', 'boss', 'win', 'clear'].includes(G.st) && !G.wipe) hud(g);
    if (G.card && G.st === 'run') drawChapterCard(g, W, clamp(G.card / 2.4, 0, 1), { n: G.n + 1, title: G.ch.title, sub: G.ch.sub, clock: G.ch.clock }, t);
    if (G.st === 'shadow') drawShadowIntro(g, W, clamp(G.t / 1.7, 0, 1), G.face, t, G.boss.kind);
    for (const q of G.texts) { const k = clamp((q.L - q.l) / .18, 0, 1), s = back(k); g.globalAlpha = clamp(q.l * 4, 0, 1); label(g, q.t, clamp(q.x, q.t.length * q.size * .28, W - q.t.length * q.size * .28), q.y, Math.max(1, q.size * s), q.fill); } g.globalAlpha = 1;
    if (G.banner) drawBanner(g, W, clamp(G.banner.t / .95, 0, 1), G.banner.type, t);
    if (G.st === 'run' && G.held < .7 && !G.card) { const p = .5 + .5 * Math.sin(t * 6); label(g, 'BASILI TUT: YÜKSEL', W * .6, 230 - p * 6, 36); label(g, 'BIRAK: ALÇAL', W * .6, 278 + p * 6, 28, PAL.yellow); }
    if (G.st === 'card') zoomed(1.8, () => drawIntroCard(g, W, clamp(G.t / 2, 0, 1), G.face, t, G.boss.kind));
    if (G.wipe) drawWipe(g, W, clamp(G.wipe.t / 1.6, 0, 1), t);
  }
  return { draw };
}

// Başlatma: ekran ölçüsü, girdi, döngü. Telefon dik tutulursa oyun yan çizilir; dönme kilidi açık olsa da oynanır.
import { H, setRes, dropSprites, clamp } from './gfx.js';
import { createGame } from './game.js';
import { createUI } from './ui.js';
import { audio } from './audio.js';
import { save, store } from './save.js';

const $ = id => document.getElementById(id), app = $('app'), cv = $('game'), g = cv.getContext('2d', { alpha: false });
let sc = 1, res = 2, quality = 1, ui, paused = false, raf = 0, key = '';
const game = createGame({ stat: (...a) => ui.stat(...a), chapter: n => ui.chapter(n), end: r => ui.end(r) });

function resize() {
  const iw = innerWidth, ih = innerHeight, rot = ih > iw * 1.05, w = rot ? ih : iw, h = rot ? iw : ih;
  app.classList.toggle('rot', rot); app.style.width = w + 'px'; app.style.height = h + 'px';
  app.style.transform = rot ? `translateX(${iw}px) rotate(90deg)` : 'none';
  sc = Math.min(h / H, w / 800); const W = clamp(w / sc, 800, 1300), cw = Math.min(w, W * sc), ch = H * sc;
  const dpr = devicePixelRatio || 1; res = Math.min(3, sc * dpr) * quality;
  const px = v => { const p = document.createElement('i'); p.style.cssText = `position:absolute;width:var(${v})`; app.append(p); const n = p.getBoundingClientRect(); p.remove(); return rot ? n.height : n.width; };
  const inset = { l: px('--l') / sc, r: px('--r') / sc };
  const px1 = v => Math.round(v * dpr) / dpr; // tuval tam fiziksel piksele otursun, bulanıklaşmasın
  cv.style.cssText = `width:${px1(cw)}px;height:${px1(ch)}px;left:${px1((w - cw) / 2)}px;top:${px1((h - ch) / 2)}px`;
  const k = [Math.round(W), res.toFixed(2), inset.l | 0].join(); if (k === key) return; key = k;
  cv.width = Math.round(px1(cw) * dpr * Math.min(1, 3 / (sc * dpr)) * quality); cv.height = Math.round(px1(ch) * dpr * Math.min(1, 3 / (sc * dpr)) * quality); dropSprites(); setRes(res); game.resize(W, inset);
}
let last = 0, frames = 0; const gaps = [];
/* Kare aralığı düzenli ~33 ms ise bu Düşük Güç Modu'dur, telefon yavaş değildir: kalite düşürülmez.
   Yalnızca düzensiz ve uzun karelerde, en fazla iki küçük adım inilir. */
function watch(gap) {
  if (paused || gap > .25) return; gaps.push(gap); if (gaps.length < 180) return;
  const q = gaps.sort((a, b) => a - b), med = q[90], spread = q[150] - q[30]; gaps.length = 0;
  if (med > .021 && (spread > .009 || med > .04) && quality > .75) { quality -= .12; key = ''; resize(); }
}
function loop(t) {
  raf = requestAnimationFrame(loop); const real = (t - last) / 1000 || 0; last = t; const dt = Math.min(.05, real);
  if (!paused) game.update(dt);
  g.setTransform(cv.width / game.W, 0, 0, cv.height / H, 0, 0); g.lineJoin = g.lineCap = 'round';
  /* fotoğraf işlenirken arka planı seyrek çiz: çözümleme iki kat hızlanır */
  if (!paused && !ui.busy || frames % 30 === 0) game.draw(g);
  ui.frame(t / 1000, dt);
  watch(real);
}
function setPause(v) { const G = game.G; if (v && (!G || G.over || G.sent)) return; paused = v; $('pause').hidden = !v; $('pauseBtn').hidden = v || !G; game.press(false); v ? audio.pause() : audio.resume(); }

const down = e => { if (e.cancelable) e.preventDefault(); audio.unlock(); if (!paused) game.press(true); }, up = () => game.press(false);
cv.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up);
cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
/* Safari sayfayı lastik gibi esnetmesin; yalnızca kaydırılabilir listeler kayar */
document.addEventListener('touchmove', e => { const l = e.target.closest && e.target.closest('.list,#options'); if (e.cancelable && !(l && l.scrollHeight > l.clientHeight)) e.preventDefault(); }, { passive: false });
addEventListener('contextmenu', e => e.preventDefault()); addEventListener('gesturestart', e => e.preventDefault());
addEventListener('keydown', e => { if (e.code === 'Space' && game.G && !paused && !game.G.sent) { e.preventDefault(); if (!e.repeat) down(e); } if (e.code === 'Escape' && game.G) setPause(!paused); });
addEventListener('keyup', e => { if (e.code === 'Space') up(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (game.G) setPause(true); audio.pause(); } else if (!paused) audio.resume(); });
$('pauseBtn').onclick = () => setPause(true); $('resume').onclick = () => { audio.play('click'); setPause(false); }; $('quit').onclick = () => { paused = false; $('pause').hidden = true; audio.resume(); game.quit(); ui.menu(); };

let rz = 0; const onSize = () => { clearTimeout(rz); rz = setTimeout(resize, 120); };
addEventListener('resize', onSize); addEventListener('orientationchange', onSize);

(async () => {
  const bar = document.querySelector('#load .bar i'); bar.style.width = '30%';
  await Promise.race([Promise.all(['Paytone One', 'Baloo 2'].map(f => document.fonts.load(`700 20px '${f}'`, 'aĞşİ').catch(() => 0))), new Promise(r => setTimeout(r, 2500))]);
  bar.style.width = '70%'; await new Promise(r => setTimeout(r, 30));
  audio.setMuted(save.muted); ui = createUI(game, { store }); resize(); bar.style.width = '100%';
  raf = requestAnimationFrame(loop); $('load').remove(); ui.menu();
})();
window.__pk = { game, get ui() { return ui; }, stop: () => cancelAnimationFrame(raf), g, cv }; // test kancası

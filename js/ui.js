// Menü, patron yaratma, dükkân, görev ve sonuç ekranları
import { PAL, getRes, zoomed, clamp, cel, oval, blob, limb, rnd } from './gfx.js';
import { drawFace, DEFAULT_FACE, OPTIONS, setOption, getOption } from './boss/face.js';
import { PICKUPS } from './street.js';
import { audio } from './audio.js';
import { CHAPTERS } from './chapters.js';
import { save, store, UPGRADES, missions, missionStat, rollMissions } from './save.js';

const $ = id => document.getElementById(id);
const LINES = ['Saat 08:47. Metrobüs yine dolu.', 'Bugün "kısa bir toplantı" var.', 'Çayın demli, patronun dertli.', 'Servis kaçtı, yangın tüpü kaldı.'];

export function createUI(game) {
  let screen = '', faceT = 0, exprI = 0, fromE = 'smug', curE = 'smug', busy = false, res = null, toastT = 0;
  const face = () => save.face || DEFAULT_FACE;
  const show = id => { for (const s of ['menu', 'boss', 'chapters', 'shop', 'missions', 'end']) $(s).hidden = s !== id; screen = id; $('pauseBtn').hidden = !!id; $('mute').hidden = id !== 'menu'; };
  const tap = f => () => { audio.unlock(); audio.play('click'); f(); };
  const icon = (k, s = 150) => { const c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'); g.scale(s / 60, s / 60); g.translate(30, 30); zoomed(s / 60 / getRes(), () => PICKUPS[k].draw(g, 0, 0, 0)); return c; };

  function menu() {
    show('menu'); audio.music('menu'); $('menuLine').textContent = save.best ? `Rekor ${save.best} m   Jeton ${save.coins}` : LINES[rnd(LINES.length) | 0];
    $('bossTag').textContent = save.face ? 'Patronun' : 'Patronunu yarat';
  }
  function play(o = {}) { show(''); $('mute').hidden = true; const gift = save.gift; save.gift = null; save.runs++; store(); /* üst üste kaybedene gizli destek: darbe en çok %30 hafifler */
    game.start({ ease: Math.min(.3, save.loss * .06), upgrades: save.up, face: face(), quick: save.runs > 2, gift, ...o }); }
  /* test kısayolları: #bolum3, #patron, #patron3, #final */
  const jump = () => { const m = /^#(bolum|patron|final)(\d?)$/.exec(location.hash); if (!m) return {}; if (m[1] === 'bolum') return { chapter: Math.min(4, Math.max(0, +m[2] - 1)) }; if (m[1] === 'final') return { chapter: 4, boss: 2 }; return { chapter: m[2] ? Math.min(4, +m[2] - 1) : 0, boss: 1 }; };
  if (location.hash === '#hepsi' && save.ch < 4) { save.ch = 4; store(); }
  $('play').onclick = tap(() => play(jump()));
  $('toChapters').onclick = tap(() => {
    $('chList').replaceChildren(...CHAPTERS.map((c, i) => { const b = document.createElement('button'), ok = i <= save.ch; b.className = 'chap'; b.disabled = !ok; b.innerHTML = `<i style="background-image:url(thumbs/${i + 1}.jpg)"><em>${i + 1}</em></i><b>${c.title}</b><small>${ok ? c.clock + (c.boss ? ' · patronlu' : '') : 'Önce ' + i + '. bölümü geç'}</small>`; b.onclick = tap(() => play({ chapter: i })); return b; })); show('chapters');
  });
  $('toShop').onclick = tap(() => { shop(); show('shop'); }); $('toMissions').onclick = tap(() => { misList($('misList')); show('missions'); }); $('toBoss').onclick = tap(() => { editor(); show('boss'); });
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = tap(menu));
  const mute = () => { save.muted = !save.muted; audio.setMuted(save.muted); store(); muteTxt(); }, muteTxt = () => { $('mute2').textContent = save.muted ? 'Ses kapalı' : 'Ses açık'; $('mute').classList.toggle('muted', save.muted); };
  $('mute').onclick = $('mute2').onclick = tap(mute); muteTxt();

  /* Arkadaşına gönder: adres sabittir, test eklerini (#hepsi, #bolum3) ve kaydı taşımaz; arkadaş kendi telefonunda sıfırdan başlar */
  const LINK = 'https://haydoriyente.github.io/patrona-karsi/';
  const copied = async () => {
    try { await navigator.clipboard.writeText(LINK); return true; } catch (e) { /* eski tarayıcı: gizli alandan kopyala */ }
    const i = document.createElement('textarea'); i.value = LINK; i.readOnly = true; i.style.cssText = 'position:fixed;opacity:0;font-size:16px'; document.body.append(i); i.select(); i.setSelectionRange(0, LINK.length);
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* izin yok */ } i.remove(); return ok;
  };
  $('share').onclick = tap(async () => {
    if (navigator.share) try { await navigator.share({ title: 'Patrona Karşı', text: 'Patronunun fotoğrafını yükle, sonra onu yen!', url: LINK }); return; } catch (e) { if (e.name === 'AbortError') return; }
    toast(await copied() ? 'Link kopyalandı, arkadaşına yapıştır' : 'Gönderilecek link: <b>haydoriyente.github.io/patrona-karsi</b>');
  });

  /* ---- Dükkân ve görevler ---- */
  function shop() {
    $('purse').textContent = save.coins + ' jeton';
    $('shopList').replaceChildren(...UPGRADES.map(u => {
      const lv = save.up[u.k] || 0, c = u.cost[lv], d = document.createElement('div'); d.className = 'item';
      const m = document.createElement('div'); m.innerHTML = `<b>${u.name}</b><small>${u.desc}</small><div class="pips">${u.cost.map((_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div>`;
      const b = document.createElement('button'); b.className = 'btn yellow'; b.textContent = c === undefined ? 'Tamam' : c; b.disabled = c === undefined || save.coins < c;
      b.onclick = () => { save.coins -= c; save.up[u.k] = lv + 1; store(); audio.play('mission'); shop(); }; d.append(icon(u.icon), m, b); return d;
    }));
  }
  const misList = el => el.replaceChildren(...missions().map(m => { const d = document.createElement('div'), ok = m.p >= m.n; d.className = 'item mis' + (ok ? ' ok' : ''); d.innerHTML = `<div>${m.t}<div class="prog"><i style="width:${m.p / m.n * 100}%"></i></div></div><b>${ok ? 'Tamam' : '+' + m.r}</b>`; return d; }));
  function toast(html) { const t = $('toast'); t.innerHTML = html; t.classList.add('on'); toastT = 2.4; }
  /** Yeni bölüme ulaşıldı: kilidi açılır */
  const chapter = n => { if (n > save.ch) { save.ch = n; toast(`${n + 1}. bölüm açıldı: <b>${CHAPTERS[n].title}</b>`); } store(); };
  const stat = (k, v, inc) => missionStat(k, v, inc).forEach(m => { audio.play('mission'); toast(`Görev tamam: ${m.t} <b>+${m.r}</b>`); });

  /* ---- Patron yaratma ---- */
  function editor() {
    $('bossTitle').textContent = save.face ? 'Patronun hazır' : 'Patronunu yarat'; $('fileLbl').textContent = save.face ? 'Başka fotoğraf' : 'Fotoğraf seç';
    if (save.face) $('bossMsg').textContent = 'Benzemeyen bir yer varsa buradan düzelt.';
    const f = face();
    $('options').replaceChildren(...OPTIONS.map(o => {
      const d = document.createElement('div'); d.className = 'opt'; const s = document.createElement('span'); s.textContent = o.label; const c = document.createElement('div'); c.className = 'chips';
      const vals = o.values.filter(v => !(v.v === 'photo' && !f.hairSil && !(f.hair && (f.hair.sil || f.hair.contour || f.hair.photo))));
      for (const v of vals) { const b = document.createElement('button'); b.className = 'chip' + (o.type === 'colors' ? ' col' : '') + (JSON.stringify(getOption(f, o.key)) === JSON.stringify(v.v) ? ' on' : ''); if (o.type === 'colors') { b.style.background = v.color || v.v; b.setAttribute('aria-label', v.label); } else b.textContent = v.label; b.onclick = () => { audio.play('click'); save.face = setOption(face(), o.key, v.v); store(); const y = $('options').scrollTop; editor(); $('options').scrollTop = y; }; c.append(b); }
      d.append(s, c); return d;
    }));
  }
  $('bossOk').onclick = tap(() => { if (!busy) menu(); });
  $('file').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f || busy) return; busy = true; $('bossOk').disabled = true;
    const bar = $('bar'), msg = $('bossMsg'); bar.hidden = false; bar.firstChild.style.width = '4%'; msg.textContent = 'Yüz hatları okunuyor, karakter çiziliyor…';
    try {
      const { analyse } = await import('./boss/analyse.js'), img = await read(f);
      save.face = await analyse(img, p => { bar.firstChild.style.width = 4 + p * 96 + '%'; }); store(); editor(); audio.play('bossRoar'); expr('smug');
    } catch (err) { msg.textContent = err.code === 'no-face' ? 'Bu fotoğrafta yüz bulamadım. Yüzün önden ve aydınlık göründüğü bir fotoğraf dene.' : err.code === 'load' ? 'Yüz algılama yüklenemedi. İnternetini kontrol edip yeniden dene.' : 'Bu fotoğraf açılamadı. Başka bir fotoğraf dene.'; }
    bar.hidden = true; busy = false; $('bossOk').disabled = false;
  };
  async function read(f) {
    const im = await new Promise((ok, no) => { const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 4000); }; i.onerror = no; i.src = u; });
    const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c;
  }

  /* ---- Sonuç ve kahve falı ---- */
  function end(r) {
    res = r; const rec = r.meters > save.best && save.runs > 1; save.best = Math.max(save.best, r.meters); save.coins += r.coins; if (r.won) save.wins++; save.loss = r.won ? 0 : save.loss + 1; store(); show('end');
    if (r.won) { save.fin++; store(); } $('endTitle').textContent = r.won ? 'Mesai bitti!' : r.atBoss ? 'Mesaiye kaldın' : 'Geç kaldın'; if (rec) audio.play('record');
    $('endLine').textContent = r.won ? `İzin onaylandı. Yarın patron daha sinirli gelecek.` : `${r.n + 1}. bölüm, ${r.title}. ` + (r.atBoss ? `Patronun %${r.bossHp} gücü kalmıştı.` : `${CHAPTERS[r.n].boss ? 'Patrona' : 'Sonraki bölüme'} ${r.left} saniye kalmıştı.`) + (rec ? ' Yeni rekor!' : '');
    count($('endM'), r.meters); count($('endC'), r.coins); misList($('endMis')); fal(); buttons();
  }
  const count = (el, n) => { const t0 = performance.now(); (function f() { const k = clamp((performance.now() - t0) / 700, 0, 1); el.textContent = Math.round(n * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); })(); };
  function buttons() {
    const mk = (t, c, f) => { const b = document.createElement('button'); b.className = 'btn ' + c; b.textContent = t; b.onclick = tap(() => { rollMissions(); f(); }); return b; }, out = [];
    if (res.won) out.push(mk('Ertesi güne başla', 'red', () => play({ loop: res.loop + 1, carry: { ...res.carry, coins: 0 }, quick: true })));
    else { out.push(mk(res.n ? 'Bölümü yeniden dene' : 'Yeniden dene', 'red', () => play({ quick: true, chapter: res.n, loop: res.loop }))); if (res.atBoss) out.push(mk('Patrona dön', 'yellow', () => play({ boss: res.giant ? 2 : 1, chapter: res.n, loop: res.loop }))); }
    out.push(mk('Ana menü', '', () => { game.quit(); menu(); })); const row = document.createElement('div'); row.className = 'row'; row.append(...out.slice(1)); $('endBtns').replaceChildren(out[0], row);
  }
  function fal() {
    const el = $('fal'); if (!res.cups) { el.innerHTML = '<p>Yolda Türk kahvesi toplarsan burada fal bakarsın.</p>'; return; }
    el.innerHTML = `<h2 style="justify-content:center">Kahve falı</h2><p>${res.cups} hakkın var, bir fincan seç.</p>`; const row = document.createElement('div'); row.className = 'cups'; let open = false;
    for (let i = 0; i < 3; i++) {
      const b = document.createElement('button'), c = document.createElement('canvas'), s = document.createElement('span'); b.className = 'cup'; c.width = 168; c.height = 148; s.textContent = ' '; drawCup(c, null); b.append(c, s); b.setAttribute('aria-label', 'Fincan ' + (i + 1));
      b.onclick = () => {
        if (open) return; open = true; res.cups--; res.carry.cups = res.cups; const q = Math.random(), can = !res.won && !res.used;
        const w = can && q < .3 ? 'life' : q < .5 ? 'shield' : q < .62 ? 'turbo' : q < .88 ? 'c40' : 'c120';
        const T = { life: 'Yol göründü: ikinci şans!', shield: 'Koruyan var: kalkanla başla', turbo: 'Kısmet: primle başla', c40: 'Kapıda para: +40', c120: 'Balık çıktı: +120' };
        s.textContent = T[w]; drawCup(c, w); [...row.children].forEach(x => x !== b && x.classList.add('off')); audio.play(w === 'life' || w === 'c120' ? 'record' : 'mission');
        if (w[0] === 'c') { save.coins += +w.slice(1); } else if (w !== 'life') save.gift = w; store();
        setTimeout(() => { if (screen !== 'end') return; if (w === 'life') { res.used = true; save.coins -= res.coins; store(); show(''); game.revive(); } else if (res.cups) fal(); }, 1500);
      }; row.append(b);
    }
    el.append(row);
  }
  function drawCup(c, w) {
    const g = c.getContext('2d'); g.setTransform(1.4, 0, 0, 1.4, 84, 74); g.clearRect(-90, -90, 180, 180);
    cel(g, oval(0, 26, 52, 13), { fill: '#fffaf2', shade: '#d9c8ee', lw: 4 }); 
    if (!w) { limb(g, [[26, -4], [48, 2], [28, 14]], 6, '#fffaf2'); cel(g, blob([[-32, 22], [-24, -22], [24, -22], [32, 22]], .5), { fill: '#19c0c8', shade: '#0b8d95', light: '#8ff5ee', lw: 4 }); g.fillStyle = PAL.yellow; g.fill(oval(0, 0, 9)); g.fillStyle = PAL.red; g.fill(oval(0, 0, 4)); }
    else { cel(g, oval(0, 0, 38, 32), { fill: '#fffaf2', shade: '#d9c8ee', lw: 4 }); g.fillStyle = '#4a2413'; g.fill(blob([[-28, 4], [-18, -20], [2, -10], [20, -22], [28, 2], [10, 22], [-14, 20]], 1)); PICKUPS[{ life: 'tea', shield: 'folder', turbo: 'turbo', c40: 'coin', c120: 'coin' }[w]].draw(g, 0, 0, 0); }
  }

  /* ---- Menüde canlı yüz ---- */
  const EX = ['smug', 'angry', 'smug', 'shout', 'happy'];
  const expr = e => { fromE = curE; curE = e; faceT = 0; };
  function frame(t, dt) {
    if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.remove('on');
    const c = screen === 'menu' ? $('menuFace') : screen === 'boss' ? $('bossFace') : null; if (!c) return;
    faceT += dt; if (faceT > 2.6) expr(EX[++exprI % EX.length]);
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const s = c.width / 285; g.setTransform(s, 0, 0, s, c.width / 2, c.height * (screen === 'menu' ? .45 : .5) + Math.sin(t * 2) * 5 * s); g.lineJoin = g.lineCap = 'round';
    zoomed(s / getRes(), () => drawFace(g, face(), { expr: curE, from: fromE, k: clamp(faceT / .35, 0, 1), look: { x: Math.sin(t * .9) * .7, y: Math.sin(t * .6) * .3 }, mouth: curE === 'shout' ? .5 + .5 * Math.sin(t * 13) : 0, blink: t % 3.4 < .13 ? 1 : 0, t }));
  }
  return { menu, end, stat, chapter, frame, show, get busy() { return busy; } };
}

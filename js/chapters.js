// Beş bölümün tarifi: dünya, süre, hız, engel kalıpları, özel tehlikeler, araçlar ve patron
import { build as B } from './level.js';
import { street } from './street.js';
import { world as kopru } from './worlds/kopru.js';
import { world as marmaray } from './worlds/marmaray.js';
import { world as vapur } from './worlds/vapur.js';
import { world as ofis } from './worlds/ofis.js';

const sokak = { ...street, id: 'sokak' };
const P = (w, k) => { const p = w.PLATFORMS[k]; return { t: k, w: p.w, h: p.h }; };
const roof = (w, k, top) => { const p = P(w, k); return B.roof(k, top, p.w, p.h); };

/* special: uyarıyla gelen tehlikeler {k, w: ağırlık, v: dünyadan ne kadar hızlı, d: uyarı süresi} */
export const CHAPTERS = [
  {
    id: 'sokak', world: sokak, title: 'Sokak', sub: 'Servis kaçtı, yangın tüpü kaldı.', clock: '08:47', len: 66, speed: [440, 660], hard: [0, .62],
    music: ['run', 'trance'], boss: 'suit', cars: [['kurye', 13], ['dolmus', 38]],
    special: [{ k: 'courier', w: 1, v: 300, d: 1.35 }, { k: 'gull', w: 1, v: 220, d: 1.35 }],
    patterns: [
      [0, 3, B.over('barrier')], [0, 2, B.over('kiosk')], [0, 3, B.under('laundry')], [.08, 3, B.wire('wires')], [.12, 2, B.post('wires')], [.18, 2, B.tall('scaffold')], [.22, 2, B.low('sign')],
      [.25, 2, B.spin('wires')], [.3, 2, B.steps('wires')], [.35, 2, B.both('laundry', 'barrier')], [.4, 2, B.under('crane')], [.5, 2, B.jaw('wires')], [.55, 2, B.slalom('wires')],
      [.1, 1.6, B.coins()], [0, .9, B.blocks()], [.15, .8, B.words(['ZAM', 'ÇAY', 'İZİN', 'PRİM'])]
    ]
  },
  {
    id: 'kopru', world: kopru, title: 'Metrobüs ve köprü', sub: 'Binen indi, inen bindi, sen uçtun.', clock: '09:05', len: 64, speed: [470, 700], hard: [.15, .75], zoneAt: .46,
    music: ['kopru'], boss: null, cars: [['taksi', 12], ['taksi', 42]],
    special: [{ k: 'drone', w: 1, v: 300, d: 1.35 }, { k: 'marti', w: 1, v: 220, d: 1.35 }, { k: 'tanker', w: 1, v: 130, d: 1.1, low: true }],
    patterns: [
      [0, 3, B.gate('turnike'), 'A'], [.35, 2, B.gate('turnike', 2), 'A'], [0, 3, roof(kopru, 'metrobus', 'tabela'), 'A'], [0, 2.6, roof(kopru, 'otobus', 'tabela'), 'B'], [0, 2, roof(kopru, 'kamyonet', null), 'B'], [.3, 2.6, B.roofs(P(kopru, 'otobus'), P(kopru, 'kamyonet')), 'B'], [.4, 2, B.roofs(P(kopru, 'kamyonet'), P(kopru, 'otobus')), 'B'],
      [0, 2.4, B.over('bariyer')], [0, 2.4, B.under('tabela')], [.2, 2, B.over('levye')], [.35, 2, B.both('tabela', 'bariyer')], [.3, 1.6, B.wire('wires')], [.45, 1.6, B.spin('wires')],
      [0, 1.4, B.coins()], [0, .9, B.blocks()], [.1, .7, B.words(['KAÇ', 'PRİM', 'ZAM'])]
    ]
  },
  {
    id: 'marmaray', world: marmaray, title: 'Marmaray', sub: 'Boğazın 60 metre altı. Burada çekmiyor.', clock: '09:14', len: 62, speed: [490, 710], hard: [.25, .82], dark: true,
    music: ['marmaray'], boss: 'cable', cars: [['kurye', 24]],
    special: [{ k: 'tren', w: 1.6, v: 520, d: 1.7, lane: true }, { k: 'yarasa', w: 1, v: 210, d: 1.3 }],
    patterns: [
      [0, 3, B.gate('kapi')], [.4, 2, B.gate('kapi', 2)], [0, 3, B.under('lamba')], [0, 3, B.over('vagon')], [0, 2.4, B.tall('sizinti')], [.2, 2.2, roof(marmaray, 'bakim', 'lamba')], [.35, 2, B.both('lamba', 'vagon')],
      [.2, 2, B.wire('wires')], [.3, 2, B.post('wires')], [.45, 2, B.spin('wires')], [.55, 1.6, B.jaw('wires')], [0, 1.6, B.coins()], [0, .9, B.blocks()], [.2, .7, B.words(['KOP', 'ÇAY', 'PARA'])]
    ]
  },
  {
    id: 'vapur', world: vapur, title: 'Vapur', sub: 'Martılar simidin peşinde, simit sende.', clock: '09:22', len: 64, speed: [510, 730], hard: [.3, .82], wave: true,
    music: ['vapur'], boss: null, cars: [['dolmus', 16]],
    special: [{ k: 'marti', w: 1.1, v: 220, d: 1.35, flock: 3 }, { k: 'yunus', w: .9, v: 110, d: 1.3, low: true }, { k: 'dalga', w: 1.2, v: 110, d: 1.5, low: true }],
    patterns: [
      [0, 3, B.over('samandira')], [0, 2.4, B.over('kayalik')], [0, 3, B.under('olta')], [.35, 2.2, B.under('zincir')], [0, 2.6, roof(vapur, 'guverte', 'olta')], [0, 1.8, roof(vapur, 'sal', null)], [.3, 2, B.both('olta', 'samandira')],
      [.3, 2, B.wire('denizanasi')], [.4, 2, B.spin('denizanasi')], [.5, 1.8, B.slalom('denizanasi')], [0, 1.8, B.coins()], [0, 1, B.blocks()], [.2, .8, B.words(['ÇAY', 'MAVİ', 'MOLA'])]
    ]
  },
  {
    id: 'ofis', world: ofis, title: 'Ofis', sub: 'Toplantı 5 dakika sürecek. Güya.', clock: '09:29', len: 74, speed: [530, 780], hard: [.4, 1], zoneAt: .55,
    music: ['ofis'], boss: 'alien', cars: [['kurye', 12], ['dolmus', 50]],
    special: [{ k: 'sandalye', w: 1.4, v: 170, d: 1.2, low: true }, { k: 'kupa', w: 1, v: 260, d: 1.2 }, { k: 'kargo', w: 1, v: 300, d: 1.3 }],
    patterns: [
      [0, 2.6, B.gate('turnike')], [.6, 2, B.gate('turnike', 2)], [0, 3, B.over('yazici')], [0, 2.4, B.tall('dosya')], [0, 2.8, B.under('avize')], [0, 2.2, B.tall('sebil'), 'A'], [0, 2.4, roof(ofis, 'masa', 'avize')], [0, 2, roof(ofis, 'dolap', null), 'A'],
      [.4, 2.2, B.both('avize', 'yazici')], [.4, 2, B.wire('kablo')], [.45, 2, B.spin('kablo')], [.6, 2, B.jaw('kablo')], [.7, 2, B.slalom('kablo')], [0, 1.3, B.coins()], [0, .8, B.blocks()], [.2, .7, B.words(['İZİN', 'ZAM', 'PRİM'])]
    ]
  }
];

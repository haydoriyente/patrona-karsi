// Kalıcı ilerleme (yalnızca bu cihazda): jeton, rekor, görev, geliştirme, patron yüzü
const KEY = 'patrona-karsi-1';
const base = { coins: 0, best: 0, wins: 0, runs: 0, up: {}, face: null, muted: false, mi: [0, 1, 2], prog: {}, done: 0, gift: null, loss: 0, ch: 0, fin: 0 };
let S = { ...base };
try { S = { ...base, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* gizli sekme */ }
export const save = S;
export const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* yer yoksa sessizce geç */ } };

export const UPGRADES = [
  { k: 'hp', icon: 'tea', name: 'Demli çay', desc: 'Enerji sınırı artar', cost: [150, 350, 700] },
  { k: 'power', icon: 'stapler', name: 'Ağır zımba', desc: 'Patrona %20 daha sert vur', cost: [200, 450, 900] },
  { k: 'magnet', icon: 'magnet', name: 'Güçlü mıknatıs', desc: 'Mıknatıs 3 saniye uzar', cost: [120, 280, 550] },
  { k: 'shield', icon: 'folder', name: 'Hazır klasör', desc: 'Her güne kalkanla başla', cost: [600] }
];
/* tek: bir koşuda; değilse toplam */
const M = [
  { s: 'coins', tek: 1, n: 60, t: 'Bir koşuda 60 jeton topla', r: 40 },
  { s: 'near', tek: 1, n: 3, t: 'Bir koşuda 3 kez kıl payı kurtul', r: 50 },
  { s: 'bossMet', n: 1, t: 'Patronun karşısına çık', r: 60 },
  { s: 'tea', n: 8, t: 'Toplam 8 çay iç', r: 50 },
  { s: 'meters', tek: 1, n: 500, t: 'Bir koşuda 500 metre git', r: 50 },
  { s: 'car', n: 2, t: 'Uçan dolmuşa 2 kez bin', r: 60 },
  { s: 'bossWin', n: 1, t: 'Patronu yen', r: 150 },
  { s: 'clocks', n: 3, t: 'Patronun 3 alarmını zımbayla sustur', r: 80 },
  { s: 'coins', tek: 1, n: 150, t: 'Bir koşuda 150 jeton topla', r: 90 },
  { s: 'smash', n: 12, t: 'Prim veya dolmuşla 12 engel parçala', r: 80 },
  { s: 'near', tek: 1, n: 8, t: 'Bir koşuda 8 kez kıl payı kurtul', r: 110 },
  { s: 'coffee', n: 6, t: 'Toplam 6 Türk kahvesi topla', r: 80 },
  { s: 'meters', tek: 1, n: 1500, t: 'Bir koşuda 1500 metre git', r: 150 },
  { s: 'bossWin', n: 3, t: 'Patronu toplam 3 kez yen', r: 250 },
  { s: 'foamed', tek: 1, n: 6, t: 'Bir koşuda 6 kişiyi köpüğe bula', r: 70 },
  { s: 'iced', n: 6, t: 'Toplam 6 buzlu içecek iç', r: 80 },
  { s: 'sets', tek: 1, n: 4, t: 'Bir koşuda 4 jeton dizisini eksiksiz topla', r: 90 },
  { s: 'delivery', n: 8, t: 'Kurye motoruyla 8 paket teslim et', r: 90 },
  { s: 'taksi', n: 2, t: 'Sarı taksiye 2 kez bin', r: 70 },
  { s: 'roof', n: 10, t: '10 aracın çatısına kon', r: 80 },
  { s: 'chapter', n: 2, t: 'Patronsuz 2 bölümü geç', r: 120 },
  { s: 'finale', n: 1, t: 'Dev patronu yen ve paydos et', r: 500 }
];
export const missions = () => S.mi.map(i => ({ ...M[i], i, p: Math.min(M[i].n, S.prog[i] || 0) }));
export function missionStat(k, runVal, inc) {
  const out = [];
  for (const i of S.mi) { const m = M[i]; if (m.s !== k || (S.prog[i] || 0) >= m.n) continue; S.prog[i] = m.tek ? Math.max(S.prog[i] || 0, runVal) : (S.prog[i] || 0) + inc; if (S.prog[i] >= m.n) { S.coins += m.r; S.done++; out.push(m); } }
  return out;
}
/** Biten görevlerin yerine sıradakini koyar (sonuç ekranından sonra) */
export function rollMissions() {
  S.mi = S.mi.map(i => {
    if ((S.prog[i] || 0) < M[i].n) return i;
    delete S.prog[i];
    for (let q = 1; q <= M.length; q++) { const j = (Math.max(...S.mi) + q) % M.length; if (!S.mi.includes(j)) { S.mi = S.mi.map(z => z === i ? j : z); return j; } }
    return i;
  });
  store();
}

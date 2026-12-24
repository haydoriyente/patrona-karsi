// Oyun hissi ve denge ayarları: hepsi burada
import { FLOOR } from './level.js';
import { HERO_HIT } from './hero.js';
export const CFG = {
  gravity: 2150, thrust: 2350, up: -570, down: 660, yMin: 74, yMax: FLOOR - 48,
  biteUp: .55, biteDown: .8,                 // basınca/bırakınca eski hızın ne kadarı kalır: küçük = daha keskin tepki
  speedLoop: 60, bossSpeed: 380, unit: 48,
  hit: 32, tea: 18, latte: 34, inv: 1.7,
  fire: .3, dmg: 3, weak: 1.4, ammo: 6, bossLoop: .35,
  turbo: 3.4, magnet: 9, shot: 8, calm: 9, vehicle: 13
};
/* Araçların sürüşü birbirinden farklıdır: dolmuş zıplar ve süzülür, taksi yerden uzun sıçrar, kurye havada ikinci kez zıplar */
export const DRIVE = {
  dolmus: { speed: 1 },
  taksi: { speed: 1.12, jump: -900, hold: 1450, fall: 3300 },
  kurye: { speed: 1.32, jump: -800, jump2: -740, hold: 1650, fall: 2900 }
};
export const HX = 200, HS = .88, FOOT = 48;  // HS: kahraman ölçeği, ayak tabanı sabit kalır
export const scaled = (h, p) => ({ ...p, x: h.x + (p.x - h.x) * HS, y: h.y + FOOT + (p.y - h.y - FOOT) * HS });
export const HIT = { x: HERO_HIT.x * HS, y: FOOT + (HERO_HIT.y - FOOT) * HS, w: HERO_HIT.w * HS, h: HERO_HIT.h * HS };

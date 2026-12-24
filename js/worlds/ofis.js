// Bölüm 5: ofis. A = 09:29 plaza ofisi, B = fırtınalı gecede yönetim katı; sınırda altın kapı.
import { bakeOffice, drawOffice, frontOffice } from './ofis-back.js';
import { bakeNight, drawNight, drawPortal, frontNight } from './ofis-night.js';
import { bakeHazards, HAZARDS, PLATFORMS, drawWarn, drawDebris } from './ofis-haz.js';
import { bakePeople, PEOPLE, drawPerson } from './ofis-people.js';
import { clamp } from '../gfx.js';

const zx = x => x?.zoneX ?? Infinity;
const clipped = (g, x0, x1, fn) => { g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, 540); g.clip(); fn(); g.restore(); };

export const world = {
  id: 'ofis',
  bake(W) { bakeOffice(W); bakeNight(W); bakeHazards(); bakePeople(); },
  drawBack(g, W, scroll, t, mood = 0, x) {
    const z = zx(x), m = clamp(mood, 0, 1);
    if (z >= W) drawOffice(g, W, scroll, t, m, x);
    else if (z <= 0) drawNight(g, W, scroll, t, m);
    else {
      clipped(g, 0, z, () => drawOffice(g, W, scroll, t, m, x));
      clipped(g, z, W, () => drawNight(g, W, scroll, t, m));
    }
    if (z > -220 && z < W + 220) drawPortal(g, z, t, m);
  },
  drawFront(g, W, scroll, t, x) {
    const z = zx(x);
    if (z > 0) clipped(g, 0, Math.min(z, W), () => frontOffice(g, W, scroll, t));
    if (z < W) clipped(g, Math.max(z, 0), W, () => frontNight(g, W, scroll, t));
  },
  HAZARDS, PLATFORMS, drawWarn, PEOPLE, drawPerson, drawDebris
};

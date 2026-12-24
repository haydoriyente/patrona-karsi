// Bölüm 3: Marmaray, boğazın 60 metre altı. Sahne + engeller + platform + yayalar tek çatı altında.
import { bakeBack, drawBack, drawFront } from './marmaray-back.js';
import { bakeProps, HAZARDS, PLATFORMS, drawWarn, drawDebris } from './marmaray-props.js';
import { PEOPLE, drawPerson, bakePeople } from './marmaray-people.js';

let from = null; // bölüm hep peronda başlasın diye ilk kaydırma değeri
const rel = scroll => { if (from === null || scroll < from) from = scroll; return scroll - from; };

export const world = {
  id: 'marmaray',
  bake() { from = null; bakeBack(); bakeProps(); bakePeople(); },
  drawBack(g, W, scroll, t, mood = 0, x) { drawBack(g, W, rel(scroll), t, mood, x?.dark || 0); },
  drawFront(g, W, scroll, t) { drawFront(g, W, rel(scroll), t); },
  HAZARDS, PLATFORMS, drawWarn, PEOPLE, drawPerson, drawDebris
};

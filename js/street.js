// Bölüm 1 sokağı: arka plan + engeller + toplananlar + yayalar tek çatı altında.
import { bakeBack, drawBack, drawFront } from './street-back.js';
import { bakeProps, drawWarn, drawVehicle, wireHits, wireBox, HAZARDS, PICKUPS } from './street-props.js';
import { PEOPLE, drawPerson, bakePeople } from './street-people.js';
import { drawDebris, drawBoom, bakeFx } from './street-fx.js';

export const street = {
  bake(W) { bakeBack(W); bakeProps(); bakePeople(); bakeFx(); },
  drawBack, drawFront, HAZARDS, PICKUPS, wireHits, wireBox, drawWarn, drawVehicle, PEOPLE, drawPerson, drawDebris, drawBoom
};
export { drawBack, drawFront, drawWarn, drawVehicle, wireHits, wireBox, HAZARDS, PICKUPS, PEOPLE, drawPerson, drawDebris, drawBoom };

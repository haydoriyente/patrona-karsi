// Bölüm 1 sokağı: arka plan + engeller + toplananlar tek çatı altında.
import { bakeBack, drawBack, drawFront } from './street-back.js';
import { bakeProps, drawWarn, drawVehicle, wireHits, wireBox, HAZARDS, PICKUPS } from './street-props.js';

export const street = {
  bake(W) { bakeBack(W); bakeProps(); },
  drawBack, drawFront, HAZARDS, PICKUPS, wireHits, wireBox, drawWarn, drawVehicle
};
export { drawBack, drawFront, drawWarn, drawVehicle, wireHits, wireBox, HAZARDS, PICKUPS };

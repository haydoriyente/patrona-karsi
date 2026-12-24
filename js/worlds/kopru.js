// Bölüm 2: metrobüs hattından Boğaz Köprüsü'ne.
import { drawBack, drawFront, bakeBack } from './kopru-back.js';
import { HAZARDS, PLATFORMS, drawWarn, drawDebris } from './kopru-props.js';
import { PEOPLE, drawPerson } from './kopru-people.js';

export const world = {
  id: 'kopru',
  bake(W) { bakeBack(W); },
  drawBack, drawFront, HAZARDS, PLATFORMS, drawWarn, drawDebris, PEOPLE, drawPerson
};

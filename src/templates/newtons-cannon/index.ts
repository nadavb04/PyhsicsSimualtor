import { defineTemplate } from '../types';
import {
  EARTH_RADIUS,
  farthestRadius,
  launchRadius,
  newtonsCannonPhysics,
  orbitHalfWidth,
  readParams,
  type NewtonsCannonState,
} from './physics';
import { CUES, renderNewtonsCannon } from './render';

export const newtonsCannon = defineTemplate<NewtonsCannonState>({
  id: 'newtons-cannon',
  ...newtonsCannonPhysics,
  requiredParams: ['launchSpeed'],
  optionalParams: ['mountainHeight'],
  supportedCues: CUES,
  worldBounds(params) {
    const q = readParams(params);
    // Earth and the whole orbit, with headroom above the cannon for the readouts and
    // room below for the legend.
    const side = Math.max(1.1 * EARTH_RADIUS, 1.05 * orbitHalfWidth(q));
    return {
      minX: -side,
      maxX: side,
      minY: -Math.max(1.05 * EARTH_RADIUS, farthestRadius(q)) - 0.35 * EARTH_RADIUS,
      maxY: launchRadius(q) + 0.7 * EARTH_RADIUS,
    };
  },
  render: renderNewtonsCannon,
});

import { defineTemplate } from '../types';
import { range, readParams, sidewaysThrowPhysics, type SidewaysThrowState } from './physics';
import { CLIFF_WIDTH, CUES, renderSidewaysThrow } from './render';

export const sidewaysThrow = defineTemplate<SidewaysThrowState>({
  id: 'sideways-throw',
  ...sidewaysThrowPhysics,
  requiredParams: ['speedA', 'speedB'],
  optionalParams: ['cliffHeight', 'gravity'],
  supportedCues: CUES,
  worldBounds(params) {
    const q = readParams(params);
    const far = Math.max(range(q, Math.max(q.speedA, q.speedB)) + 3, 12);
    // Headroom above the cliff keeps the corner readouts clear of the stones, and room
    // below the ground keeps the ruler clear of the legend and axis key.
    return {
      minX: -CLIFF_WIDTH,
      maxX: far,
      minY: -0.2 * q.cliffHeight - 2,
      maxY: q.cliffHeight * 1.4,
    };
  },
  render: renderSidewaysThrow,
});

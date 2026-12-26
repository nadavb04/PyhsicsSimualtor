import type { PhysicsTopic } from '../schema';
import { droneCrosswind } from './vectors/q01-drone-crosswind';
import { trailDetour } from './vectors/q02-trail-detour';
import { vectorComponents } from './vectors/q03-vector-components';
import { kayakerCrossing } from './vectors/q04-kayaker-crossing';
import { changeInVelocity } from './vectors/q05-change-in-velocity';
import { threeWayRopePull } from './vectors/q06-three-way-rope-pull';

export const vectors: PhysicsTopic = {
  id: 'vectors',
  title: { en: 'Vectors', he: 'וקטורים' },
  description: {
    en: 'Build intuition for vector addition, components, displacement, and change.',
    he: 'בנו אינטואיציה לחיבור וקטורים, רכיבים, תזוזה ושינוי.',
  },
  questions: [
    droneCrosswind,
    trailDetour,
    vectorComponents,
    kayakerCrossing,
    changeInVelocity,
    threeWayRopePull,
  ],
};

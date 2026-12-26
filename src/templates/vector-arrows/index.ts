import { defineTemplate } from '../types';
import { vectorArrowsPhysics } from './physics';
import { CUES, renderVectorArrows, vectorArrowsBounds } from './render';

export const vectorArrows = defineTemplate({
  id: 'vector-arrows',
  ...vectorArrowsPhysics,
  requiredParams: [],
  optionalParams: [
    'scene',
    'magnitudeA',
    'angleA',
    'magnitudeB',
    'angleB',
    'eastLength',
    'northLength',
    'routeOrder',
    'fixedLength',
    'tiltAngle',
    'crossingSpeed',
    'currentSpeed',
    'beforeSpeed',
    'beforeAngle',
    'afterSpeed',
    'afterAngle',
    'teamAPull',
    'teamBPull',
    'teamCPull',
    'teamCAngle',
  ],
  supportedCues: CUES,
  worldBounds: vectorArrowsBounds,
  render: renderVectorArrows,
});

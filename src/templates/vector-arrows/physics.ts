import type { BaseSimState, Params, PhysicsModel, Vec2 } from '@/engine/types';
import { num } from '../shared';

export const RUN_DURATION = 5;
export const RIVER_WIDTH = 10;
export const REFERENCE_CURRENT = 3;

export interface VectorArrowsParams {
  scene: number;
  magnitudeA: number;
  angleA: number;
  magnitudeB: number;
  angleB: number;
  eastLength: number;
  northLength: number;
  routeOrder: number;
  fixedLength: number;
  tiltAngle: number;
  crossingSpeed: number;
  currentSpeed: number;
  beforeSpeed: number;
  beforeAngle: number;
  afterSpeed: number;
  afterAngle: number;
  teamAPull: number;
  teamBPull: number;
  teamCPull: number;
  teamCAngle: number;
}

export function readParams(p: Params): VectorArrowsParams {
  return {
    scene: num(p.scene, 1),
    magnitudeA: num(p.magnitudeA, 10),
    angleA: num(p.angleA, 0),
    magnitudeB: num(p.magnitudeB, 10),
    angleB: num(p.angleB, 0),
    eastLength: num(p.eastLength, 6),
    northLength: num(p.northLength, 4),
    routeOrder: num(p.routeOrder, 0),
    fixedLength: num(p.fixedLength, 10),
    tiltAngle: num(p.tiltAngle, 45),
    crossingSpeed: num(p.crossingSpeed, 5),
    currentSpeed: num(p.currentSpeed, REFERENCE_CURRENT),
    beforeSpeed: num(p.beforeSpeed, 10),
    beforeAngle: num(p.beforeAngle, 0),
    afterSpeed: num(p.afterSpeed, 10),
    afterAngle: num(p.afterAngle, 90),
    teamAPull: num(p.teamAPull, 10),
    teamBPull: num(p.teamBPull, 10),
    teamCPull: num(p.teamCPull, 10),
    teamCAngle: num(p.teamCAngle, 240),
  };
}

export function vectorFrom(magnitude: number, angleDeg: number): Vec2 {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: magnitude * Math.cos(rad), y: magnitude * Math.sin(rad) };
}

export function addVectors(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function vectorMagnitude(v: Vec2): number {
  return Math.hypot(v.x, v.y);
}

export function riverCrossing(paddlingSpeed: number, currentSpeed: number) {
  const time = RIVER_WIDTH / paddlingSpeed;
  return { time, landing: { x: currentSpeed * time, y: RIVER_WIDTH } };
}

export function ropePulls(p: VectorArrowsParams, teamCPull: number) {
  const a = vectorFrom(p.teamAPull, 0);
  const b = vectorFrom(p.teamBPull, 120);
  const c = vectorFrom(teamCPull, p.teamCAngle);
  return { a, b, c, net: addVectors(addVectors(a, b), c) };
}

export const vectorArrowsPhysics: PhysicsModel<BaseSimState> = {
  init: () => ({ t: 0 }),
  step: (state, dt) => ({ t: state.t + dt }),
  sample: () => [],
  isFinished: (state) => state.t >= RUN_DURATION,
  maxDuration: () => RUN_DURATION + 1,
};

export function velocityPair(p: VectorArrowsParams, cue: string, progress: number) {
  const before = vectorFrom(p.beforeSpeed, p.beforeAngle);
  const turning = cue === 'turn_change' || cue === 'preview_turn';
  const speed =
    cue === 'turn_change'
      ? p.afterSpeed
      : p.beforeSpeed + (p.afterSpeed - p.beforeSpeed) * progress;
  const angle = turning ? p.beforeAngle + (p.afterAngle - p.beforeAngle) * progress : p.afterAngle;
  const after = vectorFrom(speed, angle);
  return { before, after };
}

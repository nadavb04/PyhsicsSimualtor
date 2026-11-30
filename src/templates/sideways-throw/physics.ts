/**
 * Two stones thrown horizontally at the same instant from the edge of a cliff, no air.
 * The cliff edge is at x = 0; stones fly toward +x. y is height above the ground.
 * Horizontal and vertical motion are independent: vx stays constant, vy grows at g.
 */
import { velocityVerlet } from '@/engine/integrators';
import type { BaseSimState, Params, PhysicsModel, SimEvent } from '@/engine/types';
import { num } from '../shared';

export const A_ID = 'A';
export const B_ID = 'B';
export const DEFAULT_GRAVITY = 9.8;
/** 19.6 m with g = 9.8 gives a fall time of exactly 2 s. */
export const DEFAULT_CLIFF_HEIGHT = 19.6;

export interface Stone {
  x: number;
  y: number;
  vx: number;
  vy: number;
  landed: boolean;
}

export interface SidewaysThrowState extends BaseSimState {
  a: Stone;
  b: Stone;
}

export interface SidewaysThrowParams {
  speedA: number;
  speedB: number;
  cliffHeight: number;
  gravity: number;
}

export function readParams(p: Params): SidewaysThrowParams {
  return {
    speedA: Math.max(0, num(p.speedA, 4)),
    speedB: Math.max(0, num(p.speedB, 12)),
    cliffHeight: Math.max(1, num(p.cliffHeight, DEFAULT_CLIFF_HEIGHT)),
    gravity: num(p.gravity, DEFAULT_GRAVITY),
  };
}

/** Time to fall height H from rest vertically: √(2H/g). Independent of the sideways speed. */
export function fallTime(q: SidewaysThrowParams): number {
  return Math.sqrt((2 * q.cliffHeight) / q.gravity);
}

/** Landing distance from the cliff for a horizontal speed v: v · t_fall. */
export function range(q: SidewaysThrowParams, speed: number): number {
  return speed * fallTime(q);
}

function stepStone(s: Stone, t: number, dt: number, g: number): Stone {
  if (s.landed) return s;
  const ky = velocityVerlet({ x: s.y, v: s.vy }, t, dt, () => -g);
  if (ky.x > 0) return { x: s.x + s.vx * dt, y: ky.x, vx: s.vx, vy: ky.v, landed: false };
  // Touchdown inside this step: solve y(τ) = 0 exactly (constant acceleration).
  const tau = (s.vy + Math.sqrt(s.vy ** 2 + 2 * g * s.y)) / g;
  return { x: s.x + s.vx * tau, y: 0, vx: s.vx, vy: s.vy - g * tau, landed: true };
}

const launch = (q: SidewaysThrowParams, speed: number): Stone => ({
  x: 0,
  y: q.cliffHeight,
  vx: speed,
  vy: 0,
  landed: false,
});

export const sidewaysThrowPhysics: PhysicsModel<SidewaysThrowState> = {
  init(p) {
    const q = readParams(p);
    return { t: 0, a: launch(q, q.speedA), b: launch(q, q.speedB) };
  },

  step(s, dt, p) {
    const g = readParams(p).gravity;
    return { t: s.t + dt, a: stepStone(s.a, s.t, dt, g), b: stepStone(s.b, s.t, dt, g) };
  },

  sample(s, p) {
    const g = readParams(p).gravity;
    const body = (id: string, st: Stone) => ({
      id,
      pos: { x: st.x, y: st.y },
      // A landed stone rests on the ground.
      vel: st.landed ? { x: 0, y: 0 } : { x: st.vx, y: st.vy },
      acc: { x: 0, y: st.landed ? 0 : -g },
    });
    return [body(A_ID, s.a), body(B_ID, s.b)];
  },

  detectEvents(prev, next, p) {
    const g = readParams(p).gravity;
    const events: SimEvent[] = [];
    for (const [id, before, after] of [
      [A_ID, prev.a, next.a],
      [B_ID, prev.b, next.b],
    ] as const) {
      if (!before.landed && after.landed) {
        const tau = (before.vy + Math.sqrt(before.vy ** 2 + 2 * g * before.y)) / g;
        events.push({
          t: prev.t + Math.min(tau, next.t - prev.t),
          type: 'landed',
          bodyId: id,
          pos: { x: after.x, y: 0 },
          data: { range: after.x },
        });
      }
    }
    return events;
  },

  isFinished: (s) => s.a.landed && s.b.landed,
  maxDuration: () => 30,
};

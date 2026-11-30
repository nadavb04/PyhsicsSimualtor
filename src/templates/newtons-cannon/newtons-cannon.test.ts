/** Answer-key verification for Q12 (Newton's cannon). */
import { describe, expect, it } from 'vitest';
import { simulate } from '@/engine/headless';
import type { History } from '@/engine/types';
import { newtonsCannon } from '.';
import {
  EARTH_CIRCUMFERENCE,
  EARTH_RADIUS,
  GM,
  circularSpeed,
  conicRadius,
  farthestRadius,
  landingAngle,
  readParams,
} from './physics';

const ofType = (h: History, type: string) => h.events.filter((e) => e.type === type);
const radii = (h: History) =>
  h.samples.map((s) => Math.hypot(s.bodies[0]!.pos.x, s.bodies[0]!.pos.y));
const run = (launchSpeed: number) => simulate(newtonsCannon, { launchSpeed });

describe('newtons-cannon', () => {
  it('circular speed at the cannon is just under 7.9 km/s', () => {
    const v = circularSpeed(readParams({ launchSpeed: 7.9 }));
    expect(v).toBeGreaterThan(7800);
    expect(v).toBeLessThan(7900);
  });

  describe('(a) 7.9 km/s', () => {
    const { history, finalState } = run(7.9);

    it('goes all the way round without landing: 40,000 km over the ground', () => {
      expect(ofType(history, 'landed')).toHaveLength(0);
      expect(ofType(history, 'lap')).toHaveLength(1);
      expect(finalState.lapped).toBe(true);
      expect(EARTH_RADIUS * finalState.swept).toBeCloseTo(EARTH_CIRCUMFERENCE, -3);
    });

    it('never comes near the ground and returns to the cannon at launch speed', () => {
      const r0 = EARTH_RADIUS + readParams({}).mountainHeight;
      expect(Math.min(...radii(history))).toBeGreaterThan(r0 - 1e3);
      expect(Math.hypot(finalState.pos.x, finalState.pos.y - r0)).toBeLessThan(20e3);
      expect(Math.hypot(finalState.vel.x, finalState.vel.y)).toBeCloseTo(7900, -1);
    });

    it('takes about an hour and a half per lap', () => {
      expect(finalState.simT / 60).toBeGreaterThan(80);
      expect(finalState.simT / 60).toBeLessThan(95);
    });
  });

  it('(b) while circling, the only acceleration is gravity, pointing at the centre', () => {
    const { history } = run(7.9);
    for (const s of history.samples.slice(1)) {
      const b = s.bodies[0]!;
      const r = Math.hypot(b.pos.x, b.pos.y);
      const a = Math.hypot(b.acc.x, b.acc.y);
      expect(a).toBeCloseTo(GM / r ** 2, 6);
      // Anti-parallel to the position vector: it is falling toward the centre.
      expect((b.acc.x * b.pos.x + b.acc.y * b.pos.y) / (a * r)).toBeCloseTo(-1, 9);
      // About 9 m/s² or more all the way round: nearly full strength.
      expect(a).toBeGreaterThan(8.9);
    }
  });

  describe('(c) 9 km/s', () => {
    const { history, finalState } = run(9);
    const ghost = run(7.9);

    it('comes back round to the cannon rather than escaping', () => {
      expect(finalState.lapped).toBe(true);
      expect(ofType(history, 'landed')).toHaveLength(0);
    });

    it('swings far out on the opposite side, well above the 7.9 km/s ghost', () => {
      const apogee = ofType(history, 'apogee');
      expect(apogee).toHaveLength(1);
      const q = readParams({ launchSpeed: 9 });
      const rMax = Math.max(...radii(history));
      expect(rMax).toBeCloseTo(farthestRadius(q), -4);
      expect(rMax).toBeGreaterThan(1.8 * EARTH_RADIUS);
      expect(rMax).toBeGreaterThan(1.5 * Math.max(...radii(ghost.history)));
      // The far point is on the opposite side, below Earth's centre.
      expect(apogee[0]!.pos!.y).toBeLessThan(-1.5 * EARTH_RADIUS);
      // Thousands of km up, as the feedback says.
      expect(Number(apogee[0]!.data!.altitude)).toBeGreaterThan(5e6);
    });

    it('slows down as it climbs and speeds up again on the way back', () => {
      const speeds = history.samples.map((s) => Math.hypot(s.bodies[0]!.vel.x, s.bodies[0]!.vel.y));
      expect(Math.min(...speeds)).toBeLessThan(5000);
      expect(speeds.at(-1)!).toBeCloseTo(9000, -1);
    });
  });

  it('slower shots land, and land farther round as the speed goes up', () => {
    let previous = 0;
    for (const v of [3, 6, 7, 7.5, 7.8]) {
      const { history } = run(v);
      const landed = ofType(history, 'landed');
      expect(landed, `${v} km/s`).toHaveLength(1);
      const distance = Number(landed[0]!.data!.groundDistance);
      expect(distance).toBeGreaterThan(previous);
      previous = distance;
      // The integrator agrees with Kepler's exact landing point.
      const exact = landingAngle(readParams({ launchSpeed: v }))! * EARTH_RADIUS;
      expect(Math.abs(distance - exact) / exact, `${v} km/s`).toBeLessThan(0.01);
    }
  });

  it('speeds at or above 7.9 km/s complete a lap', () => {
    for (const v of [7.9, 8.5, 9.5]) expect(run(v).finalState.lapped, `${v} km/s`).toBe(true);
  });

  it('follows the exact Kepler path and conserves energy', () => {
    const q = readParams({ launchSpeed: 9 });
    const { history } = run(9);
    const energy = (b: { pos: { x: number; y: number }; vel: { x: number; y: number } }) =>
      0.5 * (b.vel.x ** 2 + b.vel.y ** 2) - GM / Math.hypot(b.pos.x, b.pos.y);
    const e0 = energy(history.samples[0]!.bodies[0]!);
    for (const s of history.samples) {
      const b = s.bodies[0]!;
      const r = Math.hypot(b.pos.x, b.pos.y);
      let psi = Math.atan2(b.pos.x, b.pos.y);
      if (psi < 0) psi += 2 * Math.PI;
      expect(Math.abs(r - conicRadius(q, psi)) / r).toBeLessThan(2e-3);
      expect(Math.abs((energy(b) - e0) / e0)).toBeLessThan(1e-3);
    }
  });

  it('fits the whole stretched orbit in the world bounds', () => {
    const p = { launchSpeed: 9.5 };
    const b = newtonsCannon.worldBounds(p);
    const { history } = simulate(newtonsCannon, p);
    for (const s of history.samples) {
      const { x, y } = s.bodies[0]!.pos;
      expect(x).toBeGreaterThan(b.minX);
      expect(x).toBeLessThan(b.maxX);
      expect(y).toBeGreaterThan(b.minY);
      expect(y).toBeLessThan(b.maxY);
    }
  });
});

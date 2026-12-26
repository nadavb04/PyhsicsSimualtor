import { describe, expect, it } from 'vitest';
import { initialParams } from '@/content';
import { kayakerCrossing } from '@/content/topics/vectors/q04-kayaker-crossing';
import { threeWayRopePull } from '@/content/topics/vectors/q06-three-way-rope-pull';
import {
  addVectors,
  readParams,
  REFERENCE_CURRENT,
  riverCrossing,
  ropePulls,
  vectorFrom,
  vectorMagnitude,
} from './physics';

describe('vector-arrows', () => {
  it('equal perpendicular pushes give magnitude √2', () => {
    const thrust = vectorFrom(10, 0);
    const wind = vectorFrom(10, 90);
    expect(vectorMagnitude(addVectors(thrust, wind))).toBeCloseTo(Math.sqrt(200), 9);
  });

  it('equal opposite pushes cancel', () => {
    const result = addVectors(vectorFrom(10, 0), vectorFrom(10, 180));
    expect(result.x).toBeCloseTo(0, 9);
    expect(result.y).toBeCloseTo(0, 9);
  });

  it('components stay within a fixed vector length', () => {
    for (const angle of [0, 30, 45, 75, 90]) {
      const v = vectorFrom(10, angle);
      expect(Math.abs(v.x)).toBeLessThanOrEqual(10);
      expect(Math.abs(v.y)).toBeLessThanOrEqual(10);
    }
  });

  it('east-to-north change equals north minus east', () => {
    const before = vectorFrom(30, 0);
    const after = vectorFrom(30, 90);
    const change = addVectors(after, { x: -before.x, y: -before.y });
    expect(change.x).toBeCloseTo(-30, 9);
    expect(change.y).toBeCloseTo(30, 9);
  });

  it('the rope presets show balance and then the net pull of A and B', () => {
    const { parameters, subQuestions, fixedParams } = threeWayRopePull;
    const balanced = readParams(initialParams(parameters, subQuestions[0], fixedParams));
    const dropped = readParams(initialParams(parameters, subQuestions[1], fixedParams));

    expect(vectorMagnitude(ropePulls(balanced, balanced.teamCPull).net)).toBeCloseTo(0, 9);
    const { a, b, net } = ropePulls(dropped, dropped.teamCPull);
    expect(net).toEqual(addVectors(a, b));
    expect(vectorMagnitude(net)).toBeCloseTo(10, 9);
  });

  it('the stronger kayak current gives a farther landing at the same time', () => {
    const { parameters, subQuestions, fixedParams } = kayakerCrossing;
    const { crossingSpeed, currentSpeed } = readParams(
      initialParams(parameters, subQuestions[0], fixedParams),
    );
    const selected = riverCrossing(crossingSpeed, currentSpeed);
    const reference = riverCrossing(crossingSpeed, REFERENCE_CURRENT);

    expect(selected.time).toBe(2);
    expect(selected.time).toBe(reference.time);
    expect(selected.landing.y).toBe(reference.landing.y);
    expect(selected.landing.x).toBeGreaterThan(reference.landing.x);
    expect(riverCrossing(crossingSpeed * 2, currentSpeed).time).toBe(selected.time / 2);
  });
});

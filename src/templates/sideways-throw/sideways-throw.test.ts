/** Answer-key verification for Q11 (thrown sideways). */
import { describe, expect, it } from 'vitest';
import { simulate } from '@/engine/headless';
import { findBody } from '@/engine/recorder';
import type { History } from '@/engine/types';
import { sidewaysThrow } from '.';
import { A_ID, B_ID, fallTime, range, readParams } from './physics';

const landing = (history: History, id: string) =>
  history.events.find((e) => e.type === 'landed' && e.bodyId === id)!;

describe('sideways-throw', () => {
  it('(a) stones thrown at different sideways speeds land together, after the drop time', () => {
    for (const [speedA, speedB] of [
      [4, 12],
      [0, 15],
      [7, 8],
    ] as const) {
      const p = { speedA, speedB };
      const { history } = simulate(sidewaysThrow, p);
      const tA = landing(history, A_ID).t;
      const tB = landing(history, B_ID).t;
      expect(tA).toBeCloseTo(tB, 9);
      expect(tA).toBeCloseTo(2, 3);
      expect(tA).toBeCloseTo(fallTime(readParams(p)), 6);
    }
  });

  it('(a) at every moment in the air both stones are at the same height', () => {
    const { history } = simulate(sidewaysThrow, { speedA: 4, speedB: 12 });
    for (const s of history.samples) {
      const a = findBody(s, A_ID)!;
      const b = findBody(s, B_ID)!;
      expect(a.pos.y).toBeCloseTo(b.pos.y, 9);
    }
  });

  it('(b) the sideways speed stays constant and A lands 10 m out at 5 m/s', () => {
    const { history } = simulate(sidewaysThrow, { speedA: 5, speedB: 0 });
    for (const s of history.samples) {
      const a = findBody(s, A_ID)!;
      if (a.pos.y > 0) expect(a.vel.x).toBe(5);
    }
    expect(landing(history, A_ID).pos!.x).toBeCloseTo(10, 2);
    // The dropped stone lands at the foot of the cliff.
    expect(landing(history, B_ID).pos!.x).toBe(0);
  });

  it('(c) twice the sideways speed lands exactly twice as far', () => {
    const p = { speedA: 5, speedB: 10 };
    const { history } = simulate(sidewaysThrow, p);
    const xA = landing(history, A_ID).pos!.x;
    const xB = landing(history, B_ID).pos!.x;
    expect(xB / xA).toBeCloseTo(2, 9);
    expect(xB).toBeCloseTo(range(readParams(p), 10), 6);
    expect(xB).toBeCloseTo(20, 2);
  });

  it('fits both landing points in the world bounds', () => {
    const p = { speedA: 15, speedB: 15 };
    const { history } = simulate(sidewaysThrow, p);
    expect(sidewaysThrow.worldBounds(p).maxX).toBeGreaterThan(landing(history, B_ID).pos!.x);
  });
});

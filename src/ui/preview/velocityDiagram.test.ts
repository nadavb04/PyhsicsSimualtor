import { expect, it } from 'vitest';
import { vectorFrom } from '@/templates/vector-arrows/physics';
import { hitTest, layout } from '@/templates/vector-arrows/velocity';

it('keeps the change vector intact and its tip clear at every preset angle', () => {
  for (let angle = -180; angle <= 180; angle += 45) {
    const before = vectorFrom(30, 0),
      after = vectorFrom(30, angle);
    const [a, b, d] = layout(before, after, 0, 0, 2, angle);
    expect(d.dx).toBeCloseTo(b.dx - a.dx);
    expect(d.dy).toBeCloseTo(b.dy - a.dy);
    expect(Math.hypot(d.x + d.dx - b.x - b.dx, d.y + d.dy - b.y - b.dy)).toBeGreaterThan(16);
    expect(hitTest([a, b, d], d.x + d.dx, d.y + d.dy, null)).toBe('Change');
  }
});
it('cycles shared origins and clears on empty space', () => {
  const lines = layout(vectorFrom(30, 0), vectorFrom(30, 90), 0, 0, 2, 90);
  expect(hitTest(lines, 0, 0, null)).toBe('Before');
  expect(hitTest(lines, 0, 0, 'Before')).toBe('After');
  expect(hitTest(lines, 200, 200, 'After')).toBeNull();
});

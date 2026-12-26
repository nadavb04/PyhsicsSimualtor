import type { Vec2 } from '@/engine/types';
import { drawLine, drawArrow, drawDot, drawRing, clear } from '@/render/primitives';
import { vectorArrows } from '@/templates/vector-arrows';
import { readParams, RUN_DURATION } from '@/templates/vector-arrows/physics';
import { velocityPair } from '@/templates/vector-arrows/render';
import type { AnySimTemplate } from '@/templates/types';

export const keys = ['Before', 'After', 'Change'] as const;
export type Key = (typeof keys)[number];
export const colors = { Before: '#53caff', After: '#ffac62', Change: '#c2a2ff' };
type Segment = { key: Key; x: number; y: number; dx: number; dy: number };

export function hitTest(lines: Segment[], x: number, y: number, previous: Key | null) {
  const hits = lines
    .map(({ key, x: a, y: b, dx, dy }) => {
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
      return { key, d: Math.hypot(x - a - t * dx, y - b - t * dy) };
    })
    .filter((h) => h.d <= 22)
    .sort((a, b) => a.d - b.d);
  if (!hits.length) return null;
  const near = hits.filter((h) => h.d <= hits[0]!.d + 6);
  return near[(near.findIndex((h) => h.key === previous) + 1) % near.length]!.key;
}

// Shift parallel shafts perpendicular to the first vector, retaining true lengths.
export function layout(
  before: Vec2,
  after: Vec2,
  x: number,
  y: number,
  scale: number,
  sweep: number,
): [Segment, Segment, Segment] {
  const len = Math.hypot(before.x, before.y);
  const nx = before.y / len,
    ny = before.x / len;
  const separation = Math.abs(nx * after.x - ny * after.y) * scale;
  const aligned = Math.max(0, 1 - separation / 32);
  const side = sweep > 0 ? -1 : 1;
  const line = (key: Key, a: Vec2, b: Vec2, shift: number): Segment => ({
    key,
    x: x + a.x * scale + nx * shift,
    y: y - a.y * scale + ny * shift,
    dx: (b.x - a.x) * scale,
    dy: (a.y - b.y) * scale,
  });
  const origin = { x: 0, y: 0 };
  const first = line('Before', origin, before, -side * 34 * aligned);
  const second = line('After', origin, after, 0);
  // Move the whole change vector outside the triangle so the two tips stay distinct.
  const delta = line('Change', before, after, side * 34 * aligned);
  const distance = Math.hypot(delta.dx, delta.dy);
  if (distance > 0) {
    const outward = (side * (1 - aligned) * 21) / distance;
    delta.x += delta.dy * outward;
    delta.y -= delta.dx * outward;
  }
  return [first, second, delta];
}

export function createDiagram() {
  let lines: Segment[] = [];
  let selected: Key | null = null;
  let improved = true;
  const template: AnySimTemplate = {
    ...vectorArrows,
    render(rc, frame) {
      if (!improved) return vectorArrows.render(rc, frame);
      const { ctx, width: w, height: h } = rc;
      const p = readParams(frame.params);
      const progress = frame.status === 'ready' ? 1 : Math.min(1, frame.state.t / RUN_DURATION);
      const { before, after } = velocityPair(p, frame.focusCue ?? '', progress);
      const radius = Math.max(p.beforeSpeed, p.afterSpeed);
      const horizontal = p.beforeAngle === p.afterAngle && p.beforeAngle % 180 === 0;
      const scale = horizontal ? (w - 88) / radius : Math.min(w - 96, h - 136) / (2 * radius);
      const x = horizontal ? (before.x > 0 ? 44 : w - 44) : w / 2,
        y = h / 2 + 6;
      const segments = layout(before, after, x, y, scale, p.afterAngle - p.beforeAngle);
      lines = segments;
      clear(ctx, w, h, '#0b172b');
      ctx.save();
      ctx.beginPath();
      for (let i = x % 24; i < w; i += 24) {
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
      }
      for (let j = y % 24; j < h; j += 24) {
        ctx.moveTo(0, j);
        ctx.lineTo(w, j);
      }
      ctx.strokeStyle = '#172941';
      ctx.lineWidth = 1;
      ctx.stroke();
      const [first, second, delta] = segments;
      const guide = (a: number, b: number, c: number, d: number) => {
        if (Math.hypot(c - a, d - b) > 1)
          drawLine(ctx, a, b, c, d, '#7892ac', { dash: [3, 4], lineWidth: 1 });
      };
      guide(first.x, first.y, x, y);
      guide(first.x + first.dx, first.y + first.dy, delta.x, delta.y);
      guide(second.x + second.dx, second.y + second.dy, delta.x + delta.dx, delta.y + delta.dy);
      ctx.textAlign = 'center';
      for (const [i, l] of lines.entries()) {
        const { key, x: a, y: b, dx, dy } = l;
        const color = colors[key],
          length = Math.hypot(dx, dy);
        const center = (w * (i + 0.5)) / 3;
        ctx.fillStyle = color;
        ctx.font = '600 12px system-ui';
        ctx.fillText(key, center, 20);
        ctx.font = 'bold 14px system-ui';
        ctx.fillText(Number((length / scale).toFixed(1)) + ' km/h', center, 39);
        if (selected === key) {
          drawLine(ctx, a, b, a + dx, b + dy, color, { lineWidth: 15, alpha: 0.22 });
          drawRing(ctx, a + dx, b + dy, 11, color);
        }
        drawLine(ctx, a, b, a + dx, b + dy, '#071124', { lineWidth: 7 });
        drawArrow(ctx, a, b, dx, dy, { color, lineWidth: 4 });
        drawDot(ctx, a, b, 3.5, color);
        if (length < 3) drawRing(ctx, a, b, 7, color);
      }
      ctx.restore();
    },
  };
  return {
    template,
    configure(active: boolean, key: Key | null) {
      improved = active;
      selected = key;
    },
    pick(x: number, y: number) {
      return hitTest(lines, x, y, selected);
    },
  };
}

import { drawArrow, drawLine, drawRing, type ArrowStyle } from './primitives';
import type { RenderContext } from '@/templates/types';

export const explanations = {
  velocity: [
    'Velocity points in the direction of motion. Longer arrows mean higher speed.',
    'המהירות מצביעה בכיוון התנועה. חץ ארוך יותר מציין מהירות גדולה יותר.',
  ],
  acceleration: [
    'Acceleration shows how velocity changes each second.',
    'התאוצה מראה כיצד המהירות משתנה בכל שנייה.',
  ],
  object: [
    'The center marks the current position of the moving object.',
    'המרכז מסמן את מיקומו הנוכחי של הגוף הנע.',
  ],
  graph: [
    'Time runs to the right. The height of each curve gives velocity at that instant.',
    'הזמן מתקדם ימינה. גובה העקומה מציין את המהירות באותו רגע.',
  ],
  Before: ['Starting velocity of the car.', 'מהירות המכונית בתחילת התנועה.'],
  After: ['Velocity of the car after the change.', 'מהירות המכונית אחרי השינוי.'],
  Change: [
    'The change in velocity goes from the original tip to the new tip when the tails coincide.',
    'כששני החצים יוצאים מאותה נקודה, השינוי במהירות מכוון מקצה החץ המקורי לקצה החץ החדש.',
  ],
  Thrust: ['The force applied by the drone’s motors.', 'הכוח שמפעילים מנועי הרחפן.'],
  Wind: [
    'The wind force starts at the tip of the thrust arrow for addition.',
    'כדי לחבר את הכוחות מציירים את כוח הרוח מקצה חץ הדחף.',
  ],
  Sum: ['The combined force of thrust and wind.', 'הכוח השקול של הדחף והרוח.'],
  Route: [
    'The solid path follows the chosen route. Add the lengths of its legs to find distance.',
    'הקו הרציף מסמן את המסלול שנבחר. סכום אורכי הקטעים הוא הדרך שעברנו.',
  ],
  Alternate: [
    'The other two sides show the alternative route or the return trip.',
    'שתי הצלעות האחרות מציגות את המסלול החלופי או את דרך החזרה.',
  ],
  Shift: [
    'Displacement points from the starting point to the final position.',
    'ההעתק מצביע מנקודת ההתחלה אל נקודת הסיום.',
  ],
  Push: [
    'The full force, including both its size and direction.',
    'הכוח המלא, כולל גודלו וכיוונו.',
  ],
  Horizontal: ['The part of the force along the x-axis.', 'רכיב הכוח לאורך ציר x.'],
  Vertical: ['The part of the force along the y-axis.', 'רכיב הכוח לאורך ציר y.'],
  Paddle: ['The kayak’s velocity relative to the water.', 'מהירות הקיאק ביחס למים.'],
  Current: ['The water’s velocity relative to the bank.', 'מהירות המים ביחס לגדה.'],
  Kayak: [
    'The arrow shows velocity relative to the bank. The dot tracks the kayak.',
    'החץ מראה את המהירות ביחס לגדה. הנקודה מסמנת את מיקום הקיאק.',
  ],
  Reference: [
    'The comparison run uses the reference settings.',
    'הריצה להשוואה משתמשת בערכי הייחוס.',
  ],
  A: ['Force exerted by team A on the knot.', 'הכוח שקבוצה A מפעילה על הקשר.'],
  B: ['Force exerted by team B on the knot.', 'הכוח שקבוצה B מפעילה על הקשר.'],
  C: ['Force exerted by team C on the knot.', 'הכוח שקבוצה C מפעילה על הקשר.'],
  Net: [
    'The vector sum of all the pulls on the knot.',
    'הסכום הווקטורי של כל כוחות המשיכה הפועלים על הקשר.',
  ],
} as const;
export type Item = keyof typeof explanations;
type Target = {
  key: Item;
  color: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  kind: 'arrow' | 'point' | 'path' | 'graph';
};

export class Diagram {
  private targets: Target[] = [];
  private listeners = new Set<() => void>();
  private items: Pick<Target, 'key' | 'color'>[] = [];
  private selected: Item | null = null;
  highlight(key: Item | null) {
    this.selected = key;
  }
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  snapshot = () => this.items;
  begin() {
    this.targets.length = 0;
  }
  point(x: number, y: number, color: string, key: Item = 'object') {
    this.targets.push({ key, color, x, y, dx: 0, dy: 0, kind: 'point' });
  }
  graph(r: { x: number; y: number; w: number; h: number }, color: string) {
    this.targets.push({ key: 'graph', color, x: r.x, y: r.y, dx: r.w, dy: r.h, kind: 'graph' });
  }
  path(key: Item, color: string, x: number, y: number, dx: number, dy: number) {
    this.targets.push({ key, color, x, y, dx, dy, kind: 'path' });
  }
  arrow(
    key: Item,
    color: string,
    x: number,
    y: number,
    dx: number,
    dy: number,
    rc: RenderContext,
    fixed = false,
  ) {
    const len = Math.hypot(dx, dy);
    const nx = len ? -dy / len : 0,
      ny = len ? dx / len : 1;
    let offset = 0;
    // Test a few parallel lanes in CSS pixels. Only compare the handful of vectors in this frame.
    if (!fixed)
      for (const d of key === 'Sum' || key === 'Horizontal'
        ? [0, -20, 20, -40, 40]
        : [0, 20, -20, 40, -40]) {
        const a = x + nx * d,
          b = y + ny * d;
        if (
          d &&
          (Math.min(a, a + dx) < 6 ||
            Math.max(a, a + dx) > rc.width - 6 ||
            Math.min(b, b + dy) < 6 ||
            Math.max(b, b + dy) > rc.height - 6)
        )
          continue;
        const blocked = this.targets.some((t) => {
          if (t.kind !== 'arrow') return false;
          const u = t.x - a,
            v = t.y - b;
          if (Math.hypot(u + t.dx - dx, v + t.dy - dy) < 13) return true;
          if (!len) return Math.hypot(u, v) < 12;
          const start = (u * dx + v * dy) / len,
            end = start + (t.dx * dx + t.dy * dy) / len;
          return (
            Math.abs(nx * u + ny * v) < 13 &&
            Math.abs(nx * t.dx + ny * t.dy) < 14 &&
            Math.min(len, Math.max(start, end)) - Math.max(0, Math.min(start, end)) > 3
          );
        });
        if (!blocked) {
          offset = d;
          break;
        }
      }
    const inset = (v: number, span: number, size: number) =>
      Math.min(size - 9 - Math.max(0, span), Math.max(9 - Math.min(0, span), v));
    const a = fixed ? x : inset(x + nx * offset, dx, rc.width),
      b = fixed ? y : inset(y + ny * offset, dy, rc.height);
    if (a !== x || b !== y)
      for (const k of [0, 1])
        drawLine(rc.ctx, x + k * dx, y + k * dy, a + k * dx, b + k * dy, rc.theme.text, {
          dash: [3, 4],
          alpha: 0.65,
          lineWidth: 1,
        });
    this.targets.push({ key, color, x: a, y: b, dx, dy, kind: 'arrow' });
    return { x: a, y: b };
  }
  finish(ctx: CanvasRenderingContext2D) {
    let count = 0,
      changed = false;
    for (const [i, t] of this.targets.entries()) {
      const { key, x, y, dx, dy, color, kind } = t;
      if (this.selected === key) {
        if (kind === 'graph') {
          ctx.save();
          ctx.strokeStyle = color;
          ctx.strokeRect(x, y, dx, dy);
          ctx.restore();
        } else {
          if (kind !== 'point')
            drawLine(ctx, x, y, x + dx, y + dy, color, { alpha: 0.25, lineWidth: 14 });
          drawRing(ctx, x + dx, y + dy, 12, color);
        }
      }
      if (this.targets.findIndex((o) => o.key === key) !== i) continue;
      if (this.items[count]?.key !== key || this.items[count]?.color !== color) changed = true;
      count++;
    }
    if (changed || this.items.length !== count) {
      this.items = this.targets
        .filter((t, i) => this.targets.findIndex((o) => o.key === t.key) === i)
        .map(({ key, color }) => ({ key, color }));
      for (const fn of this.listeners) fn();
    }
  }
  pick(a: number, b: number) {
    const hits = new Map<Item, number>();
    for (const { key, x, y, dx, dy, kind } of this.targets) {
      const f = Math.max(0, Math.min(1, ((a - x) * dx + (b - y) * dy) / (dx * dx + dy * dy || 1)));
      const d =
        kind === 'graph'
          ? Math.hypot(Math.max(x - a, a - x - dx, 0), Math.max(y - b, b - y - dy, 0))
          : Math.hypot(a - x - f * dx, b - y - f * dy);
      if (d <= 22) hits.set(key, Math.min(hits.get(key) ?? Infinity, d));
    }
    const best = Math.min(...hits.values());
    const near = [...hits].filter(([, d]) => d <= best + 6).sort((a, b) => a[1] - b[1]);
    return near[(near.findIndex(([k]) => k === this.selected) + 1) % near.length]?.[0] ?? null;
  }
}
export function vector(
  rc: RenderContext,
  x: number,
  y: number,
  dx: number,
  dy: number,
  style: ArrowStyle,
  key: Item = style.color === rc.theme.acceleration ? 'acceleration' : 'velocity',
) {
  if (!rc.diagram) {
    drawArrow(rc.ctx, x, y, dx, dy, style);
    return;
  }
  const p = rc.diagram.arrow(key, style.color, x, y, dx, dy, rc);
  drawLine(rc.ctx, p.x, p.y, p.x + dx, p.y + dy, '#071124', {
    lineWidth: (style.lineWidth ?? 3) + 3,
    alpha: 0.8,
  });
  drawArrow(rc.ctx, p.x, p.y, dx, dy, style);
  if (Math.hypot(dx, dy) < (style.minLength ?? 3)) drawRing(rc.ctx, p.x, p.y, 6, style.color);
}

import { vector } from '@/render/diagram';
import { findBody, resampleEvery, sampleAt } from '@/engine/recorder';
import type { BodySample } from '@/engine/types';
import {
  clear,
  drawDot,
  drawHorizontalRuler,
  drawLabel,
  drawLine,
  drawVerticalRuler,
} from '@/render/primitives';
import type { FrameData, RenderContext } from '../types';
import { drawClock, drawLabelRow, drawStrobeTrail, eventBy } from '../shared';
import { A_ID, B_ID, readParams, type SidewaysThrowState } from './physics';

export const CUES = ['same_height', 'show_components', 'show_range'] as const;

export const CLIFF_WIDTH = 4;
const STROBE_INTERVAL = 0.25;
const STONE_RADIUS = 6;

export function renderSidewaysThrow(rc: RenderContext, frame: FrameData<SidewaysThrowState>): void {
  const { ctx, camera: cam, theme, width, height } = rc;
  const { params, history, overlays, focusCue, state } = frame;
  const q = readParams(params);
  const t = state.t;
  const color: Record<string, string> = { [A_ID]: theme.bodyA, [B_ID]: theme.bodyB };
  const toScreen = (b: BodySample) => cam.toScreen(b.pos);

  clear(ctx, width, height, theme.background);
  const groundY = cam.toY(0);
  ctx.fillStyle = theme.ground;
  ctx.fillRect(0, groundY, width, height - groundY);
  const cliffX = cam.toX(0);
  const topY = cam.toY(q.cliffHeight);
  ctx.fillStyle = theme.structure;
  ctx.fillRect(0, topY, cliffX, groundY - topY);
  drawVerticalRuler(ctx, cam, 0, q.cliffHeight, theme.text);
  drawHorizontalRuler(ctx, cam, 0, cam.visible.maxX - 1, groundY + 2, theme.text);

  if (overlays.showStrobeDots) {
    for (const id of [A_ID, B_ID]) {
      drawStrobeTrail(ctx, history, STROBE_INTERVAL, t, id, toScreen, color[id]!, 0.45, 3);
    }
  }

  // Equal-time rungs: at every strobe instant both stones are at the same height.
  if (focusCue === 'same_height') {
    for (const snap of resampleEvery(history, STROBE_INTERVAL, t)) {
      const a = findBody(snap, A_ID);
      const b = findBody(snap, B_ID);
      if (!a || !b || a.pos.y <= 0 || b.pos.y <= 0) continue;
      const pa = toScreen(a);
      const pb = toScreen(b);
      drawLine(ctx, cliffX, pa.y, Math.max(pa.x, pb.x), pb.y, theme.reference, {
        dash: [3, 4],
        alpha: 0.7,
      });
    }
  }

  const snap = sampleAt(history, t);
  const stones = [findBody(snap, A_ID), findBody(snap, B_ID)].filter((b): b is BodySample => !!b);

  // "Wall shadows": each stone's height projected onto the cliff face. They move as one.
  for (const s of stones) {
    if (s.pos.y <= 0) continue;
    drawDot(ctx, cliffX - (s.id === A_ID ? 7 : 3), cam.toY(s.pos.y), 3, color[s.id]!, 0.8);
  }

  // Landing distances, measured from the foot of the cliff.
  const showRange = focusCue === 'show_range' || focusCue === 'show_components';
  if (showRange) {
    stones.forEach((s, i) => {
      const landed = eventBy(history.events, 'landed', t, s.id);
      if (!landed?.pos) return;
      const x = cam.toX(landed.pos.x);
      const y = groundY - 14 - i * 22;
      drawLine(ctx, cliffX, y, x, y, color[s.id]!, { lineWidth: 2 });
      drawLine(ctx, x, groundY, x, y - 4, color[s.id]!, { dash: [2, 2] });
      drawLabel(ctx, `${s.id}: ${landed.pos.x.toFixed(1)} m`, (cliffX + x) / 2, y, color[s.id]!, {
        align: 'center',
      });
    });
  }

  const vMax = Math.hypot(Math.max(q.speedA, q.speedB), Math.sqrt(2 * q.gravity * q.cliffHeight));
  const velScale = (0.25 * cam.height) / Math.max(vMax, 5);
  for (const s of stones) {
    const p = toScreen(s);
    const y = s.pos.y <= 0 ? p.y - STONE_RADIUS : p.y;
    const flying = s.pos.y > 0;
    if (flying && focusCue === 'show_components') {
      vector(rc, p.x, y, s.vel.x * velScale, 0, {
        color: theme.velocity,
        lineWidth: 2,
        minLength: 4,
      });
      vector(rc, p.x, y, 0, -s.vel.y * velScale, { color: theme.velocity, lineWidth: 2 });
      drawLabel(
        ctx,
        `vx ${s.vel.x.toFixed(1)}`,
        p.x + s.vel.x * velScale + 8,
        y - 12,
        theme.velocity,
      );
      drawLabel(
        ctx,
        `vy ${Math.abs(s.vel.y).toFixed(1)}`,
        p.x + 8,
        y - s.vel.y * velScale,
        theme.velocity,
      );
    } else if (flying && overlays.showVelocityVector) {
      vector(rc, p.x, y, s.vel.x * velScale, -s.vel.y * velScale, {
        color: theme.velocity,
        minLength: 4,
      });
    }
    rc.diagram?.point(p.x, y, color[s.id]!);
    drawDot(
      ctx,
      p.x,
      y,
      s.id === B_ID && Math.abs(q.speedA - q.speedB) * t * cam.scale < STONE_RADIUS
        ? STONE_RADIUS - 2
        : STONE_RADIUS,
      color[s.id]!,
    );
  }

  drawClock(ctx, t, theme);
  const describe = (id: string, speed: number) =>
    speed === 0 ? `${id}: dropped` : `${id}: ${speed.toFixed(0)} m/s →`;
  drawLabelRow(
    ctx,
    [
      [describe(A_ID, q.speedA), theme.bodyA],
      [describe(B_ID, q.speedB), theme.bodyB],
    ],
    10,
    40,
  );
}

import { vector } from '@/render/diagram';
import { findBody, sampleAt } from '@/engine/recorder';
import type { History, Vec2 } from '@/engine/types';
import type { Camera } from '@/render/camera';
import { clear, drawDot, drawLabel, drawLine, drawRing } from '@/render/primitives';
import type { FrameData, RenderContext } from '../types';
import { drawLabelRow, eventBy } from '../shared';
import {
  BALL_ID,
  EARTH_CIRCUMFERENCE,
  EARTH_RADIUS,
  TIME_WARP,
  gravityAt,
  readParams,
  type NewtonsCannonState,
} from './physics';

export const CUES = ['show_lap_distance', 'show_fall_line', 'show_orbit_shape'] as const;

const BALL_RADIUS = 5;

const km = (m: number) => Math.round(m / 1000).toLocaleString('en-US');

function strokePath(ctx: CanvasRenderingContext2D, cam: Camera, pts: readonly Vec2[]): void {
  ctx.beginPath();
  pts.forEach((p, i) =>
    i ? ctx.lineTo(cam.toX(p.x), cam.toY(p.y)) : ctx.moveTo(cam.toX(p.x), cam.toY(p.y)),
  );
  ctx.stroke();
}

function pathUntil(history: History, t: number): Vec2[] {
  const out: Vec2[] = [];
  for (const s of history.samples) {
    if (s.t > t + 1e-9) break;
    const b = findBody(s, BALL_ID);
    if (b) out.push(b.pos);
  }
  const now = findBody(sampleAt(history, t), BALL_ID);
  if (now) out.push(now.pos);
  return out;
}

export function renderNewtonsCannon(rc: RenderContext, frame: FrameData<NewtonsCannonState>): void {
  const { ctx, camera: cam, theme, width, height } = rc;
  const { params, history, overlays, focusCue, ghost, state } = frame;
  const q = readParams(params);
  const t = state.t;
  const cx = cam.toX(0);
  const cy = cam.toY(0);
  const earthPx = EARTH_RADIUS * cam.scale;

  clear(ctx, width, height, theme.background);

  // Earth.
  ctx.save();
  ctx.fillStyle = theme.ground;
  ctx.beginPath();
  ctx.arc(cx, cy, earthPx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawRing(ctx, cx, cy, earthPx, theme.structure, 2);
  drawDot(ctx, cx, cy, 2.5, theme.text, 0.6);

  // Mountain and cannon at the top (exaggerated so it's visible at this scale).
  const peakY = cam.toY(EARTH_RADIUS + q.mountainHeight);
  const peakH = Math.max(8, q.mountainHeight * cam.scale);
  ctx.save();
  ctx.fillStyle = theme.structure;
  ctx.beginPath();
  ctx.moveTo(cx - 8, peakY + peakH);
  ctx.lineTo(cx, peakY);
  ctx.lineTo(cx + 8, peakY + peakH);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Lap progress: the ground the ball has flown over, drawn on Earth's surface.
  if (focusCue === 'show_lap_distance' && state.swept > 0) {
    ctx.save();
    ctx.strokeStyle = theme.marker;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(cx, cy, earthPx - 3, -Math.PI / 2, -Math.PI / 2 + state.swept);
    ctx.stroke();
    ctx.restore();
  }

  // Ghost run: the whole comparison path so far, with its ball and label.
  if (ghost && overlays.showGhostComparison) {
    ctx.save();
    ctx.strokeStyle = theme.ghost;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    strokePath(ctx, cam, pathUntil(ghost.history, t));
    ctx.restore();
    const ghostEnd = ghost.history.samples.at(-1)?.t ?? 0;
    const g = findBody(sampleAt(ghost.history, t), BALL_ID);
    if (g && t < ghostEnd) {
      const gp = cam.toScreen(g.pos);
      drawDot(ctx, gp.x, gp.y, BALL_RADIUS - 1, theme.ghost, 0.7);
    }
    // Label the ghost path at its leftmost point once the ghost has been there.
    const left = pathUntil(ghost.history, t).reduce<Vec2 | undefined>(
      (best, p) => (!best || p.x < best.x ? p : best),
      undefined,
    );
    if (left && left.x < 0) {
      drawLabel(ctx, ghost.label, cam.toX(left.x) + 10, cam.toY(left.y), theme.ghost);
    }
  }

  // Live trail.
  ctx.save();
  ctx.strokeStyle = theme.body;
  ctx.lineWidth = 2.5;
  strokePath(ctx, cam, pathUntil(history, t));
  ctx.restore();

  const ball = findBody(sampleAt(history, t), BALL_ID);
  if (!ball) return;
  const bp = cam.toScreen(ball.pos);
  const r = Math.hypot(ball.pos.x, ball.pos.y);
  const flying = !state.landed;

  // Highest point of a stretched orbit, once the ball has passed it.
  const apogee = eventBy(history.events, 'apogee', t);
  if (focusCue === 'show_orbit_shape' && apogee?.pos) {
    const ap = cam.toScreen(apogee.pos);
    drawRing(ctx, ap.x, ap.y, 8, theme.marker, 2);
    drawLabel(
      ctx,
      `highest: ${km(Number(apogee.data?.altitude ?? 0))} km up`,
      ap.x,
      ap.y - 24,
      theme.marker,
      {
        align: 'center',
      },
    );
  }

  // The straight line it would follow with no gravity, and the pull toward Earth's centre.
  const speed = Math.hypot(ball.vel.x, ball.vel.y);
  if (flying && focusCue === 'show_fall_line' && speed > 0) {
    const reach = 1.3 * EARTH_RADIUS;
    const end = {
      x: ball.pos.x + (ball.vel.x / speed) * reach,
      y: ball.pos.y + (ball.vel.y / speed) * reach,
    };
    drawLine(ctx, bp.x, bp.y, cam.toX(end.x), cam.toY(end.y), theme.reference, {
      dash: [5, 4],
      lineWidth: 2,
    });
    drawLabel(
      ctx,
      'no-gravity path',
      (bp.x + cam.toX(end.x)) / 2 + 12,
      (bp.y + cam.toY(end.y)) / 2,
      theme.reference,
    );
  }

  if (flying && overlays.showVelocityVector && speed > 0) {
    const len = (45 * speed) / 8000;
    vector(rc, bp.x, bp.y, (ball.vel.x / speed) * len, -(ball.vel.y / speed) * len, {
      color: theme.velocity,
      minLength: 4,
    });
  }
  if (flying && overlays.showAccelerationVector) {
    const g = gravityAt(r);
    const len = (30 * g) / 9.8;
    vector(rc, bp.x, bp.y, (-ball.pos.x / r) * len, (ball.pos.y / r) * len, {
      color: theme.acceleration,
    });
    if (focusCue === 'show_fall_line') {
      drawLabel(
        ctx,
        `a ${g.toFixed(1)} m/s² → centre`,
        bp.x - (ball.pos.x / r) * (len + 50),
        bp.y + (ball.pos.y / r) * (len + 14),
        theme.acceleration,
        { align: 'center' },
      );
    }
  }
  rc.diagram?.point(bp.x, bp.y, theme.body);
  drawDot(ctx, bp.x, bp.y, BALL_RADIUS, theme.body);

  // Readouts: physical time (sped up), speed, and the lap counter.
  const minutes = state.simT / 60;
  drawLabel(ctx, `t = ${minutes.toFixed(0)} min (×${TIME_WARP} speed)`, 10, 16, theme.text);
  const row: [string, string][] = [[`speed ${(speed / 1000).toFixed(1)} km/s`, theme.body]];
  if (focusCue === 'show_lap_distance') {
    row.push([
      `over ground ${km(EARTH_RADIUS * state.swept)} / ${km(EARTH_CIRCUMFERENCE)} km`,
      theme.marker,
    ]);
  }
  drawLabelRow(ctx, row, 10, 40);
  if (state.landed) {
    drawLabel(ctx, 'landed', bp.x, bp.y - 16, theme.text, { align: 'center' });
  } else if (state.lapped) {
    drawLabel(ctx, 'back at the cannon!', bp.x, bp.y + 46, theme.marker, { align: 'center' });
  }
}

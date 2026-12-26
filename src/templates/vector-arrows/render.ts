import { vector, type Item } from '@/render/diagram';
import { renderVelocity } from './velocity';
import type { BaseSimState, Bounds, Params, Vec2 } from '@/engine/types';
import { clear, drawDot, drawLine, drawLabel } from '@/render/primitives';
import { drawLabelRow } from '../shared';
import type { FrameData, RenderContext } from '../types';
import {
  velocityPair,
  addVectors,
  readParams,
  REFERENCE_CURRENT,
  RIVER_WIDTH,
  riverCrossing,
  ropePulls,
  RUN_DURATION,
  vectorFrom,
  vectorMagnitude,
  type VectorArrowsParams,
} from './physics';

export const CUES = [
  'sum_length',
  'cancel_pair',
  'route_displacement',
  'closed_loop',
  'horizontal_component',
  'vertical_component',
  'crossing_time',
  'wake_angle',
  'speed_change',
  'turn_change',
  'rope_balance',
  'rope_removal',
] as const;

const ORIGIN: Vec2 = { x: 0, y: 0 };
const INITIAL_TEAM_C_PULL = 10;

export function vectorArrowsBounds(params: Params): Bounds {
  const p = readParams(params);
  switch (p.scene) {
    case 1:
      return { minX: -16, maxX: 27, minY: -10, maxY: 20 };
    case 2:
    case 3:
      return { minX: -5, maxX: 15, minY: -5, maxY: 16 };
    case 4: {
      const drift = riverCrossing(p.crossingSpeed, Math.max(REFERENCE_CURRENT, p.currentSpeed))
        .landing.x;
      return { minX: -4, maxX: Math.max(16, drift + 4), minY: -5, maxY: RIVER_WIDTH + 7 };
    }
    case 5:
      return { minX: -65, maxX: 65, minY: -65, maxY: 75 };
    default: {
      const before = ropePulls(p, INITIAL_TEAM_C_PULL);
      const after = ropePulls(p, p.teamCPull);
      // Include both endpoints so the diagram stays the same size as Team C releases the rope.
      const radius =
        Math.max(
          14,
          p.teamAPull,
          p.teamBPull,
          p.teamCPull,
          vectorMagnitude(before.net),
          vectorMagnitude(after.net),
        ) + 4;
      return { minX: -radius, maxX: radius, minY: -radius, maxY: radius + 8 };
    }
  }
}

function arrow(
  rc: RenderContext,
  key: Item,
  start: Vec2,
  v: Vec2,
  color: string,
  lineWidth = 3,
): void {
  const { x, y } = rc.camera.toScreen(start);
  vector(rc, x, y, v.x * rc.camera.scale, -v.y * rc.camera.scale, { color, lineWidth }, key);
}

function segment(
  rc: RenderContext,
  key: Item,
  start: Vec2,
  end: Vec2,
  color: string,
  options?: Parameters<typeof drawLine>[6],
): void {
  const a = rc.camera.toScreen(start);
  const b = rc.camera.toScreen(end);
  rc.diagram?.path(key, color, a.x, a.y, b.x - a.x, b.y - a.y);
  drawLine(rc.ctx, a.x, a.y, b.x, b.y, color, options);
}

function marker(rc: RenderContext, point: Vec2, color: string, radius = 5, key?: Item): void {
  const { x, y } = rc.camera.toScreen(point);
  if (key) rc.diagram?.point(x, y, color, key);
  drawDot(rc.ctx, x, y, radius, color);
}

function number(value: number): string {
  return (Math.abs(value) < 0.05 ? 0 : value).toFixed(1);
}

function drawDrone(rc: RenderContext, p: VectorArrowsParams, cue: string, progress: number) {
  const { ctx, theme } = rc;
  const startAngle = cue === 'cancel_pair' ? 90 : p.angleA;
  const angle = startAngle + (p.angleB - startAngle) * progress;
  const a = vectorFrom(p.magnitudeA, p.angleA);
  const b = vectorFrom(p.magnitudeB, angle);
  const sum = addVectors(a, b);

  if (progress > 0 && cue === 'sum_length') {
    const aligned = vectorFrom(p.magnitudeA + p.magnitudeB, p.angleA);
    segment(rc, 'Reference', ORIGIN, aligned, theme.ghost, { dash: [5, 5] });
    drawLabel(ctx, `Aligned: ${number(vectorMagnitude(aligned))} N`, 12, 66, theme.ghost);
  }
  marker(rc, ORIGIN, theme.body);
  arrow(rc, 'Thrust', ORIGIN, a, theme.bodyA, 5);
  arrow(rc, 'Wind', a, b, theme.acceleration);
  drawLabelRow(
    ctx,
    [
      ['Pilot thrust', theme.bodyA],
      ['Wind push', theme.acceleration],
    ],
    12,
    18,
  );
  if (progress > 0) {
    arrow(rc, 'Sum', ORIGIN, sum, theme.reference);
    drawLabel(ctx, `Combined push: ${number(vectorMagnitude(sum))} N`, 12, 42, theme.reference);
  }
}

function drawTrail(rc: RenderContext, p: VectorArrowsParams, cue: string, progress: number) {
  const { ctx, camera, theme } = rc;
  const east = { x: p.eastLength, y: 0 };
  const north = { x: 0, y: p.northLength };
  const pavilion = addVectors(east, north);
  const [first, other] = p.routeOrder === 0 ? [east, north] : [north, east];
  const closed = cue === 'closed_loop';

  segment(rc, 'Route', ORIGIN, first, theme.bodyA, { lineWidth: 3 });
  segment(rc, 'Route', first, pavilion, theme.bodyA, { lineWidth: 3 });
  if (closed || progress > 0) {
    const options = closed ? { lineWidth: 3 } : { dash: [5, 5], lineWidth: 2 };
    segment(rc, 'Alternate', ORIGIN, other, theme.ghost, options);
    segment(rc, 'Alternate', other, pavilion, theme.ghost, options);
  }

  marker(rc, pavilion, theme.marker);
  drawLabel(ctx, 'Pavilion', camera.toX(pavilion.x), camera.toY(pavilion.y) - 16, theme.text, {
    align: 'center',
  });
  drawLabel(ctx, 'Bench', camera.toX(0), camera.toY(0) + 17, theme.text, { align: 'center' });

  const route = closed ? [ORIGIN, first, pavilion, other, ORIGIN] : [ORIGIN, first, pavilion];
  const distance = (p.eastLength + p.northLength) * (closed ? 2 : 1);
  let remaining = distance * Math.min(progress * 1.25, 1);
  for (let i = 1; i < route.length; i++) {
    const start = route[i - 1]!;
    const end = route[i]!;
    const leg = { x: end.x - start.x, y: end.y - start.y };
    const length = vectorMagnitude(leg);
    if (remaining <= length || i === route.length - 1) {
      const fraction = Math.min(remaining / length, 1);
      marker(
        rc,
        addVectors(start, { x: fraction * leg.x, y: fraction * leg.y }),
        theme.body,
        5,
        'object',
      );
      break;
    }
    remaining -= length;
  }

  if (progress > 0) {
    drawLabelRow(
      ctx,
      [
        ['Chosen route', theme.bodyA],
        [closed ? 'Return to bench' : 'Reversed order', theme.ghost],
      ],
      12,
      18,
    );
  }
  if (progress >= 0.8) {
    const displacement = closed ? ORIGIN : pavilion;
    arrow(rc, 'Shift', ORIGIN, displacement, theme.reference, 4);
    drawLabel(
      ctx,
      `Displacement: ${number(vectorMagnitude(displacement))} blocks`,
      12,
      42,
      theme.reference,
    );
  }
}

function drawComponents(rc: RenderContext, p: VectorArrowsParams, cue: string, progress: number) {
  const { ctx, theme } = rc;
  const startAngle = cue === 'horizontal_component' ? 0 : p.tiltAngle;
  const v = vectorFrom(p.fixedLength, startAngle + (p.tiltAngle - startAngle) * progress);
  arrow(rc, 'Push', ORIGIN, v, theme.reference);
  drawLabel(ctx, `Full push: ${number(p.fixedLength)} N`, 12, 18, theme.reference);

  if (progress > 0) {
    const foot = { x: v.x, y: 0 };
    arrow(rc, 'Horizontal', ORIGIN, foot, theme.bodyA);
    arrow(rc, 'Vertical', foot, { x: 0, y: v.y }, theme.acceleration);
    drawLabelRow(
      ctx,
      [
        [`Horizontal: ${number(v.x)} N`, theme.bodyA],
        [`Vertical: ${number(v.y)} N`, theme.acceleration],
      ],
      12,
      42,
    );
  }
}

function drawKayak(rc: RenderContext, p: VectorArrowsParams, cue: string, progress: number) {
  const { ctx, camera, theme, width } = rc;
  const crossing = riverCrossing(p.crossingSpeed, p.currentSpeed);
  const reference = riverCrossing(p.crossingSpeed, REFERENCE_CURRENT);
  const elapsed = Math.min(progress * 1.25, 1);
  const paddling = { x: 0, y: p.crossingSpeed };
  const current = { x: p.currentSpeed, y: 0 };
  for (const bank of [0, RIVER_WIDTH]) {
    const y = camera.toY(bank);
    drawLine(ctx, 10, y, width - 10, y, theme.structure, { lineWidth: 3 });
  }

  if (progress > 0) {
    const compare = { x: reference.landing.x * elapsed, y: reference.landing.y * elapsed };
    const kayak = { x: crossing.landing.x * elapsed, y: crossing.landing.y * elapsed };
    segment(rc, 'Reference', ORIGIN, compare, theme.ghost, { dash: [5, 5], lineWidth: 2 });
    segment(rc, 'Kayak', ORIGIN, kayak, theme.reference, { lineWidth: 3 });
    marker(rc, compare, theme.ghost, 4);
    marker(rc, kayak, theme.reference);
    arrow(rc, 'Kayak', ORIGIN, addVectors(paddling, current), theme.reference, 2);
    drawLabelRow(
      ctx,
      [
        [`Reference: ${REFERENCE_CURRENT} m/s`, theme.ghost],
        [`Current: ${p.currentSpeed} m/s`, theme.reference],
      ],
      12,
      18,
    );
    if (cue === 'crossing_time') {
      drawLabel(ctx, `Both crossings: ${number(crossing.time)} s`, 12, 42, theme.text);
    } else {
      drawLabel(ctx, `Selected drift: ${number(crossing.landing.x)} m`, 12, 42, theme.reference);
    }
  } else {
    marker(rc, ORIGIN, theme.body);
    drawLabelRow(
      ctx,
      [
        ['Paddling north', theme.bodyA],
        ['Current east', theme.acceleration],
      ],
      12,
      18,
    );
  }
  arrow(rc, 'Paddle', ORIGIN, paddling, theme.bodyA);
  arrow(rc, 'Current', ORIGIN, current, theme.acceleration);
}

function drawVelocity(rc: RenderContext, p: VectorArrowsParams, cue: string, progress: number) {
  const { ctx, theme } = rc;
  const { before, after } = velocityPair(p, cue, progress);
  arrow(rc, 'Before', ORIGIN, before, theme.bodyA, 6);
  arrow(rc, 'After', ORIGIN, after, theme.acceleration);
  drawLabelRow(
    ctx,
    [
      ['Before', theme.bodyA],
      ['After', theme.acceleration],
    ],
    12,
    18,
  );

  if (progress > 0) {
    const change = addVectors(after, { x: -before.x, y: -before.y });
    arrow(rc, 'Change', before, change, theme.reference);
    drawLabel(ctx, 'Change in velocity (after − before)', 12, 42, theme.reference);
  }
}

function drawRope(rc: RenderContext, p: VectorArrowsParams, cue: string, progress: number) {
  const { ctx, theme } = rc;
  const cPull =
    cue === 'rope_removal'
      ? INITIAL_TEAM_C_PULL + (p.teamCPull - INITIAL_TEAM_C_PULL) * Math.min(progress * 2, 1)
      : p.teamCPull;
  const { a, b, c, net } = ropePulls(p, cPull);
  marker(rc, ORIGIN, theme.body, 8);
  arrow(rc, 'A', ORIGIN, a, theme.bodyA);
  arrow(rc, 'B', ORIGIN, b, theme.acceleration);
  if (cPull > 0) arrow(rc, 'C', ORIGIN, c, theme.velocity);
  drawLabelRow(
    ctx,
    [
      [`A: ${p.teamAPull} N`, theme.bodyA],
      [`B: ${p.teamBPull} N`, theme.acceleration],
      [`C: ${number(cPull)} N`, theme.velocity],
    ],
    12,
    18,
  );
  if (progress > 0) {
    arrow(rc, 'Net', ORIGIN, net, theme.reference, 4);
    drawLabel(ctx, `Net pull: ${number(vectorMagnitude(net))} N`, 12, 42, theme.reference);
  }
}

export function renderVectorArrows(rc: RenderContext, frame: FrameData<BaseSimState>): void {
  const { ctx, theme, width, height } = rc;
  const p = readParams(frame.params);
  if (p.scene === 5 && rc.diagram) {
    renderVelocity(rc, frame);
    return;
  }
  const cue = frame.focusCue ?? '';
  const progress =
    frame.status === 'ready' && frame.previewResult ? 1 : Math.min(frame.state.t / RUN_DURATION, 1);

  clear(ctx, width, height, theme.background);
  for (let x = 20; x < width; x += 30) {
    drawLine(ctx, x, 0, x, height, theme.grid, { alpha: 0.55 });
  }
  for (let y = 20; y < height; y += 30) {
    drawLine(ctx, 0, y, width, y, theme.grid, { alpha: 0.55 });
  }

  switch (p.scene) {
    case 1:
      drawDrone(rc, p, cue, progress);
      break;
    case 2:
      drawTrail(rc, p, cue, progress);
      break;
    case 3:
      drawComponents(rc, p, cue, progress);
      break;
    case 4:
      drawKayak(rc, p, cue, progress);
      break;
    case 5:
      drawVelocity(rc, p, cue, progress);
      break;
    default:
      drawRope(rc, p, cue, progress);
  }
}

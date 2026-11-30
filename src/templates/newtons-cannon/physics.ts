/**
 * Newton's cannon: a ball fired horizontally from a mountain top above the air, on a
 * round Earth with inverse-square gravity. Earth's centre is the origin; the cannon sits
 * at the top (0, R + h) and fires toward +x, so the ball travels clockwise.
 *
 * Time warp: `t` is playback seconds (what the runner, the clock and the content limits
 * see). Each playback second integrates TIME_WARP physical seconds, so a ~90 min lap
 * plays in a few seconds. The renderer shows physical minutes and says it is sped up.
 */
import type { BaseSimState, Params, PhysicsModel, SimEvent, Vec2 } from '@/engine/types';
import { num } from '../shared';

export const BALL_ID = 'ball';
/** Earth's circumference is 40,000 km. */
export const EARTH_CIRCUMFERENCE = 4.0e7;
export const EARTH_RADIUS = EARTH_CIRCUMFERENCE / (2 * Math.PI);
export const SURFACE_GRAVITY = 9.8;
export const GM = SURFACE_GRAVITY * EARTH_RADIUS ** 2;
/** Mountain height: 100 km puts the cannon above the air (and makes the picture readable). */
export const DEFAULT_MOUNTAIN_HEIGHT = 100e3;
/** Physical seconds per playback second. */
export const TIME_WARP = 1000;
const SUBSTEPS = 8;

export interface NewtonsCannonState extends BaseSimState {
  /** Physical time since firing (s). */
  simT: number;
  pos: Vec2;
  vel: Vec2;
  /** Angle travelled around Earth's centre (rad, clockwise from the cannon). */
  swept: number;
  landed: boolean;
  lapped: boolean;
}

export interface NewtonsCannonParams {
  /** Muzzle speed in m/s (the slider is in km/s). */
  speed: number;
  mountainHeight: number;
}

export function readParams(p: Params): NewtonsCannonParams {
  return {
    speed: Math.max(0, num(p.launchSpeed, 7.9)) * 1000,
    mountainHeight: Math.max(1e3, num(p.mountainHeight, DEFAULT_MOUNTAIN_HEIGHT)),
  };
}

export const launchRadius = (q: NewtonsCannonParams) => EARTH_RADIUS + q.mountainHeight;

/** Speed for a circular orbit at the cannon's height: √(GM / r₀). */
export const circularSpeed = (q: NewtonsCannonParams) => Math.sqrt(GM / launchRadius(q));

export const gravityAt = (r: number) => GM / (r * r);

/** k = v² / v_circ². Below 1 the cannon is the highest point; above 1 it's the lowest. */
const kOf = (q: NewtonsCannonParams) => (q.speed / circularSpeed(q)) ** 2;

/**
 * Exact (Kepler) path for a horizontal launch, as the distance from Earth's centre after
 * travelling `psi` radians round: r(ψ) = k·r₀ / (1 + (k − 1)·cos ψ).
 */
export function conicRadius(q: NewtonsCannonParams, psi: number): number {
  const k = kOf(q);
  return (k * launchRadius(q)) / (1 + (k - 1) * Math.cos(psi));
}

/** Angle round Earth at which the ball hits the ground, or undefined if it never does. */
export function landingAngle(q: NewtonsCannonParams): number | undefined {
  const k = kOf(q);
  if (k === 1) return undefined;
  const c = ((k * launchRadius(q)) / EARTH_RADIUS - 1) / (k - 1);
  return Math.abs(c) <= 1 ? Math.acos(c) : undefined;
}

/** Furthest distance from Earth's centre along the path (the cannon itself if k ≤ 1). */
export function farthestRadius(q: NewtonsCannonParams): number {
  const k = kOf(q);
  return k <= 1 ? launchRadius(q) : conicRadius(q, Math.PI);
}

/** Half the sideways width of a stretched orbit (its semi-minor axis); r₀ if k ≤ 1. */
export function orbitHalfWidth(q: NewtonsCannonParams): number {
  const k = kOf(q);
  if (k <= 1 || k >= 2) return launchRadius(q);
  const a = launchRadius(q) / (2 - k);
  return a * Math.sqrt(1 - (k - 1) ** 2);
}

function accel(p: Vec2): Vec2 {
  const r = Math.hypot(p.x, p.y);
  const f = -GM / (r * r * r);
  return { x: f * p.x, y: f * p.y };
}

/** Clockwise angle from the +y axis, in (−π, π]. */
const bearing = (p: Vec2) => Math.atan2(p.x, p.y);

function wrap(a: number): number {
  if (a > Math.PI) return a - 2 * Math.PI;
  if (a <= -Math.PI) return a + 2 * Math.PI;
  return a;
}

const lerpVec = (a: Vec2, b: Vec2, f: number): Vec2 => ({
  x: a.x + (b.x - a.x) * f,
  y: a.y + (b.y - a.y) * f,
});

export const newtonsCannonPhysics: PhysicsModel<NewtonsCannonState> = {
  init(p) {
    const q = readParams(p);
    return {
      t: 0,
      simT: 0,
      pos: { x: 0, y: launchRadius(q) },
      vel: { x: q.speed, y: 0 },
      swept: 0,
      landed: false,
      lapped: false,
    };
  },

  step(s, dt) {
    if (s.landed || s.lapped) return { ...s, t: s.t + dt };
    const h = (dt * TIME_WARP) / SUBSTEPS;
    let { pos, vel, swept, simT } = s;
    for (let i = 0; i < SUBSTEPS; i++) {
      // Velocity Verlet in 2D (symplectic, so a lap closes on itself).
      const a0 = accel(pos);
      const nextPos = {
        x: pos.x + vel.x * h + 0.5 * a0.x * h * h,
        y: pos.y + vel.y * h + 0.5 * a0.y * h * h,
      };
      const a1 = accel(nextPos);
      const nextVel = { x: vel.x + 0.5 * (a0.x + a1.x) * h, y: vel.y + 0.5 * (a0.y + a1.y) * h };
      const nextSwept = swept + wrap(bearing(nextPos) - bearing(pos));

      const r0 = Math.hypot(pos.x, pos.y);
      const r1 = Math.hypot(nextPos.x, nextPos.y);
      if (r1 <= EARTH_RADIUS) {
        const f = (r0 - EARTH_RADIUS) / (r0 - r1);
        const hit = lerpVec(pos, nextPos, f);
        const scale = EARTH_RADIUS / Math.hypot(hit.x, hit.y);
        return {
          t: s.t + dt,
          simT: simT + f * h,
          pos: { x: hit.x * scale, y: hit.y * scale },
          vel: lerpVec(vel, nextVel, f),
          swept: swept + f * (nextSwept - swept),
          landed: true,
          lapped: false,
        };
      }
      if (nextSwept >= 2 * Math.PI) {
        const f = (2 * Math.PI - swept) / (nextSwept - swept);
        return {
          t: s.t + dt,
          simT: simT + f * h,
          pos: lerpVec(pos, nextPos, f),
          vel: lerpVec(vel, nextVel, f),
          swept: 2 * Math.PI,
          landed: false,
          lapped: true,
        };
      }
      pos = nextPos;
      vel = nextVel;
      swept = nextSwept;
      simT += h;
    }
    return { t: s.t + dt, simT, pos, vel, swept, landed: false, lapped: false };
  },

  sample(s) {
    const resting = s.landed;
    return [
      {
        id: BALL_ID,
        pos: s.pos,
        vel: resting ? { x: 0, y: 0 } : s.vel,
        acc: resting ? { x: 0, y: 0 } : accel(s.pos),
      },
    ];
  },

  detectEvents(prev, next) {
    const events: SimEvent[] = [];
    const ground = (st: NewtonsCannonState) => ({
      groundDistance: EARTH_RADIUS * st.swept,
      simT: st.simT,
    });
    if (!prev.landed && next.landed) {
      events.push({
        t: next.t,
        type: 'landed',
        bodyId: BALL_ID,
        pos: next.pos,
        data: ground(next),
      });
    }
    if (!prev.lapped && next.lapped) {
      events.push({ t: next.t, type: 'lap', bodyId: BALL_ID, pos: next.pos, data: ground(next) });
    }
    // Highest point: the radial velocity turns from outward to inward.
    const radial = (st: NewtonsCannonState) => st.pos.x * st.vel.x + st.pos.y * st.vel.y;
    if (radial(prev) > 0 && radial(next) <= 0 && !next.landed) {
      events.push({
        t: next.t,
        type: 'apogee',
        bodyId: BALL_ID,
        pos: next.pos,
        data: { altitude: Math.hypot(next.pos.x, next.pos.y) - EARTH_RADIUS },
      });
    }
    return events;
  },

  isFinished: (s) => s.landed || s.lapped,
  maxDuration: () => 30,
};

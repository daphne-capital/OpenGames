/**
 * Pure deterministic 2D Reynolds steering & AI utilities for OpenGames.
 * Safe inside `src/sim/` and headless Node (`tools/sim.mjs`): zero DOM, zero `Math.random()`.
 */

import { clamp, normalizeSafe2D, wrapAngle } from './math.ts';
import type { RngInterface } from './types.ts';

export interface Vec2 { readonly x: number; readonly y: number; }
export interface MovingTarget2D extends Vec2 { readonly vx: number; readonly vy: number; }
export interface SteerAgent2D extends MovingTarget2D { readonly maxSpeed: number; readonly maxForce?: number; }
export interface WanderOptions2D { readonly circleDistance?: number; readonly circleRadius?: number; readonly jitter?: number; }
export interface WanderResult2D extends Vec2 { readonly angle: number; }
export interface FlockingOptions2D {
  readonly neighborRadius?: number;
  readonly separationRadius?: number;
  readonly separationWeight?: number;
  readonly alignmentWeight?: number;
  readonly cohesionWeight?: number;
}
export type PatrolMode = 'loop' | 'pingpong' | 'once';
export interface PatrolOptions2D {
  readonly arrivalRadius?: number;
  readonly slowRadius?: number;
  readonly mode?: PatrolMode;
  readonly direction?: 1 | -1;
}
export interface PatrolResult2D extends Vec2 {
  readonly waypointIndex: number;
  readonly direction: 1 | -1;
  readonly arrived: boolean;
  readonly completed: boolean;
}

const ZERO: Vec2 = Object.freeze({ x: 0, y: 0 });
const EPS = 1e-9;

const finite = (n: number, fallback = 0): number => (Number.isFinite(n) ? n : fallback);
const nonNeg = (n: number | undefined, fallback: number): number =>
  n !== undefined && Number.isFinite(n) ? Math.max(0, n) : fallback;

function limitForce(x: number, y: number, maxForce?: number): Vec2 {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return ZERO;
  if (maxForce === undefined || maxForce === Number.POSITIVE_INFINITY) return { x, y };
  if (!Number.isFinite(maxForce) || maxForce <= 0) return ZERO;
  const n = normalizeSafe2D(x, y);
  return n.len <= maxForce ? { x, y } : { x: n.x * maxForce, y: n.y * maxForce };
}

function steerDesired(agent: SteerAgent2D, dirX: number, dirY: number, speed: number): Vec2 {
  return limitForce(dirX * speed - finite(agent.vx), dirY * speed - finite(agent.vy), agent.maxForce);
}

/** Steer an agent at full `maxSpeed` toward `target`. */
export function seek2D(agent: SteerAgent2D, target: Vec2): Vec2 {
  const maxSpeed = nonNeg(agent.maxSpeed, 0);
  if (maxSpeed <= 0) return ZERO;
  const dir = normalizeSafe2D(target.x - agent.x, target.y - agent.y);
  return dir.len === 0 ? ZERO : steerDesired(agent, dir.x, dir.y, maxSpeed);
}

/** Steer an agent away from `threat`, optionally ignored beyond `panicRadius`. */
export function flee2D(agent: SteerAgent2D, threat: Vec2, panicRadius?: number): Vec2 {
  const maxSpeed = nonNeg(agent.maxSpeed, 0);
  if (maxSpeed <= 0) return ZERO;
  const dir = normalizeSafe2D(agent.x - threat.x, agent.y - threat.y);
  if (dir.len === 0) return ZERO;
  if (panicRadius !== undefined && panicRadius !== Number.POSITIVE_INFINITY && (!Number.isFinite(panicRadius) || panicRadius <= 0 || dir.len > panicRadius)) {
    return ZERO;
  }
  return steerDesired(agent, dir.x, dir.y, maxSpeed);
}

/** Steer toward `target`, ramping speed down inside `slowRadius` and braking inside `stopRadius`. */
export function arrive2D(agent: SteerAgent2D, target: Vec2, slowRadius: number, stopRadius = 0): Vec2 {
  const maxSpeed = nonNeg(agent.maxSpeed, 0);
  if (maxSpeed <= 0 || !Number.isFinite(agent.x + agent.y + target.x + target.y)) return ZERO;
  const dir = normalizeSafe2D(target.x - agent.x, target.y - agent.y);
  const stop = nonNeg(stopRadius, 0);
  const slow = Math.max(stop, nonNeg(slowRadius, stop));
  if (dir.len <= stop) return steerDesired(agent, 0, 0, 0);
  const scale = slow > stop && dir.len < slow ? clamp((dir.len - stop) / (slow - stop), 0, 1) : 1;
  return steerDesired(agent, dir.x, dir.y, maxSpeed * scale);
}

/** Intercept a moving target by predicting its future position up to `maxPredictionSec`. */
export function pursue2D(agent: SteerAgent2D, target: MovingTarget2D, maxPredictionSec = 1): Vec2 {
  const maxSpeed = nonNeg(agent.maxSpeed, 0);
  if (maxSpeed <= 0) return ZERO;
  const dist = Math.hypot(target.x - agent.x, target.y - agent.y);
  if (!Number.isFinite(dist)) return ZERO;
  const maxPred = nonNeg(maxPredictionSec, 1);
  const refSpeed = Math.max(Math.hypot(finite(agent.vx), finite(agent.vy)), maxSpeed);
  const lookAhead = refSpeed > EPS ? clamp(dist / refSpeed, 0, maxPred) : 0;
  return seek2D(agent, { x: target.x + finite(target.vx) * lookAhead, y: target.y + finite(target.vy) * lookAhead });
}

/** Deterministic Reynolds wander using a projected circle and caller-owned `rng` + `wanderAngle`. */
export function wander2D(
  agent: SteerAgent2D, wanderAngle: number, rng: Pick<RngInterface, 'next'>, opts: WanderOptions2D = {},
): WanderResult2D {
  const baseAngle = finite(wanderAngle, 0);
  const jitter = nonNeg(opts.jitter, 0.5);
  const dist = nonNeg(opts.circleDistance, 24);
  const radius = nonNeg(opts.circleRadius, 12);
  const angle = wrapAngle(baseAngle + (clamp(finite(rng.next(), 0.5), 0, 1) * 2 - 1) * jitter);
  const vel = normalizeSafe2D(agent.vx, agent.vy);
  const hx = vel.len > 0 ? vel.x : Math.cos(baseAngle);
  const hy = vel.len > 0 ? vel.y : Math.sin(baseAngle);
  const force = seek2D(agent, { x: agent.x + hx * dist + Math.cos(angle) * radius, y: agent.y + hy * dist + Math.sin(angle) * radius });
  return { x: force.x, y: force.y, angle };
}

/** Combine boid separation, alignment, and cohesion steering forces against `neighbors`. */
export function flocking2D(agent: SteerAgent2D, neighbors: readonly MovingTarget2D[], opts: FlockingOptions2D = {}): Vec2 {
  const maxSpeed = nonNeg(agent.maxSpeed, 0);
  if (maxSpeed <= 0 || neighbors.length === 0 || !Number.isFinite(agent.x + agent.y)) return ZERO;
  const neighborR = nonNeg(opts.neighborRadius, 80);
  const sepR = nonNeg(opts.separationRadius, 28);
  const wSep = finite(opts.separationWeight ?? 1.5, 1.5);
  const wAlign = finite(opts.alignmentWeight ?? 1.0, 1.0);
  const wCoh = finite(opts.cohesionWeight ?? 1.0, 1.0);
  let sepX = 0, sepY = 0, alignX = 0, alignY = 0, cohX = 0, cohY = 0, sepN = 0, nearN = 0;
  for (const other of neighbors) {
    if (other === agent) continue;
    const dx = agent.x - other.x, dy = agent.y - other.y, d = Math.hypot(dx, dy);
    if (!Number.isFinite(d)) continue;
    if (d > EPS && d < sepR) {
      const weight = (sepR - d) / sepR;
      sepX += (dx / d) * weight; sepY += (dy / d) * weight; sepN += 1;
    }
    if (d <= neighborR) {
      alignX += finite(other.vx); alignY += finite(other.vy);
      cohX += other.x; cohY += other.y; nearN += 1;
    }
  }
  const vx = finite(agent.vx), vy = finite(agent.vy);
  let fx = 0, fy = 0;
  const addRule = (rx: number, ry: number, w: number): void => {
    if (w === 0) return;
    const n = normalizeSafe2D(rx, ry);
    if (n.len > 0) { fx += (n.x * maxSpeed - vx) * w; fy += (n.y * maxSpeed - vy) * w; }
  };
  if (sepN > 0) addRule(sepX, sepY, wSep);
  if (nearN > 0) {
    addRule(alignX, alignY, wAlign);
    addRule(cohX / nearN - agent.x, cohY / nearN - agent.y, wCoh);
  }
  return limitForce(fx, fy, agent.maxForce);
}

/** Follow a waypoint route (`loop`, `pingpong`, or `once`) and return steering force + next route state. */
export function patrolRoute2D(
  agent: SteerAgent2D, waypoints: readonly Vec2[], currentIndex: number, opts: PatrolOptions2D = {},
): PatrolResult2D {
  let dir: 1 | -1 = opts.direction === -1 ? -1 : 1;
  if (waypoints.length === 0) return { x: 0, y: 0, waypointIndex: 0, direction: dir, arrived: false, completed: true };
  let idx = clamp(Math.trunc(finite(currentIndex, 0)), 0, waypoints.length - 1);
  const mode: PatrolMode = opts.mode ?? 'loop';
  const arrivalR = nonNeg(opts.arrivalRadius, 12);
  const currentWp = waypoints[idx];
  const dist = currentWp ? Math.hypot(currentWp.x - agent.x, currentWp.y - agent.y) : Number.POSITIVE_INFINITY;
  const arrived = Number.isFinite(dist) && dist <= arrivalR;
  let completed = false;
  if (arrived) {
    if (waypoints.length === 1) completed = mode === 'once';
    else if (mode === 'loop') idx = (idx + dir + waypoints.length) % waypoints.length;
    else if (mode === 'pingpong') {
      const next = idx + dir;
      if (next >= waypoints.length) { dir = -1; idx = waypoints.length - 2; }
      else if (next < 0) { dir = 1; idx = 1; }
      else idx = next;
    } else if ((dir === 1 && idx >= waypoints.length - 1) || (dir === -1 && idx <= 0)) completed = true;
    else idx += dir;
  }
  const targetWp = waypoints[idx] ?? currentWp;
  const slowR = nonNeg(opts.slowRadius, 0);
  const force = !targetWp ? ZERO : completed ? arrive2D(agent, targetWp, arrivalR, arrivalR)
    : slowR > 0 ? arrive2D(agent, targetWp, slowR, 0) : seek2D(agent, targetWp);
  return { x: force.x, y: force.y, waypointIndex: idx, direction: dir, arrived, completed };
}

/** Return true when `target` lies within `range` and `fovRadians` centered around `facing` (angle or vector). */
export function visionConeCheck2D(
  observer: Vec2, facing: Vec2 | number, target: Vec2, range: number, fovRadians: number,
): boolean {
  if (!Number.isFinite(observer.x + observer.y + target.x + target.y) || !Number.isFinite(range) || range < 0 || !Number.isFinite(fovRadians) || fovRadians <= 0) {
    return false;
  }
  const f = typeof facing === 'number'
    ? (Number.isFinite(facing) ? { x: Math.cos(facing), y: Math.sin(facing), len: 1 } : { x: 0, y: 0, len: 0 })
    : normalizeSafe2D(facing.x, facing.y);
  if (f.len === 0) return false;
  const dx = target.x - observer.x, dy = target.y - observer.y, dist = Math.hypot(dx, dy);
  if (!Number.isFinite(dist) || dist > range) return false;
  if (dist < EPS || fovRadians >= Math.PI * 2) return true;
  const toTarget = normalizeSafe2D(dx, dy);
  return clamp(f.x * toTarget.x + f.y * toTarget.y, -1, 1) >= Math.cos(clamp(fovRadians * 0.5, 0, Math.PI)) - EPS;
}

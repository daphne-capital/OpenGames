/**
 * Deterministic 2D platformer character controller with gravity, coyote time,
 * jump buffer, horizontal accel/friction, wall/ground flags, and one-way platform support.
 */

import { clamp, moveTowards } from '../core/math.ts';
import type { AABB2D, MoveSlideResult2D, Tilemap2D } from './tilemap2d.ts';

export interface CharacterMover2DConfig {
  readonly x?: number;
  readonly y?: number;
  readonly w?: number;
  readonly h?: number;
  readonly maxSpeed?: number;
  readonly accel?: number;
  readonly airAccel?: number;
  readonly friction?: number;
  readonly airFriction?: number;
  readonly gravity?: number;
  readonly maxFallSpeed?: number;
  readonly jumpSpeed?: number;
  readonly coyoteTimeSec?: number;
  readonly jumpBufferSec?: number;
}

export interface CharacterMoveInput2D {
  readonly moveX: number;
  readonly jumpPressed?: boolean;
  readonly jumpHeld?: boolean;
  readonly dropThrough?: boolean;
}

export class CharacterMover2D {
  x: number;
  y: number;
  readonly w: number;
  readonly h: number;
  vx = 0;
  vy = 0;

  grounded = false;
  ceiling = false;
  wallLeft = false;
  wallRight = false;
  coyoteTimer = 0;
  jumpBufferTimer = 0;
  jumpedThisStep = false;

  readonly maxSpeed: number;
  readonly accel: number;
  readonly airAccel: number;
  readonly friction: number;
  readonly airFriction: number;
  readonly gravity: number;
  readonly maxFallSpeed: number;
  readonly jumpSpeed: number;
  readonly coyoteTimeSec: number;
  readonly jumpBufferSec: number;

  constructor(config?: CharacterMover2DConfig) {
    this.x = config?.x ?? 0;
    this.y = config?.y ?? 0;
    this.w = config?.w ?? 24;
    this.h = config?.h ?? 32;
    this.maxSpeed = config?.maxSpeed ?? 240;
    this.accel = config?.accel ?? 1800;
    this.airAccel = config?.airAccel ?? 1200;
    this.friction = config?.friction ?? 2000;
    this.airFriction = config?.airFriction ?? 200;
    this.gravity = config?.gravity ?? 1400;
    this.maxFallSpeed = config?.maxFallSpeed ?? 700;
    this.jumpSpeed = config?.jumpSpeed ?? 500;
    this.coyoteTimeSec = config?.coyoteTimeSec ?? 0.1;
    this.jumpBufferSec = config?.jumpBufferSec ?? 0.1;
  }

  get bounds(): AABB2D {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  step(tilemap: Tilemap2D, input: CharacterMoveInput2D, dt: number): MoveSlideResult2D {
    this.jumpedThisStep = false;
    if (!Number.isFinite(dt) || dt <= 0) {
      return {
        x: this.x,
        y: this.y,
        hitX: false,
        hitY: false,
        grounded: this.grounded,
        ceiling: this.ceiling,
        wallLeft: this.wallLeft,
        wallRight: this.wallRight,
      };
    }

    if (this.grounded) {
      this.coyoteTimer = this.coyoteTimeSec;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (input.jumpPressed) {
      this.jumpBufferTimer = this.jumpBufferSec;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    const dirX = clamp(Number.isFinite(input.moveX) ? input.moveX : 0, -1, 1);
    if (Math.abs(dirX) > 1e-4) {
      const rate = this.grounded ? this.accel : this.airAccel;
      this.vx = moveTowards(this.vx, dirX * this.maxSpeed, rate * dt);
    } else {
      const decel = this.grounded ? this.friction : this.airFriction;
      this.vx = moveTowards(this.vx, 0, decel * dt);
    }

    this.vy = Math.min(this.maxFallSpeed, this.vy + this.gravity * dt);

    const dropThrough = Boolean(input.dropThrough);
    if (!dropThrough && this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = -this.jumpSpeed;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.jumpedThisStep = true;
    }

    if (input.jumpHeld === false && !this.jumpedThisStep && this.vy < 0) {
      this.vy *= Math.pow(0.6, dt * 60);
    }

    const slide = tilemap.moveAndSlideTilemap(
      { x: this.x, y: this.y, w: this.w, h: this.h },
      this.vx * dt,
      this.vy * dt,
      { dropThrough },
    );

    this.x = slide.x;
    this.y = slide.y;
    this.grounded = slide.grounded;
    this.ceiling = slide.ceiling;
    this.wallLeft = slide.wallLeft;
    this.wallRight = slide.wallRight;

    if (slide.hitX) this.vx = 0;
    if (slide.hitY) this.vy = 0;

    if (slide.grounded) {
      this.coyoteTimer = this.coyoteTimeSec;
      if (!dropThrough && this.jumpBufferTimer > 0) {
        this.vy = -this.jumpSpeed;
        this.grounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.jumpedThisStep = true;
      }
    }

    return slide;
  }
}

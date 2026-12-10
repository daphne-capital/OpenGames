/**
 * Structured diagnostics and guard rails for OpenGames cartridges and entities.
 * Pure deterministic TypeScript — zero DOM globals.
 */

import type { GameCartridge } from './types.ts';

export interface DiagnosticInit {
  readonly code: string;
  readonly message: string;
  readonly suggestedFix: string;
  readonly docRef: string;
  readonly entityId?: string;
  readonly field?: string;
}

export interface DiagnosticJson {
  readonly name: 'OpenGamesDiagnosticError';
  readonly code: string;
  readonly message: string;
  readonly suggestedFix: string;
  readonly docRef: string;
  readonly entityId?: string;
  readonly field?: string;
}

export interface GuardableEntity {
  readonly id?: string;
  readonly x: number;
  readonly y: number;
  readonly z?: number;
  readonly vx?: number;
  readonly vy?: number;
  readonly vz?: number;
}

export class OpenGamesDiagnosticError extends Error {
  readonly code: string;
  readonly suggestedFix: string;
  readonly docRef: string;
  readonly entityId: string | undefined;
  readonly field: string | undefined;

  constructor(init: DiagnosticInit) {
    super(init.message);
    this.name = 'OpenGamesDiagnosticError';
    this.code = init.code;
    this.suggestedFix = init.suggestedFix;
    this.docRef = init.docRef;
    this.entityId = init.entityId;
    this.field = init.field;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON(): DiagnosticJson {
    return {
      name: 'OpenGamesDiagnosticError',
      code: this.code,
      message: this.message,
      suggestedFix: this.suggestedFix,
      docRef: this.docRef,
      ...(this.entityId !== undefined ? { entityId: this.entityId } : {}),
      ...(this.field !== undefined ? { field: this.field } : {}),
    };
  }
}

export function assertFinite(value: number, label: string, entityId?: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new OpenGamesDiagnosticError({
      code: 'NON_FINITE_VALUE',
      message: `Expected finite number for "${label}"${entityId ? ` on entity "${entityId}"` : ''}, received ${String(value)}.`,
      suggestedFix:
        'const dir = normalizeSafe2D(dx, dy); // or normalizeSafe3D(dx, dy, dz) — avoid dividing by zero vector length (see docs/API.md)',
      docRef: 'docs/API.md#diagnostics',
      entityId,
      field: label,
    });
  }
  return value;
}

const GUARDED_REQUIRED_FIELDS = ['x', 'y'] as const;
const GUARDED_OPTIONAL_FIELDS = ['z', 'vx', 'vy', 'vz'] as const;

export function guardEntity<T extends GuardableEntity>(entity: T): T {
  const id = typeof entity.id === 'string' && entity.id.length > 0 ? entity.id : undefined;

  for (const field of GUARDED_REQUIRED_FIELDS) {
    const val = entity[field];
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      throw makeEntityCoordError(field, val, id, entity.z !== undefined || entity.vz !== undefined);
    }
  }

  for (const field of GUARDED_OPTIONAL_FIELDS) {
    const val = entity[field];
    if (val !== undefined && (typeof val !== 'number' || !Number.isFinite(val))) {
      throw makeEntityCoordError(field, val, id, field === 'z' || field === 'vz' || entity.z !== undefined);
    }
  }

  return entity;
}

function makeEntityCoordError(
  field: string,
  value: unknown,
  entityId: string | undefined,
  is3D: boolean,
): OpenGamesDiagnosticError {
  const fix2D =
    'const dir = normalizeSafe2D(dx, dy); entity.vx = dir.x * speed; entity.vy = dir.y * speed; // see docs/API.md';
  const fix3D =
    'const dir = normalizeSafe3D(dx, dy, dz); entity.vx = dir.x * speed; entity.vy = dir.y * speed; entity.vz = dir.z * speed; // or normalizeSafe2D for 2D (see docs/API.md)';
  return new OpenGamesDiagnosticError({
    code: 'ENTITY_NON_FINITE_COORDINATE',
    message: `Entity${entityId ? ` "${entityId}"` : ''} has non-finite "${field}" (${String(value)}).`,
    suggestedFix: is3D ? fix3D : `${fix2D} (or normalizeSafe3D for 3D)`,
    docRef: 'docs/API.md#diagnostics',
    entityId,
    field,
  });
}

export function validateCartridge<T = GameCartridge>(cartridge: T): T {
  if (typeof cartridge !== 'object' || cartridge === null) {
    throw new OpenGamesDiagnosticError({
      code: 'INVALID_CARTRIDGE',
      message: 'Game cartridge must be a non-null object.',
      suggestedFix: 'export default defineGame({ meta: { id: "my-game", title: "My Game", mode: "2d" }, actions: {}, createWorld, stepWorld, inspect });',
      docRef: 'docs/API.md#gamecartridge',
    });
  }

  const rec = cartridge as Record<string, unknown>;
  const metaRaw = rec['meta'];
  if (typeof metaRaw !== 'object' || metaRaw === null) {
    throw new OpenGamesDiagnosticError({
      code: 'INVALID_CARTRIDGE_META',
      message: 'Cartridge is missing a valid "meta" configuration object.',
      suggestedFix: 'meta: { id: "my-game", title: "My Game", mode: "2d" } // see docs/API.md',
      docRef: 'docs/API.md#gamemeta',
      field: 'meta',
    });
  }

  const meta = metaRaw as Record<string, unknown>;
  if (typeof meta['id'] !== 'string' || meta['id'].trim().length === 0) {
    throw new OpenGamesDiagnosticError({
      code: 'INVALID_CARTRIDGE_ID',
      message: 'Cartridge "meta.id" must be a non-empty string.',
      suggestedFix: 'meta: { id: "neon-runner", title: "Neon Runner", mode: "2d" }',
      docRef: 'docs/API.md#gamemeta',
      field: 'meta.id',
    });
  }

  if (typeof meta['title'] !== 'string' || meta['title'].trim().length === 0) {
    throw new OpenGamesDiagnosticError({
      code: 'INVALID_CARTRIDGE_TITLE',
      message: 'Cartridge "meta.title" must be a non-empty string.',
      suggestedFix: 'meta: { id: "neon-runner", title: "Neon Runner", mode: "2d" }',
      docRef: 'docs/API.md#gamemeta',
      field: 'meta.title',
    });
  }

  if (meta['mode'] !== '2d' && meta['mode'] !== '3d' && meta['mode'] !== 'canvas2d' && meta['mode'] !== 'custom') {
    throw new OpenGamesDiagnosticError({
      code: 'INVALID_CARTRIDGE_MODE',
      message: `Cartridge "meta.mode" must be "2d", "3d", "canvas2d", or "custom", received ${String(meta['mode'])}.`,
      suggestedFix: 'meta: { id: "my-game", title: "My Game", mode: "2d" } // use "2d", "3d", "canvas2d", or "custom"',
      docRef: 'docs/API.md#gamemeta',
      field: 'meta.mode',
    });
  }

  const requiredFns = ['createWorld', 'stepWorld', 'inspect'] as const;
  for (const fnName of requiredFns) {
    if (typeof rec[fnName] !== 'function') {
      throw new OpenGamesDiagnosticError({
        code: 'INVALID_CARTRIDGE_HOOK',
        message: `Cartridge is missing required "${fnName}()" function.`,
        suggestedFix: `${fnName}(worldOrCtx) { /* implement deterministic ${fnName} — see docs/API.md */ }`,
        docRef: 'docs/API.md#gamecartridge',
        field: fnName,
      });
    }
  }

  return cartridge;
}

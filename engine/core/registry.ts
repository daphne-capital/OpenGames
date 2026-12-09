/**
 * Typed ContentRegistry for Stage 2 modular game content (levels, enemies, weapons, items).
 * Throws structured OpenGamesDiagnosticError on duplicate or missing IDs.
 */

import { OpenGamesDiagnosticError } from './diagnostics.ts';

export class ContentRegistry<T extends { readonly id: string }> {
  readonly kind: string;
  private readonly entries = new Map<string, T>();
  private cachedList: readonly T[] | null = null;

  constructor(kind = 'content') {
    this.kind = kind;
  }

  get size(): number {
    return this.entries.size;
  }

  register(item: T): this {
    if (!item || typeof item.id !== 'string' || item.id.trim().length === 0) {
      throw new OpenGamesDiagnosticError({
        code: 'REGISTRY_INVALID_ID',
        message: `Cannot register ${this.kind} entry with an empty or non-string "id".`,
        suggestedFix: `registry.register({ id: "${this.kind}-1", ... }) // provide a unique non-empty id (see docs/API.md)`,
        docRef: 'docs/API.md#contentregistry',
        field: 'id',
      });
    }

    if (this.entries.has(item.id)) {
      throw new OpenGamesDiagnosticError({
        code: 'REGISTRY_DUPLICATE_ID',
        message: `Duplicate ${this.kind} id "${item.id}" registered in ContentRegistry.`,
        suggestedFix: `Give each ${this.kind} a unique id (e.g. "${item.id}-alt") or check registry.has("${item.id}") before registering (see docs/API.md).`,
        docRef: 'docs/API.md#contentregistry',
        entityId: item.id,
        field: 'id',
      });
    }

    this.entries.set(item.id, item);
    this.cachedList = null;
    return this;
  }

  registerAll(items: readonly T[]): this {
    for (let i = 0; i < items.length; i++) {
      this.register(items[i]!);
    }
    return this;
  }

  has(id: string): boolean {
    return this.entries.has(id);
  }

  get(id: string): T {
    const found = this.entries.get(id);
    if (found === undefined) {
      const known = Array.from(this.entries.keys()).slice(0, 8).join(', ');
      const hint = known.length > 0 ? ` Available IDs: [${known}].` : ' Registry is currently empty.';
      throw new OpenGamesDiagnosticError({
        code: 'REGISTRY_MISSING_ID',
        message: `Unknown ${this.kind} id "${id}" requested from ContentRegistry.${hint}`,
        suggestedFix: `Register "${id}" via registry.register({ id: "${id}", ... }) or guard with registry.has("${id}") (see docs/API.md).`,
        docRef: 'docs/API.md#contentregistry',
        entityId: id,
        field: 'id',
      });
    }
    return found;
  }

  all(): readonly T[] {
    if (this.cachedList === null) {
      this.cachedList = Object.freeze(Array.from(this.entries.values()));
    }
    return this.cachedList;
  }

  ids(): readonly string[] {
    return Array.from(this.entries.keys());
  }
}

export function createRegistry<T extends { readonly id: string }>(kind?: string): ContentRegistry<T> {
  return new ContentRegistry<T>(kind);
}

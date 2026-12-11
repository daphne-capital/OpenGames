/**
 * Versioned SaveStore backed by localStorage (`<gameId>.save.v<version>`)
 * with transparent fallback to an in-memory Map in Node or `?dev=1` mode,
 * plus safe recovery from corrupted JSON.
 */

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface SaveStoreOptions<T> {
  readonly gameId: string;
  readonly version: number;
  readonly defaults: T;
  readonly devMode?: boolean;
  readonly migrate?: (oldData: unknown, oldVersion: number) => T;
  readonly storage?: StorageLike;
}

const sharedMemoryMap = new Map<string, string>();

const memoryStorageBackend: StorageLike = {
  getItem(key: string): string | null {
    return sharedMemoryMap.get(key) ?? null;
  },
  setItem(key: string, value: string): void {
    sharedMemoryMap.set(key, value);
  },
  removeItem(key: string): void {
    sharedMemoryMap.delete(key);
  },
};

function detectBrowserDevQuery(): boolean {
  if (typeof window === 'undefined' || !window.location) {
    return false;
  }
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('dev') === '1' || params.get('dev') === 'true';
  } catch {
    return false;
  }
}

function resolveStorageBackend(devMode: boolean, explicitStorage?: StorageLike): {
  readonly backend: StorageLike;
  readonly isEphemeral: boolean;
} {
  if (devMode) {
    const devMap = new Map<string, string>();
    return {
      isEphemeral: true,
      backend: {
        getItem: (k) => devMap.get(k) ?? null,
        setItem: (k, v) => {
          devMap.set(k, v);
        },
        removeItem: (k) => {
          devMap.delete(k);
        },
      },
    };
  }

  if (explicitStorage !== undefined) {
    return { backend: explicitStorage, isEphemeral: false };
  }

  if (typeof window !== 'undefined') {
    try {
      const ls = window.localStorage;
      const probeKey = '__opengames_probe__';
      ls.setItem(probeKey, '1');
      ls.removeItem(probeKey);
      return { backend: ls, isEphemeral: false };
    } catch {
      return { backend: memoryStorageBackend, isEphemeral: true };
    }
  }

  return { backend: memoryStorageBackend, isEphemeral: true };
}

function cloneData<T>(data: T): T {
  return structuredClone(data);
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function reconcileWithDefaults<T>(parsed: unknown, defaults: T): T | null {
  if (isPlainRecord(defaults)) {
    if (!isPlainRecord(parsed)) {
      return null;
    }
    return { ...cloneData(defaults), ...parsed } as T;
  }
  if (Array.isArray(defaults)) {
    return Array.isArray(parsed) ? (cloneData(parsed) as T) : null;
  }
  return typeof parsed === typeof defaults ? (parsed as T) : null;
}

export class SaveStore<T> {
  readonly gameId: string;
  readonly version: number;
  readonly key: string;
  readonly isEphemeral: boolean;
  private readonly defaults: T;
  private readonly migrateFn: ((oldData: unknown, oldVersion: number) => T) | undefined;
  private readonly storage: StorageLike;

  constructor(options: SaveStoreOptions<T>) {
    this.gameId = options.gameId;
    this.version = Math.max(1, Math.trunc(options.version));
    this.key = `${this.gameId}.save.v${this.version}`;
    this.defaults = cloneData(options.defaults);
    this.migrateFn = options.migrate;

    const dev = options.devMode ?? detectBrowserDevQuery();
    const resolved = resolveStorageBackend(dev, options.storage);
    this.storage = resolved.backend;
    this.isEphemeral = resolved.isEphemeral;
  }

  load(): T {
    try {
      const raw = this.storage.getItem(this.key);
      if (raw !== null) {
        const parsed: unknown = JSON.parse(raw);
        const merged = reconcileWithDefaults(parsed, this.defaults);
        if (merged !== null) {
          return merged;
        }
      } else if (this.migrateFn !== undefined && this.version > 1) {
        for (let oldVer = this.version - 1; oldVer >= 1; oldVer--) {
          const oldRaw = this.storage.getItem(`${this.gameId}.save.v${oldVer}`);
          if (oldRaw !== null) {
            const oldParsed: unknown = JSON.parse(oldRaw);
            const migrated = this.migrateFn(oldParsed, oldVer);
            const merged = reconcileWithDefaults(migrated, this.defaults);
            if (merged !== null) {
              this.save(merged);
              return merged;
            }
          }
        }
      }
    } catch {
      // Corrupted JSON or blocked storage: safely fall back to cloned defaults.
    }
    return cloneData(this.defaults);
  }

  save(data: T): T {
    const snapshot = cloneData(data);
    try {
      this.storage.setItem(this.key, JSON.stringify(snapshot));
    } catch {
      // Quota or permission errors must never crash gameplay.
    }
    return snapshot;
  }

  update(updater: (current: T) => T): T {
    const next = updater(this.load());
    return this.save(next);
  }

  reset(): T {
    try {
      this.storage.removeItem(this.key);
    } catch {
      // Ignore storage removal errors.
    }
    return cloneData(this.defaults);
  }
}

export function createSaveStore<T>(options: SaveStoreOptions<T>): SaveStore<T> {
  return new SaveStore<T>(options);
}

export type MetaProgressionSchemaId =
  | 'score-only'
  | 'star-rating-mastery'
  | 'meta-currency-shop'
  | 'unlock-codex'
  | 'skill-tree-rpg'
  | 'ability-gate-keys'
  | 'branching-endings'
  | 'prestige-reset'
  | 'daily-streak-calendar'
  | 'town-hub-rebuild'
  | 'deck-relic-collection'
  | 'season-ladder-elo'
  | 'museum-artifact-gallery'
  | 'recipe-grimoire-book'
  | 'fleet-garage-hangar'
  | 'photo-field-journal'
  | 'knowledge-clue-board'
  | 'gladiator-hall-of-fame'
  | 'blueprint-tech-tree'
  | 'clinic-wing-expansion'
  | 'forensic-case-archive'
  | 'record-crate-vinyls'
  | 'temple-relic-pantheon'
  | 'dojo-belt-mastery'
  | 'lighthouse-logbook'
  | 'arcade-cabinet-trophies'
  | 'constellation-star-chart'
  | 'custom';

export interface MetaSaveBase {
  readonly schema: MetaProgressionSchemaId;
  readonly bestScore: number;
  readonly runsPlayed: number;
  readonly stageStars?: Record<string, number>;
  readonly currency?: number;
  readonly upgrades?: Record<string, number>;
  readonly unlockedIds?: string[];
  readonly xp?: number;
  readonly level?: number;
  readonly skills?: Record<string, number>;
  readonly abilities?: string[];
  readonly keys?: string[];
  readonly endingsSeen?: string[];
  readonly flags?: Record<string, boolean>;
  readonly prestigeLevel?: number;
  readonly prestigeMultiplier?: number;
  readonly lifetimeEarned?: number;
  readonly currentStreak?: number;
  readonly bestStreak?: number;
  readonly completedDays?: string[];
  readonly lastCompletedDay?: string | null;
  readonly hubTier?: number;
  readonly buildings?: Record<string, number>;
  readonly resources?: Record<string, number>;
  readonly residents?: string[];
  readonly unlockedCards?: string[];
  readonly unlockedRelics?: string[];
  readonly activeDeckIds?: string[];
  readonly masteryCounts?: Record<string, number>;
  readonly elo?: number;
  readonly peakElo?: number;
  readonly rankTier?: string;
  readonly wins?: number;
  readonly losses?: number;
  readonly artifacts?: string[];
  readonly wingsUnlocked?: string[];
  readonly exhibitionScore?: number;
  readonly discoveredRecipes?: string[];
  readonly recipeMastery?: Record<string, number>;
  readonly ingredientsSeen?: string[];
  readonly ownedVessels?: string[];
  readonly activeVesselId?: string | null;
  readonly loadouts?: Record<string, string[]>;
  readonly hangarSlots?: number;
  readonly photosTaken?: string[];
  readonly speciesCatalog?: Record<string, number>;
  readonly albumScore?: number;
  readonly discoveredClues?: string[];
  readonly solvedLoops?: string[];
  readonly deductionLinks?: Record<string, string[]>;
  readonly champions?: string[];
  readonly trophies?: string[];
  readonly seasonPrestige?: number;
  readonly arenaRenown?: number;
  readonly unlockedBlueprints?: string[];
  readonly techTiers?: Record<string, number>;
  readonly researchPoints?: number;
  readonly clinicWings?: string[];
  readonly patientsCured?: number;
  readonly staffRoster?: Record<string, number>;
  readonly clinicReputation?: number;
  readonly solvedCases?: string[];
  readonly evidenceCatalog?: string[];
  readonly labTools?: Record<string, number>;
  readonly detectiveRank?: number;
  readonly ownedVinyls?: string[];
  readonly setlistRatings?: Record<string, number>;
  readonly venueUnlocks?: string[];
  readonly crowdFame?: number;
  readonly enshrinedRelics?: string[];
  readonly blessingRanks?: Record<string, number>;
  readonly pantheonTiers?: string[];
  readonly devotionPoints?: number;
  readonly beltRank?: string;
  readonly katasMastered?: string[];
  readonly sparRecord?: Record<string, number>;
  readonly dojoHonor?: number;
  readonly loggedVessels?: string[];
  readonly beaconLevel?: number;
  readonly coastalCharts?: Record<string, number>;
  readonly stormsWeathered?: number;
  readonly cabinetTrophies?: string[];
  readonly highScoreTables?: Record<string, number>;
  readonly ticketsEarned?: number;
  readonly unlockedCabinets?: string[];
  readonly chartedStars?: string[];
  readonly constellationsLit?: string[];
  readonly starMapNodes?: Record<string, number>;
  readonly celestialDust?: number;
}

export type MetaSaveData<TExtra extends Record<string, unknown> = Record<string, never>> =
  [TExtra[keyof TExtra]] extends [never] ? MetaSaveBase : MetaSaveBase & TExtra;

export interface MetaSaveStoreOptions {
  readonly version?: number;
  readonly devMode?: boolean;
  readonly storage?: StorageLike;
}

function buildMetaDefaults(metaProgression: string): MetaSaveBase {
  const base = { bestScore: 0, runsPlayed: 0 };
  switch (metaProgression) {
    case 'score-only':
      return { schema: 'score-only', ...base };
    case 'star-rating-mastery':
      return { schema: 'star-rating-mastery', ...base, stageStars: {} };
    case 'meta-currency-shop':
      return { schema: 'meta-currency-shop', ...base, currency: 0, upgrades: {} };
    case 'unlock-codex':
      return { schema: 'unlock-codex', ...base, unlockedIds: [] };
    case 'skill-tree-rpg':
      return { schema: 'skill-tree-rpg', ...base, xp: 0, level: 1, skills: {} };
    case 'ability-gate-keys':
      return { schema: 'ability-gate-keys', ...base, abilities: [], keys: [] };
    case 'branching-endings':
      return { schema: 'branching-endings', ...base, endingsSeen: [], flags: {} };
    case 'prestige-reset':
      return {
        schema: 'prestige-reset',
        ...base,
        currency: 0,
        prestigeLevel: 0,
        prestigeMultiplier: 1,
        lifetimeEarned: 0,
      };
    case 'daily-streak-calendar':
      return {
        schema: 'daily-streak-calendar',
        ...base,
        currentStreak: 0,
        bestStreak: 0,
        completedDays: [],
        lastCompletedDay: null,
      };
    case 'town-hub-rebuild':
      return {
        schema: 'town-hub-rebuild',
        ...base,
        hubTier: 1,
        buildings: {},
        resources: {},
        residents: [],
      };
    case 'deck-relic-collection':
      return {
        schema: 'deck-relic-collection',
        ...base,
        unlockedCards: [],
        unlockedRelics: [],
        activeDeckIds: [],
        masteryCounts: {},
      };
    case 'season-ladder-elo':
      return {
        schema: 'season-ladder-elo',
        ...base,
        elo: 1000,
        peakElo: 1000,
        rankTier: 'bronze',
        wins: 0,
        losses: 0,
      };
    case 'museum-artifact-gallery':
      return {
        schema: 'museum-artifact-gallery',
        ...base,
        artifacts: [],
        wingsUnlocked: [],
        exhibitionScore: 0,
      };
    case 'recipe-grimoire-book':
      return {
        schema: 'recipe-grimoire-book',
        ...base,
        discoveredRecipes: [],
        recipeMastery: {},
        ingredientsSeen: [],
      };
    case 'fleet-garage-hangar':
      return {
        schema: 'fleet-garage-hangar',
        ...base,
        ownedVessels: [],
        activeVesselId: null,
        loadouts: {},
        hangarSlots: 1,
      };
    case 'photo-field-journal':
      return {
        schema: 'photo-field-journal',
        ...base,
        photosTaken: [],
        speciesCatalog: {},
        albumScore: 0,
      };
    case 'knowledge-clue-board':
      return {
        schema: 'knowledge-clue-board',
        ...base,
        discoveredClues: [],
        solvedLoops: [],
        deductionLinks: {},
      };
    case 'gladiator-hall-of-fame':
      return {
        schema: 'gladiator-hall-of-fame',
        ...base,
        champions: [],
        trophies: [],
        seasonPrestige: 0,
        arenaRenown: 0,
      };
    case 'blueprint-tech-tree':
      return {
        schema: 'blueprint-tech-tree',
        ...base,
        unlockedBlueprints: [],
        techTiers: {},
        researchPoints: 0,
      };
    case 'clinic-wing-expansion':
      return {
        schema: 'clinic-wing-expansion',
        ...base,
        clinicWings: [],
        patientsCured: 0,
        staffRoster: {},
        clinicReputation: 0,
      };
    case 'forensic-case-archive':
      return {
        schema: 'forensic-case-archive',
        ...base,
        solvedCases: [],
        evidenceCatalog: [],
        labTools: {},
        detectiveRank: 1,
      };
    case 'record-crate-vinyls':
      return {
        schema: 'record-crate-vinyls',
        ...base,
        ownedVinyls: [],
        setlistRatings: {},
        venueUnlocks: [],
        crowdFame: 0,
      };
    case 'temple-relic-pantheon':
      return {
        schema: 'temple-relic-pantheon',
        ...base,
        enshrinedRelics: [],
        blessingRanks: {},
        pantheonTiers: [],
        devotionPoints: 0,
      };
    case 'dojo-belt-mastery':
      return {
        schema: 'dojo-belt-mastery',
        ...base,
        beltRank: 'white',
        katasMastered: [],
        sparRecord: {},
        dojoHonor: 0,
      };
    case 'lighthouse-logbook':
      return {
        schema: 'lighthouse-logbook',
        ...base,
        loggedVessels: [],
        beaconLevel: 1,
        coastalCharts: {},
        stormsWeathered: 0,
      };
    case 'arcade-cabinet-trophies':
      return {
        schema: 'arcade-cabinet-trophies',
        ...base,
        cabinetTrophies: [],
        highScoreTables: {},
        ticketsEarned: 0,
        unlockedCabinets: [],
      };
    case 'constellation-star-chart':
      return {
        schema: 'constellation-star-chart',
        ...base,
        chartedStars: [],
        constellationsLit: [],
        starMapNodes: {},
        celestialDust: 0,
      };
    default:
      return { schema: 'custom', ...base };
  }
}

export function createMetaSaveStore<
  TExtra extends Record<string, unknown> = Record<string, never>,
>(
  gameId: string,
  metaProgression: string,
  extraDefaults?: TExtra,
  opts?: MetaSaveStoreOptions,
): SaveStore<MetaSaveData<TExtra>> {
  const schemaDefaults = buildMetaDefaults(metaProgression);
  const defaults = (
    extraDefaults ? { ...schemaDefaults, ...extraDefaults } : schemaDefaults
  ) as MetaSaveData<TExtra>;
  return createSaveStore<MetaSaveData<TExtra>>({
    gameId,
    version: opts?.version ?? 1,
    defaults,
    ...(opts?.devMode !== undefined ? { devMode: opts.devMode } : {}),
    ...(opts?.storage !== undefined ? { storage: opts.storage } : {}),
  });
}

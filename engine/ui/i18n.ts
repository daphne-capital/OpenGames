import type { GameMeta } from '../core/types.ts';

export const DEFAULT_EN_STRINGS: Readonly<Record<string, string>> = {
  play: 'Play',
  paused: 'Paused',
  resume: 'Resume',
  restart: 'Restart',
  settings: 'Settings',
  howToPlay: 'How to Play',
  masterVol: 'Master Volume',
  musicVol: 'Music Volume',
  sfxVol: 'SFX Volume',
  quality: 'Quality',
  reducedMotion: 'Reduced Motion',
  language: 'Language',
  gameOver: 'Game Over',
  victory: 'Victory',
  score: 'Score',
  playAgain: 'Play Again',
  pressToStart: 'Press Space, Enter, Click, or Tap Play',
  noWebglTitle: 'WebGL2 Unavailable',
  noWebgl: 'WebGL2 is required to play this game, but it is unavailable on this browser or device.',
  move: 'Move',
  wave: 'Wave',
  level: 'Level',
  objective: 'Objective',
  close: 'Close',
  back: 'Back',
  mute: 'Mute',
  controls: 'Controls',
  on: 'On',
  off: 'Off',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  ultra: 'Ultra',
};

export interface I18nController {
  readonly lang: string;
  readonly languages: readonly string[];
  getLang(): string;
  setLang(code: string): void;
  t(key: string, vars?: Readonly<Record<string, string | number>>): string;
  onChange(listener: (lang: string) => void): () => void;
}

const STORAGE_KEY = 'portal.lang';

export function toBoxPseudolocale(template: string): string {
  return template.replace(/\{[a-zA-Z0-9_]+\}|\p{L}/gu, (match) => (match.startsWith('{') ? match : '□'));
}

function interpolate(template: string, vars?: Readonly<Record<string, string | number>>): string {
  if (!vars) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (full, key: string) => {
    const val = vars[key];
    return val !== undefined ? String(val) : full;
  });
}

function readStoredLang(): string | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredLang(code: string): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Ignore storage quota / sandbox errors
  }
}

export function createI18n(meta: GameMeta, searchStr?: string): I18nController {
  const rawSearch = searchStr ?? (typeof window !== 'undefined' ? window.location.search : '');
  const params = new URLSearchParams(rawSearch.startsWith('?') ? rawSearch.slice(1) : rawSearch);
  const isDev = params.get('dev') === '1' || params.get('dev') === 'true';
  const urlLang = params.get('lang')?.trim() ?? null;

  const langSet = new Set<string>(['en']);
  if (meta.languages) {
    for (const l of meta.languages) if (l && l !== 'xx') langSet.add(l);
  }
  if (meta.strings) {
    for (const l of Object.keys(meta.strings)) if (l && l !== 'xx') langSet.add(l);
  }
  const languages = Array.from(langSet);

  const enDict: Record<string, string> = {
    ...DEFAULT_EN_STRINGS,
    title: meta.title,
    ...(meta.subtitle !== undefined ? { subtitle: meta.subtitle } : {}),
    ...(meta.strings?.['en'] ?? {}),
  };

  const resolveCode = (candidate: string | null | undefined): string | null => {
    if (!candidate) return null;
    const trimmed = candidate.trim();
    if (!trimmed) return null;
    if (trimmed.toLowerCase() === 'xx') return 'xx';
    const exact = languages.find((l) => l.toLowerCase() === trimmed.toLowerCase());
    if (exact) return exact;
    const base = trimmed.split('-')[0]?.toLowerCase();
    if (base) {
      const matched = languages.find((l) => l.toLowerCase() === base || l.split('-')[0]?.toLowerCase() === base);
      if (matched) return matched;
    }
    return null;
  };

  const fromUrl = resolveCode(urlLang);
  const fromStorage = !fromUrl && !isDev ? resolveCode(readStoredLang()) : null;
  const fromNav = !fromUrl && !fromStorage && !isDev && typeof navigator !== 'undefined'
    ? resolveCode(navigator.language)
    : null;
  let currentLang = fromUrl ?? fromStorage ?? fromNav ?? (meta.languages?.[0] ? resolveCode(meta.languages[0]) : null) ?? 'en';
  const syncDocLang = (code: string): void => {
    if (typeof document !== 'undefined' && document.documentElement && code !== 'xx') {
      document.documentElement.lang = code;
    }
  };
  syncDocLang(currentLang);

  const listeners = new Set<(lang: string) => void>();

  return {
    get lang(): string {
      return currentLang;
    },
    languages,
    getLang(): string {
      return currentLang;
    },
    setLang(code: string): void {
      const resolved = resolveCode(code) ?? 'en';
      if (resolved === currentLang) return;
      currentLang = resolved;
      syncDocLang(currentLang);
      if (!isDev && resolved !== 'xx') {
        writeStoredLang(resolved);
      }
      for (const fn of listeners) fn(currentLang);
    },
    t(key: string, vars?: Readonly<Record<string, string | number>>): string {
      if (currentLang === 'xx') {
        const base = enDict[key] ?? key;
        return interpolate(toBoxPseudolocale(base), vars);
      }
      const activeTable = meta.strings?.[currentLang];
      const template = activeTable?.[key] ?? enDict[key] ?? key;
      return interpolate(template, vars);
    },
    onChange(listener: (lang: string) => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

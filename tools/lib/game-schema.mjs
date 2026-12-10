/**
 * Schema validators for `games/<slug>/game.json` and portal `meta.json` listing payloads.
 */

import {
  ART_STYLE_IDS, GENRE_IDS, PLAY_STYLE_IDS, CAMERA_STYLE_IDS, VIEWPORT_ORIENTATIONS,
  SETTING_IDS, LOOP_STYLE_IDS, AUDIO_STYLE_IDS, PHYSICS_MODEL_IDS, PLAYER_MODE_IDS,
  DIFFICULTY_CURVE_IDS, WORLD_GEN_IDS, HUD_STYLE_IDS, TONE_IDS,
} from './matrix.mjs';

export {
  ART_STYLE_IDS, GENRE_IDS, PLAY_STYLE_IDS, CAMERA_STYLE_IDS, VIEWPORT_ORIENTATIONS,
  SETTING_IDS, LOOP_STYLE_IDS, AUDIO_STYLE_IDS, PHYSICS_MODEL_IDS, PLAYER_MODE_IDS,
  DIFFICULTY_CURVE_IDS, WORLD_GEN_IDS, HUD_STYLE_IDS, TONE_IDS,
};

export const VISUAL_PRESETS = Object.freeze([
  'neon-cyber',
  'sunny-stylized',
  'retro-crt',
  'tactical-clean',
  'orbital-hdr',
  'custom',
]);

export const MUSIC_MOODS = Object.freeze([
  'arcade-drive',
  'synthwave-pulse',
  'cozy-chiptune',
  'tactical-ambient',
  'custom',
  'none',
]);

export const GENRE_PROFILES = Object.freeze([
  'avatar-action',
  'platformer',
  'pointer-puzzle',
  'tactical-strategy',
  'physics-builder',
  'narrative-rpg',
  'custom',
]);

export const GAME_STAGES = Object.freeze(['demo', 'progress', 'beta', 'release']);
export const GAME_MODES = Object.freeze(['2d', '3d', 'canvas2d', 'custom']);
export const INPUT_DEVICES = Object.freeze(['keyboard', 'mouse', 'gamepad', 'touch']);
export const QUALITY_BARS = Object.freeze(['prototype', 'polished', 'flagship']);
export const TARGET_SCOPES = Object.freeze(['demo', 'production']);

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LANG_RE = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;
const URL_RE = /\b(?:https?:\/\/|www\.)\S+/i;
const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;

/**
 * Check if a string contains a URL or email address.
 * @param {unknown} text
 */
export function hasUrlOrEmail(text) {
  if (typeof text !== 'string') return false;
  return URL_RE.test(text) || EMAIL_RE.test(text);
}

/**
 * Count whitespace-delimited words in a string.
 * @param {string} text
 */
export function countWords(text) {
  const trimmed = String(text ?? '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function isPlainObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function checkNoLinks(field, value, errors) {
  if (typeof value === 'string' && hasUrlOrEmail(value)) {
    errors.push(`Field "${field}" must not contain URLs or email addresses.`);
  }
}

/**
 * Validate `games/<slug>/game.json`.
 * @param {unknown} data
 * @param {string} [expectedSlug]
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
export function validateGameJson(data, expectedSlug) {
  /** @type {string[]} */
  const errors = [];
  /** @type {string[]} */
  const warnings = [];

  if (!isPlainObject(data)) {
    return { valid: false, errors: ['game.json must be a JSON object.'], warnings };
  }

  if (typeof data.id !== 'string' || !SLUG_RE.test(data.id)) {
    errors.push('Field "id" must be a lowercase kebab-case slug (e.g. "neon-drift").');
  } else if (expectedSlug && data.id !== expectedSlug.toLowerCase()) {
    errors.push(`Field "id" ("${data.id}") must match folder slug "${expectedSlug.toLowerCase()}".`);
  }

  if (typeof data.title !== 'string' || data.title.trim().length < 2 || data.title.trim().length > 80) {
    errors.push('Field "title" must be a string between 2 and 80 characters.');
  } else {
    checkNoLinks('title', data.title, errors);
  }

  if (data.subtitle !== undefined) {
    if (typeof data.subtitle !== 'string' || data.subtitle.length > 120) {
      errors.push('Optional field "subtitle" must be a string <= 120 characters.');
    } else {
      checkNoLinks('subtitle', data.subtitle, errors);
    }
  }

  if (typeof data.description !== 'string' || data.description.trim().length < 10 || data.description.length > 500) {
    errors.push('Field "description" must be a non-empty string between 10 and 500 characters.');
  } else {
    checkNoLinks('description', data.description, errors);
    if (data.description.trim().length < 80) {
      warnings.push('Field "description" is under 80 characters; portal meta.json listings require 80-500 chars.');
    }
    if (countWords(data.description) > 60) {
      warnings.push('Field "description" exceeds 60 words; portal meta.json listings require <= 60 words.');
    }
  }

  if (typeof data.genre !== 'string' || data.genre.trim().length < 2 || data.genre.trim().length > 40) {
    errors.push('Field "genre" must be a non-empty string (2-40 chars, e.g. "Arcade").');
  } else {
    checkNoLinks('genre', data.genre, errors);
  }

  const optEnums = [
    ['genreProfile', GENRE_PROFILES], ['artStyle', ART_STYLE_IDS], ['genreId', GENRE_IDS],
    ['playStyle', PLAY_STYLE_IDS], ['cameraStyle', CAMERA_STYLE_IDS],
    ['setting', SETTING_IDS], ['loopStyle', LOOP_STYLE_IDS], ['audioStyle', AUDIO_STYLE_IDS],
    ['physicsModel', PHYSICS_MODEL_IDS], ['playerMode', PLAYER_MODE_IDS],
    ['difficultyCurve', DIFFICULTY_CURVE_IDS], ['worldGen', WORLD_GEN_IDS],
    ['hudStyle', HUD_STYLE_IDS], ['tone', TONE_IDS],
  ];
  for (const [key, allowed] of optEnums) {
    if (data[key] !== undefined && !allowed.includes(data[key])) {
      errors.push(`Optional field "${key}" must be one of: ${allowed.join(', ')}.`);
    }
  }

  if (data.viewport !== undefined) {
    if (!isPlainObject(data.viewport)) {
      errors.push('Optional field "viewport" must be an object when provided.');
    } else if (data.viewport.orientation !== undefined && !VIEWPORT_ORIENTATIONS.includes(data.viewport.orientation)) {
      errors.push(`Optional field "viewport.orientation" must be one of: ${VIEWPORT_ORIENTATIONS.join(', ')}.`);
    }
  }

  if (!GAME_MODES.includes(data.mode)) {
    errors.push(`Field "mode" must be one of: ${GAME_MODES.join(', ')}.`);
  }

  if (!VISUAL_PRESETS.includes(data.preset)) {
    errors.push(`Field "preset" must be one of: ${VISUAL_PRESETS.join(', ')}.`);
  }

  if (!MUSIC_MOODS.includes(data.musicMood)) {
    errors.push(`Field "musicMood" must be one of: ${MUSIC_MOODS.join(', ')}.`);
  }

  if (!GAME_STAGES.includes(data.stage)) {
    errors.push(`Field "stage" must be one of: ${GAME_STAGES.join(', ')}.`);
  }

  if (data.quality !== undefined && !QUALITY_BARS.includes(data.quality)) {
    errors.push(`Optional field "quality" must be one of: ${QUALITY_BARS.join(', ')}.`);
  }

  if (data.target !== undefined && !TARGET_SCOPES.includes(data.target)) {
    errors.push(`Optional field "target" must be one of: ${TARGET_SCOPES.join(', ')}.`);
  }

  if (!Array.isArray(data.howToPlay) || data.howToPlay.length < 2 || data.howToPlay.length > 5) {
    errors.push('Field "howToPlay" must be an array of 2 to 5 instructional step strings.');
  } else {
    data.howToPlay.forEach((step, idx) => {
      if (typeof step !== 'string' || step.trim().length < 5 || step.length > 200) {
        errors.push(`howToPlay[${idx}] must be a non-empty string (5-200 chars).`);
      } else {
        checkNoLinks(`howToPlay[${idx}]`, step, errors);
        if (step.trim().length < 20) {
          warnings.push(`howToPlay[${idx}] is under 20 chars; portal meta.json requires 20-200 chars per step.`);
        }
      }
    });
  }

  if (!Array.isArray(data.controls) || data.controls.length < 1 || data.controls.length > 8) {
    errors.push('Field "controls" must be an array of 1 to 8 { action, keys } entries.');
  } else {
    data.controls.forEach((ctrl, idx) => {
      if (!isPlainObject(ctrl)) {
        errors.push(`controls[${idx}] must be an object with { action, keys }.`);
        return;
      }
      if (typeof ctrl.action !== 'string' || ctrl.action.trim().length === 0) {
        errors.push(`controls[${idx}].action must be a non-empty string.`);
      } else {
        checkNoLinks(`controls[${idx}].action`, ctrl.action, errors);
      }
      const validKeys =
        (typeof ctrl.keys === 'string' && ctrl.keys.trim().length > 0) ||
        (Array.isArray(ctrl.keys) && ctrl.keys.length > 0 && ctrl.keys.every((k) => typeof k === 'string' && k.trim().length > 0));
      if (!validKeys) {
        errors.push(`controls[${idx}].keys must be a non-empty string (or non-empty string array).`);
      } else if (typeof ctrl.keys === 'string') {
        checkNoLinks(`controls[${idx}].keys`, ctrl.keys, errors);
      }
    });
  }

  if (!Array.isArray(data.inputs) || data.inputs.length === 0) {
    errors.push(`Field "inputs" must be a non-empty array chosen from: ${INPUT_DEVICES.join(', ')}.`);
  } else {
    for (const dev of data.inputs) {
      if (!INPUT_DEVICES.includes(dev)) {
        errors.push(`Invalid input device "${String(dev)}" in "inputs". Allowed: ${INPUT_DEVICES.join(', ')}.`);
      }
    }
  }

  if (!Array.isArray(data.languages) || data.languages.length === 0) {
    errors.push('Field "languages" must be a non-empty array of language codes (e.g. ["en"]).');
  } else {
    for (const lang of data.languages) {
      if (typeof lang !== 'string' || !LANG_RE.test(lang)) {
        errors.push(`Invalid language tag "${String(lang)}" in "languages".`);
      }
    }
  }

  if (!isPlainObject(data.dev) || typeof data.dev.playQuery !== 'string' || data.dev.playQuery.trim().length === 0) {
    errors.push('Field "dev" must be an object with a non-empty string "playQuery" (e.g. "dev=1&auto=1&bot=1").');
  } else if (data.dev.tour !== undefined) {
    if (!Array.isArray(data.dev.tour)) {
      errors.push('Optional field "dev.tour" must be an array of tour stop objects.');
    } else {
      data.dev.tour.forEach((stop, idx) => {
        if (!isPlainObject(stop)) {
          errors.push(`dev.tour[${idx}] must be an object.`);
          return;
        }
        if (stop.listen !== undefined && typeof stop.listen !== 'boolean') {
          errors.push(`dev.tour[${idx}].listen must be a boolean when provided.`);
        }
      });
    }
  }

  if (data.build !== undefined && !isPlainObject(data.build)) {
    errors.push('Optional field "build" must be an object when provided.');
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Validate a portal `meta.json` listing payload (strict open link-directory rules).
 * Enforces:
 * - 80-500 char description
 * - <= 60 words in description
 * - zero URLs or emails inside text fields
 * - 2-5 `howToPlay` steps, each 20-200 chars
 * @param {unknown} meta
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
export function validatePortalMeta(meta) {
  /** @type {string[]} */
  const errors = [];
  /** @type {string[]} */
  const warnings = [];

  if (!isPlainObject(meta)) {
    return { valid: false, errors: ['Portal meta.json must be a JSON object.'], warnings };
  }

  if (typeof meta.id !== 'string' || !SLUG_RE.test(meta.id)) {
    errors.push('Portal meta "id" must be a lowercase kebab-case slug.');
  }

  if (typeof meta.title !== 'string' || meta.title.trim().length < 2 || meta.title.trim().length > 80) {
    errors.push('Portal meta "title" must be 2-80 characters.');
  } else {
    checkNoLinks('title', meta.title, errors);
  }

  if (meta.genre !== undefined) {
    if (typeof meta.genre !== 'string' || meta.genre.trim().length < 2 || meta.genre.trim().length > 40) {
      errors.push('Portal meta "genre" must be 2-40 characters.');
    } else {
      checkNoLinks('genre', meta.genre, errors);
    }
  }

  if (typeof meta.description !== 'string') {
    errors.push('Portal meta "description" is required and must be a string.');
  } else {
    const desc = meta.description.trim();
    if (desc.length < 80 || desc.length > 500) {
      errors.push(`Portal meta "description" must be 80-500 characters (got ${desc.length}).`);
    }
    const words = countWords(desc);
    if (words > 60) {
      errors.push(`Portal meta "description" must be <= 60 words (got ${words}).`);
    }
    checkNoLinks('description', desc, errors);
  }

  if (!Array.isArray(meta.howToPlay) || meta.howToPlay.length < 2 || meta.howToPlay.length > 5) {
    errors.push('Portal meta "howToPlay" must contain 2 to 5 steps.');
  } else {
    meta.howToPlay.forEach((step, idx) => {
      if (typeof step !== 'string') {
        errors.push(`howToPlay[${idx}] must be a string.`);
        return;
      }
      const trimmed = step.trim();
      if (trimmed.length < 20 || trimmed.length > 200) {
        errors.push(`howToPlay[${idx}] must be 20-200 characters (got ${trimmed.length}).`);
      }
      checkNoLinks(`howToPlay[${idx}]`, trimmed, errors);
    });
  }

  if (Array.isArray(meta.controls)) {
    meta.controls.forEach((ctrl, idx) => {
      if (!isPlainObject(ctrl)) {
        errors.push(`controls[${idx}] must be an object.`);
        return;
      }
      checkNoLinks(`controls[${idx}].action`, ctrl.action, errors);
      if (typeof ctrl.keys === 'string') checkNoLinks(`controls[${idx}].keys`, ctrl.keys, errors);
    });
  }

  for (const field of ['subtitle', 'author', 'summary']) {
    if (typeof meta[field] === 'string') checkNoLinks(field, meta[field], errors);
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Scaffolds a new 2D or 3D OpenGames cartridge from `templates/starter-2d` or `templates/starter-3d`.
 * Supports the prompt workflow:
 *   "create <game> with <style> + <gameplay> to <quality>, targeting <demo|production>"
 *
 * Usage:
 *   node tools/new-game.mjs <slug> [--title "..."] [--mode 2d|3d] [--preset neon-cyber] [--music arcade-drive]
 *     [--genre Arcade] [--quality prototype|polished|flagship] [--target demo|production]
 *     [--description "<short gameplay summary>"] [--i18n en,zh] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT,
  GAMES_DIR,
  TEMPLATES_DIR,
  parseArgs,
  emitResult,
  failResult,
  isMainModule,
} from './lib/cli.mjs';
import {
  VISUAL_PRESETS,
  MUSIC_MOODS,
  GAME_MODES,
  QUALITY_BARS,
  TARGET_SCOPES,
  validateGameJson,
} from './lib/game-schema.mjs';
import { buildCatalog } from './catalog.mjs';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TEXT_EXTS = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.html', '.css', '.md', '.glsl', '.wgsl', '.svg']);

function slugToTitle(slug) {
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');
}

function escapeForExt(ext, value) {
  const str = String(value);
  if (ext === '.ts' || ext === '.tsx' || ext === '.js' || ext === '.mjs') {
    return JSON.stringify(str).slice(1, -1).replace(/'/g, "\\'");
  }
  if (ext === '.json') {
    return JSON.stringify(str).slice(1, -1);
  }
  return str;
}

function copyTemplateDir(srcDir, destDir, tokens) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyTemplateDir(srcPath, destPath, tokens);
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (TEXT_EXTS.has(ext)) {
      let text = fs.readFileSync(srcPath, 'utf8');
      for (const [placeholder, value] of Object.entries(tokens)) {
        text = text.split(placeholder).join(escapeForExt(ext, value));
      }
      fs.writeFileSync(destPath, text, 'utf8');
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function buildDescription({ title, mode, genre, rawDescription }) {
  const custom = String(rawDescription ?? '').trim();
  if (custom.length >= 10) return custom.slice(0, 500);
  return `${title} is a fast-paced ${mode.toUpperCase()} ${genre.toLowerCase()} browser game featuring responsive universal controls, deterministic simulation, and procedural WebAudio.`;
}

function defaultGameJson({ slug, title, description, mode, preset, music, genre, quality, target, languages }) {
  return {
    id: slug,
    title,
    description,
    genre,
    mode,
    preset,
    musicMood: music,
    stage: target === 'production' ? 'release' : 'demo',
    quality,
    target,
    howToPlay: [
      'Move smoothly through the arena to collect targets and dodge incoming hazards.',
      'Chain quick pickups and maneuvers to build your score multiplier before time runs out.',
      'Survive escalating waves to reach a new personal high score.',
    ],
    controls: [
      { action: 'Move', keys: 'WASD / Arrow Keys / Left Stick / Touch Drag' },
      { action: 'Primary Action', keys: 'Space / Left Click / Gamepad A' },
      { action: 'Pause', keys: 'Escape / P / Start' },
    ],
    inputs: ['keyboard', 'mouse', 'gamepad', 'touch'],
    languages,
    dev: {
      playQuery: 'dev=1&auto=1&bot=1',
      ...(target === 'production'
        ? {
            tour: [
              { id: 'title', label: 'Title Screen', query: 'dev=1&manual=1', seconds: 0.5 },
              { id: 'early-play', label: 'Early Gameplay', query: 'dev=1&auto=1&bot=1&manual=1', seconds: 5 },
              { id: 'mid-action', label: 'Mid-Game Action & Audio', query: 'dev=1&auto=1&bot=1', seconds: 4, listen: true },
            ],
          }
        : {}),
    },
  };
}

function buildDesignMd({ slug, title, description, mode, preset, music, genre, quality, target }) {
  const qCheck = (q) => (quality === q ? 'x' : ' ');
  const tCheck = (t) => (target === t ? 'x' : ' ');
  return `# ${title} (\`${slug}\`) — Game Design Brief

## 1. Identity & Gameplay Hook
- **Title**: ${title}
- **Mode & Genre**: ${mode.toUpperCase()} ${genre}
- **Style Preset**: \`${preset}\` (Music Mood: \`${music}\`)
- **Gameplay Hook**: ${description}
- **Quality Bar**: \`${quality}\`
- **Target Scope**: \`${target}\`

## 2. Quality Bar Checklist (\`--quality ${quality}\`)
- [${qCheck('prototype')}] **Prototype**: Playable core mechanic loop, clean deterministic state, basic HUD, passes \`audit.mjs\` + \`sim.mjs\`.
- [${qCheck('polished')}] **Polished**: Crisp visual hierarchy (\`${preset}\`), impact hitstop/shake/flash juice, procedural SFX & reactive music (\`${music}\`), universal KB/Mouse/Gamepad/Touch controls, passes 20-stage \`check.mjs\`.
- [${qCheck('flagship')}] **Flagship**: Layered environmental depth & particle choreography, distinct enemy/mechanic silhouettes, dynamic audio intensity scaling, multi-language polish, and zero-defect feel across desktop & mobile.

## 3. Target Scope Checklist (\`--target ${target}\`)
- [${tCheck('demo')}] **Demo (Stage 1 — Gate 1 Slice)**:
  - Focused minute-1 core loop with immediate action, clear win/gameover loop, active \`botInput\`, and verified single-file \`dist/index.html\`.
- [${tCheck('production')}] **Production (Stages 1–4 — Gate 2 Release)**:
  - Full content registries (waves/levels/bosses/upgrades) under \`src/content/\` (split via \`branch.mjs\` when parallelizing).
  - 100-seed balance sweep verified via \`node tools/sim.mjs ${slug} --steps 3600 --bot --sweep 100 --json\`.
  - \`>= 3\` curated \`dev.tour\` stops in \`game.json\` verified via \`node tools/tour.mjs ${slug} --json\`.
  - Portal-grade metadata (\`80–500\` char description, \`<= 60\` words) & standalone export via \`node tools/pack.mjs ${slug} --target portal --json\`.

## 4. Controls & Simulation Invariants
- **Move**: \`WASD\` / Arrow keys / Gamepad Left Stick / Touch
- **Primary Action**: \`Space\` / Pointer Click / Gamepad \`A\`
- **Pause**: \`Escape\` / \`P\` / Gamepad \`Start\`
- **Pure Simulation**: Zero \`Math.random\`, wall clocks, or DOM globals inside \`src/sim/\` and \`src/content/\`; all randomness flows through \`ctx.rng\`.
`;
}

export function scaffoldNewGame(opts) {
  const slug = String(opts.slug ?? '').trim().toLowerCase();
  if (!SLUG_RE.test(slug)) {
    const err = new Error(`Invalid slug "${opts.slug}". Use lowercase kebab-case (e.g. "neon-drift").`);
    err.code = 'INVALID_SLUG';
    err.suggestedFix = 'Pass a lowercase hyphenated slug matching ^[a-z0-9]+(?:-[a-z0-9]+)*$.';
    throw err;
  }

  const mode = String(opts.mode || '2d').toLowerCase();
  if (!GAME_MODES.includes(mode)) {
    const err = new Error(`Invalid --mode "${mode}". Allowed: ${GAME_MODES.join(', ')}.`);
    err.code = 'INVALID_MODE';
    throw err;
  }

  const preset = String(opts.preset || 'neon-cyber');
  if (!VISUAL_PRESETS.includes(preset)) {
    const err = new Error(`Invalid --preset "${preset}". Allowed: ${VISUAL_PRESETS.join(', ')}.`);
    err.code = 'INVALID_PRESET';
    throw err;
  }

  const music = String(opts.music || 'arcade-drive');
  if (!MUSIC_MOODS.includes(music)) {
    const err = new Error(`Invalid --music "${music}". Allowed: ${MUSIC_MOODS.join(', ')}.`);
    err.code = 'INVALID_MUSIC';
    throw err;
  }

  const quality = String(opts.quality || 'polished').toLowerCase();
  if (!QUALITY_BARS.includes(quality)) {
    const err = new Error(`Invalid --quality "${quality}". Allowed: ${QUALITY_BARS.join(', ')}.`);
    err.code = 'INVALID_QUALITY';
    throw err;
  }

  const target = String(opts.target || 'demo').toLowerCase();
  if (!TARGET_SCOPES.includes(target)) {
    const err = new Error(`Invalid --target "${target}". Allowed: ${TARGET_SCOPES.join(', ')}.`);
    err.code = 'INVALID_TARGET';
    throw err;
  }

  const genre = String(opts.genre || 'Arcade').trim();
  const title = String(opts.title || slugToTitle(slug)).trim();
  const description = buildDescription({ title, mode, genre, rawDescription: opts.description });
  const languages = String(opts.i18n || 'en')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const templateDir = path.join(TEMPLATES_DIR, `starter-${mode}`);
  if (!fs.existsSync(templateDir)) {
    const err = new Error(`Starter template directory not found: ${templateDir}`);
    err.code = 'TEMPLATE_NOT_FOUND';
    err.suggestedFix = `Ensure templates/starter-${mode} exists before running new-game.mjs.`;
    throw err;
  }

  const destDir = path.join(GAMES_DIR, slug);
  if (fs.existsSync(destDir) && !opts.force) {
    const err = new Error(`Game directory already exists: games/${slug}`);
    err.code = 'GAME_ALREADY_EXISTS';
    err.suggestedFix = `Choose a different slug or edit games/${slug} directly.`;
    throw err;
  }

  const tokens = {
    __SLUG__: slug,
    __TITLE__: title,
    __PRESET__: preset,
    __MUSIC__: music,
    __GENRE__: genre,
    __QUALITY__: quality,
    __TARGET__: target,
    __DESCRIPTION__: description,
  };

  copyTemplateDir(templateDir, destDir, tokens);

  const cartridgePath = path.join(destDir, 'src', 'cartridge.ts');
  if (fs.existsSync(cartridgePath)) {
    let cartSrc = fs.readFileSync(cartridgePath, 'utf8');
    const langLiteral = languages.map((l) => `'${escapeForExt('.ts', l)}'`).join(', ');
    cartSrc = cartSrc
      .replace(/(preset:\s*')[^']*(')/, `$1${escapeForExt('.ts', preset)}$2`)
      .replace(/(musicMood:\s*')[^']*(')/, `$1${escapeForExt('.ts', music)}$2`)
      .replace(/(quality:\s*')[^']*(')/, `$1${escapeForExt('.ts', quality)}$2`)
      .replace(/(target:\s*')[^']*(')/, `$1${escapeForExt('.ts', target)}$2`)
      .replace(/languages:\s*\[[^\]]*\]/, `languages: [${langLiteral}]`);
    if (opts.description) {
      cartSrc = cartSrc.replace(/(description:\s*')[^']*(')/, `$1${escapeForExt('.ts', description)}$2`);
    }
    fs.writeFileSync(cartridgePath, cartSrc, 'utf8');
  }

  const gameJsonPath = path.join(destDir, 'game.json');
  let meta;
  if (fs.existsSync(gameJsonPath)) {
    meta = JSON.parse(fs.readFileSync(gameJsonPath, 'utf8'));
    meta.id = slug;
    meta.title = title;
    meta.mode = mode;
    meta.preset = preset;
    meta.musicMood = music;
    meta.genre = genre;
    meta.quality = quality;
    meta.target = target;
    if (opts.description || !meta.description) meta.description = description;
    if (opts.i18n || !Array.isArray(meta.languages) || meta.languages.length === 0) {
      meta.languages = languages;
    }
    if (target === 'production' && (!Array.isArray(meta.dev?.tour) || meta.dev.tour.length < 3)) {
      meta.dev = {
        ...(meta.dev ?? { playQuery: 'dev=1&auto=1&bot=1' }),
        tour: defaultGameJson({ slug, title, description, mode, preset, music, genre, quality, target, languages }).dev.tour,
      };
    }
  } else {
    meta = defaultGameJson({ slug, title, description, mode, preset, music, genre, quality, target, languages });
  }
  fs.writeFileSync(gameJsonPath, `${JSON.stringify(meta, null, 2)}\n`, 'utf8');

  const designPath = path.join(destDir, 'DESIGN.md');
  const writeDesign = !fs.existsSync(designPath) || Boolean(opts.description || opts.quality || opts.target);
  if (writeDesign) {
    fs.writeFileSync(
      designPath,
      buildDesignMd({ slug, title, description: meta.description, mode, preset, music, genre, quality, target }),
      'utf8',
    );
  }

  const tsconfigPath = path.join(destDir, 'tsconfig.json');
  if (!fs.existsSync(tsconfigPath)) {
    const tsconfig = { extends: '../../tsconfig.base.json', include: ['src/**/*.ts', 'tests/**/*.ts'] };
    fs.writeFileSync(tsconfigPath, `${JSON.stringify(tsconfig, null, 2)}\n`, 'utf8');
  }

  const check = validateGameJson(meta, slug);
  if (!check.valid) {
    const err = new Error(`Generated game.json failed schema validation: ${check.errors.join('; ')}`);
    err.code = 'GENERATED_SCHEMA_INVALID';
    throw err;
  }

  const catalog = buildCatalog({ write: true });
  return {
    slug,
    title,
    description: meta.description,
    mode,
    preset,
    musicMood: music,
    genre,
    quality,
    target,
    languages: meta.languages,
    dir: path.relative(ROOT, destDir).replace(/\\/g, '/'),
    catalogCount: catalog.count,
  };
}

function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const slug = args._[0];
  if (!slug) {
    failResult(
      'MISSING_SLUG',
      'Usage: node tools/new-game.mjs <slug> [--title "..."] [--mode 2d|3d] [--preset neon-cyber] [--music arcade-drive] [--genre Arcade] [--quality prototype|polished|flagship] [--target demo|production] [--description "..."] [--i18n en,zh] [--json]',
      'Provide a lowercase kebab-case slug as the first positional argument.',
      {},
      isJson,
    );
  }
  try {
    const res = scaffoldNewGame({
      slug,
      title: args.title,
      description: args.description,
      mode: args.mode,
      preset: args.preset,
      music: args.music,
      genre: args.genre,
      quality: args.quality,
      target: args.target,
      i18n: args.i18n,
      force: Boolean(args.force),
    });
    emitResult(res, isJson, (d) =>
      `[new-game] Scaffolded ${d.title} (${d.mode}, quality=${d.quality}, target=${d.target}) at ${d.dir}`);
  } catch (err) {
    failResult(err?.code || 'SCAFFOLD_FAILED', err?.message || String(err), err?.suggestedFix || '', {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}

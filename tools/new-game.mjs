/**
 * Scaffolds a new OpenGames cartridge from `templates/starter-{2d,3d,canvas2d,blank}`.
 * Usage:
 *   node tools/new-game.mjs <slug> [--title "..."] [--mode 2d|3d|canvas2d|custom] [--archetype action|pointer|blank]
 *     [--profile avatar-action|platformer|pointer-puzzle|tactical-strategy|physics-builder|narrative-rpg|custom]
 *     [--preset neon-cyber|...|custom] [--music arcade-drive|...|custom|none] [--genre Arcade]
 *     [--quality prototype|polished|flagship] [--target demo|production] [--description "..."] [--i18n en,zh] [--json]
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
  GENRE_PROFILES,
  QUALITY_BARS,
  TARGET_SCOPES,
  validateGameJson,
} from './lib/game-schema.mjs';
import { buildCatalog } from './catalog.mjs';

const ARCHETYPES = Object.freeze(['action', 'pointer', 'blank']);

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

function defaultGameJson({ slug, title, description, mode, preset, music, genre, genreProfile, quality, target, languages }) {
  const pointerOnly = genreProfile === 'pointer-puzzle';
  return {
    id: slug,
    title,
    description,
    genre,
    genreProfile,
    mode,
    preset,
    musicMood: music,
    stage: target === 'production' ? 'release' : 'demo',
    quality,
    target,
    howToPlay: pointerOnly
      ? [
          'Click or tap matching clusters or tiles on the board to score and clear objectives.',
          'Plan moves ahead to trigger larger chains and complete each board before moves run out.',
          'Clear successive boards to climb to higher levels and beat your best score.',
        ]
      : [
          'Move smoothly through the playfield to achieve objectives and react to incoming threats.',
          'Chain skilled actions and combos to build your score multiplier across escalating challenges.',
          'Master each stage and beat your personal high score.',
        ],
    controls: pointerOnly
      ? [
          { action: 'Select / Interact', keys: 'Left Click / Tap / Space / Enter' },
          { action: 'Move Cursor', keys: 'Mouse / Arrow Keys / WASD' },
          { action: 'Pause', keys: 'Escape / P' },
        ]
      : [
          { action: 'Move', keys: 'WASD / Arrow Keys / Left Stick / Touch Drag' },
          { action: 'Primary Action', keys: 'Space / Left Click / Gamepad A' },
          { action: 'Pause', keys: 'Escape / P / Start' },
        ],
    inputs: pointerOnly ? ['mouse', 'touch', 'keyboard'] : ['keyboard', 'mouse', 'gamepad', 'touch'],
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

function fail(code, message, suggestedFix = '') {
  const err = new Error(message);
  err.code = code;
  if (suggestedFix) err.suggestedFix = suggestedFix;
  throw err;
}

export function scaffoldNewGame(opts) {
  const slug = String(opts.slug ?? '').trim().toLowerCase();
  if (!SLUG_RE.test(slug)) {
    fail('INVALID_SLUG', `Invalid slug "${opts.slug}". Use lowercase kebab-case (e.g. "neon-drift").`, 'Pass a lowercase hyphenated slug matching ^[a-z0-9]+(?:-[a-z0-9]+)*$.');
  }

  const archetype = opts.archetype ? String(opts.archetype).toLowerCase() : '';
  if (archetype && !ARCHETYPES.includes(archetype)) {
    fail('INVALID_ARCHETYPE', `Invalid --archetype "${archetype}". Allowed: ${ARCHETYPES.join(', ')}.`);
  }

  const defaultMode = archetype === 'pointer' || archetype === 'blank' ? 'canvas2d' : '2d';
  const mode = String(opts.mode || defaultMode).toLowerCase();
  if (!GAME_MODES.includes(mode)) fail('INVALID_MODE', `Invalid --mode "${mode}". Allowed: ${GAME_MODES.join(', ')}.`);

  const templateName = archetype === 'blank'
    ? 'starter-blank'
    : archetype === 'pointer' || mode === 'canvas2d' || mode === 'custom'
      ? 'starter-canvas2d'
      : mode === '3d' ? 'starter-3d' : 'starter-2d';

  const isCustomTemplate = templateName === 'starter-canvas2d' || templateName === 'starter-blank';
  const preset = String(opts.preset || (isCustomTemplate ? 'custom' : 'neon-cyber'));
  if (!VISUAL_PRESETS.includes(preset)) fail('INVALID_PRESET', `Invalid --preset "${preset}". Allowed: ${VISUAL_PRESETS.join(', ')}.`);

  const defaultMusic = templateName === 'starter-blank' ? 'none' : templateName === 'starter-canvas2d' ? 'cozy-chiptune' : 'arcade-drive';
  const music = String(opts.music || defaultMusic);
  if (!MUSIC_MOODS.includes(music)) fail('INVALID_MUSIC', `Invalid --music "${music}". Allowed: ${MUSIC_MOODS.join(', ')}.`);

  const defaultProfile = templateName === 'starter-blank' ? 'custom' : templateName === 'starter-canvas2d' ? 'pointer-puzzle' : 'avatar-action';
  const genreProfile = String(opts.profile || defaultProfile).toLowerCase();
  if (!GENRE_PROFILES.includes(genreProfile)) fail('INVALID_PROFILE', `Invalid --profile "${genreProfile}". Allowed: ${GENRE_PROFILES.join(', ')}.`);

  const quality = String(opts.quality || 'polished').toLowerCase();
  if (!QUALITY_BARS.includes(quality)) fail('INVALID_QUALITY', `Invalid --quality "${quality}". Allowed: ${QUALITY_BARS.join(', ')}.`);

  const target = String(opts.target || 'demo').toLowerCase();
  if (!TARGET_SCOPES.includes(target)) fail('INVALID_TARGET', `Invalid --target "${target}". Allowed: ${TARGET_SCOPES.join(', ')}.`);

  const defaultGenre = templateName === 'starter-canvas2d' ? 'Puzzle' : templateName === 'starter-blank' ? 'Game' : 'Arcade';
  const genre = String(opts.genre || defaultGenre).trim();
  const title = String(opts.title || slugToTitle(slug)).trim();
  const description = buildDescription({ title, mode, genre, rawDescription: opts.description });
  const languages = String(opts.i18n || 'en').split(',').map((s) => s.trim()).filter(Boolean);

  const templateDir = path.join(TEMPLATES_DIR, templateName);
  if (!fs.existsSync(templateDir)) {
    fail('TEMPLATE_NOT_FOUND', `Starter template directory not found: ${templateDir}`, `Ensure templates/${templateName} exists before running new-game.mjs.`);
  }

  const destDir = path.join(GAMES_DIR, slug);
  if (fs.existsSync(destDir) && !opts.force) {
    fail('GAME_ALREADY_EXISTS', `Game directory already exists: games/${slug}`, `Choose a different slug or edit games/${slug} directly.`);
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
      .replace(/(mode:\s*')[^']*(')/, `$1${escapeForExt('.ts', mode)}$2`)
      .replace(/(genreProfile:\s*')[^']*(')/, `$1${escapeForExt('.ts', genreProfile)}$2`)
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
    meta.genreProfile = genreProfile;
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
        tour: defaultGameJson({ slug, title, description, mode, preset, music, genre, genreProfile, quality, target, languages }).dev.tour,
      };
    }
  } else {
    meta = defaultGameJson({ slug, title, description, mode, preset, music, genre, genreProfile, quality, target, languages });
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
    archetype: archetype || templateName.replace('starter-', ''),
    genreProfile,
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
      'Usage: node tools/new-game.mjs <slug> [--title "..."] [--mode 2d|3d|canvas2d|custom] [--archetype action|pointer|blank] [--profile <GenreProfile>] [--preset neon-cyber|...|custom] [--music arcade-drive|...|custom|none] [--genre Arcade] [--quality prototype|polished|flagship] [--target demo|production] [--description "..."] [--i18n en,zh] [--json]',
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
      archetype: args.archetype,
      profile: args.profile,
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

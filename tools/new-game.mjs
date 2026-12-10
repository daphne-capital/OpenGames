/**
 * Scaffolds a new OpenGames cartridge from `templates/starter-{2d,3d,canvas2d,blank}` using the 12-Axis Matrix.
 * Usage:
 *   node tools/new-game.mjs <slug> [--title "..."] [--from-prompt "<concept>"] [--art <ArtStyleId>]
 *     [--genre-id <GenreId>] [--play <PlayStyleId>] [--camera <CameraStyleId>] [--setting <SettingId>]
 *     [--loop <LoopStyleId>] [--audio <AudioStyleId>] [--physics <PhysicsModelId>] [--players <PlayerModeId>]
 *     [--difficulty <DifficultyCurveId>] [--world-gen <WorldGenId>] [--orientation landscape|portrait|any]
 *     [--mode 2d|3d|canvas2d|custom] [--archetype action|pointer|blank] [--profile <GenreProfile>]
 *     [--preset neon-cyber|...|custom] [--music arcade-drive|...|custom|none] [--genre Arcade]
 *     [--quality prototype|polished|flagship] [--target demo|production] [--description "..."]
 *     [--i18n en,zh] [--list-matrix] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT, GAMES_DIR, TEMPLATES_DIR,
  parseArgs, emitResult, failResult, isMainModule,
} from './lib/cli.mjs';
import {
  VISUAL_PRESETS, MUSIC_MOODS, GAME_MODES, GENRE_PROFILES, QUALITY_BARS, TARGET_SCOPES,
  ART_STYLE_IDS, GENRE_IDS, PLAY_STYLE_IDS, CAMERA_STYLE_IDS, VIEWPORT_ORIENTATIONS,
  SETTING_IDS, LOOP_STYLE_IDS, AUDIO_STYLE_IDS, PHYSICS_MODEL_IDS, PLAYER_MODE_IDS,
  DIFFICULTY_CURVE_IDS, WORLD_GEN_IDS,
  validateGameJson,
} from './lib/game-schema.mjs';
import {
  composeGameBlueprint, listMatrixAxes, suggestMatrixFromPrompt,
  buildControlsAndHowTo, buildMatrixDesignMd, formatMatrixSummary,
} from './lib/matrix.mjs';
import { buildCatalog } from './catalog.mjs';

const ARCHETYPES = Object.freeze(['action', 'pointer', 'blank']);
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TEXT_EXTS = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.html', '.css', '.md', '.glsl', '.wgsl', '.svg']);

function slugToTitle(slug) {
  return slug.split('-').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
}

function escapeForExt(ext, value) {
  const str = String(value);
  if (ext === '.ts' || ext === '.tsx' || ext === '.js' || ext === '.mjs') {
    return JSON.stringify(str).slice(1, -1).replace(/'/g, "\\'");
  }
  return ext === '.json' ? JSON.stringify(str).slice(1, -1) : str;
}

function copyTemplateDir(srcDir, destDir, tokens) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) { copyTemplateDir(srcPath, destPath, tokens); continue; }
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

function defaultTourStops() {
  return [
    { id: 'title', label: 'Title Screen', query: 'dev=1&manual=1', seconds: 0.5 },
    { id: 'early-play', label: 'Early Gameplay', query: 'dev=1&auto=1&bot=1&manual=1', seconds: 5 },
    { id: 'mid-action', label: 'Mid-Game Action & Audio', query: 'dev=1&auto=1&bot=1', seconds: 4, listen: true },
  ];
}

function defaultGameJson({ slug, title, description, blueprint, quality, target, languages, includeViewport }) {
  const { howToPlay, controls } = buildControlsAndHowTo(blueprint);
  return {
    id: slug,
    title,
    description,
    genre: blueprint.genreLabel,
    genreId: blueprint.genre,
    genreProfile: blueprint.genreProfile,
    artStyle: blueprint.art,
    playStyle: blueprint.play,
    cameraStyle: blueprint.camera,
    setting: blueprint.setting,
    loopStyle: blueprint.loop,
    audioStyle: blueprint.audio,
    physicsModel: blueprint.physics,
    playerMode: blueprint.players,
    difficultyCurve: blueprint.difficulty,
    worldGen: blueprint.worldGen,
    mode: blueprint.mode,
    preset: blueprint.preset,
    musicMood: blueprint.musicMood,
    stage: target === 'production' ? 'release' : 'demo',
    quality,
    target,
    ...(includeViewport ? { viewport: { ...blueprint.viewport } } : {}),
    howToPlay,
    controls,
    inputs: [...blueprint.inputs],
    languages,
    dev: {
      playQuery: 'dev=1&auto=1&bot=1',
      ...(target === 'production' ? { tour: defaultTourStops() } : {}),
    },
  };
}

function fail(code, message, suggestedFix = '') {
  const err = new Error(message);
  err.code = code;
  if (suggestedFix) err.suggestedFix = suggestedFix;
  throw err;
}

function checkAllowed(value, allowed, code, flagName) {
  if (value && !allowed.includes(value)) {
    fail(code, `Invalid ${flagName} "${value}". Allowed: ${allowed.join(', ')}.`);
  }
}

function patchCartridgeSource(cartSrc, { blueprint, quality, target, languages, customDescription, includeViewport }) {
  const esc = (v) => escapeForExt('.ts', v);
  const langLiteral = languages.map((l) => `'${esc(l)}'`).join(', ');
  let out = cartSrc
    .replace(/(mode:\s*')[^']*(')/, `$1${esc(blueprint.mode)}$2`)
    .replace(/(genreProfile:\s*')[^']*(')/, `$1${esc(blueprint.genreProfile)}$2`)
    .replace(/(preset:\s*')[^']*(')/, `$1${esc(blueprint.preset)}$2`)
    .replace(/(musicMood:\s*')[^']*(')/, `$1${esc(blueprint.musicMood)}$2`)
    .replace(/(quality:\s*')[^']*(')/, `$1${esc(quality)}$2`)
    .replace(/(target:\s*')[^']*(')/, `$1${esc(target)}$2`)
    .replace(/languages:\s*\[[^\]]*\]/, `languages: [${langLiteral}]`);
  const injectMetaFields = [
    ['artStyle', `'${esc(blueprint.art)}'`],
    ['genreId', `'${esc(blueprint.genre)}'`],
    ['playStyle', `'${esc(blueprint.play)}'`],
    ['cameraStyle', `'${esc(blueprint.camera)}'`],
    ['setting', `'${esc(blueprint.setting)}'`],
    ['loopStyle', `'${esc(blueprint.loop)}'`],
    ['audioStyle', `'${esc(blueprint.audio)}'`],
    ['physicsModel', `'${esc(blueprint.physics)}'`],
    ['playerMode', `'${esc(blueprint.players)}'`],
    ['difficultyCurve', `'${esc(blueprint.difficulty)}'`],
    ['worldGen', `'${esc(blueprint.worldGen)}'`],
    ['touchLayout', `'${esc(blueprint.touchLayout)}'`],
    ...(blueprint.pointerLock ? [['pointerLock', 'true']] : []),
    ...(blueprint.tickRate !== 60 ? [['tickRate', String(blueprint.tickRate)]] : []),
  ];
  const extraLines = [];
  for (const [k, lit] of injectMetaFields) {
    const re = new RegExp(`(${k}:\\s*)([^,\\n]+)`);
    if (re.test(out)) out = out.replace(re, `$1${lit}`);
    else extraLines.push(`    ${k}: ${lit},`);
  }
  if (extraLines.length > 0) {
    out = out.replace(/(preset:\s*'[^']*',)/, `$1\n${extraLines.join('\n')}`);
  }
  if (includeViewport) {
    const vp = blueprint.viewport;
    out = out.replace(/viewport:\s*\{[^}]*\}/, `viewport: { width: ${vp.width}, height: ${vp.height}, orientation: '${esc(vp.orientation)}' }`);
  }
  if (customDescription) {
    out = out.replace(/(description:\s*')[^']*(')/, `$1${esc(customDescription)}$2`);
  }
  return out;
}

export function scaffoldNewGame(opts) {
  const slug = String(opts.slug ?? '').trim().toLowerCase();
  if (!SLUG_RE.test(slug)) {
    fail('INVALID_SLUG', `Invalid slug "${opts.slug}". Use lowercase kebab-case (e.g. "neon-drift").`, 'Pass a lowercase hyphenated slug matching ^[a-z0-9]+(?:-[a-z0-9]+)*$.');
  }

  const archetype = opts.archetype ? String(opts.archetype).toLowerCase() : '';
  const modeOpt = opts.mode ? String(opts.mode).toLowerCase() : '';
  const presetOpt = opts.preset ? String(opts.preset) : '';
  const musicOpt = opts.music ? String(opts.music) : '';
  const profileOpt = opts.profile ? String(opts.profile).toLowerCase() : '';
  const artOpt = opts.art ? String(opts.art).toLowerCase() : '';
  const genreIdOpt = opts.genreId ? String(opts.genreId).toLowerCase() : '';
  const playOpt = opts.play ? String(opts.play).toLowerCase() : '';
  const cameraOpt = opts.camera ? String(opts.camera).toLowerCase() : '';
  const settingOpt = opts.setting ? String(opts.setting).toLowerCase() : '';
  const loopOpt = opts.loop ? String(opts.loop).toLowerCase() : '';
  const audioOpt = opts.audio ? String(opts.audio).toLowerCase() : '';
  const physicsOpt = opts.physics ? String(opts.physics).toLowerCase() : '';
  const playersOpt = opts.players ? String(opts.players).toLowerCase() : '';
  const difficultyOpt = opts.difficulty ? String(opts.difficulty).toLowerCase() : '';
  const worldGenOpt = opts.worldGen ? String(opts.worldGen).toLowerCase() : '';
  const fromPrompt = opts.fromPrompt ? String(opts.fromPrompt).trim() : '';
  const orientationOpt = opts.orientation ? String(opts.orientation).toLowerCase() : '';
  const quality = String(opts.quality || 'polished').toLowerCase();
  const target = String(opts.target || 'demo').toLowerCase();

  checkAllowed(archetype, ARCHETYPES, 'INVALID_ARCHETYPE', '--archetype');
  checkAllowed(modeOpt, GAME_MODES, 'INVALID_MODE', '--mode');
  checkAllowed(presetOpt, VISUAL_PRESETS, 'INVALID_PRESET', '--preset');
  checkAllowed(musicOpt, MUSIC_MOODS, 'INVALID_MUSIC', '--music');
  checkAllowed(profileOpt, GENRE_PROFILES, 'INVALID_PROFILE', '--profile');
  checkAllowed(artOpt, ART_STYLE_IDS, 'INVALID_ART_STYLE', '--art');
  checkAllowed(genreIdOpt, GENRE_IDS, 'INVALID_GENRE_ID', '--genre-id');
  checkAllowed(playOpt, PLAY_STYLE_IDS, 'INVALID_PLAY_STYLE', '--play');
  checkAllowed(cameraOpt, CAMERA_STYLE_IDS, 'INVALID_CAMERA_STYLE', '--camera');
  checkAllowed(settingOpt, SETTING_IDS, 'INVALID_SETTING', '--setting');
  checkAllowed(loopOpt, LOOP_STYLE_IDS, 'INVALID_LOOP_STYLE', '--loop');
  checkAllowed(audioOpt, AUDIO_STYLE_IDS, 'INVALID_AUDIO_STYLE', '--audio');
  checkAllowed(physicsOpt, PHYSICS_MODEL_IDS, 'INVALID_PHYSICS_MODEL', '--physics');
  checkAllowed(playersOpt, PLAYER_MODE_IDS, 'INVALID_PLAYER_MODE', '--players');
  checkAllowed(difficultyOpt, DIFFICULTY_CURVE_IDS, 'INVALID_DIFFICULTY', '--difficulty');
  checkAllowed(worldGenOpt, WORLD_GEN_IDS, 'INVALID_WORLD_GEN', '--world-gen');
  checkAllowed(orientationOpt, VIEWPORT_ORIENTATIONS, 'INVALID_ORIENTATION', '--orientation');
  checkAllowed(quality, QUALITY_BARS, 'INVALID_QUALITY', '--quality');
  checkAllowed(target, TARGET_SCOPES, 'INVALID_TARGET', '--target');

  const inferred = fromPrompt ? suggestMatrixFromPrompt(fromPrompt) : {};
  const blueprint = composeGameBlueprint({
    ...inferred,
    ...(genreIdOpt ? { genre: genreIdOpt } : {}),
    ...(artOpt ? { art: artOpt } : {}),
    ...(playOpt ? { play: playOpt } : {}),
    ...(cameraOpt ? { camera: cameraOpt } : {}),
    ...(settingOpt ? { setting: settingOpt } : {}),
    ...(loopOpt ? { loop: loopOpt } : {}),
    ...(audioOpt ? { audio: audioOpt } : {}),
    ...(physicsOpt ? { physics: physicsOpt } : {}),
    ...(playersOpt ? { players: playersOpt } : {}),
    ...(difficultyOpt ? { difficulty: difficultyOpt } : {}),
    ...(worldGenOpt ? { worldGen: worldGenOpt } : {}),
    ...(modeOpt ? { mode: modeOpt } : {}),
    ...(archetype ? { archetype } : {}),
    ...(profileOpt ? { profile: profileOpt } : {}),
    ...(presetOpt ? { preset: presetOpt } : {}),
    ...(musicOpt ? { music: musicOpt } : {}),
    ...(orientationOpt ? { orientation: orientationOpt } : {}),
    ...(opts.genre ? { genreLabel: String(opts.genre).trim() } : {}),
  });

  const { mode, preset, musicMood: music, genreProfile, genreLabel: genre, templateName } = blueprint;
  const title = String(opts.title || slugToTitle(slug)).trim();
  const description = buildDescription({ title, mode, genre, rawDescription: opts.description || fromPrompt });
  const languages = String(opts.i18n || 'en').split(',').map((s) => s.trim()).filter(Boolean);
  const includeViewport = Boolean(orientationOpt || inferred.orientation || blueprint.viewport.orientation === 'portrait');
  const hasMatrixFlags = Boolean(
    fromPrompt || artOpt || genreIdOpt || playOpt || cameraOpt || orientationOpt || settingOpt || loopOpt || audioOpt || physicsOpt || playersOpt || difficultyOpt || worldGenOpt,
  );

  const templateDir = path.join(TEMPLATES_DIR, templateName);
  if (!fs.existsSync(templateDir)) {
    fail('TEMPLATE_NOT_FOUND', `Starter template directory not found: ${templateDir}`, `Ensure templates/${templateName} exists before running new-game.mjs.`);
  }
  const destDir = path.join(GAMES_DIR, slug);
  if (fs.existsSync(destDir) && !opts.force) {
    fail('GAME_ALREADY_EXISTS', `Game directory already exists: games/${slug}`, `Choose a different slug or edit games/${slug} directly.`);
  }

  copyTemplateDir(templateDir, destDir, {
    __SLUG__: slug, __TITLE__: title, __PRESET__: preset, __MUSIC__: music,
    __GENRE__: genre, __QUALITY__: quality, __TARGET__: target, __DESCRIPTION__: description,
  });

  const cartridgePath = path.join(destDir, 'src', 'cartridge.ts');
  if (fs.existsSync(cartridgePath)) {
    const patched = patchCartridgeSource(fs.readFileSync(cartridgePath, 'utf8'), {
      blueprint, quality, target, languages,
      customDescription: opts.description ? description : '',
      includeViewport,
    });
    fs.writeFileSync(cartridgePath, patched, 'utf8');
  }

  const gameJsonPath = path.join(destDir, 'game.json');
  let meta;
  if (fs.existsSync(gameJsonPath)) {
    meta = JSON.parse(fs.readFileSync(gameJsonPath, 'utf8'));
    Object.assign(meta, {
      id: slug, title, mode, genre, genreId: blueprint.genre, genreProfile,
      artStyle: blueprint.art, playStyle: blueprint.play, cameraStyle: blueprint.camera,
      setting: blueprint.setting, loopStyle: blueprint.loop, audioStyle: blueprint.audio,
      physicsModel: blueprint.physics, playerMode: blueprint.players,
      difficultyCurve: blueprint.difficulty, worldGen: blueprint.worldGen,
      preset, musicMood: music, quality, target, inputs: [...blueprint.inputs],
    });
    if (includeViewport) meta.viewport = { ...blueprint.viewport };
    if (hasMatrixFlags) Object.assign(meta, buildControlsAndHowTo(blueprint));
    if (opts.description || !meta.description) meta.description = description;
    if (opts.i18n || !Array.isArray(meta.languages) || meta.languages.length === 0) meta.languages = languages;
    if (target === 'production' && (!Array.isArray(meta.dev?.tour) || meta.dev.tour.length < 3)) {
      meta.dev = { ...(meta.dev ?? { playQuery: 'dev=1&auto=1&bot=1' }), tour: defaultTourStops() };
    }
  } else {
    meta = defaultGameJson({ slug, title, description, blueprint, quality, target, languages, includeViewport });
  }
  fs.writeFileSync(gameJsonPath, `${JSON.stringify(meta, null, 2)}\n`, 'utf8');

  const designPath = path.join(destDir, 'DESIGN.md');
  if (!fs.existsSync(designPath) || opts.description || opts.quality || opts.target || hasMatrixFlags) {
    fs.writeFileSync(designPath, buildMatrixDesignMd({ slug, title, description: meta.description, quality, target, blueprint }), 'utf8');
  }

  const tsconfigPath = path.join(destDir, 'tsconfig.json');
  if (!fs.existsSync(tsconfigPath)) {
    fs.writeFileSync(tsconfigPath, `${JSON.stringify({ extends: '../../tsconfig.base.json', include: ['src/**/*.ts', 'tests/**/*.ts'] }, null, 2)}\n`, 'utf8');
  }

  const check = validateGameJson(meta, slug);
  if (!check.valid) fail('GENERATED_SCHEMA_INVALID', `Generated game.json failed schema validation: ${check.errors.join('; ')}`);

  const catalog = buildCatalog({ write: true });
  return {
    slug, title, description: meta.description, mode,
    archetype: blueprint.archetype,
    genre, genreId: blueprint.genre, genreProfile,
    artStyle: blueprint.art, playStyle: blueprint.play, cameraStyle: blueprint.camera,
    setting: blueprint.setting, loopStyle: blueprint.loop, audioStyle: blueprint.audio,
    physicsModel: blueprint.physics, playerMode: blueprint.players,
    difficultyCurve: blueprint.difficulty, worldGen: blueprint.worldGen,
    preset, musicMood: music, quality, target,
    warnings: blueprint.warnings,
    viewport: blueprint.viewport,
    languages: meta.languages,
    dir: path.relative(ROOT, destDir).replace(/\\/g, '/'),
    catalogCount: catalog.count,
  };
}

function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  if (args['list-matrix']) {
    emitResult(listMatrixAxes(), isJson, () => formatMatrixSummary());
    return;
  }
  const slug = args._[0];
  if (!slug) {
    failResult(
      'MISSING_SLUG',
      'Usage: node tools/new-game.mjs <slug> [--title "..."] [--from-prompt "..."] [--art <id>] [--genre-id <id>] [--play <id>] [--camera <id>] [--setting <id>] [--loop <id>] [--audio <id>] [--physics <id>] [--players <id>] [--difficulty <id>] [--world-gen <id>] [--orientation landscape|portrait|any] [--mode 2d|3d|canvas2d|custom] [--archetype action|pointer|blank] [--profile <id>] [--preset <id>] [--music <mood>] [--genre <Label>] [--quality prototype|polished|flagship] [--target demo|production] [--description "..."] [--i18n en,zh] [--list-matrix] [--json]',
      'Provide a lowercase kebab-case slug as the first positional argument, or pass --list-matrix.',
      {},
      isJson,
    );
  }
  try {
    const res = scaffoldNewGame({
      slug, title: args.title, description: args.description,
      art: args.art, genreId: args['genre-id'], play: args.play, camera: args.camera, orientation: args.orientation,
      setting: args.setting, loop: args.loop, audio: args.audio, physics: args.physics, players: args.players,
      difficulty: args.difficulty, worldGen: args['world-gen'], fromPrompt: args['from-prompt'],
      mode: args.mode, archetype: args.archetype, profile: args.profile, preset: args.preset,
      music: args.music, genre: args.genre, quality: args.quality, target: args.target,
      i18n: args.i18n, force: Boolean(args.force),
    });
    emitResult(res, isJson, (d) =>
      `[new-game] Scaffolded ${d.title} (${d.mode}, art=${d.artStyle}, genre=${d.genreId}, quality=${d.quality}, target=${d.target}) at ${d.dir}`);
  } catch (err) {
    failResult(err?.code || 'SCAFFOLD_FAILED', err?.message || String(err), err?.suggestedFix || '', {}, isJson);
  }
}

if (isMainModule(import.meta.url)) main();

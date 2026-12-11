/**
 * Scaffolds a new OpenGames cartridge from `templates/starter-{2d,3d,canvas2d,blank}` using the 32-Axis Matrix.
 * Usage:
 *   node tools/new-game.mjs <slug> [--title "..."] [--from-prompt "<concept>"] [--art <ArtStyleId>]
 *     [--genre-id <GenreId>] [--play <PlayStyleId>] [--camera <CameraStyleId>] [--setting <SettingId>]
 *     [--loop <LoopStyleId>] [--audio <AudioStyleId>] [--physics <PhysicsModelId>] [--players <PlayerModeId>]
 *     [--difficulty <DifficultyCurveId>] [--world-gen <WorldGenId>] [--hud-style <HudStyleId>] [--tone <ToneId>]
 *     [--lighting <LightingMoodId>] [--meta-prog <MetaProgressionId>] [--pacing <PacingId>]
 *     [--controls <ControlSchemeId>] [--palette <ColorPaletteMoodId>] [--fail-state <FailStateStyleId>]
 *     [--combat <CombatStyleId>] [--ai <AiBehaviorId>] [--vfx <VfxDensityId>] [--session <SessionLengthId>]
 *     [--economy <EconomyModelId>] [--narrative <NarrativeDeliveryId>] [--feel <PhysicsFeelId>] [--cam-juice <CameraJuiceId>]
 *     [--prog-curve <ProgressionCurveId>] [--world-scale <WorldScaleId>] [--sound-mix <SoundMixId>] [--ui-density <UiDensityId>]
 *     [--orientation landscape|portrait|any] [--mode 2d|3d|canvas2d|custom] [--archetype action|pointer|blank]
 *     [--profile <GenreProfile>] [--preset neon-cyber|...|custom] [--music arcade-drive|...|custom|none]
 *     [--genre Arcade] [--quality prototype|polished|flagship] [--target demo|production] [--description "..."]
 *     [--i18n en,zh] [--preview] [--list-matrix] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT, GAMES_DIR, TEMPLATES_DIR,
  parseArgs, emitResult, failResult, isMainModule,
} from './lib/cli.mjs';
import {
  VISUAL_PRESETS, MUSIC_MOODS, GAME_MODES, GENRE_PROFILES, QUALITY_BARS, TARGET_SCOPES,
  validateGameJson,
} from './lib/game-schema.mjs';
import {
  MATRIX_AXIS_SPECS, blueprintToMatrixMeta,
  composeGameBlueprint, listMatrixAxes, suggestMatrixFromPrompt,
  buildControlsAndHowTo, buildMatrixDesignMd, formatMatrixSummary,
} from './lib/matrix.mjs';
import { buildCatalog } from './catalog.mjs';
import {
  slugToTitle, copyTemplateDir, buildDescription,
  defaultGameJson, patchCartridgeSource,
} from './lib/scaffold-helpers.mjs';

const ARCHETYPES = Object.freeze(['action', 'pointer', 'blank']);
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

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

const CORE_SPECS = [
  { optKey: 'archetype', bpKey: 'archetype', allowed: ARCHETYPES, code: 'INVALID_ARCHETYPE', flag: '--archetype', lower: true, isMatrix: false },
  { optKey: 'mode', bpKey: 'mode', allowed: GAME_MODES, code: 'INVALID_MODE', flag: '--mode', lower: true, isMatrix: false },
  { optKey: 'preset', bpKey: 'preset', allowed: VISUAL_PRESETS, code: 'INVALID_PRESET', flag: '--preset', lower: false, isMatrix: false },
  { optKey: 'music', bpKey: 'music', allowed: MUSIC_MOODS, code: 'INVALID_MUSIC', flag: '--music', lower: false, isMatrix: false },
  { optKey: 'profile', bpKey: 'profile', allowed: GENRE_PROFILES, code: 'INVALID_PROFILE', flag: '--profile', lower: true, isMatrix: false },
  ...MATRIX_AXIS_SPECS.map((s) => ({ ...s, lower: true, isMatrix: true })),
];

function resolveMatrixInput(opts) {
  const quality = String(opts.quality || 'polished').toLowerCase();
  const target = String(opts.target || 'demo').toLowerCase();
  checkAllowed(quality, QUALITY_BARS, 'INVALID_QUALITY', '--quality');
  checkAllowed(target, TARGET_SCOPES, 'INVALID_TARGET', '--target');
  const fromPrompt = opts.fromPrompt ? String(opts.fromPrompt).trim() : '';
  const inferred = fromPrompt ? suggestMatrixFromPrompt(fromPrompt) : {};
  const explicit = {};
  let hasMatrixFlags = Boolean(fromPrompt);
  for (const spec of CORE_SPECS) {
    const rawVal = opts[spec.optKey] ?? (spec.bpKey !== spec.optKey ? opts[spec.bpKey] : undefined);
    const raw = rawVal ? String(rawVal) : '';
    const val = spec.lower ? raw.toLowerCase() : raw;
    checkAllowed(val, spec.allowed, spec.code, spec.flag);
    if (val) {
      explicit[spec.bpKey] = val;
      if (spec.isMatrix) hasMatrixFlags = true;
    }
  }
  const blueprint = composeGameBlueprint({
    ...inferred,
    ...explicit,
    ...(opts.genre ? { genreLabel: String(opts.genre).trim() } : {}),
  });
  const includeViewport = Boolean(explicit.orientation || inferred.orientation || blueprint.viewport.orientation === 'portrait');
  return { blueprint, inferred, fromPrompt, quality, target, includeViewport, hasMatrixFlags };
}

export function previewGameBlueprint(opts) {
  const { blueprint, inferred, quality, target } = resolveMatrixInput(opts);
  const { howToPlay, controls } = buildControlsAndHowTo(blueprint);
  return { preview: true, quality, target, inferred, blueprint, howToPlay, controls };
}

export function scaffoldNewGame(opts) {
  const slug = String(opts.slug ?? '').trim().toLowerCase();
  if (!SLUG_RE.test(slug)) {
    fail('INVALID_SLUG', `Invalid slug "${opts.slug}". Use lowercase kebab-case (e.g. "neon-drift").`, 'Pass a lowercase hyphenated slug matching ^[a-z0-9]+(?:-[a-z0-9]+)*$.');
  }
  const { blueprint, fromPrompt, quality, target, includeViewport, hasMatrixFlags } = resolveMatrixInput(opts);

  const { mode, preset, musicMood: music, genreLabel: genre, templateName } = blueprint;
  const title = String(opts.title || slugToTitle(slug)).trim();
  const description = buildDescription({ title, mode, genre, rawDescription: opts.description || fromPrompt });
  const languages = String(opts.i18n || 'en').split(',').map((s) => s.trim()).filter(Boolean);

  const templateDir = path.join(TEMPLATES_DIR, templateName);
  if (!fs.existsSync(templateDir)) {
    fail('TEMPLATE_NOT_FOUND', `Starter template directory not found: ${templateDir}`, `Ensure templates/${templateName} exists before running new-game.mjs.`);
  }
  const gamesRoot = opts.gamesDir ?? GAMES_DIR;
  const destDir = path.join(gamesRoot, slug);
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
      customDescription: opts.description || fromPrompt ? description : '',
      includeViewport,
      patchCopy: hasMatrixFlags,
    });
    fs.writeFileSync(cartridgePath, patched, 'utf8');
  }

  const meta = defaultGameJson({ slug, title, description, blueprint, quality, target, languages, includeViewport });
  fs.writeFileSync(path.join(destDir, 'game.json'), `${JSON.stringify(meta, null, 2)}\n`, 'utf8');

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

  const catalog = opts.writeCatalog === false ? { count: 0 } : buildCatalog({ gamesDir: gamesRoot, write: true });
  return {
    slug, title, description: meta.description, mode,
    archetype: blueprint.archetype,
    genre,
    ...blueprintToMatrixMeta(blueprint),
    preset, musicMood: music, quality, target,
    warnings: blueprint.warnings,
    viewport: blueprint.viewport,
    languages: meta.languages,
    dir: path.relative(ROOT, destDir).replace(/\\/g, '/'),
    catalogCount: catalog.count,
  };
}

function collectCliOpts(args) {
  const out = {
    slug: args._[0], title: args.title, description: args.description,
    fromPrompt: args['from-prompt'], mode: args.mode, archetype: args.archetype, profile: args.profile,
    preset: args.preset, music: args.music, genre: args.genre, quality: args.quality, target: args.target,
    i18n: args.i18n, force: Boolean(args.force),
  };
  for (const spec of MATRIX_AXIS_SPECS) out[spec.optKey] = args[spec.cliKey];
  return out;
}

function formatPreviewText(d) {
  const b = d.blueprint;
  const lines = [
    '[new-game] 32-Axis Blueprint Preview (no files written):',
    `  Genre=${b.genre} (${b.genreProfile}) | Art=${b.art} (preset=${b.preset}) | Play=${b.play} | Camera=${b.camera}`,
    `  Mode=${b.mode} (${b.templateName}) | Viewport=${b.viewport.width}x${b.viewport.height} (${b.orientation})`,
    `  Setting=${b.setting} | Loop=${b.loop} | Audio=${b.audio} (music=${b.musicMood}) | Physics=${b.physics}`,
    `  Players=${b.players} | Difficulty=${b.difficulty} | WorldGen=${b.worldGen} | HUD=${b.hudStyle} | Tone=${b.tone}`,
    `  Lighting=${b.lightingMood} | MetaProg=${b.metaProgression}`,
    `  Pacing=${b.pacing} | Controls=${b.controlScheme} | Palette=${b.colorPaletteMood} | FailState=${b.failStateStyle}`,
    `  Combat=${b.combatStyle} | AI=${b.aiBehavior} | VFX=${b.vfxDensity} | Session=${b.sessionLength}`,
    `  Economy=${b.economyModel} | Narrative=${b.narrativeDelivery} | Feel=${b.physicsFeel} | CamJuice=${b.cameraJuice}`,
    `  ProgCurve=${b.progressionCurve} | WorldScale=${b.worldScale} | SoundMix=${b.soundMix} | UiDensity=${b.uiDensity}`,
    `  Playbook=${b.playbook} | Primitives=${b.enginePrimitives.join(', ')}`,
  ];
  if (b.warnings.length > 0) lines.push(`  Warnings: ${b.warnings.join(' | ')}`);
  return lines.join('\n');
}

function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  if (args['list-matrix']) {
    emitResult(listMatrixAxes(), isJson, () => formatMatrixSummary());
    return;
  }
  const opts = collectCliOpts(args);
  if (args.preview) {
    try {
      emitResult(previewGameBlueprint(opts), isJson, formatPreviewText);
    } catch (err) {
      failResult(err?.code || 'PREVIEW_FAILED', err?.message || String(err), err?.suggestedFix || '', {}, isJson);
    }
    return;
  }
  if (!opts.slug) {
    const flags = MATRIX_AXIS_SPECS.map((s) => `[${s.flag} <id>]`).join(' ');
    failResult(
      'MISSING_SLUG',
      `Usage: node tools/new-game.mjs <slug> [--from-prompt "..."] ${flags} [--mode 2d|3d|canvas2d|custom] [--preview] [--list-matrix] [--json]`,
      'Provide a lowercase kebab-case slug, pass --preview to dry-run a blueprint, or pass --list-matrix.',
      {},
      isJson,
    );
  }
  try {
    const res = scaffoldNewGame(opts);
    emitResult(res, isJson, (d) =>
      `[new-game] Scaffolded ${d.title} (${d.mode}, art=${d.artStyle}, genre=${d.genreId}, lighting=${d.lightingMood}, meta=${d.metaProgression}, quality=${d.quality}, target=${d.target}) at ${d.dir}`);
  } catch (err) {
    failResult(err?.code || 'SCAFFOLD_FAILED', err?.message || String(err), err?.suggestedFix || '', {}, isJson);
  }
}

if (isMainModule(import.meta.url)) main();

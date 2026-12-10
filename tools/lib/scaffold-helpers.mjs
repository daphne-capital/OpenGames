/**
 * Template copying, game.json synthesis, and cartridge.ts patching helpers for `tools/new-game.mjs`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { buildControlsAndHowTo } from './matrix.mjs';

const TEXT_EXTS = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.html', '.css', '.md', '.glsl', '.wgsl', '.svg']);

export function slugToTitle(slug) {
  return slug.split('-').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
}

export function escapeForExt(ext, value) {
  const str = String(value);
  if (ext === '.ts' || ext === '.tsx' || ext === '.js' || ext === '.mjs') {
    return JSON.stringify(str).slice(1, -1).replace(/'/g, "\\'");
  }
  return ext === '.json' ? JSON.stringify(str).slice(1, -1) : str;
}

export function copyTemplateDir(srcDir, destDir, tokens) {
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

export function buildDescription({ title, mode, genre, rawDescription }) {
  const custom = String(rawDescription ?? '').trim();
  if (custom.length >= 10) return custom.slice(0, 500);
  return `${title} is a fast-paced ${mode.toUpperCase()} ${genre.toLowerCase()} browser game featuring responsive universal controls, deterministic simulation, and procedural WebAudio.`;
}

export function defaultTourStops() {
  return [
    { id: 'title', label: 'Title Screen', query: 'dev=1&manual=1', seconds: 0.5 },
    { id: 'early-play', label: 'Early Gameplay', query: 'dev=1&auto=1&bot=1&manual=1', seconds: 5 },
    { id: 'mid-action', label: 'Mid-Game Action & Audio', query: 'dev=1&auto=1&bot=1', seconds: 4, listen: true },
  ];
}

export function defaultGameJson({ slug, title, description, blueprint, quality, target, languages, includeViewport }) {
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
    hudStyle: blueprint.hudStyle,
    tone: blueprint.tone,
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

export function patchCartridgeSource(cartSrc, { blueprint, quality, target, languages, customDescription, includeViewport }) {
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
    ['hudStyle', `'${esc(blueprint.hudStyle)}'`],
    ['tone', `'${esc(blueprint.tone)}'`],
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

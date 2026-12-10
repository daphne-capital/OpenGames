import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HUD_STYLE_IDS, getHudStyleRecipe, getToneRecipe } from '../core/matrix-axes.ts';
import type { GameMeta } from '../core/types.ts';
import { createBotInputAdapter } from '../input/input-manager.ts';
import '../input/menu-focus.ts';
import { createI18n, toBoxPseudolocale } from './i18n.ts';
import './shell.ts';
import { HUD_STYLE_CSS_TOKENS, VISUAL_PRESET_THEMES } from './theme.ts';

const REQUIRED_SHELL_KEYS = [
  'play',
  'paused',
  'resume',
  'restart',
  'settings',
  'howToPlay',
  'masterVol',
  'musicVol',
  'sfxVol',
  'quality',
  'reducedMotion',
  'language',
  'gameOver',
  'victory',
  'score',
  'playAgain',
  'pressToStart',
  'noWebgl',
] as const;

const SAMPLE_META: GameMeta = {
  id: 'star-runner',
  title: 'Star Runner',
  subtitle: 'Hyperlane Arcade',
  mode: '2d',
  languages: ['en', 'es', 'fr'],
  strings: {
    en: {
      playGame: 'Play Game',
      finalScore: 'Score: {score}',
      waveBanner: 'Wave 3 - {sector}',
    },
    es: {
      play: 'Jugar',
      gameOver: 'Fin del Juego',
      finalScore: 'Puntos: {score}',
    },
    fr: {
      play: 'Jouer',
      victory: 'Victoire !',
    },
  },
};

describe('createI18n', () => {
  it('provides built-in English defaults for all required shell labels', () => {
    const i18n = createI18n({ id: 'minimal', title: 'Minimal', mode: '2d' }, '');
    assert.equal(i18n.lang, 'en');
    for (const key of REQUIRED_SHELL_KEYS) {
      const value = i18n.t(key);
      assert.ok(value.length > 0 && value !== key, `Expected English default for "${key}", got "${value}"`);
    }
    assert.equal(i18n.t('title'), 'Minimal');
  });

  it('supports multi-language override, live setLang listeners, and English fallback', () => {
    const i18n = createI18n(SAMPLE_META, '?lang=es');
    assert.equal(i18n.lang, 'es');
    assert.equal(i18n.t('play'), 'Jugar');
    assert.equal(i18n.t('gameOver'), 'Fin del Juego');
    assert.equal(i18n.t('resume'), 'Resume');

    const seen: string[] = [];
    const unsub = i18n.onChange((lang) => seen.push(lang));
    i18n.setLang('fr');
    assert.equal(i18n.lang, 'fr');
    assert.equal(i18n.t('play'), 'Jouer');
    assert.equal(i18n.t('victory'), 'Victoire !');
    assert.deepEqual(seen, ['fr']);

    unsub();
    i18n.setLang('en');
    assert.deepEqual(seen, ['fr']);
  });

  it('interpolates {score} and named {var} placeholders cleanly', () => {
    const i18n = createI18n(SAMPLE_META, '?lang=es');
    assert.equal(i18n.t('finalScore', { score: 14250 }), 'Puntos: 14250');
    i18n.setLang('en');
    assert.equal(i18n.t('finalScore', { score: 99 }), 'Score: 99');
    assert.equal(i18n.t('waveBanner', { sector: 'Orion' }), 'Wave 3 - Orion');
    assert.equal(i18n.t('waveBanner'), 'Wave 3 - {sector}');
  });

  it('supports ?lang=xx box-pseudolocale keeping {vars} and numbers intact', () => {
    assert.equal(toBoxPseudolocale('Play Game'), '□□□□ □□□□');
    assert.equal(toBoxPseudolocale('Wave 12: {score} pts'), '□□□□ 12: {score} □□□');

    const i18n = createI18n(SAMPLE_META, '?lang=xx');
    assert.equal(i18n.lang, 'xx');
    assert.equal(i18n.t('playGame'), '□□□□ □□□□');
    assert.equal(i18n.t('finalScore', { score: 8400 }), '□□□□□: 8400');
    assert.equal(i18n.t('waveBanner'), '□□□□ 3 - {sector}');
    assert.ok(i18n.t('noWebgl').includes('2'), 'WebGL2 digit must remain intact in lang=xx');
  });

  it('imports UI theme and headless bot input safely in Node', () => {
    assert.equal(Object.keys(VISUAL_PRESET_THEMES).length, 6);
    assert.equal(Object.keys(HUD_STYLE_CSS_TOKENS).length, HUD_STYLE_IDS.length);
    for (const id of HUD_STYLE_IDS) {
      assert.ok(HUD_STYLE_CSS_TOKENS[id].radius.length > 0);
      assert.equal(getHudStyleRecipe(id).id, id);
    }
    assert.equal(getToneRecipe('cozy-wholesome').juiceScale, 0.72);
    assert.equal(getToneRecipe('unknown').id, 'custom');
    const bot = createBotInputAdapter({ jump: { keys: ['Space'] }, left: { moveAxis: 'left' } });
    bot.beginTick();
    bot.tap('jump');
    bot.setMove(-1, 0);
    const snap = bot.commitTick();
    assert.equal(snap.pressed('jump'), true);
    assert.equal(snap.held('left'), true);
    assert.equal(snap.moveX, -1);
  });
});

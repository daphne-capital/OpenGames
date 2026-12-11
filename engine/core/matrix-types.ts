/**
 * OpenGames Matrix Axis ID Union Types (`matrix-types.ts`).
 * Pure TypeScript union definitions re-exported by `types.ts` so master contracts stay lean
 * while supporting all 36 Matrix axes with zero runtime overhead.
 */

export type MusicTimbreId =
  | 'synth'
  | 'lofi-keys'
  | 'acoustic-pluck'
  | 'dark-drone'
  | 'industrial'
  | 'jazz-brush'
  | 'harpsichord'
  | 'tribal-drums'
  | 'fm-16bit'
  | 'synth-arp'
  | 'cathedral-organ'
  | 'electric-piano'
  | 'space-pad'
  | 'bowed-strings'
  | 'muted-twang'
  | 'glitch-bitcrush'
  | 'sonar-pulse'
  | 'koto-shamisen'
  | 'brass-fanfare'
  | 'steel-drum'
  | 'sub-bass-dub'
  | 'marimba-wood'
  | 'sitar-drone'
  | 'accordion-folk'
  | 'choir-pad'
  | 'shakuhachi-flute'
  | 'kalimba-thumb'
  | 'acid-303-bass'
  | 'harp-celesta';

export type LightingMoodId =
  | 'golden-hour'
  | 'noir-chiaroscuro'
  | 'overcast-mist'
  | 'neon-night'
  | 'candlelit-warm'
  | 'harsh-desert'
  | 'abyssal-biolum'
  | 'moonlit-silver'
  | 'storm-electric'
  | 'dawn-pastel'
  | 'studio-flat'
  | 'aurora-polar'
  | 'volcanic-ember'
  | 'underwater-caustics'
  | 'eclipse-crimson'
  | 'foggy-gaslamp'
  | 'neon-rain-wet'
  | 'sunlit-dust-motes'
  | 'biolum-cavern-indigo'
  | 'zen-morning-mist'
  | 'fluorescent-mall-haze'
  | 'torchlit-colosseum'
  | 'savanna-golden-dust'
  | 'jade-canopy-dapple'
  | 'aegean-sunset-amber'
  | 'nordic-fjord-twilight'
  | 'club-strobe-magenta'
  | 'bamboo-emerald-mist'
  | 'lighthouse-beacon-fog'
  | 'arcade-blacklight-uv'
  | 'celestial-starlight'
  | 'custom';

export type MetaProgressionId =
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

export type PacingId =
  | 'zen-meditative'
  | 'contemplative-turn'
  | 'steady-adventure'
  | 'tactical-deliberate'
  | 'brisk-arcade'
  | 'frantic-bullethell'
  | 'micro-burst-5sec'
  | 'slow-burn-tension'
  | 'rhythm-locked'
  | 'escalating-crescendo'
  | 'turn-timed-blitz'
  | 'custom';

export type ControlSchemeId =
  | 'universal-hybrid'
  | 'one-hand-tap'
  | 'pointer-drag-drop'
  | 'twin-stick-aim'
  | 'keyboard-precision'
  | 'mouse-only-tactical'
  | 'typing-keyboard'
  | 'touch-gesture-swipe'
  | 'gamepad-first'
  | 'accessibility-one-switch'
  | 'radial-wheel-menu'
  | 'voice-or-macro-hotkeys'
  | 'custom';

export type ColorPaletteMoodId =
  | 'style-native'
  | 'high-contrast-accessible'
  | 'colorblind-okabe-ito'
  | 'warm-sunset-analogous'
  | 'cool-nordic-triad'
  | 'acid-cyber-complementary'
  | 'sepia-archival'
  | 'pastel-macaron'
  | 'monochrome-accent'
  | 'jewel-rich'
  | 'earth-terracotta'
  | 'colorblind-deuteranopia-safe'
  | 'cyber-amber-terminal'
  | 'botanical-sage-cream'
  | 'custom';

export type FailStateStyleId =
  | 'permadeath-run'
  | 'checkpoint-retry'
  | 'lives-arcade'
  | 'hp-respawn-penalty'
  | 'no-fail-cozy'
  | 'undo-turn-rewind'
  | 'extraction-lose-loot'
  | 'time-over-score'
  | 'ironman-hardcore'
  | 'bankruptcy-debt-bailout'
  | 'narrative-branch-consequence'
  | 'custom';

export type CombatStyleId =
  | 'non-violent-puzzle'
  | 'melee-combo-parry'
  | 'projectile-ranged'
  | 'turn-tactical-grid'
  | 'card-synergy-combo'
  | 'stealth-takedown'
  | 'physics-collision-knockback'
  | 'tower-automated'
  | 'economy-trade-outbid'
  | 'dodge-graze-survival'
  | 'custom';

export type AiBehaviorId =
  | 'pattern-choreographed'
  | 'swarm-flocking'
  | 'tactical-flanking'
  | 'stealth-patrol-alert'
  | 'adaptive-director'
  | 'utility-colony-needs'
  | 'card-heuristic-bot'
  | 'racing-spline-rival'
  | 'boss-phase-scripted'
  | 'passive-ambient-wildlife'
  | 'custom';

export type VfxDensityId =
  | 'minimal-clean'
  | 'crisp-tactile'
  | 'juicy-arcade'
  | 'cinematic-atmospheric'
  | 'retro-pixel-burst'
  | 'ink-calligraphic'
  | 'reduced-accessibility'
  | 'custom';

export type SessionLengthId =
  | 'micro-2min'
  | 'coffee-break-5min'
  | 'arcade-10min'
  | 'roguelike-25min'
  | 'campaign-episodic'
  | 'endless-chill'
  | 'daily-one-shot'
  | 'custom';

export type EconomyModelId =
  | 'none-pure-skill'
  | 'score-multiplier-chain'
  | 'single-gold-shop'
  | 'multi-resource-gather'
  | 'energy-action-points'
  | 'ammo-scarcity-survival'
  | 'deck-mana-curve'
  | 'market-supply-demand'
  | 'gacha-loot-drops'
  | 'custom';

export type NarrativeDeliveryId =
  | 'none-pure-arcade'
  | 'environmental-props'
  | 'bark-floating-bubbles'
  | 'visual-novel-portraits'
  | 'codex-lore-entries'
  | 'radio-codec-comms'
  | 'branching-choice-tree'
  | 'procedural-chronicle-log'
  | 'custom';

export type PhysicsFeelId =
  | 'snappy-instant'
  | 'weighty-momentum'
  | 'floaty-low-gravity'
  | 'drifty-ice-arc'
  | 'tank-heavy-turn'
  | 'elastic-bouncy'
  | 'grid-step-crisp'
  | 'tactile-board-snap'
  | 'custom';

export type CameraJuiceId =
  | 'locked-static'
  | 'gentle-follow'
  | 'dynamic-lookahead'
  | 'cinematic-dolly-zoom'
  | 'punched-impact-shake'
  | 'tactical-pan-zoom'
  | 'motion-safe-reduced'
  | 'custom';

export type ProgressionCurveId =
  | 'flat-skill-pure'
  | 'linear-steady'
  | 'exponential-power-fantasy'
  | 'horizontal-sidegrades'
  | 'rock-paper-scissors-counter'
  | 'diminishing-mastery'
  | 'risk-curse-tradeoff'
  | 'seasonal-prestige-reset'
  | 'custom';

export type WorldScaleId =
  | 'single-screen-board'
  | 'compact-arena'
  | 'multi-room-dungeon'
  | 'scrolling-corridor'
  | 'open-zone-region'
  | 'planetary-archipelago'
  | 'cosmic-star-sector'
  | 'custom';

export type SoundMixId =
  | 'balanced-studio'
  | 'punchy-sfx-forward'
  | 'music-driven-groove'
  | 'atmospheric-reverb-bed'
  | 'asmr-tactile-quiet'
  | 'retro-mono-crunch'
  | 'streamer-safe-no-music'
  | 'custom';

export type UiDensityId =
  | 'zero-chrome-diegetic'
  | 'minimal-corner-chips'
  | 'balanced-arcade-bar'
  | 'tactical-multi-panel'
  | 'spreadsheet-strategy-rich'
  | 'mobile-thumb-large'
  | 'accessibility-large-text'
  | 'custom';

export type AccessibilityPresetId =
  | 'standard'
  | 'reduced-motion-safe'
  | 'colorblind-assisted'
  | 'high-visibility-large'
  | 'one-hand-assist'
  | 'slow-mo-assist'
  | 'audio-captions-visual'
  | 'zero-flashing-photosensitive'
  | 'custom';

export type ProceduralAudioFoleyId =
  | 'arcade-crisp'
  | 'wood-paper-tabletop'
  | 'metallic-industrial'
  | 'organic-nature-water'
  | 'retro-bitcrushed'
  | 'orchestral-resonant'
  | 'sci-fi-laser-synth'
  | 'custom';

export type AnimationStyleId =
  | 'smooth-60fps'
  | 'snappy-2frame-pixel'
  | 'stepped-stopmotion-12fps'
  | 'squash-stretch-cartoon'
  | 'procedural-ik-spring'
  | 'card-flip-slide-tween'
  | 'physics-ragdoll-pendulum'
  | 'minimal-fade-cut'
  | 'custom';

export type ScoringStructureId =
  | 'raw-points-highscore'
  | 'par-stars-3tier'
  | 'speedrun-timer-medal'
  | 'survival-time-waves'
  | 'completion-percentage'
  | 'story-endings-collected'
  | 'elo-rank-ladder'
  | 'cozy-unscored-sandbox'
  | 'custom';

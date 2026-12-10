/**
 * CLI wrapper around the Universal 16-Axis Composable Game Matrix (`engine/core/matrix.ts`).
 * Re-exports canonical TS catalogs via Node 22 native type-stripping (zero duplication),
 * defines single-source `MATRIX_AXIS_SPECS` metadata, and builds copy, DESIGN.md, and summaries.
 */

export { ART_STYLE_IDS, ART_STYLE_RECIPES } from '../../engine/core/art-recipes.ts';
export {
  GENRE_IDS, PLAY_STYLE_IDS, CAMERA_STYLE_IDS, VIEWPORT_ORIENTATIONS,
  GENRE_RECIPES, PLAY_STYLE_RECIPES, CAMERA_STYLE_RECIPES,
} from '../../engine/core/genre-catalog.ts';
export {
  SETTING_IDS, LOOP_STYLE_IDS, AUDIO_STYLE_IDS, PHYSICS_MODEL_IDS, PLAYER_MODE_IDS,
  DIFFICULTY_CURVE_IDS, WORLD_GEN_IDS, HUD_STYLE_IDS, TONE_IDS,
  LIGHTING_MOOD_IDS, META_PROGRESSION_IDS,
  SETTING_RECIPES, LOOP_STYLE_RECIPES, AUDIO_STYLE_RECIPES, PHYSICS_MODEL_RECIPES, PLAYER_MODE_RECIPES,
  DIFFICULTY_CURVE_RECIPES, WORLD_GEN_RECIPES, HUD_STYLE_RECIPES, TONE_RECIPES,
  LIGHTING_MOOD_RECIPES, META_PROGRESSION_RECIPES,
} from '../../engine/core/matrix-axes.ts';
export { suggestMatrixFromPrompt } from '../../engine/core/matrix-prompt.ts';
export { composeGameBlueprint, listMatrixAxes } from '../../engine/core/matrix.ts';

import { ART_STYLE_IDS, ART_STYLE_RECIPES } from '../../engine/core/art-recipes.ts';
import {
  CAMERA_STYLE_IDS, CAMERA_STYLE_RECIPES, GENRE_IDS, GENRE_RECIPES,
  PLAY_STYLE_IDS, PLAY_STYLE_RECIPES, VIEWPORT_ORIENTATIONS,
} from '../../engine/core/genre-catalog.ts';
import {
  AUDIO_STYLE_IDS, AUDIO_STYLE_RECIPES, DIFFICULTY_CURVE_IDS, DIFFICULTY_CURVE_RECIPES,
  HUD_STYLE_IDS, HUD_STYLE_RECIPES, LIGHTING_MOOD_IDS, LIGHTING_MOOD_RECIPES,
  LOOP_STYLE_IDS, LOOP_STYLE_RECIPES, META_PROGRESSION_IDS, META_PROGRESSION_RECIPES,
  PHYSICS_MODEL_IDS, PHYSICS_MODEL_RECIPES, PLAYER_MODE_IDS, PLAYER_MODE_RECIPES,
  SETTING_IDS, SETTING_RECIPES, TONE_IDS, TONE_RECIPES, WORLD_GEN_IDS, WORLD_GEN_RECIPES,
} from '../../engine/core/matrix-axes.ts';
import { listMatrixAxes } from '../../engine/core/matrix.ts';

/** Single-source descriptors for all composable matrix CLI flags, blueprint keys, and game.json fields. */
export const MATRIX_AXIS_SPECS = Object.freeze([
  Object.freeze({ optKey: 'art', cliKey: 'art', flag: '--art', bpKey: 'art', metaKey: 'artStyle', allowed: ART_STYLE_IDS, code: 'INVALID_ART_STYLE' }),
  Object.freeze({ optKey: 'genreId', cliKey: 'genre-id', flag: '--genre-id', bpKey: 'genre', metaKey: 'genreId', allowed: GENRE_IDS, code: 'INVALID_GENRE_ID' }),
  Object.freeze({ optKey: 'play', cliKey: 'play', flag: '--play', bpKey: 'play', metaKey: 'playStyle', allowed: PLAY_STYLE_IDS, code: 'INVALID_PLAY_STYLE' }),
  Object.freeze({ optKey: 'camera', cliKey: 'camera', flag: '--camera', bpKey: 'camera', metaKey: 'cameraStyle', allowed: CAMERA_STYLE_IDS, code: 'INVALID_CAMERA_STYLE' }),
  Object.freeze({ optKey: 'setting', cliKey: 'setting', flag: '--setting', bpKey: 'setting', metaKey: 'setting', allowed: SETTING_IDS, code: 'INVALID_SETTING' }),
  Object.freeze({ optKey: 'loop', cliKey: 'loop', flag: '--loop', bpKey: 'loop', metaKey: 'loopStyle', allowed: LOOP_STYLE_IDS, code: 'INVALID_LOOP_STYLE' }),
  Object.freeze({ optKey: 'audio', cliKey: 'audio', flag: '--audio', bpKey: 'audio', metaKey: 'audioStyle', allowed: AUDIO_STYLE_IDS, code: 'INVALID_AUDIO_STYLE' }),
  Object.freeze({ optKey: 'physics', cliKey: 'physics', flag: '--physics', bpKey: 'physics', metaKey: 'physicsModel', allowed: PHYSICS_MODEL_IDS, code: 'INVALID_PHYSICS_MODEL' }),
  Object.freeze({ optKey: 'players', cliKey: 'players', flag: '--players', bpKey: 'players', metaKey: 'playerMode', allowed: PLAYER_MODE_IDS, code: 'INVALID_PLAYER_MODE' }),
  Object.freeze({ optKey: 'difficulty', cliKey: 'difficulty', flag: '--difficulty', bpKey: 'difficulty', metaKey: 'difficultyCurve', allowed: DIFFICULTY_CURVE_IDS, code: 'INVALID_DIFFICULTY' }),
  Object.freeze({ optKey: 'worldGen', cliKey: 'world-gen', flag: '--world-gen', bpKey: 'worldGen', metaKey: 'worldGen', allowed: WORLD_GEN_IDS, code: 'INVALID_WORLD_GEN' }),
  Object.freeze({ optKey: 'hudStyle', cliKey: 'hud-style', flag: '--hud-style', bpKey: 'hudStyle', metaKey: 'hudStyle', allowed: HUD_STYLE_IDS, code: 'INVALID_HUD_STYLE' }),
  Object.freeze({ optKey: 'tone', cliKey: 'tone', flag: '--tone', bpKey: 'tone', metaKey: 'tone', allowed: TONE_IDS, code: 'INVALID_TONE' }),
  Object.freeze({ optKey: 'lighting', cliKey: 'lighting', flag: '--lighting', bpKey: 'lightingMood', metaKey: 'lightingMood', allowed: LIGHTING_MOOD_IDS, code: 'INVALID_LIGHTING_MOOD' }),
  Object.freeze({ optKey: 'metaProg', cliKey: 'meta-prog', flag: '--meta-prog', bpKey: 'metaProgression', metaKey: 'metaProgression', allowed: META_PROGRESSION_IDS, code: 'INVALID_META_PROGRESSION' }),
  Object.freeze({ optKey: 'orientation', cliKey: 'orientation', flag: '--orientation', bpKey: 'orientation', metaKey: null, allowed: VIEWPORT_ORIENTATIONS, code: 'INVALID_ORIENTATION' }),
]);

const EXTRA_META_KEYS = Object.freeze(['genreProfile', 'viewport']);

/** Pick all 16-axis matrix metadata fields (+ `genreProfile`, `viewport`) from a `game.json` object. */
export function pickMatrixMeta(obj, { includeNull = false } = {}) {
  const src = obj ?? {};
  const out = {};
  for (const spec of MATRIX_AXIS_SPECS) {
    if (!spec.metaKey) continue;
    if (src[spec.metaKey] !== undefined) out[spec.metaKey] = src[spec.metaKey];
    else if (includeNull) out[spec.metaKey] = null;
  }
  for (const k of EXTRA_META_KEYS) {
    if (src[k] !== undefined) out[k] = src[k];
    else if (includeNull) out[k] = null;
  }
  return out;
}

/** Map a `ComposedGameBlueprint` into its canonical `game.json` / `GameMeta` matrix field record. */
export function blueprintToMatrixMeta(bp) {
  const out = { genreProfile: bp.genreProfile };
  for (const spec of MATRIX_AXIS_SPECS) {
    if (spec.metaKey) out[spec.metaKey] = bp[spec.bpKey];
  }
  return out;
}

// Compact [3 howToPlay steps (25-180 chars each), primary controls] per PlayStyleId
const PLAY_COPY = {
  'realtime-action': [[
    'Move smoothly across the arena to collect objectives and evade telegraphed attacks.',
    'Trigger your primary action and dodge timing to chain combos and build multipliers.',
    'Survive escalating threat waves to master each encounter and beat your best score.',
  ], [['Move', 'WASD / Arrow Keys / Left Stick / Touch'], ['Primary Action', 'Space / Left Click / Gamepad A']]],
  'precision-platformer': [[
    'Run, jump, and time your air control cleanly across gaps, ledges, and moving hazards.',
    'Use coyote jumps, dashes, and collectibles to reach checkpoints and hidden routes.',
    'Clear escalating obstacle courses quickly while keeping your health and streak intact.',
  ], [['Move', 'A/D / Left/Right Arrows / Left Stick'], ['Jump', 'Space / W / Up Arrow / Gamepad A'], ['Dash / Action', 'Shift / J / Gamepad X']]],
  'twin-stick-aim': [[
    'Weave through incoming swarms while aiming independently toward high-priority targets.',
    'Collect energy drops and powerups to upgrade firepower before elite enemies arrive.',
    'Maintain continuous movement and firing lanes to survive escalating arena waves.',
  ], [['Move', 'WASD / Left Stick / Left Touch Stick'], ['Aim & Fire', 'Mouse + Left Click / Right Stick'], ['Dash / Dodge', 'Space / Shift / Gamepad A']]],
  'pointer-tactile': [[
    'Click or tap active tiles, clusters, or targets on the board to score and clear goals.',
    'Plan each selection carefully to set up chain reactions before turns or timers run out.',
    'Complete escalating boards cleanly to unlock tougher stages and beat your best score.',
  ], [['Select / Interact', 'Left Click / Tap / Space / Enter'], ['Move Cursor', 'Mouse / Arrow Keys / WASD'], ['Undo / Reset', 'Z / R']]],
  'drag-and-drop': [[
    'Drag and drop cards, pieces, or parts onto highlighted target zones to trigger effects.',
    'Combine synergistic placements in order to maximize combos and conserve key resources.',
    'Resolve each round cleanly and adapt your strategy as tougher encounters unfold.',
  ], [['Drag & Place', 'Left Click Drag / Touch Drag'], ['Select / Confirm', 'Space / Enter / Right Click Cancel']]],
  'turn-based': [[
    'Inspect unit ranges, terrain bonuses, and enemy intent indicators before acting.',
    'Select pieces on the grid to reposition, attack, or trigger tactical abilities each turn.',
    'Outmaneuver opposing forces across multi-turn engagements to secure every objective.',
  ], [['Select / Command', 'Left Click / Tap / Enter'], ['Move Cursor', 'Mouse / WASD / Arrow Keys'], ['End Turn', 'Space / E']]],
  'realtime-with-pause': [[
    'Place structures, issue orders, and allocate resources while watching enemy advance lanes.',
    'Toggle tactical pause at any moment to inspect threats and queue coordinated commands.',
    'Upgrade defenses and economy steadily to repel increasingly formidable waves.',
  ], [['Select / Build', 'Left Click / Tap'], ['Tactical Pause', 'Space'], ['Pan Camera', 'WASD / Arrow Keys / Right Drag']]],
  'first-person-look': [[
    'Click the viewport to lock aim, then sweep corridors and watch for telegraphed threats.',
    'Strafe with movement keys while lining up precise shots on weak points and objectives.',
    'Manage ammo, cover, and health pickups to clear escalating combat sectors.',
  ], [['Move / Strafe', 'WASD / Left Stick'], ['Look / Aim', 'Mouse (Pointer Lock) / Right Stick'], ['Fire / Primary', 'Left Click / Space / Gamepad RT']]],
  'vehicle-steering': [[
    'Steer smoothly through gates, apexes, or flight corridors while reading upcoming markers.',
    'Use boost bursts on straightaways and feathered braking to hold tight racing lines.',
    'Chain clean sectors and pickups to outpace rivals and set a record run.',
  ], [['Steer', 'A/D or WASD / Arrow Keys / Left Stick'], ['Boost / Throttle', 'Space / Shift / Gamepad A']]],
  'rhythm-timing': [[
    'Watch approaching beat markers and strike the matching lanes cleanly on the judgement line.',
    'Chain accurate hits on the beat to raise your combo multiplier and charge fever mode.',
    'Hold steady timing through faster patterns to achieve a high-rank clear.',
  ], [['Hit Lanes', 'D / F / J / K / Arrow Keys / Tap Lanes'], ['Fever / Special', 'Space / Enter / Gamepad A']]],
  'idle-incremental': [[
    'Tap or click generators to harvest resources and unlock automated production tiers.',
    'Reinvest earnings into synergistic upgrades that multiply output every cycle.',
    'Reach milestone goals and prestige tiers to expand your operation even faster.',
  ], [['Harvest / Upgrade', 'Left Click / Tap / Space'], ['Navigate Panels', 'Tab / Arrow Keys']]],
  'narrative-choice': [[
    'Read each scene carefully and inspect character reactions and clues before choosing.',
    'Select dialogue or action choices that shape relationships, inventory, and story branches.',
    'Explore multiple paths to uncover key secrets and reach your desired ending.',
  ], [['Choose / Advance', 'Left Click / Tap / Space / Enter'], ['Select Choice', '1-4 / Up/Down Arrows']]],
  'physics-sandbox': [[
    'Grab, place, and link interactive parts inside the playfield to build working contraptions.',
    'Test your build under live physics, observe weak points, and iterate quickly.',
    'Solve each mechanical challenge cleanly or experiment freely to trigger chain reactions.',
  ], [['Grab / Place', 'Left Click Drag / Touch Drag'], ['Rotate / Trigger', 'R / Space / Right Click']]],
  'one-button-timing': [[
    'Watch visual wind-ups and rhythm cues closely, then strike on the exact sweet spot.',
    'Chain accurate one-button timing streaks to build momentum and unlock bonus multipliers.',
    'Adapt cleanly as tempo and hazard patterns escalate through each challenge stage.',
  ], [['Primary Timing', 'Space / Left Click / Tap / Gamepad A']]],
  'grid-step-turn': [[
    'Step tile by tile through dungeon corridors while rotating cleanly to inspect corners.',
    'Watch telegraphed monster intents on adjacent tiles before striking, guarding, or retreating.',
    'Map each floor, collect keys and supplies, and descend deeper into tougher strata.',
  ], [['Step / Strafe', 'W/S / A/D / Arrow Keys'], ['Turn Left / Right', 'Q / E'], ['Attack / Interact', 'Space / Left Click']]],
  'reticle-rail': [[
    'Track incoming waves along the flight corridor and sweep your targeting reticle smoothly.',
    'Lead fast targets and trigger lock-on bursts before telegraphed enemy volleys fire.',
    'Maintain combo accuracy across escalating sectors to defeat each corridor boss.',
  ], [['Aim Reticle', 'Mouse / Touch Drag / Left Stick'], ['Fire / Lock-On', 'Left Click / Space / Gamepad A']]],
  'fighting-command': [[
    'Control neutral spacing, read opponent wind-ups, and guard high-damage telegraphed strikes.',
    'Link light, heavy, and special command inputs during recovery windows to extend combos.',
    'Spend meter wisely on reversals and finishers to claim each round cleanly.',
  ], [['Move / Guard', 'A/D / Left/Right Arrows / Left Stick'], ['Light / Heavy', 'J / K / Gamepad X/Y'], ['Special / Dash', 'L / Space / Shift']]],
  'typing-text': [[
    'Type target words or commands accurately as cues appear across the active playfield.',
    'Maintain crisp spelling streaks to accelerate combos and clear priority threats first.',
    'Keep calm under rising tempo to complete each chapter and record a high accuracy score.',
  ], [['Type Input', 'Keyboard Letters'], ['Submit / Confirm', 'Enter / Space'], ['Backspace', 'Backspace']]],
  custom: [[
    'Interact with the playfield using pointer, keyboard, gamepad, or touch controls.',
    'Follow on-screen cues and telegraphs to build score and advance through each stage.',
    'Master the core mechanics to complete every objective and set a new personal record.',
  ], [['Primary Action', 'Left Click / Space / Enter / Gamepad A'], ['Move / Navigate', 'WASD / Arrow Keys / Left Stick']]],
};

const GENRE_HOWTO = {
  'card-deckbuilder': [
    'Drag cards from your hand onto targets or the play zone using your available energy.',
    'Read telegraphed enemy intents to balance attack combos, block, and deck synergies.',
    'Draft stronger cards after each battle to overcome escalating encounters and bosses.',
  ],
  'shmup-bullet-hell': [
    'Weave your craft cleanly through patterned enemy volleys while keeping fire on target.',
    'Collect power crystals and trigger defensive bombs when dense bullet curtains close in.',
    'Defeat escalating squadron waves and multi-phase bosses to reach a top arcade score.',
  ],
  'tower-defense': [
    'Place complementary towers along chokepoints to cover enemy paths before waves begin.',
    'Earn salvage from defeated foes to upgrade key turrets or pause to adjust your layout.',
    'Protect your core through escalating armored, swift, and boss waves to claim victory.',
  ],
  'tactical-srpg': [
    'Select squad units on the tactical grid and move into high-ground or flanking positions.',
    'Check enemy attack ranges and preview damage before committing strikes or support skills.',
    'Coordinate turn order across your party to defeat enemy commanders and clear each map.',
  ],
  'auto-battler': [
    'Draft units or modules during prep phase and arrange formations to activate trait synergies.',
    'Start the simulated battle to watch your squad execute positioning and target priorities.',
    'Adapt your roster and upgrades between rounds to outscale rival fleets and bosses.',
  ],
  'mystery-detective': [
    'Examine each scene carefully to gather physical evidence, statements, and timeline clues.',
    'Cross-reference leads on your deduction board to expose contradictions and narrow suspects.',
    'Present decisive evidence at each chapter climax to solve the case cleanly.',
  ],
  'arcade-pinball-breaker': [
    'Aim your launch and time paddle or flipper rebounds to carve lanes into high-value targets.',
    'Catch falling multiball and weapon powerups while keeping every ball alive in play.',
    'Chain unbroken bumper and brick combos to clear escalating tables and beat your best score.',
  ],
};

/** Build tailored 3-step `howToPlay` (25-180 chars/step) and `controls` for a composed blueprint. */
export function buildControlsAndHowTo(bp) {
  const play = bp?.play ?? 'custom';
  const genre = bp?.genre ?? 'custom';
  const [defaultSteps, rawControls] = PLAY_COPY[play] ?? PLAY_COPY.custom;
  const controls = rawControls.map(([action, keys]) => ({ action, keys }));
  controls.push({ action: 'Pause', keys: 'Escape / P' });
  return { howToPlay: (GENRE_HOWTO[genre] ?? defaultSteps).slice(), controls };
}

/** Generate a rich `DESIGN.md` brief with the 16-Axis Matrix, craft targets, primitives, and playbook. */
export function buildMatrixDesignMd({ slug, title, description, quality, target, blueprint: bp }) {
  const r = bp?.recipes ?? {};
  const artR = r.art ?? ART_STYLE_RECIPES[bp.art] ?? ART_STYLE_RECIPES.custom;
  const genR = r.genre ?? GENRE_RECIPES[bp.genre] ?? GENRE_RECIPES.custom;
  const playR = r.play ?? PLAY_STYLE_RECIPES[bp.play] ?? PLAY_STYLE_RECIPES.custom;
  const camR = r.camera ?? CAMERA_STYLE_RECIPES[bp.camera] ?? CAMERA_STYLE_RECIPES.custom;
  const setR = r.setting ?? SETTING_RECIPES[bp.setting] ?? SETTING_RECIPES.custom;
  const loopR = r.loop ?? LOOP_STYLE_RECIPES[bp.loop] ?? LOOP_STYLE_RECIPES.custom;
  const audR = r.audio ?? AUDIO_STYLE_RECIPES[bp.audio] ?? AUDIO_STYLE_RECIPES.custom;
  const phyR = r.physics ?? PHYSICS_MODEL_RECIPES[bp.physics] ?? PHYSICS_MODEL_RECIPES.custom;
  const plyR = r.players ?? PLAYER_MODE_RECIPES[bp.players] ?? PLAYER_MODE_RECIPES.custom;
  const difR = r.difficulty ?? DIFFICULTY_CURVE_RECIPES[bp.difficulty] ?? DIFFICULTY_CURVE_RECIPES.custom;
  const wgnR = r.worldGen ?? WORLD_GEN_RECIPES[bp.worldGen] ?? WORLD_GEN_RECIPES.custom;
  const hudR = r.hudStyle ?? HUD_STYLE_RECIPES[bp.hudStyle] ?? HUD_STYLE_RECIPES.custom;
  const tonR = r.tone ?? TONE_RECIPES[bp.tone] ?? TONE_RECIPES.custom;
  const litR = r.lightingMood ?? LIGHTING_MOOD_RECIPES[bp.lightingMood] ?? LIGHTING_MOOD_RECIPES.custom;
  const metR = r.metaProgression ?? META_PROGRESSION_RECIPES[bp.metaProgression] ?? META_PROGRESSION_RECIPES.custom;
  const craft = bp.craftTargets;
  const vp = bp.viewport;
  const { controls } = buildControlsAndHowTo(bp);
  const chk = (a, b) => (a === b ? 'x' : ' ');
  return [
    `# ${title} (\`${slug}\`) — Game Design Brief`, '',
    '## 1. Identity & Gameplay Hook',
    `- **Title**: ${title} | **Quality**: \`${quality}\` | **Target**: \`${target}\` | **Playbook**: \`${bp.playbook}\``,
    `- **Gameplay Hook**: ${description}`, '',
    '## 2. 16-Axis Composable Universal Matrix',
    '| Axis | ID | Direction & Defaults |',
    '| :--- | :--- | :--- |',
    `| **1. Art Style** | \`${bp.art}\` | ${artR.label} (preset \`${bp.preset}\`, surface \`${artR.surfaceKind}\`, terrain \`${artR.terrain2dKind}\`) |`,
    `| **2. Genre** | \`${bp.genre}\` | ${bp.genreLabel} (profile \`${bp.genreProfile}\`) |`,
    `| **3. Play Style** | \`${bp.play}\` | ${playR.label} (touch \`${bp.touchLayout}\`, tick \`${bp.tickRate}Hz\`) |`,
    `| **4. Camera** | \`${bp.camera}\` | ${camR.label} (world plane \`${camR.worldPlane}\`) |`,
    `| **5. Renderer & Viewport** | \`${bp.mode}\` | ${vp.width}x${vp.height} (\`${bp.orientation}\`) |`,
    `| **6. Setting / Universe** | \`${bp.setting}\` | ${setR.label} — props: ${setR.propVocabulary.join(', ')} (${setR.lightingCue}) |`,
    `| **7. Progression Loop** | \`${bp.loop}\` | ${loopR.label} — ${loopR.winCondition} (${loopR.escalationCue}) |`,
    `| **8. Audio Soundscape** | \`${bp.audio}\` | ${audR.label} (music \`${bp.musicMood}\`, ${audR.bpm} BPM, SFX: ${audR.sfxPalette.join(', ')}) |`,
    `| **9. Physics / Sim Model** | \`${bp.physics}\` | ${phyR.label} (${phyR.primitives.join(', ')}) |`,
    `| **10. Player Structure** | \`${bp.players}\` | ${plyR.label} — ${plyR.botRole} |`,
    `| **11. Difficulty Curve** | \`${bp.difficulty}\` | ${difR.label} (telegraph \`>= ${difR.telegraphMinSec}s\`, hurtbox \`${difR.hurtboxScale}x\`, undo \`${difR.allowUndo}\`) — ${difR.pacingNote} |`,
    `| **12. World Structure** | \`${bp.worldGen}\` | ${wgnR.label} — ${wgnR.structureNote} |`,
    `| **13. HUD & UI Style** | \`${bp.hudStyle}\` | ${hudR.label} — ${hudR.layoutCue} (${hudR.borderTreatment}) |`,
    `| **14. Narrative Tone** | \`${bp.tone}\` | ${tonR.label} (juice \`${tonR.juiceScale}x\`) — ${tonR.copyVoice} |`,
    `| **15. Lighting Mood** | \`${bp.lightingMood}\` | ${litR.label} (exposure \`${litR.exposureScale}x\`, contrast \`${litR.contrastScale}x\`, fog \`${litR.fogDensityScale}x\`) |`,
    `| **16. Meta-Progression** | \`${bp.metaProgression}\` | ${metR.label} (save \`${metR.usesSaveStore}\`, keys: ${metR.persistKeys.join(', ')}) — ${metR.replayHook} |`, '',
    '## 3. Craft Targets & Recommended `@engine` Primitives',
    `- **Focal Scale**: \`>= ${craft.minFocalPx}px\` | **Depth Layers**: \`>= ${craft.minDepthLayers}\` | **Pixel Art**: \`${craft.pixelArt}\``,
    `- **Bloom Budget**: \`strength <= ${craft.bloomStrength}\`, \`threshold >= ${craft.bloomThreshold}\``,
    `- **Engine Primitives**: ${bp.enginePrimitives.map((p) => `\`${p}\``).join(', ')}`, '',
    '## 4. Quality & Scope Checklists',
    `- [${chk(quality, 'prototype')}] **Prototype**: Playable core loop, deterministic state, basic HUD, passes \`audit.mjs\` + \`sim.mjs\`.`,
    `- [${chk(quality, 'polished')}] **Polished**: Bespoke \`mountHud\`, \`?scene=gallery\` proof, layered depth, juice & audio, 20-stage \`review.mjs\` + blind \`opengames-critic\`.`,
    `- [${chk(quality, 'flagship')}] **Flagship**: Studio Blender \`.glb.gz\` / lit sprite sheets, custom PBR shaders, \`tour.mjs\`, 60 FPS \`QualityGovernor\`, blind \`opengames-critic\`.`,
    `- [${chk(target, 'demo')}] **Demo (Stage 1 — Gate 1 Slice)**: Complete 3-10 minute escalating slice with verified \`dist/index.html\`.`,
    `- [${chk(target, 'production')}] **Production (Stages 1-4 — Gate 2 Release)**: Multi-world \`ContentRegistry\`, 100-seed \`sim.mjs --sweep 100\`, \`tour.mjs\`, and \`pack.mjs\`.`, '',
    '## 5. Controls & Pure Simulation Invariants',
    ...controls.map((c) => `- **${c.action}**: \`${c.keys}\``),
    '- **Pure Simulation**: Zero `Math.random`, wall clocks, or DOM globals inside `src/sim/` and `src/content/`; all randomness flows through `ctx.rng`.', '',
  ].join('\n');
}

/** Format a compact human-readable summary of all 16 matrix axes for `--list-matrix`. */
export function formatMatrixSummary() {
  const axes = listMatrixAxes();
  return [
    'OpenGames Universal 16-Axis Game Matrix:',
    `  1. Art Styles (${axes.artStyles.length}): ${axes.artStyles.join(', ')}`,
    `  2. Genres (${axes.genres.length}): ${axes.genres.join(', ')}`,
    `  3. Play Styles (${axes.playStyles.length}): ${axes.playStyles.join(', ')}`,
    `  4. Cameras (${axes.cameraStyles.length}): ${axes.cameraStyles.join(', ')}`,
    `  5. Render Modes (${axes.renderModes.length}) x Orientations (${axes.orientations.length}): ${axes.renderModes.join(', ')} | ${axes.orientations.join(', ')}`,
    `  6. Settings (${axes.settings.length}): ${axes.settings.join(', ')}`,
    `  7. Progression Loops (${axes.loopStyles.length}): ${axes.loopStyles.join(', ')}`,
    `  8. Audio Soundscapes (${axes.audioStyles.length}): ${axes.audioStyles.join(', ')}`,
    `  9. Physics Models (${axes.physicsModels.length}): ${axes.physicsModels.join(', ')}`,
    `  10. Player Modes (${axes.playerModes.length}): ${axes.playerModes.join(', ')}`,
    `  11. Difficulty Curves (${axes.difficultyCurves.length}): ${axes.difficultyCurves.join(', ')}`,
    `  12. World Structures (${axes.worldGens.length}): ${axes.worldGens.join(', ')}`,
    `  13. HUD & UI Styles (${axes.hudStyles.length}): ${axes.hudStyles.join(', ')}`,
    `  14. Narrative Tones (${axes.tones.length}): ${axes.tones.join(', ')}`,
    `  15. Lighting Moods (${axes.lightingMoods.length}): ${axes.lightingMoods.join(', ')}`,
    `  16. Meta-Progressions (${axes.metaProgressions.length}): ${axes.metaProgressions.join(', ')}`,
  ].join('\n');
}

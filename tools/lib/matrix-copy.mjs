/**
 * Tailored instructional copy (`howToPlay` 3-step guides + `controls`) per PlayStyleId (40 styles)
 * and select GenreId overrides, split out of `tools/lib/matrix.mjs` for modularity.
 */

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
  'draw-sketch-path': [[
    'Sketch smooth paths, bridges, or guide lines directly across the playfield with your pointer.',
    'Use ink or segment budgets wisely to steer moving actors safely past telegraphed hazards.',
    'Erase or undo strokes at any time to refine clean solutions and earn bonus mastery stars.',
  ], [['Draw / Sketch', 'Left Click Drag / Touch Drag'], ['Undo / Erase', 'Z / Right Click / Backspace'], ['Run / Trigger', 'Space / Enter']]],
  'swipe-flick-gesture': [[
    'Swipe or flick in any direction to launch impulses, dodge threats, or slide board pieces.',
    'Chain rapid directional flicks cleanly to build speed multipliers and clear priority combos.',
    'Read upcoming lane cues early so every gesture lands on rhythm as pace accelerates.',
  ], [['Swipe / Flick', 'Touch Swipe / Mouse Flick / WASD / Arrows'], ['Trigger / Boost', 'Tap / Space / Enter']]],
  'command-queue-program': [[
    'Arrange directional steps and logic commands into a clear execution queue before running.',
    'Preview patrol paths and triggers so each queued instruction avoids hazards and hits switches.',
    'Step, rewind, and optimize your command sequence to clear tougher puzzles in fewer moves.',
  ], [['Add / Edit Step', 'Left Click / Tap / 1-6'], ['Execute Queue', 'Space / Enter'], ['Undo / Rewind', 'Z / Backspace']]],
  'stealth-line-of-sight': [[
    'Read guard vision cones, patrol loops, and sound rings carefully before leaving cover.',
    'Use shadows, distractions, and timed dashes to slip past patrols and disarm security.',
    'Secure each objective and reach the exit cleanly without triggering full alarm lockdown.',
  ], [['Move / Sneak', 'WASD / Arrow Keys / Left Stick'], ['Interact / Takedown', 'Space / E / Left Click'], ['Distract / Crouch', 'Shift / Right Click']]],
  'physics-slingshot': [[
    'Pull back from the launch anchor to aim your trajectory arc and tune shot power.',
    'Account for rebounds, slopes, and moving obstacles before releasing each precision shot.',
    'Chain bank shots and bonus targets to finish every course under par and beat your record.',
  ], [['Pull & Aim', 'Left Click Drag / Touch Drag / Arrows'], ['Launch / Confirm', 'Release / Space / Enter'], ['Reset Shot', 'R / Z']]],
  'rhythm-lane-tap': [[
    'Watch incoming beat notes glide down each track and tap matching lanes on the rhythm line.',
    'Chain precise lane taps, jumps, and slides in sync with the tempo to build fever combos.',
    'Hold steady rhythm through accelerating sections and beat switches to achieve a top rank.',
  ], [['Tap Lanes', 'D / F / J / K / Arrow Keys / Tap Lanes'], ['Jump / Fever', 'Space / Enter / Gamepad A']]],
  'sonar-instrument-panel': [[
    'Monitor passive hydrophones and helm dials to track submerged contacts without revealing depth.',
    'Send active sonar pings sparingly to lock bearings while managing ballast, trim, and noise.',
    'Plot silent firing solutions or slip past enemy patrols to complete every deep-sea mission.',
  ], [['Helm & Depth', 'WASD / Arrow Keys / Left Stick'], ['Active Sonar Ping', 'Space / Left Click / Gamepad A'], ['Launch / Silent Run', 'E / Shift / Right Click']]],
  'deck-grid-placement': [[
    'Drag unit and spell cards from your hand onto tactical grid tiles using available energy.',
    'Read telegraphed enemy positions to chain knockbacks, terrain hazards, and card synergies.',
    'Upgrade your deck between encounters and outmaneuver tougher formations across every board.',
  ], [['Place Card on Grid', 'Left Click Drag / Touch Drag'], ['Inspect / Confirm', 'Space / Enter / Right Click'], ['End Turn', 'E / Tab']]],
  'grapple-momentum': [[
    'Latch onto overhead anchors and wallrun surfaces to convert gravity into forward momentum.',
    'Release your grapple at peak swing velocity and chain slides or air dashes across wide gaps.',
    'Link smooth traversal lines without losing speed to beat par splits across escalating courses.',
  ], [['Move / Air Strafe', 'WASD / Arrow Keys / Left Stick'], ['Jump / Wallrun', 'Space / Gamepad A'], ['Grapple / Dash', 'Left Click / Shift / Gamepad RT']]],
  'alchemy-mixing-drag': [[
    'Drag herbs, minerals, and catalysts into your mortar or cauldron to brew potent elixirs.',
    'Balance heat, stirring rhythm, and solvent ratios carefully to hit exact recipe thresholds.',
    'Bottle finished potions for patrons and unlock rarer transmutations inside your grimoire.',
  ], [['Drag & Pour Reagent', 'Left Click Drag / Touch Drag'], ['Stir / Heat', 'Space / Hold Click / W/S'], ['Bottle / Reset', 'Enter / R']]],
  'dialogue-cross-examine': [[
    'Read every witness statement carefully and inspect your court record for timeline conflicts.',
    'Press vague testimony for extra details, then present decisive evidence to expose lies.',
    'Keep your credibility meter intact across rebuttals to reveal the culprit and win the trial.',
  ], [['Advance / Select', 'Left Click / Tap / Space / Enter'], ['Press Testimony', 'Q / Left Arrow / Gamepad X'], ['Present Evidence', 'E / Tab / Gamepad Y']]],
  'gravity-invert-switch': [[
    'Invert gravity at the right instant to flip between floors and ceilings past spikes.',
    'Time mid-air flips and switches cleanly to thread narrow passages and grab emblems.',
    'Chain fluid ceiling-to-floor runs through faster hazards to reach each room goal.',
  ], [['Move', 'A/D / Left/Right Arrows / Left Stick'], ['Invert Gravity', 'Space / W / Up / Left Click / Gamepad A']]],
  'camera-viewfinder-snap': [[
    'Frame wildlife or landmarks through your lens and adjust zoom to lock crisp focus.',
    'Wait for rare poses and clean lighting before snapping the shutter for high scores.',
    'Fill your field journal with top-rated shots to unlock new expedition zones and gear.',
  ], [['Pan & Aim Lens', 'Mouse / WASD / Arrow Keys / Left Stick'], ['Zoom In / Out', 'Scroll / Q/E / Triggers'], ['Snap Photo', 'Left Click / Space / Gamepad A']]],
  'tile-rotate-connect': [[
    'Click or tap grid tiles to rotate conduits, pipes, or mirrors into continuous paths.',
    'Trace energy flow from source nodes to every receiver before turns or timers expire.',
    'Solve multi-circuit layouts with minimal rotations to earn mastery stars on every board.',
  ], [['Rotate Tile', 'Left Click / Tap / Space / Enter'], ['Move Cursor', 'Mouse / WASD / Arrow Keys'], ['Undo / Reset', 'Z / R']]],
  'merge-drag-stack': [[
    'Drag matching items, units, or tiers onto each other to fuse higher-value evolutions.',
    'Manage tight board space cleanly to trigger chain merges and clear target orders.',
    'Unlock rare upper tiers and keep the board clear to climb endless mastery ranks.',
  ], [['Drag & Merge', 'Left Click Drag / Touch Drag'], ['Tap Generator', 'Left Click / Space / Enter'], ['Undo / Sort', 'Z / R']]],
  'swarm-rally-beacon': [[
    'Place or steer rally beacons so your growing swarm flows together toward key objectives.',
    'Split or gather units around telegraphed hazards to overwhelm defenses without heavy losses.',
    'Capture strongholds and recruit reinforcements to overpower escalating enemy formations.',
  ], [['Set Rally Beacon', 'Left Click / Tap / Mouse Aim'], ['Move Cursor / View', 'WASD / Arrow Keys / Left Stick'], ['Split / Charge', 'Right Click / Space / Shift']]],
  'airspace-vector-draw': [[
    'Drag smooth flight vectors from incoming aircraft to guide each craft onto its runway.',
    'Separate altitudes and turn arcs early so crisscrossing routes never trigger collisions.',
    'Land escalating traffic waves safely and on schedule to earn top controller ratings.',
  ], [['Draw Flight Path', 'Left Click Drag / Touch Drag'], ['Select / Hold Pattern', 'Right Click / Space'], ['Fast Forward / Pause', 'F / P']]],
  'beat-grid-step': [[
    'Move and strike on the musical pulse across dungeon tiles to keep your groove multiplier.',
    'Read telegraphed monster beat patterns and step cleanly into openings before attacks land.',
    'Chain unbroken rhythm combos through deeper floors to defeat beat-locked dungeon bosses.',
  ], [['Step on Beat', 'WASD / Arrow Keys / Left Stick'], ['Item / Ability', 'Space / E / Gamepad A']]],
  'origami-crease-fold': [[
    'Drag sheet edges across crease lines to fold colored layers into the target silhouette.',
    'Plan each fold order carefully so dual-sided faces align cleanly within the par limit.',
    'Undo any crease instantly to refine clean symmetry folds and earn mastery stars on sheets.',
  ], [['Fold Along Crease', 'Left Click Drag / Touch Drag'], ['Undo / Reset Fold', 'Z / R / Backspace'], ['Flip / Hint', 'Space / H']]],
  'turntable-scratch-cue': [[
    'Spin and scratch dual vinyl platters on the beat to match incoming tempo and cue markers.',
    'Slide the crossfader cleanly between tracks and drop effects to surge crowd hype meters.',
    'Chain flawless beatmatched transitions through rising BPM shifts to earn a top DJ rank.',
  ], [['Scratch / Cue Deck', 'Left Click Drag / A/D / Arrows'], ['Crossfader / Drop', 'Space / W/S / Shift'], ['Cue Pads', '1-4 / J/K/L']]],
  'bow-draw-wind-aim': [[
    'Hold to draw your bowstring back while reading the live wind flag and target distance.',
    'Compensate elevation and crosswind drift cleanly before releasing at peak draw focus.',
    'Chain bullseyes across shifting wind gusts and moving targets to post a record range score.',
  ], [['Aim & Draw Bow', 'Mouse Aim + Hold Left Click / Touch Drag'], ['Release / Cancel', 'Release / Right Click / Space'], ['Focus Breath', 'Shift / E']]],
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

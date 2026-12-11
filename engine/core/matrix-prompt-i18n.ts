/**
 * Deterministic Multilingual & Colloquial Semantic Prompt Normalizer (`normalizePromptSemantics`).
 * Maps Chinese, Japanese, Korean, Spanish, French, German, and paraphrased English game phrases
 * onto canonical OpenGames 36-axis semantic cues without external APIs or randomness.
 */

export type SemanticBridgeRule = readonly [RegExp, string];

/** Chinese (中文) art, genre, play, camera, setting, accessibility, and session cues. */
const ZH_SEMANTIC_RULES: readonly SemanticBridgeRule[] = [
  // Art styles
  [/(?:水墨|国画|毛笔)/, 'sumi-e'],
  [/(?:浮世绘|木版画)/, 'ukiyo-woodblock'],
  [/(?:像素|点阵)/, 'pixel-16bit'],
  [/(?:8位|红白机)/, 'pixel-8bit'],
  [/(?:赛博朋克|霓虹都市)/, 'neon-cyber cyberpunk'],
  [/(?:暗黑哥特|哥特)/, 'dark-gothic'],
  [/(?:羊皮纸|手绘卷轴)/, 'hand-painted-parchment'],
  [/(?:水彩|绘本)/, 'watercolor-storybook'],
  [/(?:治愈|马卡龙|粉彩)/, 'cozy-pastel'],
  [/(?:蓝图|工程图)/, 'blueprint-schematic'],
  [/(?:青花瓷|瓷器)/, 'porcelain-delft'],
  [/(?:工笔画|丝绸画)/, 'chinese-gongbi-silk'],
  [/(?:折纸|纸艺)/, 'papercraft-origami'],
  [/(?:粘土|定格动画)/, 'claymation-felt-stop'],
  // Genres
  [/(?:肉鸽|地牢肉鸽)/, 'roguelike'],
  [/(?:卡牌|构筑|卡组)/, 'card-deckbuilder'],
  [/塔防/, 'tower-defense'],
  [/(?:种田|农场|牧场)/, 'farming-life-sim'],
  [/(?:做饭|烹饪|餐厅)/, 'cooking-time-mgmt'],
  [/(?:钓鱼|赶海)/, 'fishing-foraging-cozy'],
  [/(?:解谜|益智)/, 'puzzle-match-logic'],
  [/推箱子/, 'sokoban-push-puzzle'],
  [/(?:音游|节奏)/, 'rhythm-music'],
  [/(?:潜行|潜入|偷盗)/, 'horror-stealth'],
  [/(?:平台跳跃|横版跳跃|银河城)/, 'platformer-metroidvania'],
  [/(?:弹幕|弹幕射击)/, 'shmup-bullet-hell'],
  [/(?:幸存者|割草)/, 'action-survivor'],
  [/自走棋/, 'auto-battler'],
  [/(?:战棋|策略战棋)/, 'tactical-srpg'],
  [/(?:赛车|漂移)/, 'racing-driving'],
  [/(?:太空|空战|星际)/, 'flight-space-sim'],
  [/(?:工厂|自动化|传送带)/, 'factory-automation'],
  [/(?:殖民地|基地建设)/, 'colony-management'],
  [/(?:生存建造|采集合成)/, 'survival-crafting'],
  [/(?:视觉小说|文字冒险)/, 'visual-novel-narrative'],
  [/(?:侦探|推理|探案)/, 'mystery-detective'],
  [/(?:弹珠|打砖块)/, 'arcade-pinball-breaker'],
  [/(?:麻将|连连看)/, 'mahjong-tile-match'],
  [/(?:挖矿|钻探)/, 'mining-drill-dig'],
  [/(?:炼金|药水)/, 'alchemy-potion-craft'],
  // Play, camera, orientation & controls
  [/回合制/, 'turn-based'],
  [/即时暂停/, 'realtime-with-pause'],
  [/第一人称/, 'first-person'],
  [/(?:俯视角|上帝视角)/, 'top-down'],
  [/(?:等距|2\.5D)/i, 'isometric'],
  [/(?:竖屏|手机竖版)/, 'portrait'],
  [/横屏/, 'landscape'],
  [/(?:单手|一指|一键)/, 'one-hand-tap'],
  // Accessibility, pacing, fail-state & sound mix
  [/(?:色盲友好|色弱友好)/, 'colorblind-okabe-ito'],
  [/高对比度/, 'high-contrast-accessible'],
  [/(?:无闪烁|光敏安全|护眼)/, 'zero-flashing-photosensitive'],
  [/(?:大字体|大界面)/, 'accessibility-large-text'],
  [/(?:无失败|佛系|休闲放松)/, 'no-fail-cozy'],
  [/(?:禅意|冥想|慢节奏)/, 'zen-meditative'],
  [/(?:快节奏|爽快)/, 'brisk-arcade'],
  [/永久死亡/, 'permadeath-run'],
  [/(?:撤离|搜打撤)/, 'extraction-expedition'],
  [/(?:主播模式|无音乐)/, 'streamer-safe-no-music'],
  // Settings & session length
  [/(?:武侠|仙侠|江湖|古风)/, 'mythic-eastern'],
  [/(?:克苏鲁|诡异)/, 'horror-eldritch'],
  [/蒸汽朋克/, 'steampunk-clockwork'],
  [/(?:废土|末日)/, 'post-apocalyptic'],
  [/(?:2分钟|极速一局)/, 'micro-2min'],
  [/(?:5分钟|碎片时间)/, 'coffee-break-5min'],
];

/** Japanese (日本語) game prompt semantic cues. */
const JA_SEMANTIC_RULES: readonly SemanticBridgeRule[] = [
  [/ドット絵/, 'pixel-16bit'],
  [/水墨画/, 'sumi-e'],
  [/浮世絵/, 'ukiyo-woodblock'],
  [/ローグライク/, 'roguelike'],
  [/(?:カードゲーム|デッキ構築)/, 'card-deckbuilder'],
  [/タワーディフェンス/, 'tower-defense'],
  [/(?:音ゲー|リズム)/, 'rhythm-music'],
  [/弾幕/, 'shmup-bullet-hell'],
  [/ターン制/, 'turn-based'],
  [/縦画面/, 'portrait'],
  [/横画面/, 'landscape'],
  [/色覚バリアフリー/, 'colorblind-okabe-ito'],
  [/(?:ほのぼの|癒やし)/, 'cozy-pastel'],
  [/パズル/, 'puzzle-match-logic'],
  [/(?:ステルス|潜入)/, 'horror-stealth'],
  [/(?:横スクロール|メトロイドヴァニア)/, 'platformer-metroidvania'],
  [/片手/, 'one-hand-tap'],
  [/ビジュアルノベル/, 'visual-novel-narrative'],
  [/(?:牧場|農業)/, 'farming-life-sim'],
  [/釣り/, 'fishing-foraging-cozy'],
];

/** Korean (한국어) game prompt semantic cues. */
const KO_SEMANTIC_RULES: readonly SemanticBridgeRule[] = [
  [/(?:도트|픽셀)/, 'pixel-16bit'],
  [/수묵화/, 'sumi-e'],
  [/로그라이크/, 'roguelike'],
  [/(?:카드\s*게임|덱빌딩)/, 'card-deckbuilder'],
  [/타워\s*디펜스/, 'tower-defense'],
  [/리듬\s*게임/, 'rhythm-music'],
  [/턴제/, 'turn-based'],
  [/세로\s*화면/, 'portrait'],
  [/가로\s*화면/, 'landscape'],
  [/힐링/, 'cozy-pastel'],
  [/퍼즐/, 'puzzle-match-logic'],
  [/플랫포머/, 'platformer-metroidvania'],
  [/(?:잠입|스텔스)/, 'horror-stealth'],
  [/탄막/, 'shmup-bullet-hell'],
  [/(?:색맹|색약)/, 'colorblind-okabe-ito'],
  [/한\s*손/, 'one-hand-tap'],
];

/** Spanish / French / German game prompt semantic cues. */
const EU_SEMANTIC_RULES: readonly SemanticBridgeRule[] = [
  [/\b(?:juego\s+de\s+cartas|jeu\s+de\s+cartes|kartenspiel)\b/i, 'card-deckbuilder'],
  [/\b(?:pergamino|parchemin|pergament)\b/i, 'hand-painted-parchment'],
  [/\b(?:sigilo|infiltration|schleichspiel)\b/i, 'horror-stealth'],
  [/\b(?:por\s+turnos|tour\s+par\s+tour|rundenbasiert)\b/i, 'turn-based'],
  [/\b(?:relajante|d[eé]tente|entspannend)\b/i, 'zen-meditative'],
  [/\b(?:sin\s+perder|sans\s+[eé]chec|kein(?:e)?[- ]?game[- ]?over)\b/i, 'no-fail-cozy'],
  [/\b(?:dalt[oó]nic[oa]|daltonien(?:ne)?|farbenblind)\b/i, 'colorblind-okabe-ito'],
  [/\b(?:una\s+mano|une\s+main|einh[aä]ndig)\b/i, 'one-hand-tap'],
  [/\b(?:defensa\s+de\s+torres|tour\s+de\s+d[eé]fense|turmverteidigung)\b/i, 'tower-defense'],
  [/\b(?:plataformas|plateforme|jump\s+and\s+run)\b/i, 'platformer-metroidvania'],
  [/\b(?:rompecabezas|casse[- ]?t[eê]te|r[aä]tsel)\b/i, 'puzzle-match-logic'],
  [/\b(?:pantalla\s+vertical|hochformat)\b/i, 'portrait'],
];

/** Colloquial / paraphrased English bridges so natural prompts map cleanly to matrix axes. */
const EN_COLLOQUIAL_RULES: readonly SemanticBridgeRule[] = [
  [/\b(?:hand[- ]?brushed\s+ink|ink\s+brush\s+on\s+paper|brushstroke\s+ink)\b/i, 'sumi-e'],
  [/\b(?:no\s+way\s+to\s+lose|stress[- ]?free|cannot\s+lose|zero\s+stress)\b/i, 'no-fail-cozy'],
  [/\b(?:big\s+readable\s+text|large\s+easy[- ]?to[- ]?read|huge\s+font)\b/i, 'accessibility-large-text'],
  [/\b(?:safe\s+for\s+epilepsy|no\s+flashing|no\s+strobe|photosensitive)\b/i, 'zero-flashing-photosensitive'],
  [/\b(?:easy\s+on\s+the\s+eyes|gentle\s+chill\s+pace|relaxing\s+slow)\b/i, 'zen-meditative'],
  [/\b(?:play\s+with\s+one\s+finger|single\s+thumb|one\s+button)\b/i, 'one-hand-tap'],
  [/\b(?:vertical\s+phone|tall\s+mobile\s+screen)\b/i, 'portrait'],
  [/\b(?:no\s+background\s+music|copyright[- ]?free\s+stream|mute\s+music\s+for\s+streaming)\b/i, 'streamer-safe-no-music'],
  [/\b(?:build\s+a\s+deck|deck\s+of\s+cards|card\s+synergy)\b/i, 'card-deckbuilder'],
  [/\b(?:horde\s+of\s+monsters|waves\s+of\s+enemies)\b/i, 'action-survivor'],
  [/\b(?:sneak\s+past\s+guards|avoid\s+security\s+cameras)\b/i, 'horror-stealth'],
  [/\b(?:old\s+1990s\s+blocky\s+3d|early\s+playstation\s+look)\b/i, 'lowpoly-ps1'],
  [/\b(?:drawn\s+on\s+old\s+yellowing\s+paper|medieval\s+map\s+look)\b/i, 'hand-painted-parchment'],
];

const ALL_SEMANTIC_RULES: readonly SemanticBridgeRule[] = [
  ...ZH_SEMANTIC_RULES,
  ...JA_SEMANTIC_RULES,
  ...KO_SEMANTIC_RULES,
  ...EU_SEMANTIC_RULES,
  ...EN_COLLOQUIAL_RULES,
];

/**
 * Append deterministic canonical semantic cues derived from multilingual and colloquial
 * game phrases while preserving the original prompt text verbatim at the start.
 */
export function normalizePromptSemantics(rawPrompt: string): string {
  const trimmed = String(rawPrompt || '').trim();
  if (!trimmed) return '';
  const cues = new Set<string>();
  for (const [pattern, cue] of ALL_SEMANTIC_RULES) {
    if (pattern.test(trimmed)) {
      cues.add(cue);
    }
  }
  if (cues.size === 0) return trimmed;
  return `${trimmed} ${Array.from(cues).join(' ')}`;
}

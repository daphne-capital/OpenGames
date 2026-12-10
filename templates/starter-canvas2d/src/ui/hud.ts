import type { BespokeHudHandle, GameMode, HudMountContext, WorldInspection } from '@engine';
import type { PointerBoardWorld } from '../sim/world.ts';

const HUD_CSS = `
.sc2d-hud {
  position: absolute;
  inset: 0;
  padding: max(14px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) 0 max(18px, env(safe-area-inset-left));
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  font-family: var(--og-font, Georgia, "PingFang SC", "Microsoft YaHei", "Noto Sans SC", serif);
  color: var(--og-fg, #fef3c7);
  pointer-events: none;
}
.sc2d-card {
  background: var(--og-surface, linear-gradient(160deg, rgba(44, 33, 22, 0.90), rgba(28, 21, 14, 0.84)));
  border: var(--og-hud-border-width, 1px) var(--og-hud-border-style, solid) var(--og-border, rgba(251, 191, 36, 0.36));
  border-radius: var(--og-hud-radius, var(--og-radius, 12px));
  padding: 8px 16px;
  backdrop-filter: var(--og-hud-blur, none);
  box-shadow: var(--og-hud-shadow, 0 8px 20px rgba(0, 0, 0, 0.28));
  display: flex;
  align-items: center;
  gap: 14px;
}
.sc2d-stat { display: flex; flex-direction: column; gap: 2px; }
.sc2d-lbl { font-size: 14px; font-weight: 700; color: var(--og-muted, #fcd34d); letter-spacing: 0.05em; }
.sc2d-val { font-size: 20px; font-weight: 800; color: var(--og-fg, #fffbeb); font-variant-numeric: tabular-nums; }
.sc2d-btn {
  pointer-events: auto;
  cursor: pointer;
  min-width: 38px;
  height: 38px;
  border-radius: var(--og-radius-sm, 10px);
  border: 1px solid var(--og-border, rgba(251, 191, 36, 0.42));
  background: var(--og-btn-bg, rgba(44, 33, 22, 0.92));
  color: var(--og-fg, #fef3c7);
  font-size: 15px;
  font-weight: 700;
}
.sc2d-btn:hover { border-color: var(--og-accent, #fde68a); }
`;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mountPointerHud(ctx: HudMountContext): BespokeHudHandle<PointerBoardWorld> {
  const styleEl = document.createElement('style');
  styleEl.textContent = HUD_CSS;
  document.head.appendChild(styleEl);

  const root = el('div', 'sc2d-hud');

  const leftCard = el('div', 'sc2d-card');
  const lvlStat = el('div', 'sc2d-stat');
  const lvlLbl = el('span', 'sc2d-lbl', ctx.t('level'));
  const lvlVal = el('span', 'sc2d-val', '1');
  lvlStat.append(lvlLbl, lvlVal);
  leftCard.append(lvlStat);

  const rightCard = el('div', 'sc2d-card');
  const scoreStat = el('div', 'sc2d-stat');
  const scoreLbl = el('span', 'sc2d-lbl', ctx.t('score'));
  const scoreVal = el('span', 'sc2d-val', '0');
  scoreStat.append(scoreLbl, scoreVal);

  const settingsBtn = el('button', 'sc2d-btn', '⚙');
  settingsBtn.type = 'button';
  settingsBtn.setAttribute('aria-label', ctx.t('settings'));
  settingsBtn.addEventListener('click', () => ctx.openSettings());

  const pauseBtn = el('button', 'sc2d-btn', 'II');
  pauseBtn.type = 'button';
  pauseBtn.setAttribute('aria-label', ctx.t('paused'));
  pauseBtn.addEventListener('click', () => ctx.openPause());

  rightCard.append(scoreStat, settingsBtn, pauseBtn);
  root.append(leftCard, rightCard);
  ctx.hudRoot.appendChild(root);

  let prevScore = -1;
  let prevLevel = -1;

  return {
    update(world: PointerBoardWorld, _insp: WorldInspection, _mode: GameMode): void {
      if (world.score !== prevScore) {
        prevScore = world.score;
        scoreVal.textContent = String(world.score);
      }
      if (world.level !== prevLevel) {
        prevLevel = world.level;
        lvlVal.textContent = String(world.level);
      }
    },
    dispose(): void {
      root.remove();
      styleEl.remove();
    },
  };
}

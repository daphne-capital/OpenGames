import type { BespokeHudHandle, GameMode, HudMountContext, WorldInspection } from '@engine';
import type { BlankWorld } from '../sim/world.ts';

const HUD_CSS = `
.sb-hud {
  position: absolute;
  inset: 0;
  padding: max(14px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) 0 max(18px, env(safe-area-inset-left));
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  font-family: var(--og-font, system-ui, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif);
  color: var(--og-fg, #f8fafc);
  pointer-events: none;
}
.sb-box {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--og-surface, rgba(15, 23, 42, 0.86));
  border: var(--og-hud-border-width, 1px) var(--og-hud-border-style, solid) var(--og-border, rgba(148, 163, 184, 0.35));
  border-radius: var(--og-hud-radius, var(--og-radius, 10px));
  backdrop-filter: var(--og-hud-blur, blur(6px));
  box-shadow: var(--og-hud-shadow, 0 6px 16px rgba(0, 0, 0, 0.26));
  padding: 8px 14px;
}
.sb-lbl { font-size: 14px; font-weight: 700; color: var(--og-muted, #94a3b8); }
.sb-val { font-size: 18px; font-weight: 800; color: var(--og-fg, #f8fafc); font-variant-numeric: tabular-nums; }
.sb-btn {
  pointer-events: auto;
  cursor: pointer;
  min-width: 36px;
  height: 36px;
  border-radius: var(--og-radius-sm, 8px);
  border: 1px solid var(--og-border, rgba(148, 163, 184, 0.38));
  background: var(--og-btn-bg, rgba(30, 41, 59, 0.9));
  color: var(--og-fg, #f8fafc);
  font-size: 14px;
  font-weight: 700;
}
`;

export function mountBlankHud(ctx: HudMountContext): BespokeHudHandle<BlankWorld> {
  const styleEl = document.createElement('style');
  styleEl.textContent = HUD_CSS;
  document.head.appendChild(styleEl);

  const root = document.createElement('div');
  root.className = 'sb-hud';

  const left = document.createElement('div');
  left.className = 'sb-box';
  const stageLbl = document.createElement('span');
  stageLbl.className = 'sb-lbl';
  stageLbl.textContent = ctx.t('level');
  const stageVal = document.createElement('span');
  stageVal.className = 'sb-val';
  stageVal.textContent = '1';
  left.append(stageLbl, stageVal);

  const right = document.createElement('div');
  right.className = 'sb-box';
  const scoreLbl = document.createElement('span');
  scoreLbl.className = 'sb-lbl';
  scoreLbl.textContent = ctx.t('score');
  const scoreVal = document.createElement('span');
  scoreVal.className = 'sb-val';
  scoreVal.textContent = '0';

  const settingsBtn = document.createElement('button');
  settingsBtn.type = 'button';
  settingsBtn.className = 'sb-btn';
  settingsBtn.textContent = '⚙';
  settingsBtn.setAttribute('aria-label', ctx.t('settings'));
  settingsBtn.addEventListener('click', () => ctx.openSettings());

  const pauseBtn = document.createElement('button');
  pauseBtn.type = 'button';
  pauseBtn.className = 'sb-btn';
  pauseBtn.textContent = 'II';
  pauseBtn.setAttribute('aria-label', ctx.t('paused'));
  pauseBtn.addEventListener('click', () => ctx.openPause());

  right.append(scoreLbl, scoreVal, settingsBtn, pauseBtn);
  root.append(left, right);
  ctx.hudRoot.appendChild(root);

  let prevScore = -1;
  let prevStage = -1;

  return {
    update(world: BlankWorld, _insp: WorldInspection, _mode: GameMode): void {
      if (world.score !== prevScore) {
        prevScore = world.score;
        scoreVal.textContent = String(world.score);
      }
      if (world.stage !== prevStage) {
        prevStage = world.stage;
        stageVal.textContent = String(world.stage);
      }
    },
    dispose(): void {
      root.remove();
      styleEl.remove();
    },
  };
}

import type { BespokeHudHandle, GameMode, HudMountContext, WorldInspection } from '@engine';
import { DASH_COOLDOWN, type StarterWorld2D } from '../sim/world.ts';

const HUD_CSS = `
.s2d-hud {
  position: absolute;
  inset: 0;
  padding: max(14px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) 0 max(18px, env(safe-area-inset-left));
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  font-family: var(--og-font, system-ui, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif);
  color: var(--og-fg, #f1f5f9);
  pointer-events: none;
}
.s2d-panel {
  background: var(--og-surface, linear-gradient(155deg, rgba(11, 17, 30, 0.88), rgba(18, 28, 48, 0.78)));
  border: var(--og-hud-border-width, 1px) var(--og-hud-border-style, solid) var(--og-border, rgba(125, 211, 252, 0.28));
  border-bottom: 2px solid var(--og-accent, rgba(56, 189, 248, 0.55));
  border-radius: var(--og-hud-radius, var(--og-radius-sm, 8px));
  padding: 8px 13px;
  backdrop-filter: var(--og-hud-blur, blur(8px));
  box-shadow: var(--og-hud-shadow, 0 6px 18px rgba(2, 6, 18, 0.35));
}
.s2d-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 168px;
}
.s2d-label {
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--og-muted, #cbd5e1);
}
.s2d-cells {
  display: flex;
  gap: 5px;
}
.s2d-cell {
  flex: 1;
  height: 10px;
  border-radius: 3px;
  background: rgba(30, 41, 59, 0.45);
  border: 1px solid var(--og-border, rgba(148, 163, 184, 0.28));
  transition: background 120ms ease, border-color 120ms ease;
}
.s2d-cell-on {
  background: var(--og-accent, #38bdf8);
  border-color: var(--og-fg, #bae6fd);
}
.s2d-cell-low {
  background: linear-gradient(90deg, #e11d48, #fb7185);
  border-color: #fecdd3;
}
.s2d-dash-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.s2d-dash-track {
  flex: 1;
  height: 5px;
  border-radius: 99px;
  background: rgba(15, 23, 42, 0.45);
  overflow: hidden;
}
.s2d-dash-fill {
  height: 100%;
  width: 100%;
  border-radius: 99px;
  background: var(--og-accent-2, #f59e0b);
  transform-origin: left center;
}
.s2d-center {
  text-align: center;
  padding: 7px 16px;
}
.s2d-wave {
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--og-fg, #e0f2fe);
}
.s2d-right {
  display: flex;
  align-items: center;
  gap: 10px;
}
.s2d-score-box {
  text-align: right;
  min-width: 108px;
}
.s2d-score-val {
  font-size: 20px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
  color: var(--og-accent, #fde047);
  line-height: 1.05;
}
.s2d-pause-btn {
  pointer-events: auto;
  cursor: pointer;
  width: 38px;
  height: 38px;
  border-radius: var(--og-radius-sm, 8px);
  border: 1px solid var(--og-border, rgba(148, 163, 184, 0.35));
  background: var(--og-btn-bg, rgba(15, 23, 42, 0.86));
  color: var(--og-fg, #e2e8f0);
  font-weight: 800;
  font-size: 14px;
}
.s2d-pause-btn:hover {
  border-color: var(--og-accent, #38bdf8);
}
`;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mountStarterHud2D(ctx: HudMountContext): BespokeHudHandle<StarterWorld2D> {
  const styleEl = document.createElement('style');
  styleEl.textContent = HUD_CSS;
  document.head.appendChild(styleEl);

  const root = el('div', 's2d-hud');

  // Left: Exo-Suit Integrity cells + Dash Thruster capacitor
  const leftPanel = el('div', 's2d-panel s2d-left');
  const hpLabel = el('div', 's2d-label', 'EXO INTEGRITY');
  const cellsWrap = el('div', 's2d-cells');
  const cells: HTMLElement[] = [];
  for (let i = 0; i < 3; i += 1) {
    const c = el('div', 's2d-cell s2d-cell-on');
    cells.push(c);
    cellsWrap.appendChild(c);
  }
  const dashRow = el('div', 's2d-dash-row');
  const dashLbl = el('span', 's2d-label', 'DASH');
  const dashTrack = el('div', 's2d-dash-track');
  const dashFill = el('div', 's2d-dash-fill');
  dashTrack.appendChild(dashFill);
  dashRow.append(dashLbl, dashTrack);
  leftPanel.append(hpLabel, cellsWrap, dashRow);

  // Center: Sector Wave & active cores counter
  const centerPanel = el('div', 's2d-panel s2d-center');
  const centerSub = el('div', 's2d-label', ctx.t('wave'));
  const waveVal = el('div', 's2d-wave', `${ctx.t('wave')} 01`);
  centerPanel.append(centerSub, waveVal);

  // Right: Tabular Score, Settings & Pause controls
  const rightWrap = el('div', 's2d-right');
  const scoreBox = el('div', 's2d-panel s2d-score-box');
  const scoreLbl = el('div', 's2d-label', ctx.t('score'));
  const scoreVal = el('div', 's2d-score-val', '00000');
  scoreBox.append(scoreLbl, scoreVal);

  const settingsBtn = el('button', 's2d-pause-btn', '⚙');
  settingsBtn.type = 'button';
  settingsBtn.setAttribute('aria-label', ctx.t('settings'));
  settingsBtn.addEventListener('click', () => ctx.openSettings());

  const pauseBtn = el('button', 's2d-pause-btn', 'II');
  pauseBtn.type = 'button';
  pauseBtn.setAttribute('aria-label', ctx.t('paused'));
  pauseBtn.addEventListener('click', () => ctx.openPause());
  rightWrap.append(scoreBox, settingsBtn, pauseBtn);

  root.append(leftPanel, centerPanel, rightWrap);
  ctx.hudRoot.appendChild(root);

  let prevHp = -1;
  let prevScore = -1;
  let prevWaveText = '';
  let prevDashPct = -1;

  return {
    update(world: StarterWorld2D, _inspection: WorldInspection, _mode: GameMode): void {
      if (world.galleryFocus !== null) {
        leftPanel.style.display = 'none';
        rightWrap.style.display = 'none';
        const tag = `STUDIO GALLERY · ${world.galleryFocus.toUpperCase()}`;
        if (prevWaveText !== tag) {
          centerSub.textContent = 'ASSET TURNTABLE';
          waveVal.textContent = tag;
          prevWaveText = tag;
        }
        return;
      }

      leftPanel.style.display = '';
      rightWrap.style.display = '';

      if (world.hp !== prevHp) {
        prevHp = world.hp;
        const low = world.hp === 1;
        for (let i = 0; i < cells.length; i += 1) {
          const c = cells[i];
          if (!c) continue;
          c.className = i < world.hp ? (low ? 's2d-cell s2d-cell-low' : 's2d-cell s2d-cell-on') : 's2d-cell';
        }
      }

      const dashRatio = Math.max(0, Math.min(1, 1 - world.dashCd / DASH_COOLDOWN));
      const dashPct = Math.round(dashRatio * 100);
      if (dashPct !== prevDashPct) {
        prevDashPct = dashPct;
        dashFill.style.transform = `scaleX(${(dashPct / 100).toFixed(2)})`;
        dashLbl.textContent = dashPct >= 100 ? 'DASH RDY' : 'RECHARGE';
      }

      let activeCores = 0;
      for (const o of world.orbs) if (o.active) activeCores += 1;
      const waveText = `WAVE ${String(world.wave).padStart(2, '0')} · ${activeCores} CORES`;
      if (waveText !== prevWaveText) {
        prevWaveText = waveText;
        centerSub.textContent = 'SECTOR STATUS';
        waveVal.textContent = waveText;
      }

      if (world.score !== prevScore) {
        prevScore = world.score;
        scoreVal.textContent = String(world.score).padStart(5, '0');
      }
    },
    dispose(): void {
      root.remove();
      styleEl.remove();
    },
  };
}

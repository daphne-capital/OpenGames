import type { BespokeHudHandle, GameMode, HudMountContext, WorldInspection } from '@engine';
import type { StarterWorld3D } from '../sim/world.ts';

const HUD_STYLE_ID = 'og-starter3d-hud-style';

const HUD_CSS = `
.s3d-hud {
  position: absolute;
  inset: 0;
  padding: max(14px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) 14px max(18px, env(safe-area-inset-left));
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  font-family: var(--og-font, ui-monospace, SFMono-Regular, Menlo, Consolas, "PingFang SC", "Microsoft YaHei", "Noto Sans SC", monospace);
  color: var(--og-fg, #e2e8f0);
  pointer-events: none;
}
.s3d-cluster {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--og-surface, linear-gradient(180deg, rgba(8, 15, 30, 0.82), rgba(5, 10, 22, 0.72)));
  border: var(--og-hud-border-width, 1px) var(--og-hud-border-style, solid) var(--og-border, rgba(56, 189, 248, 0.34));
  box-shadow: var(--og-hud-shadow, 0 8px 24px rgba(2, 6, 18, 0.38));
  backdrop-filter: var(--og-hud-blur, blur(8px));
  border-radius: var(--og-hud-radius, var(--og-radius-sm, 10px));
  padding: 8px 13px;
}
.s3d-stat {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.s3d-lbl {
  font-size: 14px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--og-muted, #7dd3fc);
}
.s3d-val {
  font-size: 16px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--og-fg, #f8fafc);
}
.s3d-pips {
  display: flex;
  gap: 5px;
  height: 12px;
  align-items: center;
}
.s3d-pip {
  width: 18px;
  height: 8px;
  border-radius: 3px;
  background: rgba(51, 65, 85, 0.45);
  border: 1px solid var(--og-border, rgba(148, 163, 184, 0.3));
  transition: background 120ms ease, box-shadow 120ms ease;
}
.s3d-pip[data-on="1"] {
  background: var(--og-accent, #22d3ee);
  border-color: var(--og-fg, #bae6fd);
}
.s3d-pip[data-crit="1"] {
  background: #f43f5e;
  border-color: #fecdd3;
}
.s3d-bar {
  width: 72px;
  height: 8px;
  border-radius: 4px;
  background: rgba(30, 41, 59, 0.45);
  overflow: hidden;
  border: 1px solid var(--og-border, rgba(56, 189, 248, 0.25));
}
.s3d-bar-fill {
  height: 100%;
  width: 100%;
  background: var(--og-accent-2, #38bdf8);
  transition: width 70ms linear;
}
.s3d-sep {
  width: 1px;
  height: 26px;
  background: var(--og-border, rgba(148, 163, 184, 0.22));
}
.s3d-actions {
  pointer-events: auto;
  display: flex;
  gap: 8px;
}
.s3d-btn {
  cursor: pointer;
  border: 1px solid var(--og-border, rgba(56, 189, 248, 0.35));
  background: var(--og-btn-bg, rgba(8, 15, 30, 0.82));
  color: var(--og-fg, #e0f2fe);
  border-radius: var(--og-radius-sm, 8px);
  width: 36px;
  height: 36px;
  font: 700 14px var(--og-font, ui-monospace, monospace);
}
.s3d-btn:hover {
  border-color: var(--og-accent, #7dd3fc);
}
`;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mountStarterHud3D(ctx: HudMountContext): BespokeHudHandle<StarterWorld3D> {
  let styleEl = document.getElementById(HUD_STYLE_ID) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = HUD_STYLE_ID;
    styleEl.textContent = HUD_CSS;
    document.head.appendChild(styleEl);
  }

  const root = el('div', 's3d-hud');

  // Left cluster: Hull integrity pips + Boost capacitor
  const pipsWrap = el('div', 's3d-pips');
  const pips: HTMLElement[] = [];
  for (let i = 0; i < 3; i++) {
    const p = el('span', 's3d-pip');
    pips.push(p);
    pipsWrap.appendChild(p);
  }
  const hullStat = el('div', 's3d-stat');
  hullStat.append(el('span', 's3d-lbl', 'Hull'), pipsWrap);

  const boostFill = el('div', 's3d-bar-fill');
  const boostBar = el('div', 's3d-bar');
  boostBar.appendChild(boostFill);
  const boostStat = el('div', 's3d-stat');
  boostStat.append(el('span', 's3d-lbl', 'Thruster'), boostBar);

  const leftCluster = el('div', 's3d-cluster');
  leftCluster.append(hullStat, el('div', 's3d-sep'), boostStat);

  // Center/Right telemetry cluster: Score + Sector Wave + Quick Controls
  const scoreVal = el('span', 's3d-val', '0000');
  const scoreStat = el('div', 's3d-stat');
  scoreStat.append(el('span', 's3d-lbl', ctx.t('score')), scoreVal);

  const waveVal = el('span', 's3d-val', '01');
  const waveStat = el('div', 's3d-stat');
  waveStat.append(el('span', 's3d-lbl', ctx.t('wave')), waveVal);

  const settingsBtn = el('button', 's3d-btn', '⚙');
  settingsBtn.type = 'button';
  settingsBtn.setAttribute('aria-label', ctx.t('settings'));
  settingsBtn.addEventListener('click', () => ctx.openSettings());

  const pauseBtn = el('button', 's3d-btn', 'II');
  pauseBtn.type = 'button';
  pauseBtn.setAttribute('aria-label', ctx.t('paused'));
  pauseBtn.addEventListener('click', () => ctx.openPause());

  const btnGroup = el('div', 's3d-actions');
  btnGroup.append(settingsBtn, pauseBtn);

  const rightCluster = el('div', 's3d-cluster');
  rightCluster.append(scoreStat, el('div', 's3d-sep'), waveStat, el('div', 's3d-sep'), btnGroup);

  root.append(leftCluster, rightCluster);
  ctx.hudRoot.replaceChildren(root);

  let lastScore = -1;
  let lastWave = -1;
  let lastHp = -1;
  let lastBoostPct = -1;

  return {
    update(world: StarterWorld3D, _inspection: WorldInspection, _mode: GameMode): void {
      if (world.score !== lastScore) {
        lastScore = world.score;
        scoreVal.textContent =
          world.galleryScene !== null ? 'SHOWCASE' : String(world.score).padStart(4, '0');
      }
      if (world.wave !== lastWave) {
        lastWave = world.wave;
        waveVal.textContent = String(world.wave).padStart(2, '0');
      }
      if (world.hp !== lastHp) {
        lastHp = world.hp;
        const crit = world.hp === 1 ? '1' : '0';
        for (let i = 0; i < pips.length; i++) {
          const pip = pips[i];
          if (!pip) continue;
          const active = i < world.hp;
          pip.dataset['on'] = active ? '1' : '0';
          pip.dataset['crit'] = active ? crit : '0';
        }
      }
      const boostPct =
        world.boostCooldown <= 0
          ? 100
          : Math.max(0, Math.min(100, Math.round((1 - world.boostCooldown / 1.1) * 100)));
      if (boostPct !== lastBoostPct) {
        lastBoostPct = boostPct;
        boostFill.style.width = `${boostPct}%`;
      }
    },
    dispose(): void {
      root.remove();
      styleEl?.remove();
    },
  };
}

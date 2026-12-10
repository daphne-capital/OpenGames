/**
 * Thin deterministic wrapper over THREE.AnimationMixer for normalized GLB skeletal/node clips.
 */

import * as THREE from 'three';

export interface PlayAnimationOptions3D {
  readonly fadeSec?: number;
  readonly loop?: boolean;
  readonly speed?: number;
  readonly clampWhenFinished?: boolean;
  readonly restart?: boolean;
}

export interface AnimationController3D {
  readonly mixer: THREE.AnimationMixer;
  readonly clipNames: readonly string[];
  readonly activeClip: string | null;
  play(name: string, opts?: PlayAnimationOptions3D): boolean;
  stop(fadeSec?: number): void;
  setSpeed(speed: number): void;
  step(dt: number): void;
  dispose(): void;
}

export function createAnimationController3D(
  root: THREE.Object3D,
  clips: readonly THREE.AnimationClip[],
): AnimationController3D {
  const mixer = new THREE.AnimationMixer(root);
  const actions = new Map<string, THREE.AnimationAction>();
  const names: string[] = [];

  for (let i = 0; i < clips.length; i++) {
    const clip = clips[i];
    if (!clip) continue;
    const key = clip.name || `clip_${i}`;
    actions.set(key, mixer.clipAction(clip));
    names.push(key);
  }

  let currentName: string | null = null;
  let currentAction: THREE.AnimationAction | null = null;

  return {
    mixer,
    clipNames: names,
    get activeClip(): string | null {
      return currentName;
    },
    play(name: string, opts?: PlayAnimationOptions3D): boolean {
      const next = actions.get(name);
      if (!next) return false;
      if (currentAction === next && !opts?.restart) {
        if (opts?.speed !== undefined) next.timeScale = opts.speed;
        return true;
      }
      const fadeSec = Math.max(0, opts?.fadeSec ?? 0.16);
      next.reset();
      next.setLoop(opts?.loop === false ? THREE.LoopOnce : THREE.LoopRepeat, opts?.loop === false ? 1 : Infinity);
      next.clampWhenFinished = Boolean(opts?.clampWhenFinished ?? opts?.loop === false);
      next.timeScale = opts?.speed ?? 1;
      next.enabled = true;
      next.play();
      if (currentAction && currentAction !== next && fadeSec > 0) {
        currentAction.crossFadeTo(next, fadeSec, false);
      } else if (currentAction && currentAction !== next) {
        currentAction.stop();
      }
      currentAction = next;
      currentName = name;
      return true;
    },
    stop(fadeSec = 0): void {
      if (!currentAction) return;
      if (fadeSec > 0) currentAction.fadeOut(fadeSec);
      else currentAction.stop();
      currentAction = null;
      currentName = null;
    },
    setSpeed(speed: number): void {
      mixer.timeScale = Number.isFinite(speed) ? speed : 1;
    },
    step(dt: number): void {
      if (Number.isFinite(dt) && dt > 0) mixer.update(dt);
    },
    dispose(): void {
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
      actions.clear();
      currentAction = null;
      currentName = null;
    },
  };
}

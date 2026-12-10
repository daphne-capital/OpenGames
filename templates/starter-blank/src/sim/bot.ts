import type { MutableBotInput } from '@engine';
import type { BlankAction, BlankWorld } from './world.ts';

export function runBlankBot(
  w: BlankWorld,
  out: MutableBotInput<BlankAction>,
  tick: number,
): void {
  if (w.galleryMode) return;
  out.setMove(Math.cos(tick * 0.03), Math.sin(tick * 0.025));
  if (tick % 30 === 5) out.tap('primary');
}

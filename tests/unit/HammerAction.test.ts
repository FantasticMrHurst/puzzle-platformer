import { expect, it, vi } from 'vitest';
import { HammerAction } from '../../src/entities/HammerAction';
import { GAMEPLAY_STEP_SECONDS as step } from '../../src/game/FixedStepClock';
import { hammerClips } from '../../src/rendering/HammerClip';

it.each(['floor', 'wall'] as const)(
  'breaks once on the first %s contact step and finishes recovery',
  (kind) => {
    const action = new HammerAction();
    const onContact = vi.fn();
    action.start({ kind, direction: -1, onContact });
    const clip = hammerClips[kind];
    const frames = new Set<string>();
    let grounded = true;
    for (let i = 0; i < 60; i++) {
      const pose = action.advance(step, grounded, false);
      if (!pose) break;
      const frame = clip.frames.find((f) => pose.elapsedMs < f.end)!;
      frames.add(frame.frame);
      expect(onContact).toHaveBeenCalledTimes(
        pose.elapsedMs < clip.contact.start ? 0 : 1,
      );
      if (pose.contact) {
        expect(frame.frame).toBe(clip.contact.frame);
        expect(pose.elapsedMs - clip.contact.start).toBeLessThan(step * 1000);
        if (kind === 'floor') grounded = false;
      }
    }
    expect(frames).toEqual(new Set(clip.frames.map((f) => f.frame)));
    expect(onContact).toHaveBeenCalledTimes(1);
  },
);

it.each(['reset', 'move', 'fall'])(
  'discards pending hits on %s before impact',
  (reason) => {
    const action = new HammerAction();
    const onContact = vi.fn();
    action.start({ kind: 'floor', direction: 1, onContact });
    action.advance(step, true, false);
    action.start({ kind: 'wall', direction: -1, onContact });
    if (reason === 'reset') action.reset();
    expect(
      action.advance(step, reason !== 'fall', reason === 'move'),
    ).toBeUndefined();
    for (let i = 0; i < 90; i++) action.advance(step, true, false);
    expect(onContact).not.toHaveBeenCalled();
  },
);

it('gives a buffered swing its own windup', () => {
  const action = new HammerAction();
  const onContact = vi.fn();
  action.start({ kind: 'floor', direction: 1 });
  action.start({ kind: 'wall', direction: -1, onContact });
  for (let i = 0; i < 60; i++) action.advance(step, true, false);
  expect(onContact).not.toHaveBeenCalled();
  for (let i = 0; i < 40; i++) action.advance(step, true, false);
  expect(onContact).toHaveBeenCalledOnce();
});

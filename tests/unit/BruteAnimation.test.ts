import { expect, it } from 'vitest';
import atlas from '../../src/assets/sprites/brute/brute_atlas.json';
import hammer from '../../src/assets/sprites/brute/brute-v2.json';
import {
  CHARACTER_ART,
  getCharacterArtFrames,
} from '../../src/rendering/CharacterArt';
import { hammerClips } from '../../src/rendering/HammerClip';

it('keeps movement, recovery and grip frames on the same foot anchor', () => {
  expect(CHARACTER_ART.brute.origin).toEqual([48 / 96, 96 / 112]);
  for (const name of getCharacterArtFrames(CHARACTER_ART.brute)) {
    expect(atlas.frames, name).toHaveProperty(name);
    expect(atlas.frames[name as keyof typeof atlas.frames].frame).toMatchObject(
      { w: 96, h: 112 },
    );
  }
});
it.each([
  ['floor', 'slam', 364, 834],
  ['wall', 'reach', 219, 665],
] as const)(
  'keeps the %s strike aligned with its authored audio',
  (kind, frame, start, duration) => {
    const clip = hammerClips[kind];
    expect(clip.contact).toMatchObject({ frame, start });
    expect(clip.duration).toBe(duration);
    expect(hammer.anchor).toEqual([72, 136]);
    for (const step of clip.frames)
      expect(hammer.frames).toHaveProperty(step.frame);
  },
);

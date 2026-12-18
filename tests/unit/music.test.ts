import { expect, it } from 'vitest';
import { prepareLoop } from '../../src/audio/loop';

it('keeps the intro once and rejoins both channels after the overlap', () => {
  const channels = [1, 2].map((sign) =>
    Float32Array.from({ length: 100 }, (_, i) => i * sign),
  );
  const bounds = prepareLoop(
    {
      sampleRate: 10,
      length: 100,
      numberOfChannels: 2,
      getChannelData: (i) => channels[i]!,
    },
    0.2,
    9,
    1,
  );
  expect(bounds).toEqual({ offset: 0.2, loopStart: 1.2, loopEnd: 9 });
  for (const [i, data] of channels.entries()) {
    expect(data[2]).toBe(2 * (i + 1));
    expect(data[80]).toBe(80 * (i + 1));
    expect(data[89]).toBe(11 * (i + 1));
    expect(data[90]).toBe(90 * (i + 1));
  }
});

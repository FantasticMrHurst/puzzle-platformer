import { describe, it, expect } from 'vitest';
import { ArchiveRescue } from '../../src/environment/ArchiveRescue';

describe('archive specimen', () => {
  it('waits outside a sealed wall and follows the leap when the bed is revealed', () => {
    const rescue = new ArchiveRescue();
    expect(rescue.advance(5000, true)).toBeUndefined();
    rescue.released = true;
    expect(rescue.advance(479, false)?.burst).toBe(11);
    expect(rescue.advance(1, false)).toMatchObject({
      frame: 'flop',
      burst: undefined,
    });
    expect(rescue.advance(4030, false)).toMatchObject({
      x: 1830,
      frame: 'sit',
    });
    expect(rescue.advance(1200, false)).toMatchObject({
      frame: 'alert',
      follow: false,
    });
    expect(rescue.advance(60000, true)).toMatchObject({
      frame: 'leap',
      follow: true,
    });
    expect(rescue.advance(320, true)).toMatchObject({
      frame: 'land',
      x: 1655,
      y: 959,
    });
    expect(rescue.advance(1800, true)).toMatchObject({
      frame: 'sleep',
      follow: false,
    });
  });
  it('runs straight into an open room even if the player interrupts the shot', () => {
    const rescue = new ArchiveRescue();
    rescue.released = true;
    expect(rescue.advance(910, true)?.frame).toBe('stride');
    rescue.skip();
    expect(rescue.advance(3600, true)).toMatchObject({
      frame: 'leap',
      follow: false,
    });
    expect(rescue.advance(3740, true)).toMatchObject({
      frame: 'flick',
      x: 1655,
    });
    rescue.reset();
    expect(rescue.advance(1, false)).toBeUndefined();
    rescue.released = true;
    expect(rescue.advance(1, false)).toMatchObject({ burst: 0, follow: true });
  });
});

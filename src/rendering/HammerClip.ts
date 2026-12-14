import data from '../assets/sprites/brute/brute-v2.json';

export type Strike = keyof typeof data.clips;

function timeline(kind: Strike) {
  let elapsed = 0;
  const frames = data.clips[kind].map(({ frame, ms }) => {
    const start = elapsed;
    elapsed += ms;
    return { frame, start, end: elapsed };
  });
  const contact = frames.find(
    (step) => step.frame === (kind === 'floor' ? 'slam' : 'reach'),
  )!;
  return { frames, contact, duration: elapsed };
}

export const hammerClips = { floor: timeline('floor'), wall: timeline('wall') };

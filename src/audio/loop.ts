// Blend the opening into the tail, then continue at the next opening sample.
// The first playback still includes the original introduction.
export function prepareLoop(
  buffer: Pick<
    AudioBuffer,
    'sampleRate' | 'numberOfChannels' | 'length' | 'getChannelData'
  >,
  start: number,
  end: number,
  overlap: number,
) {
  const rate = buffer.sampleRate;
  const first = Math.round(start * rate);
  const last = Math.min(buffer.length, Math.round(end * rate));
  const count = Math.round(overlap * rate);
  if (count < 2 || last - first < 2 * count)
    throw new Error('Music loop exceeds track duration');
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const samples = buffer.getChannelData(c);
    for (let i = 0; i < count; i++) {
      const phase = ((i / (count - 1)) * Math.PI) / 2;
      const j = last - count + i;
      samples[j] =
        samples[j]! * Math.cos(phase) + samples[first + i]! * Math.sin(phase);
    }
  }
  return {
    offset: first / rate,
    loopStart: (first + count) / rate,
    loopEnd: last / rate,
  };
}

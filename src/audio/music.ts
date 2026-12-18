import title from '../../Audio/Title Screen.mp3?url';
import forest from '../../Audio/0-1 and Hub.mp3?url';
import city from '../../Audio/0-2 and 0-3.mp3?url';
import { prepareLoop } from './loop';

const tracks = {
  title: { url: title, start: 0.23, end: 125.8, overlap: 1.55, volume: 0.17 },
  forest: { url: forest, start: 0, end: 59.1, overlap: 1.26, volume: 0.25 },
  city: { url: city, start: 0, end: 236.9, overlap: 3.7, volume: 0.28 },
};
type Area = keyof typeof tracks;
let context: AudioContext | undefined;
let current: { source: AudioBufferSourceNode; gain: GainNode } | undefined;
let requested: Area | undefined;
let revision = 0;

function resume() {
  if (context && !document.hidden && context.state !== 'running')
    void context.resume().catch(() => {});
}
function visibility() {
  if (document.hidden) void context?.suspend();
  else resume();
}
const gestures = ['pointerdown', 'keydown', 'touchend', 'click'];

export async function playMusic(area: Area) {
  if (!window.AudioContext) return;
  if (requested === area) {
    resume();
    return;
  }
  requested = area;
  const id = ++revision;
  const track = tracks[area];
  try {
    if (!context) {
      context = new AudioContext();
      for (const event of gestures)
        window.addEventListener(event, resume, true);
      document.addEventListener('visibilitychange', visibility);
    }
    const ctx = context;
    resume();
    const response = await fetch(track.url);
    if (!response.ok) throw new Error(response.statusText);
    const data = await response.arrayBuffer();
    if (id !== revision) return;
    const buffer = await ctx.decodeAudioData(data);
    if (id !== revision) return;
    const bounds = prepareLoop(buffer, track.start, track.end, track.overlap);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = bounds.loopStart;
    source.loopEnd = bounds.loopEnd;
    const gain = ctx.createGain();
    source.connect(gain).connect(ctx.destination);
    const now = ctx.currentTime;
    const duration = current ? 1.2 : 0.2;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(track.volume, now + duration);
    source.start(now, bounds.offset);
    if (current) {
      current.gain.gain.cancelScheduledValues(now);
      current.gain.gain.setValueAtTime(current.gain.gain.value, now);
      current.gain.gain.linearRampToValueAtTime(0, now + duration);
      current.source.stop(now + duration);
    }
    current = { source, gain };
    if (document.hidden) visibility();
  } catch (error) {
    if (id === revision) {
      requested = undefined;
      console.warn('Music unavailable', area, error);
    }
  }
}
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    revision++;
    for (const event of gestures)
      window.removeEventListener(event, resume, true);
    document.removeEventListener('visibilitychange', visibility);
    void context?.close();
  });

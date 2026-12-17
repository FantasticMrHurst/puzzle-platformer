import type Phaser from 'phaser';

export type AudioChannel = 'music' | 'effects';

const storageKey = 'puzzle-platformer-audio';
const volumes = { music: 0.25, effects: 1 };
const musicMixGain = 0.35;

try {
  const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
  if (saved && typeof saved === 'object') {
    for (const channel of ['music', 'effects'] as const) {
      const value = (saved as Partial<Record<AudioChannel, unknown>>)[channel];
      if (typeof value === 'number' && Number.isFinite(value))
        volumes[channel] = Math.max(0, Math.min(1, value));
    }
  }
} catch {
  // The current session still has volume controls if storage is unavailable.
}

export function getAudioVolume(channel: AudioChannel): number {
  return volumes[channel];
}

export function getAudioPlaybackVolume(
  channel: AudioChannel,
  gain: number,
): number {
  return (
    getAudioVolume(channel) * gain * (channel === 'music' ? musicMixGain : 1)
  );
}

export function setAudioVolume(channel: AudioChannel, volume: number): void {
  volumes[channel] = Math.max(0, Math.min(1, volume));
  try {
    localStorage.setItem(storageKey, JSON.stringify(volumes));
  } catch {
    // Keep the setting for this session.
  }
}

export function applySoundVolume(
  sound: Phaser.Sound.BaseSound,
  volume: number,
): void {
  if ('volume' in sound) sound.volume = volume;
}

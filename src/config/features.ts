/**
 * Feature flags for Glimmer Coffee Bar.
 * Flip any flag to `false` to disable that feature cleanly.
 */
export const FEATURES = {
  drinkBuilder: true,
  courtside: true,
  sparkleCursor: true,
  pouroverTimeline: true,
  timeAware: true,
  ambientMode: true,
  posterFlipCards: true,
  seasonal: true,
  miniLoader: true,
} as const;

export const AMBIENT_AUDIO_PATH = '/audio/ambience.mp3';
/** Set to `true` once you place a CC0/royalty-free track at public/audio/ambience.mp3 */
export const AMBIENT_AUDIO_AVAILABLE = false;

import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { SOUND_FILES, type SoundName } from '@/constants/sounds';
import { useSettings } from '@/store/settings';

export type { SoundName } from '@/constants/sounds';

/**
 * Each sound keeps its own player, ready to go again, so different sounds can overlap.
 * Only the most recently used ones are kept: every player holds a real audio player on the tablet.
 */
export const MAX_PLAYERS = 16;
/** The same sound asked for again this soon (two fingers letting go together) plays once. */
const REPEAT_MS = 50;
/** Made ready when the app opens, so the first touch isn't late. */
const READY: SoundName[] = ['pickup', 'drop', 'pop', 'click', 'correct', 'wrong'];

// Oldest used first.
const players = new Map<SoundName, AudioPlayer>();
const playedAt = new Map<SoundName, number>();
let modeSet = false;

function setMode() {
  if (modeSet) return;
  modeSet = true;
  // Never pause music or the reading voice for a pop.
  setAudioModeAsync({ interruptionMode: 'mixWithOthers', playsInSilentMode: true }).catch(() => {});
}

function playerFor(name: SoundName): { player: AudioPlayer; fresh: boolean } {
  const known = players.get(name);
  if (known) {
    players.delete(name);
    players.set(name, known);
    return { player: known, fresh: false };
  }
  setMode();
  if (players.size >= MAX_PLAYERS) {
    const [oldest, old] = players.entries().next().value as [SoundName, AudioPlayer];
    players.delete(oldest);
    old.remove();
  }
  const player = createAudioPlayer(SOUND_FILES[name]);
  players.set(name, player);
  return { player, fresh: true };
}

/** Loads the sounds used most. Never throws. */
export function readySounds() {
  if (!useSettings.getState().sound) return;
  try {
    READY.forEach(playerFor);
  } catch {
    // They'll be tried again when they're needed.
  }
}

/** Plays a sound if the Sound effects setting is on. Never throws. */
export function playSound(name: SoundName) {
  if (!useSettings.getState().sound) return;
  const now = Date.now();
  if (now - (playedAt.get(name) ?? 0) < REPEAT_MS) return;
  playedAt.set(name, now);
  try {
    const { player, fresh } = playerFor(name);
    // A finished player stays at its end until it's sent back to the start.
    if (!fresh) player.seekTo(0).catch(() => {});
    player.play();
  } catch {
    // Sound is a nice-to-have; a blocked audio device must never break the game.
  }
}

/** Plays a tune over and over, softly under the sounds, until the function it gives back is called. Never throws. */
export function playTune(name: SoundName): () => void {
  let player: AudioPlayer | null = null;
  try {
    if (useSettings.getState().sound) {
      setMode();
      player = createAudioPlayer(SOUND_FILES[name]);
      player.loop = true;
      player.volume = 0.45;
      player.play();
    }
  } catch {
    // No music, then.
  }
  return () => {
    try {
      player?.pause();
      player?.remove();
    } catch {
      // Already gone.
    }
    player = null;
  };
}

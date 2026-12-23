import { ROOM_ITEMS } from '@/constants/room';
import { dropSound, hasOwnSound, hideoutSound, itemSound, openSound, SOUND_FILES, voiceOf, voiceSound } from '@/constants/sounds';
import { PEOPLE } from '@/constants/wardrobe';
import { useSettings } from '@/store/settings';
import { MAX_PLAYERS, playSound, type SoundName } from '@/utils/soundEffects';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: jest.fn(() => Promise.resolve(null)), setItem: jest.fn(() => Promise.resolve()), removeItem: jest.fn(() => Promise.resolve()) },
}));
const mockMade: { play: jest.Mock; seekTo: jest.Mock; remove: jest.Mock }[] = [];
jest.mock('expo-audio', () => ({
  setAudioModeAsync: jest.fn(() => Promise.resolve()),
  createAudioPlayer: jest.fn(() => {
    const player = { play: jest.fn(), seekTo: jest.fn(() => Promise.resolve()), remove: jest.fn() };
    mockMade.push(player);
    return player;
  }),
}));

interface Bytes {
  length: number;
  toString(encoding: string, from: number, to: number): string;
  readUInt16LE(at: number): number;
  readUInt32LE(at: number): number;
  readInt16LE(at: number): number;
}
const { readFileSync } = jest.requireActual<{ readFileSync: (path: string) => Bytes }>('fs');

/** Music that plays over and over, so it may be longer. */
const TUNES: SoundName[] = ['poolParty'];
const NAMES = Object.keys(SOUND_FILES) as SoundName[];

describe('sound files', () => {
  it.each(NAMES)('%s is a short mono wav that is not silent', (name) => {
    const file = readFileSync(`assets/sounds/${name}.wav`);
    expect(file.toString('ascii', 0, 4)).toBe('RIFF');
    expect(file.readUInt16LE(22)).toBe(1);
    expect((file.length - 44) / file.readUInt32LE(28)).toBeLessThan(TUNES.includes(name) ? 8 : 1.5);
    let peak = 0;
    for (let i = 44; i + 1 < file.length; i += 2) peak = Math.max(peak, Math.abs(file.readInt16LE(i)));
    expect(peak).toBeGreaterThan(5000);
  });
});

describe('which sound', () => {
  it('every thing in the home has a sound', () => {
    const missing = ROOM_ITEMS.filter((i) => !hasOwnSound(i.id) && !i.squishy && !i.light && i.id !== 'myPicture').map((i) => i.id);
    expect(missing).toEqual([]);
    for (const item of ROOM_ITEMS) {
      expect(NAMES).toContain(itemSound(item));
      expect(NAMES).toContain(dropSound(item));
    }
  });

  it('gives each person a voice of their kind, and animals a small one', () => {
    const kinds = Object.fromEntries(Object.entries(PEOPLE).map(([id, p]) => [id.replace('buddy-', ''), voiceOf(p.look)]));
    expect(kinds).toEqual({ girl: 'kid', boy: 'kid', kid: 'kid', mom: 'woman', dad: 'man', grandma: 'woman', grandpa: 'man', baby: 'baby' });
    expect(voiceSound(voiceOf(), 'Yum')).toBe('critterYum');
  });

  it('opens and closes differently, and keeps the lights and the flashlight apart', () => {
    expect(openSound('door', true)).not.toBe(openSound('door', false));
    expect(hideoutSound({ kind: 'lights', on: true })).toBe('twinkle');
    expect(hideoutSound({ kind: 'flashlight', on: true })).toBe('click');
    expect(hideoutSound({ kind: 'open' })).toBeNull();
  });
});

describe('playSound', () => {
  let now = 1_000_000;
  beforeEach(() => {
    now += 10_000;
    jest.spyOn(Date, 'now').mockImplementation(() => now);
    useSettings.setState({ sound: true });
  });
  afterEach(() => jest.restoreAllMocks());

  it('is silent when the setting is off', () => {
    useSettings.setState({ sound: false });
    playSound('boo');
    expect(mockMade).toHaveLength(0);
  });

  it('starts a sound over from the beginning, and once when asked twice at once', () => {
    playSound('ding');
    playSound('ding');
    expect(mockMade[0].play).toHaveBeenCalledTimes(1);
    now += 200;
    playSound('ding');
    expect(mockMade).toHaveLength(1);
    expect(mockMade[0].seekTo).toHaveBeenCalledWith(0);
    expect(mockMade[0].play).toHaveBeenCalledTimes(2);
  });

  it('lets go of the oldest players so a tablet never holds too many', () => {
    NAMES.forEach(playSound);
    const kept = mockMade.filter((p) => !p.remove.mock.calls.length);
    expect(kept).toHaveLength(MAX_PLAYERS);
  });

  it('never breaks the game when a sound cannot play', () => {
    playSound('horn');
    const horn = mockMade[mockMade.length - 1];
    horn.play.mockImplementation(() => {
      throw new Error('no audio');
    });
    now += 200;
    expect(() => playSound('horn')).not.toThrow();
  });
});

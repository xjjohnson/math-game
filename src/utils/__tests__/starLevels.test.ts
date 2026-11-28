import { makeProfile } from '@/test/fixtures';
import { applyRound } from '@/utils/progress';
import { grantStarRewards, levelsReached, STAR_LEVELS, starProgress } from '@/utils/starLevels';
import { findItem } from '@/constants/shop';
import { results } from '@/test/fixtures';

describe('star levels', () => {
  it('every reward is a real, priced shop item', () => {
    for (const l of STAR_LEVELS) {
      if (!l.reward) continue;
      const item = findItem(l.reward);
      expect(item).toBeDefined();
      expect(item!.price).toBeGreaterThan(0);
    }
  });

  it('has no duplicate rewards and every level needs more stars than the last', () => {
    const rewards = STAR_LEVELS.map((l) => l.reward).filter(Boolean);
    expect(new Set(rewards).size).toBe(rewards.length);
    STAR_LEVELS.slice(1).forEach((l, i) => expect(l.stars).toBeGreaterThan(STAR_LEVELS[i].stars));
  });

  it('keeps going past the old top level (400 stars)', () => {
    expect(starProgress(400)).toMatchObject({ level: 8, span: 150 });
    expect(starProgress(560).level).toBe(9);
    expect(grantStarRewards(makeProfile({ stars: 560 })).profile.unlocks).toContain('avatar-ninja');
  });

  it('reports level and progress to the next one', () => {
    expect(starProgress(0)).toMatchObject({ level: 1, into: 0, span: 10 });
    expect(starProgress(30)).toMatchObject({ level: 3, into: 5, span: 25 });
    expect(starProgress(9999)).toMatchObject({ level: STAR_LEVELS.length, next: null });
  });

  it('grants each reward once, and only what stars reached', () => {
    const p = makeProfile({ stars: 30 });
    const first = grantStarRewards(p);
    expect(first.profile.unlocks).toEqual(expect.arrayContaining(['bg-sky', 'card-gold']));
    expect(first.profile.unlocks).not.toContain('buddy-panda');
    expect(grantStarRewards(first.profile).newLevels).toHaveLength(0);
  });

  it('finds levels crossed between two totals', () => {
    expect(levelsReached(8, 27).map((l) => l.title)).toEqual(['Counting Cub', 'Sum Scout']);
    expect(levelsReached(10, 10)).toEqual([]);
  });

  it('a round that crosses a level unlocks its reward', () => {
    const p = makeProfile({ stars: 9 });
    const { profile, outcome } = applyRound(
      p,
      { highScoreKey: 'k', score: 0, bestStreak: 10, history: results('1111111111'), difficulty: 'easy' },
      '2026-01-01',
    );
    expect(outcome.newStarLevels.map((l) => l.title)).toContain('Counting Cub');
    expect(profile.unlocks).toContain('bg-sky');
  });
});

import type { AnswerRecord, Difficulty, Profile } from '@/types';
import { newBadges } from '@/utils/badges';
import { deliverParcel } from '@/utils/parcels';
import { roundRewards, type RoundRewards } from '@/utils/rewards';
import { recordSkills } from '@/utils/skills/plan';
import { updateMissed } from '@/utils/weakSpots';
import { grantStarRewards, levelsReached, type StarLevel } from '@/utils/starLevels';
import { recordWeek, WEEKLY_GOAL_BONUS } from '@/utils/weekly';

export interface RoundResult {
  highScoreKey: string;
  score: number;
  bestStreak: number;
  history: AnswerRecord[];
  /** Difficulty the round started at. */
  difficulty: Difficulty;
  /** Set when the round was the daily challenge. */
  dailyDate?: string;
  /** How long the round took, to tell a real try from racing through on guesses. */
  seconds?: number;
}

export interface RoundOutcome extends RoundRewards {
  newHighScore: boolean;
  /** Paid on the round that completes every weekly goal; included in `coins`. */
  weeklyBonusCoins: number;
  /** Badge ids earned by this round. */
  newBadges: string[];
  /** Star levels this round reached, each with its free reward. */
  newStarLevels: StarLevel[];
  /** Skills learned in this round. */
  newSkills: string[];
  /** Stars paid for those skills (included in the profile's stars, not in `stars`). */
  skillStars: number;
  /** A parcel came to the front door. */
  parcel: boolean;
}

/** Stars for each new skill learned. Stars show progress, so learning pays in stars. */
export const SKILL_STARS = 5;

/**
 * Applies a finished round to a profile: stats, best streak, high score, coins,
 * stars, the day's play date, the daily challenge, weekly goals and badges.
 * `coinPayout` is the parent's coins-per-answer setting. Pure, so it can be tested.
 */
export function applyRound(
  profile: Profile,
  round: RoundResult,
  today: string,
  coinPayout = 1,
): { profile: Profile; outcome: RoundOutcome } {
  const stats = { ...profile.stats };
  for (const r of round.history) {
    // Per-operation accuracy is for sums; picture questions (clocks, shapes...) live in the skill records.
    if (r.problem.ask) continue;
    const op = r.problem.operation;
    stats[op] = {
      attempted: stats[op].attempted + 1,
      correct: stats[op].correct + (r.correct ? 1 : 0),
    };
  }

  const previous = profile.highScores[round.highScoreKey] ?? 0;
  const isDaily = round.dailyDate === today;
  const rewards = roundRewards(round.history, isDaily, profile.dailyChallengeDate === today, coinPayout);
  const playDates = profile.playDates.includes(today)
    ? profile.playDates
    : [...profile.playDates, today];

  const { skills, learned } = recordSkills(profile.skills ?? {}, round.history, today);
  const skillStars = learned.length * SKILL_STARS;

  const correct = round.history.filter((r) => r.correct).length;
  const { week, justCompleted } = recordWeek(profile.week, today, correct);
  const weeklyBonusCoins = justCompleted ? WEEKLY_GOAL_BONUS : 0;

  const updated: Profile = {
    ...profile,
    stats,
    bestStreak: Math.max(profile.bestStreak, round.bestStreak),
    highScores: { ...profile.highScores, [round.highScoreKey]: Math.max(previous, round.score) },
    coins: profile.coins + rewards.coins + weeklyBonusCoins,
    stars: profile.stars + rewards.starsEarned + skillStars,
    playDates,
    dailyChallengeDate: rewards.dailyBonusCoins > 0 ? today : profile.dailyChallengeDate,
    // The daily challenge shouldn't change what the next one is based on.
    lastDifficulty: isDaily ? profile.lastDifficulty : round.difficulty,
    week,
    missed: updateMissed(profile.missed, round.history, today),
    skills,
  };

  const earned = newBadges(updated, {
    history: round.history,
    difficulty: round.difficulty,
    stars: rewards.stars,
    wonDaily: rewards.dailyBonusCoins > 0,
    weeklyCompleted: justCompleted,
    today,
  });

  const withBadges: Profile = { ...updated, badges: [...updated.badges, ...earned] };
  const { profile: withStars } = grantStarRewards(withBadges);
  const { profile: withRewards, delivered } = deliverParcel(withStars, round.history, today, round.seconds);
  return {
    profile: withRewards,
    outcome: {
      ...rewards,
      coins: rewards.coins + weeklyBonusCoins,
      weeklyBonusCoins,
      newHighScore: round.score > previous,
      newBadges: earned,
      newStarLevels: levelsReached(profile.stars, updated.stars),
      newSkills: learned,
      skillStars,
      parcel: delivered,
    },
  };
}

/** Accuracy as a whole percent, or null before anything has been tried. */
export function accuracy(stats: { attempted: number; correct: number }): number | null {
  if (stats.attempted === 0) return null;
  return Math.round((stats.correct / stats.attempted) * 100);
}

import { router } from 'expo-router';
import { useEffect } from 'react';

import { OPERATIONS } from '@/constants/difficulty';
import { levelName } from '@/constants/grades';
import { useActiveProfile, useProfiles } from '@/store/profiles';
import { bestRun, clueFor, foundToday } from '@/utils/axolotl';
import { dateKey, dayStreak } from '@/utils/dates';
import { DAILY_CHALLENGE_BONUS, DAILY_PASS, dailyChallengeConfig, SPEEDY_SECONDS } from '@/utils/rewards';
import { randomSeed } from '@/utils/seededRandom';
import { reviewConfig } from '@/utils/weakSpots';

/** What the character says, from what the player could do next. */
export function greeting(name: string, dailyDone: boolean, tricky: number): string {
  if (!dailyDone) return `Ready for today's challenge, ${name}?`;
  if (tricky > 0) return `Let's fix ${tricky === 1 ? 'a tricky one' : 'some tricky ones'}, ${name}!`;
  return `Hi, ${name}! Let's play!`;
}

/** What the first screen shows and starts, the same on the street and on the simple home. */
export function useHomeDay() {
  const profile = useActiveProfile();
  const today = dateKey();
  const adjustBalance = useProfiles((s) => s.adjustBalance);
  const profileId = profile?.id;
  const profileStars = profile?.stars;
  // Hand over any star-level rewards the stars already reached (e.g. before this update).
  useEffect(() => {
    if (profileId) adjustBalance(profileId, {});
  }, [profileId, profileStars, adjustBalance]);

  const config = profile ? dailyChallengeConfig(today, { grade: profile.grade, difficulty: profile.lastDifficulty }) : null;
  const operation = config?.mode.kind === 'operation' ? config.mode.operation : config?.mode.kind === 'skills' ? config.mode.strands?.[0] : undefined;
  const op = OPERATIONS.find((o) => o.value === operation);
  const dailyDone = profile?.dailyChallengeDate === today;
  const tricky = profile ? Object.keys(profile.missed).length : 0;
  const clue = profile ? clueFor(profile, today) : null;
  const best = profile ? bestRun(profile) : 0;

  return {
    profile,
    days: profile ? dayStreak(profile.playDates, today) : 0,
    dailyDone,
    tricky,
    greeting: profile ? greeting(profile.name, dailyDone, tricky) : 'Make a player to start playing!',
    /** Today's challenge; null when there is none to start. */
    daily:
      profile && config && op
        ? {
            label: op.label,
            hint: `${levelName({ grade: profile.grade, difficulty: config.difficulty })}, ${config.timer} seconds a question. Get ${DAILY_PASS} right for ${DAILY_CHALLENGE_BONUS} bonus coins, and answer in under ${SPEEDY_SECONDS} seconds for extra.`,
            start: () => router.push({ pathname: '/play', params: { config: JSON.stringify(config) } }),
          }
        : null,
    startTricky: () => {
      const review = profile && reviewConfig(profile.missed, randomSeed());
      if (review) router.push({ pathname: '/play', params: { config: JSON.stringify(review) } });
    },
    /** Lolo the axolotl's clue, and whether it's been found today. */
    lolo: profile && clue ? { clue, found: foundToday(profile, today), best } : null,
  };
}

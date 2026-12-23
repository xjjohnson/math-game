import { useIsFocused } from 'expo-router';
import { useEffect, useMemo } from 'react';

import type { HomeBuddy } from '@/components/BuddyRoom';
import { usePlace } from '@/hooks/usePlace';
import { townSession, useTownState } from '@/services/townSession';
import { buddiesNow, palsIn, peopleToSend } from '@/utils/homeCompany';

/** What a buddy home needs to know about the other players in it. */
export interface Company {
  /** The other players here, with the buddies they brought. */
  pals: HomeBuddy[];
  /** The home's own buddies as its owner has them now, or null while the owner isn't home (or it's this player's home). */
  live: HomeBuddy[] | null;
}

/**
 * While a visit is on: tells friends who is in `of`'s home from this phone (`mine`), and finds
 * the other players there. `of` is a player id, or undefined while there's no home to show.
 * `others` are the people in the home who aren't from this phone, so nobody stands on top of them.
 */
export function useCompany(of: string | undefined, mine: HomeBuddy[], myName: string, others: HomeBuddy[] = []): Company {
  const { houses, people, status, myId } = useTownState();
  const focused = useIsFocused();
  const on = status === 'hosting' || status === 'joined';
  const home = on && focused ? of : undefined;
  // Friends keep this player in their list while they are in a home.
  usePlace(on && of ? 'street' : null);

  const sent = home ? JSON.stringify(peopleToSend(mine, myName)) : '';
  useEffect(() => {
    if (home) return () => townSession().clearHouse(home);
  }, [home]);
  useEffect(() => {
    if (home) townSession().setHouse({ of: home, who: JSON.parse(sent) as HomeBuddy[] });
    // A new id (after joining again) means the friends start fresh, so it is said again.
  }, [home, sent, myId, status]);

  // Only their places matter here, so a face or a coat changing on this phone doesn't move anyone.
  const here = [...others, ...mine];
  const spots = JSON.stringify(here.map((b) => [b.id, b.spot]));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pals = useMemo(() => (on && of ? palsIn(houses, people, of, myId, here) : []), [on, of, houses, people, myId, spots]);
  const live = useMemo(() => (on && of && of !== myId ? buddiesNow(houses, of) : null), [on, of, houses, myId]);
  return { pals, live };
}

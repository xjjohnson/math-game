import { useMemo } from 'react';

import { figureTall } from '@/components/Figure';
import { SHOP_ITEMS } from '@/constants/shop';
import type { Walker } from '@/hooks/useWalkers';
import { useTownState } from '@/services/townSession';
import { figureFor } from '@/utils/figures';
import type { FootStep, OnFoot } from '@/utils/multiplayer/protocol';

/** A friend, or a friend's buddy, out on foot in the same place as this player. */
export interface FriendOut extends Walker {
  step: FootStep;
  /** When their phone last said something. */
  heard: number;
  /** The friend's name, over their own head (buddies go without). */
  tag?: string;
}

/** Friends on the same visit who are at the pool, or on the street `at`. */
export function useFriendsOut(at: OnFoot['at']): FriendOut[] {
  const { feet, people, myId } = useTownState();
  // Bodies are made once for each friend, so carrying someone doesn't draw everybody again.
  const crowd = JSON.stringify(
    people.filter((p) => p.id !== myId && feet[p.id]?.at === at).map((p) => [p.id, p.name, p.avatar, ...feet[p.id].who.map((s) => s.b ?? '')]),
  );
  const bodies = useMemo(() => {
    const all: Record<string, Walker & { tag?: string }> = {};
    for (const [owner, name, avatar, ...who] of JSON.parse(crowd) as string[][]) {
      who.forEach((buddy, i) => {
        const figure = figureFor(buddy || avatar);
        const item = buddy ? SHOP_ITEMS.find((q) => q.category === 'companion' && q.companion.emoji === buddy) : undefined;
        const id = `${owner}/${i}`;
        all[id] = { id, name: buddy ? `${name}'s ${item?.name ?? 'buddy'}` : name, figure, tall: figureTall(figure), ...(buddy ? {} : { tag: name }) };
      });
    }
    return all;
  }, [crowd]);
  return useMemo(
    () =>
      Object.entries(feet).flatMap(([owner, f]) =>
        f.at !== at ? [] : f.who.flatMap((step, i) => (bodies[`${owner}/${i}`] ? [{ ...bodies[`${owner}/${i}`], step, heard: f.heard }] : [])),
      ),
    [feet, at, bodies],
  );
}

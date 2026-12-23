import { useMemo } from 'react';

import { figureTall } from '@/components/Figure';
import { SHOP_ITEMS } from '@/constants/shop';
import { useTownState } from '@/services/townSession';
import { useActiveProfile } from '@/store/profiles';
import { figureFor, type FigureLook } from '@/utils/figures';
import { streetBuddies } from '@/utils/streetHome';

/** The player's own figure; buddies go by what a visit calls them. */
export const ME = 'me';

export interface Walker {
  id: string;
  name: string;
  figure: FigureLook;
  tall: number;
}

/**
 * Who is out in town on foot: the player, then the buddies picked under Bring (or the one in use, if
 * nobody was ever picked). With `party`, more of the player's own buddies come when none were picked.
 */
export function useWalkers(party = false): Walker[] {
  const profile = useActiveProfile();
  const { look } = useTownState();
  return useMemo(() => {
    if (!profile) return [];
    const emojiOf = (id?: string | null) => {
      const item = SHOP_ITEMS.find((i) => i.id === id);
      return item?.category === 'companion' ? [item.companion.emoji] : [];
    };
    const own = party ? streetBuddies(profile, false).flatMap(emojiOf) : emojiOf(profile.equipped.companion);
    const along = look.chosen && (look.buddies.length || !party) ? look.buddies : own;
    const me = figureFor(profile.avatar, profile);
    return [
      { id: ME, name: `${profile.name}, you`, figure: me, tall: figureTall(me) },
      ...along.map((emoji): Walker => {
        const figure = figureFor(emoji, profile);
        const item = SHOP_ITEMS.find((i) => i.category === 'companion' && i.companion.emoji === emoji);
        return { id: emoji, name: item?.name ?? 'Buddy', figure, tall: figureTall(figure) };
      }),
    ];
  }, [profile, look, party]);
}

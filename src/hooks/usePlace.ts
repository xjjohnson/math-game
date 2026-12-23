import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { townSession } from '@/services/townSession';
import type { TownPlace } from '@/utils/multiplayer/protocol';

/** The screen that said last where this player is. */
let latest: object | null = null;

/** Tells visiting friends this player is at `place` while the screen is showing. */
export function usePlace(place: TownPlace | null) {
  useFocusEffect(
    useCallback(() => {
      if (!place) return;
      const me = {};
      latest = me;
      townSession().setPlace(place);
      // Going from one screen on the street to another (the pool), the new one may have spoken already.
      return () => {
        if (latest === me) townSession().clearPlace(place);
      };
    }, [place]),
  );
}

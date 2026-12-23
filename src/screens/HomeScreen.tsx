import { SimpleHome } from '@/screens/SimpleHome';
import { StreetHome } from '@/screens/StreetHome';
import { useActiveProfile } from '@/store/profiles';
import { usesSimpleHome } from '@/utils/streetHome';

/** The first screen: your street, or the plain one with buttons (Simple home in Settings, and before there is a player). */
export function HomeScreen() {
  const profile = useActiveProfile();
  return profile && !usesSimpleHome(profile) ? <StreetHome key={profile.id} /> : <SimpleHome />;
}

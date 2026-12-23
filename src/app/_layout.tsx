import { Lexend_400Regular } from '@expo-google-fonts/lexend/400Regular';
import { Lexend_700Bold } from '@expo-google-fonts/lexend/700Bold';
import { Lexend_900Black } from '@expo-google-fonts/lexend/900Black';
import { PatrickHand_400Regular } from '@expo-google-fonts/patrick-hand/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { AxolotlFindHost } from '@/components/AxolotlFind';
import { ScreenZoom } from '@/components/Motion';
import { colors } from '@/constants/theme';
import { useMotion } from '@/hooks/useAccessibility';
import { useActiveProfile } from '@/store/profiles';
import { backgroundColor } from '@/utils/shop';
import { readySounds } from '@/utils/soundEffects';
import { loadVoices } from '@/utils/voices';

// PC/web: a thick, clear ring around whatever the keyboard is on (the browser's default is thin).
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `:focus-visible { outline: 3px solid ${colors.primary} !important; outline-offset: 2px; }`;
  document.head.appendChild(style);
}

export default function RootLayout() {
  // Loads in the background; text falls back to the system font until it's ready.
  useFonts({ Lexend_400Regular, Lexend_700Bold, Lexend_900Black, PatrickHand_400Regular });
  const background = backgroundColor(useActiveProfile());
  const { animate } = useMotion();
  // Find the tablet's offline voices early, so a bought voice is ready the first time it speaks.
  useEffect(() => {
    void loadVoices();
    readySounds();
  }, []);
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        // Screens zoom in quickly and fade, instead of sliding across (docs/animation.md).
        screenLayout={({ children }) => <ScreenZoom>{children}</ScreenZoom>}
        screenOptions={{
          animation: animate ? 'fade' : 'none',
          headerStyle: { backgroundColor: background },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '800' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="profiles" options={{ title: 'Players' }} />
        <Stack.Screen name="mode" options={{ title: 'New game' }} />
        <Stack.Screen name="play" options={{ title: 'Play' }} />
        <Stack.Screen name="worksheet" options={{ title: 'Worksheet' }} />
        <Stack.Screen name="learn" options={{ title: 'Learn how' }} />
        <Stack.Screen name="lesson" options={{ title: 'Lesson' }} />
        <Stack.Screen name="progress" options={{ title: 'My progress' }} />
        <Stack.Screen name="shop" options={{ title: 'Shop' }} />
        <Stack.Screen name="buddy" options={{ title: 'My buddy' }} />
        <Stack.Screen name="town" options={{ title: 'Town' }} />
        <Stack.Screen name="place" options={{ title: "Community" }} />
        <Stack.Screen name="pool" options={{ title: 'Pool' }} />
        <Stack.Screen name="shift" options={{ title: 'Job' }} />
        <Stack.Screen name="visit-home" options={{ title: "Friend's home" }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="parent" options={{ title: 'Parent area' }} />
        <Stack.Screen name="permissions" options={{ title: 'Play nearby' }} />
        <Stack.Screen name="nearby-test" options={{ title: 'Nearby test' }} />
        <Stack.Screen name="multiplayer" options={{ title: 'Play with a friend' }} />
        <Stack.Screen
          name="pass-play"
          options={({ route }) => ({
            title: (route.params as { team?: string } | undefined)?.team === '1' ? 'Team up' : 'Take turns',
          })}
        />
        <Stack.Screen name="nearby-play" options={{ title: 'Several phones' }} />
      </Stack>
      <AxolotlFindHost />
    </>
  );
}

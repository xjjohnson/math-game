import { createContext, useContext } from 'react';
import { Platform, StyleSheet, Text as RNText, type TextProps } from 'react-native';

import { dyslexiaFontFor } from '@/hooks/useAccessibility';
import { useSettings } from '@/store/settings';
import { textSlack } from '@/utils/textSlack';

/** True inside another Text, where extra spaces would show in the middle of a sentence. */
const InsideText = createContext(false);

/**
 * Drop-in Text that switches to the dyslexia-friendly font when that setting is
 * on, and keeps the last word from being cut off on Android (see textSlack).
 * Every screen imports this as `Text`.
 */
export function Text({ style, children, ...props }: TextProps) {
  const dyslexiaFont = useSettings((s) => s.dyslexiaFont);
  const inside = useContext(InsideText);
  let look = style;
  if (dyslexiaFont) {
    const { fontWeight } = StyleSheet.flatten(style) ?? {};
    look = [style, { fontFamily: dyslexiaFontFor(fontWeight), fontWeight: 'normal' }];
  }
  // Text that shrinks to fit would shrink for the spaces too.
  const slack = Platform.OS === 'android' && !inside && !props.adjustsFontSizeToFit ? textSlack(children) : '';
  return (
    <RNText style={look} {...props}>
      <InsideText.Provider value={true}>
        {children}
        {slack}
      </InsideText.Provider>
    </RNText>
  );
}

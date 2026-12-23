import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/AppText';
import { colors, fontSizes, radius, spacing, TAP_TARGET } from '@/constants/theme';
import { playSound } from '@/utils/soundEffects';
import { AnswerDisplay, FillKeys } from '@/components/FillPad';
import { useBigScreen } from '@/hooks/useBigScreen';

interface Props {
  onSubmit: (value: number) => void;
  /** Show a minus key for answers that can be negative. */
  allowNegative?: boolean;
  disabled?: boolean;
  /** Landscape tablets: fill the height given instead of using fixed key sizes. */
  fill?: boolean;
}

const MAX_DIGITS = 6;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '±', '0', '⌫'];

/** Big on-screen number pad. On web, the keyboard's digits, Backspace, - and Enter work too. */
export function NumberPad({
  onSubmit,
  allowNegative = false,
  disabled = false,
  fill = false,
}: Props) {
  const [entry, setEntry] = useState('');
  const big = useBigScreen();

  const press = (key: string) => {
    if (disabled) return;
    setEntry((current) => {
      if (key === '⌫') return current.slice(0, -1);
      if (key === '±') {
        if (!allowNegative) return current;
        return current.startsWith('-') ? current.slice(1) : `-${current}`;
      }
      const digits = current.replace('-', '');
      if (digits.length >= MAX_DIGITS) return current;
      if (digits === '0') return current.replace('0', key);
      return current + key;
    });
  };

  const submit = () => {
    if (disabled || entry === '' || entry === '-') return;
    onSubmit(Number(entry));
    setEntry('');
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || disabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('⌫');
      else if (e.key === '-') press('±');
      else if (e.key === 'Enter') submit();
      else return;
      e.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  if (fill) {
    const negative = entry.startsWith('-');
    return (
      <View style={styles.fillWrap}>
        <AnswerDisplay text={entry.replace('-', '')} negative={negative} fill />
        <FillKeys
          onKey={press}
          onCheck={submit}
          canCheck={!disabled && entry !== '' && entry !== '-'}
          allowNegative={allowNegative}
        />
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.display} accessibilityLiveRegion="polite">
        <Text style={styles.displayText} accessibilityLabel={`Your answer: ${entry || 'empty'}`}>
          {entry || ' '}
        </Text>
      </View>
      <View style={styles.grid}>
        {KEYS.map((key) => {
          const hidden = key === '±' && !allowNegative;
          return (
            <Pressable
              key={key}
              onPress={() => {
                playSound('click');
                press(key);
              }}
              disabled={disabled || hidden}
              accessibilityRole="button"
              accessibilityLabel={key === '⌫' ? 'Delete' : key === '±' ? 'Minus' : key}
              style={({ pressed }) => [
                styles.key,
                big && styles.bigKey,
                hidden && styles.hidden,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.keyText, big && styles.bigKeyText]}>{key === '±' ? '−' : key}</Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        onPress={submit}
        disabled={disabled || entry === '' || entry === '-'}
        accessibilityRole="button"
        accessibilityLabel="Check answer"
        style={({ pressed }) => [
          styles.key,
          big && styles.bigKey,
          styles.check,
          (disabled || entry === '' || entry === '-') && styles.checkDisabled,
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.keyText, big && styles.bigKeyText, styles.checkText]}>Check</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  fillWrap: { flex: 1, gap: spacing.sm, minHeight: 0 },
  display: {
    minHeight: TAP_TARGET,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  displayText: { fontSize: 40, fontWeight: '900', color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  key: {
    flexBasis: '30%',
    flexGrow: 1,
    minHeight: TAP_TARGET,
    borderRadius: radius.md,
    borderWidth: 3,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: { opacity: 0 },
  pressed: { transform: [{ scale: 0.95 }], backgroundColor: colors.background },
  keyText: { fontSize: fontSizes.button + 4, fontWeight: '800', color: colors.text },
  check: { backgroundColor: colors.correct, flexBasis: 'auto', flexGrow: 0 },
  checkDisabled: { backgroundColor: colors.disabled },
  checkText: { color: colors.primaryText },
  compactKey: { minHeight: 56 },
  // Tablets: taller keys, so the pad fills the space under the card.
  bigKey: { minHeight: 96 },
  bigKeyText: { fontSize: 40 },
  compactCheck: { flexBasis: '30%', flexGrow: 1 },
  sheetRow: { flexDirection: 'row', gap: spacing.xs },
  sheetKey: { flexBasis: 0, minHeight: 56 },
  sheetNext: { backgroundColor: colors.primary },
});

interface ColumnPadProps {
  onKey: (key: string) => void;
  onCheck: () => void;
  canCheck: boolean;
  disabled?: boolean;
  /** The typed answer, shown above the keys (single-box mode). */
  display?: { text: string; negative: boolean; active: boolean; onPress: () => void; onToggleSign?: () => void };
  /** Landscape tablets: fill the height given, with Check pinned at the bottom. */
  fill?: boolean;
  /** Show the minus key (fill mode). */
  allowNegative?: boolean;
}

const COLUMN_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'check'];

/**
 * A shorter pad for answers written in boxes, with Check in the bottom row so
 * the whole problem fits on a phone without scrolling.
 */
export function ColumnPad({ onKey, onCheck, canCheck, disabled = false, display, fill = false, allowNegative = false }: ColumnPadProps) {
  const big = useBigScreen();
  useEffect(() => {
    if (Platform.OS !== 'web' || disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) onKey(e.key);
      else if (e.key === 'Backspace') onKey('⌫');
      else if (e.key === '-') onKey('±');
      else if (e.key === 'Enter') {
        if (canCheck) onCheck();
      } else return;
      e.preventDefault();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  });

  const shown = display ? <AnswerDisplay {...display} fill={fill} /> : null;
  if (fill) {
    return (
      <View style={styles.fillWrap}>
        {shown}
        <FillKeys onKey={onKey} onCheck={onCheck} canCheck={canCheck && !disabled} allowNegative={allowNegative} />
      </View>
    );
  }

  const grid = (
    <View style={styles.grid}>
      {COLUMN_KEYS.map((key) => {
        const check = key === 'check';
        const off = disabled || (check && !canCheck);
        return (
          <Pressable
            key={key}
            onPress={() => {
              playSound('click');
              if (check) onCheck();
              else onKey(key);
            }}
            disabled={off}
            accessibilityRole="button"
            accessibilityLabel={check ? 'Check answer' : key === '⌫' ? 'Delete' : key}
            style={({ pressed }) => [
              styles.key,
              styles.compactKey,
              big && styles.bigKey,
              check && styles.check,
              check && styles.compactCheck,
              check && !canCheck && styles.checkDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.keyText, big && styles.bigKeyText, check && styles.checkText]}>{check ? '✓' : key}</Text>
          </Pressable>
        );
      })}
    </View>
  );
  return shown ? (
    <View style={styles.wrap}>
      {shown}
      {grid}
    </View>
  ) : (
    grid
  );
}

interface SheetPadProps {
  onKey: (key: string) => void;
  onNext: () => void;
  allowNegative?: boolean;
}

const SHEET_ROWS = [
  ['1', '2', '3', '4', '5', '6'],
  ['7', '8', '9', '0', '⌫', 'next'],
];

/**
 * A short two-row pad for worksheets, so most of the page stays visible.
 * "Next" jumps to the next empty answer box.
 */
export function SheetPad({ onKey, onNext, allowNegative = false }: SheetPadProps) {
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) onKey(e.key);
      else if (e.key === 'Backspace') onKey('⌫');
      else if (e.key === '-') onKey('±');
      else if (e.key === 'Enter' || e.key === 'Tab') onNext();
      else return;
      e.preventDefault();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  });

  return (
    <View style={styles.wrap}>
      {SHEET_ROWS.map((row, r) => (
        <View key={r} style={styles.sheetRow}>
          {(r === 1 && allowNegative ? ['±', ...row] : row).map((key) => {
            const next = key === 'next';
            return (
              <Pressable
                key={key}
                onPress={() => {
                  playSound('click');
                  if (next) onNext();
                  else onKey(key);
                }}
                accessibilityRole="button"
                accessibilityLabel={next ? 'Next answer' : key === '⌫' ? 'Delete' : key === '±' ? 'Minus' : key}
                style={({ pressed }) => [
                  styles.key,
                  styles.sheetKey,
                  next && styles.sheetNext,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.keyText, next && styles.checkText]}>
                  {next ? '➜' : key === '±' ? '−' : key}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

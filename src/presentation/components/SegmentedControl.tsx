import { StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useThemedStyles } from '../hooks/useTheme';

type Option<T> = { value: T; label: string };

type Props<T> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /** "tab" for screen tabs, "radio" for a form choice. */
  role?: 'tab' | 'radio';
  accessibilityLabel?: string;
};

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  role = 'radio',
  accessibilityLabel,
}: Props<T>) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View
      style={styles.track}
      accessibilityRole={role === 'tab' ? 'tablist' : 'radiogroup'}
      accessibilityLabel={accessibilityLabel}
    >
      {options.map(option => {
        const selected = option.value === value;
        return (
          <Ripple
            key={String(option.value)}
            style={[styles.segment, selected && styles.selected]}
            onPress={() => onChange(option.value)}
            rippleContainerBorderRadius={radius.pill}
            accessibilityRole={role}
            accessibilityState={{
              selected,
              checked: role === 'radio' ? selected : undefined,
            }}
            accessibilityLabel={option.label}
          >
            <Text
              style={[styles.label, selected && styles.labelSelected]}
              numberOfLines={1}
            >
              {option.label}
            </Text>
          </Ripple>
        );
      })}
    </View>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    track: {
      flexDirection: 'row',
      padding: 3,
      borderRadius: radius.pill,
      backgroundColor: c.surfaceMuted,
    },
    segment: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: spacing.sm,
      borderRadius: radius.pill,
    },
    selected: {
      backgroundColor: c.surface,
      boxShadow: `0 2px 6px ${c.shadow}`,
    },
    label: { fontSize: fontSize.small, color: c.textSecondary },
    labelSelected: { color: c.textPrimary, fontWeight: '700' },
  });

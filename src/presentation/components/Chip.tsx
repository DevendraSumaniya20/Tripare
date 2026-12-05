import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useThemedStyles } from '../hooks/useTheme';

type Props = {
  label: string;
  /** Omit for a static tag. */
  onPress?: () => void;
  selected?: boolean;
};

export const Chip = memo(function ChipView({
  label,
  onPress,
  selected = false,
}: Props) {
  const styles = useThemedStyles(makeStyles);
  const content = (
    <Text
      style={[styles.text, selected && styles.textSelected]}
      numberOfLines={1}
    >
      {label}
    </Text>
  );

  if (!onPress) {
    return <View style={styles.chip}>{content}</View>;
  }
  return (
    <Ripple
      style={[styles.chip, styles.pressable, selected && styles.selected]}
      onPress={onPress}
      rippleContainerBorderRadius={radius.pill}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
    >
      {content}
    </Ripple>
  );
});

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    chip: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 2,
      borderRadius: radius.pill,
      backgroundColor: c.surfaceMuted,
    },
    pressable: {
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.surface,
      paddingVertical: spacing.sm,
    },
    selected: { backgroundColor: c.accent, borderColor: c.accent },
    text: {
      fontSize: fontSize.small,
      color: c.textSecondary,
      textTransform: 'capitalize',
    },
    textSelected: { color: c.textOnAccent, fontWeight: '600' },
  });

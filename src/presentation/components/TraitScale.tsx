import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useThemedStyles } from '../hooks/useTheme';

type Props = {
  label: string;
  value: number | null;
  /** 5 renders five segments; anything else renders a continuous bar. */
  max: number;
  valueLabel?: string;
};

export const TraitScale = memo(function TraitScaleView({
  label,
  value,
  max,
  valueLabel,
}: Props) {
  const styles = useThemedStyles(makeStyles);
  const shown =
    valueLabel ?? (value === null ? 'Not rated' : `${value}/${max}`);

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${label}: ${value === null ? 'not rated' : shown}`}
    >
      <View style={styles.labels}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, value === null && styles.valueMissing]}>
          {shown}
        </Text>
      </View>
      {max === 5 ? (
        <View style={styles.segments}>
          {[1, 2, 3, 4, 5].map(step => (
            <View
              key={step}
              style={[
                styles.segment,
                value !== null && step <= value && styles.filled,
              ]}
            />
          ))}
        </View>
      ) : (
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              { width: `${Math.min(100, ((value ?? 0) / max) * 100)}%` },
            ]}
          />
        </View>
      )}
    </View>
  );
});

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    row: { gap: spacing.xs + 2 },
    labels: { flexDirection: 'row', justifyContent: 'space-between' },
    label: {
      fontSize: fontSize.small,
      color: c.textPrimary,
      fontWeight: '600',
    },
    value: { fontSize: fontSize.small, color: c.textSecondary },
    valueMissing: { color: c.textMuted, fontStyle: 'italic' },
    segments: { flexDirection: 'row', gap: 4 },
    segment: {
      flex: 1,
      height: 8,
      borderRadius: radius.pill,
      backgroundColor: c.surfaceMuted,
    },
    filled: { backgroundColor: c.accent },
    track: {
      height: 8,
      borderRadius: radius.pill,
      backgroundColor: c.surfaceMuted,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      borderRadius: radius.pill,
      backgroundColor: c.accent,
    },
  });

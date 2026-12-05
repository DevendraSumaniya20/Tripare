import type { ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useThemedStyles } from '../hooks/useTheme';

type SectionProps = { title: string; hint?: string; children: ReactNode };

export function Section({ title, hint, children }: SectionProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.section}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <View style={styles.body}>{children}</View>
    </View>
  );
}

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const styles = useThemedStyles(makeStyles);
  return <View style={[styles.card, style]}>{children}</View>;
}

type InfoRowProps = {
  label: string;
  value: string | null;
  /** Rendered just before the value, e.g. a status dot. */
  accessory?: ReactNode;
};

export function InfoRow({ label, value, accessory }: InfoRowProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.valueWrap}>
        {accessory}
        <Text style={styles.value}>{value ?? '—'}</Text>
      </View>
    </View>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    section: { gap: spacing.xs },
    title: { fontSize: fontSize.body, fontWeight: '700', color: c.textPrimary },
    hint: { fontSize: fontSize.caption, color: c.textMuted },
    body: { marginTop: spacing.sm, gap: spacing.md },
    card: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.md,
      backgroundColor: c.surface,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      paddingVertical: spacing.sm + 2,
    },
    label: { fontSize: fontSize.small, color: c.textMuted },
    valueWrap: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    value: {
      flexShrink: 1,
      fontSize: fontSize.small,
      fontWeight: '600',
      color: c.textPrimary,
      textAlign: 'right',
    },
  });

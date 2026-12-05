import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useThemedStyles } from '../hooks/useTheme';

type Props = { title: string; count: number };

export const SectionHeader = memo(function SectionHeaderView({ title, count }: Props) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.row} accessibilityRole="header">
      <Text style={styles.title}>{title}</Text>
      <View style={styles.count}>
        <Text style={styles.countText}>{count}</Text>
      </View>
    </View>
  );
});

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingTop: spacing.lg,
      paddingBottom: spacing.md,
    },
    title: { fontSize: fontSize.title, fontWeight: '700', color: c.textPrimary },
    count: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.pill,
      backgroundColor: c.accentSoft,
    },
    countText: { fontSize: fontSize.caption, fontWeight: '700', color: c.accent },
  });

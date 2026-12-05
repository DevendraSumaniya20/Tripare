import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fonts, fontSize, spacing, type ColorTokens } from '../../core/theme';
import { useThemedStyles } from '../hooks/useTheme';

type Props = { title: string; count: number };

export const SectionHeader = memo(function SectionHeaderView({
  title,
  count,
}: Props) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.row} accessibilityRole="header">
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.count}>{count}</Text>
    </View>
  );
});

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: spacing.sm,
      paddingTop: spacing.lg,
      paddingBottom: spacing.md,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: fontSize.title + 3,
      color: c.textPrimary,
    },
    count: { fontSize: fontSize.small, fontWeight: '600', color: c.textMuted },
  });

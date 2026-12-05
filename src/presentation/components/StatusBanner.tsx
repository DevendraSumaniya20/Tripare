import { StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useTheme, useThemedStyles } from '../hooks/useTheme';

type Props = {
  tone: 'neutral' | 'warning';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function StatusBanner({ tone, message, actionLabel, onAction }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const dotColor = tone === 'warning' ? colors.warning : colors.textMuted;

  return (
    <View
      style={[styles.banner, tone === 'warning' && styles.warning]}
      accessibilityRole="alert"
    >
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Ripple
          onPress={onAction}
          style={styles.action}
          rippleContainerBorderRadius={radius.pill}
          accessibilityRole="button"
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Ripple>
      ) : null}
    </View>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginHorizontal: spacing.lg,
      marginBottom: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.md,
      backgroundColor: c.surfaceMuted,
    },
    warning: { backgroundColor: c.accentSoft },
    dot: { width: 8, height: 8, borderRadius: 4 },
    message: { flex: 1, fontSize: fontSize.small, color: c.textSecondary },
    action: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
    actionText: { fontSize: fontSize.small, fontWeight: '700', color: c.accent },
  });

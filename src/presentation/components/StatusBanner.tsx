import { StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { CircleAlert, WifiOff } from 'lucide-react-native';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useTheme, useThemedStyles } from '../hooks/useTheme';

type Props = {
  tone: 'offline' | 'warning';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function StatusBanner({ tone, message, actionLabel, onAction }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const Icon = tone === 'offline' ? WifiOff : CircleAlert;

  return (
    <View
      style={[styles.banner, tone === 'warning' && styles.warning]}
      accessibilityRole="alert"
    >
      <Icon
        size={16}
        color={tone === 'warning' ? colors.accent : colors.textSecondary}
        strokeWidth={2.2}
      />
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Ripple
          onPress={onAction}
          style={styles.action}
          rippleContainerBorderRadius={radius.sm}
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
      paddingVertical: spacing.sm + 2,
      borderRadius: radius.sm,
      backgroundColor: c.surfaceMuted,
    },
    warning: { backgroundColor: c.accentSoft },
    message: { flex: 1, fontSize: fontSize.small, color: c.textSecondary },
    action: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
    actionText: {
      fontSize: fontSize.small,
      fontWeight: '700',
      color: c.accent,
    },
  });

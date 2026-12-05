import { StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import type { LucideIcon } from 'lucide-react-native';
import {
  fonts,
  fontSize,
  radius,
  spacing,
  type ColorTokens,
} from '../../core/theme';
import { useTheme, useThemedStyles } from '../hooks/useTheme';

type Props = {
  icon?: LucideIcon;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon: Icon,
  title,
  message,
  actionLabel,
  onAction,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container}>
      {Icon ? (
        <View style={styles.iconWrap}>
          <Icon size={26} color={colors.accent} strokeWidth={1.8} />
        </View>
      ) : null}
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <Ripple
          style={styles.button}
          onPress={onAction}
          rippleContainerBorderRadius={radius.md}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Ripple>
      ) : null}
    </View>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      paddingHorizontal: spacing.xxl,
      paddingVertical: spacing.xxl,
      gap: spacing.sm,
    },
    iconWrap: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.xs,
      backgroundColor: c.accentSoft,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: fontSize.title + 4,
      color: c.textPrimary,
      textAlign: 'center',
    },
    message: {
      fontSize: fontSize.small,
      lineHeight: fontSize.small * 1.45,
      color: c.textSecondary,
      textAlign: 'center',
    },
    button: {
      marginTop: spacing.md,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: radius.md,
      backgroundColor: c.accent,
    },
    buttonText: {
      fontSize: fontSize.body,
      fontWeight: '700',
      color: c.textOnAccent,
    },
  });

import { StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useThemedStyles } from '../hooks/useTheme';

type Props = {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, message, actionLabel, onAction }: Props) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <Ripple
          style={styles.button}
          onPress={onAction}
          rippleContainerBorderRadius={radius.pill}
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
    title: {
      fontSize: fontSize.title,
      fontWeight: '700',
      color: c.textPrimary,
      textAlign: 'center',
    },
    message: {
      fontSize: fontSize.small,
      color: c.textSecondary,
      textAlign: 'center',
    },
    button: {
      marginTop: spacing.md,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: radius.pill,
      backgroundColor: c.accent,
    },
    buttonText: {
      fontSize: fontSize.body,
      fontWeight: '700',
      color: c.textOnAccent,
    },
  });

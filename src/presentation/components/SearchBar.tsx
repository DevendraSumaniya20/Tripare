import { StyleSheet, Text, TextInput, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { moderateScale } from 'react-native-size-matters';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useTheme, useThemedStyles } from '../hooks/useTheme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

export function SearchBar({ value, onChangeText, placeholder }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={styles.container}>
      {/* Magnifier drawn with views: no icon font needed. */}
      <View style={styles.icon} importantForAccessibility="no-hide-descendants">
        <View style={styles.iconLens} />
        <View style={styles.iconHandle} />
      </View>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.accent}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel="Search breeds"
      />
      {value.length > 0 ? (
        <Ripple
          style={styles.clear}
          onPress={() => onChangeText('')}
          rippleContainerBorderRadius={radius.pill}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={8}
        >
          <Text style={styles.clearText}>×</Text>
        </Ripple>
      ) : null}
    </View>
  );
}

const ICON = moderateScale(16);

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.surface,
      borderRadius: radius.pill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
      paddingHorizontal: spacing.lg,
      height: moderateScale(48),
      boxShadow: `0 4px 14px ${c.shadow}`,
    },
    icon: { width: ICON, height: ICON, marginRight: spacing.sm },
    iconLens: {
      width: ICON * 0.72,
      height: ICON * 0.72,
      borderRadius: ICON,
      borderWidth: 2,
      borderColor: c.textMuted,
    },
    iconHandle: {
      position: 'absolute',
      right: 0,
      bottom: ICON * 0.08,
      width: ICON * 0.38,
      height: 2,
      borderRadius: 1,
      backgroundColor: c.textMuted,
      transform: [{ rotate: '45deg' }],
    },
    input: {
      flex: 1,
      fontSize: fontSize.body,
      color: c.textPrimary,
      paddingVertical: 0,
    },
    clear: {
      width: moderateScale(24),
      height: moderateScale(24),
      borderRadius: radius.pill,
      backgroundColor: c.surfaceMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    clearText: {
      color: c.textSecondary,
      fontSize: fontSize.title,
      lineHeight: fontSize.title,
    },
  });

import { StyleSheet, TextInput, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { moderateScale } from 'react-native-size-matters';
import { Search, X } from 'lucide-react-native';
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
      <Search size={18} color={colors.textMuted} strokeWidth={2.2} />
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
          <X size={14} color={colors.textSecondary} strokeWidth={2.5} />
        </Ripple>
      ) : null}
    </View>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: c.surface,
      borderRadius: radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
      paddingHorizontal: spacing.md,
      height: moderateScale(46),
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
  });

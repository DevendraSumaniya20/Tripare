import { StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { moderateScale } from 'react-native-size-matters';
import { ChevronLeft, SlidersHorizontal } from 'lucide-react-native';
import { fontSize, radius, type ColorTokens } from '../../core/theme';
import { useTheme, useThemedStyles } from '../hooks/useTheme';

const SIZE = moderateScale(46);

export function FilterButton({
  count,
  onPress,
}: {
  count: number;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const active = count > 0;
  return (
    <Ripple
      style={[styles.filter, active && styles.filterActive]}
      onPress={onPress}
      rippleContainerBorderRadius={radius.md}
      accessibilityRole="button"
      accessibilityLabel={active ? `Filters, ${count} active` : 'Filters'}
    >
      <SlidersHorizontal
        size={20}
        color={active ? colors.textOnAccent : colors.textPrimary}
        strokeWidth={2}
      />
      {active ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      ) : null}
    </Ripple>
  );
}

export function BackButton({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <Ripple
      style={styles.back}
      onPress={onPress}
      rippleContainerBorderRadius={radius.pill}
      accessibilityRole="button"
      accessibilityLabel="Back"
      hitSlop={8}
    >
      <ChevronLeft
        size={22}
        color={colors.badgeOnImageText}
        strokeWidth={2.4}
      />
    </Ripple>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    filter: {
      width: SIZE,
      height: SIZE,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
    },
    filterActive: { backgroundColor: c.accent, borderColor: c.accent },
    badge: {
      position: 'absolute',
      top: -4,
      right: -4,
      minWidth: 18,
      height: 18,
      paddingHorizontal: 4,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.textPrimary,
    },
    badgeText: {
      fontSize: fontSize.caption - 1,
      fontWeight: '700',
      color: c.background,
    },
    back: {
      width: moderateScale(40),
      height: moderateScale(40),
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.badgeOnImage,
    },
  });

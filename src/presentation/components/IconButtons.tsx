import { StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { moderateScale } from 'react-native-size-matters';
import { fontSize, radius, type ColorTokens } from '../../core/theme';
import { useThemedStyles } from '../hooks/useTheme';

const SIZE = moderateScale(48);

/** Square-ish button with a sliders glyph and an optional count badge. */
export function FilterButton({ count, onPress }: { count: number; onPress: () => void }) {
  const styles = useThemedStyles(makeStyles);
  const active = count > 0;
  return (
    <Ripple
      style={[styles.filter, active && styles.filterActive]}
      onPress={onPress}
      rippleContainerBorderRadius={radius.pill}
      accessibilityRole="button"
      accessibilityLabel={active ? `Filters, ${count} active` : 'Filters'}
    >
      {/* Sliders drawn with views: no icon font needed. */}
      <View importantForAccessibility="no-hide-descendants">
        {[0.3, 0.7, 0.45].map((knob, i) => (
          <View key={i} style={styles.sliderLine}>
            <View
              style={[
                styles.sliderTrack,
                active && styles.sliderTrackActive,
              ]}
            />
            <View
              style={[styles.sliderKnob, active && styles.sliderKnobActive, { left: `${knob * 100}%` }]}
            />
          </View>
        ))}
      </View>
      {active ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      ) : null}
    </Ripple>
  );
}

/** Round translucent back button for use over photos. */
export function BackButton({ onPress }: { onPress: () => void }) {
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
      <View style={styles.chevron} />
    </Ripple>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    filter: {
      width: SIZE,
      height: SIZE,
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
      boxShadow: `0 4px 14px ${c.shadow}`,
    },
    filterActive: { backgroundColor: c.accent, borderColor: c.accent },
    sliderLine: { width: SIZE * 0.4, height: 6, justifyContent: 'center', marginVertical: 1 },
    sliderTrack: { height: 2, borderRadius: 1, backgroundColor: c.textSecondary },
    sliderTrackActive: { backgroundColor: c.textOnAccent },
    sliderKnob: {
      position: 'absolute',
      width: 6,
      height: 6,
      marginLeft: -3,
      borderRadius: 3,
      borderWidth: 1.5,
      borderColor: c.textSecondary,
      backgroundColor: c.surface,
    },
    sliderKnobActive: { borderColor: c.textOnAccent, backgroundColor: c.accent },
    badge: {
      position: 'absolute',
      top: -2,
      right: -2,
      minWidth: 18,
      height: 18,
      paddingHorizontal: 4,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.textPrimary,
    },
    badgeText: { fontSize: fontSize.caption - 1, fontWeight: '700', color: c.background },
    back: {
      width: moderateScale(40),
      height: moderateScale(40),
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.badgeOnImage,
    },
    chevron: {
      width: 10,
      height: 10,
      marginLeft: 4,
      borderLeftWidth: 2,
      borderBottomWidth: 2,
      borderColor: c.badgeOnImageText,
      transform: [{ rotate: '45deg' }],
    },
  });

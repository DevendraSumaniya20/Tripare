import { StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Ripple from 'react-native-material-ripple';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useThemedStyles } from '../hooks/useTheme';

/** Dark floating pill tab bar, as in the reference design. */
export function FloatingTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const styles = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
      <View style={styles.bar} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options } = descriptors[route.key];
          const label = options.title ?? route.name;
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };
          return (
            <Ripple
              key={route.key}
              style={[styles.tab, focused && styles.tabActive]}
              onPress={onPress}
              rippleContainerBorderRadius={radius.pill}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
            >
              <Text style={[styles.label, focused && styles.labelActive]}>{label}</Text>
            </Ripple>
          );
        })}
      </View>
    </View>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    wrapper: {
      paddingHorizontal: spacing.xxl,
      paddingTop: spacing.sm,
      backgroundColor: c.background,
    },
    bar: {
      flexDirection: 'row',
      alignSelf: 'center',
      width: '100%',
      maxWidth: 420,
      padding: spacing.xs + 2,
      gap: spacing.xs,
      borderRadius: radius.pill,
      backgroundColor: c.tabBar,
      boxShadow: `0 8px 24px ${c.shadow}`,
    },
    tab: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      height: moderateScale(44),
      borderRadius: radius.pill,
    },
    tabActive: { backgroundColor: c.accent },
    label: { fontSize: fontSize.small, fontWeight: '600', color: c.tabBarText },
    labelActive: { color: c.textOnAccent },
  });

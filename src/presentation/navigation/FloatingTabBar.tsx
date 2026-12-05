import { StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Ripple from 'react-native-material-ripple';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import { PawPrint, Settings, type LucideIcon } from 'lucide-react-native';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useTheme, useThemedStyles } from '../hooks/useTheme';

const ICONS: Record<string, LucideIcon> = { Breeds: PawPrint, More: Settings };

export function FloatingTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, spacing.md) },
      ]}
    >
      <View style={styles.bar} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const label = descriptors[route.key].options.title ?? route.name;
          const Icon = ICONS[route.name];
          const tint = focused ? colors.textOnAccent : colors.tabBarText;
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
              {Icon ? <Icon size={18} color={tint} strokeWidth={2.2} /> : null}
              <Text style={[styles.label, { color: tint }]}>{label}</Text>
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
      maxWidth: 360,
      padding: 5,
      gap: spacing.xs,
      borderRadius: radius.pill,
      backgroundColor: c.tabBar,
    },
    tab: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs + 2,
      height: moderateScale(44),
      borderRadius: radius.pill,
    },
    tabActive: { backgroundColor: c.accent },
    label: { fontSize: fontSize.small, fontWeight: '600' },
  });

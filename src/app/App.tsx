import { StatusBar, StyleSheet, View, useWindowDimensions } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type LinkingOptions,
} from '@react-navigation/native';
import { Provider } from 'react-redux';
import { darkColors, lightColors, spacing, type ColorTokens } from '../core/theme';
import { BreedListSkeleton } from '../presentation/components/Skeleton';
import { useTheme } from '../presentation/hooks/useTheme';
import { store } from '../presentation/store';
import RootNavigator from '../presentation/navigation/RootNavigator';
import type { RootStackParamList } from '../presentation/navigation/types';
import { useImagePrefetch } from './providers/useImagePrefetch';
import { useNetworkListener } from './providers/useNetworkListener';
import { useOfflineSync } from './providers/useOfflineSync';
import { useThemePreferencePersistence } from './providers/useThemePreferencePersistence';

const navTheme = (base: typeof DefaultTheme, c: ColorTokens) => ({
  ...base,
  colors: {
    ...base.colors,
    primary: c.accent,
    background: c.background,
    card: c.surface,
    text: c.textPrimary,
    border: c.border,
  },
});

/** tripare://breeds, tripare://breed/<id>, tripare://filters, tripare://more */
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['tripare://'],
  config: {
    screens: {
      Tabs: { screens: { Breeds: 'breeds', More: 'more' } },
      BreedDetail: 'breed/:breedId',
      Filters: 'filters',
    },
  },
};

const lightNavTheme = navTheme(DefaultTheme, lightColors);
const darkNavTheme = navTheme(DarkTheme, darkColors);

/** Everything that needs the store: theme, offline cache seeding, navigation. */
function AppShell() {
  useNetworkListener();
  const themeReady = useThemePreferencePersistence();
  const cacheReady = useOfflineSync();
  useImagePrefetch();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  // Reading the saved catalog (~1.6 MB JSON) takes a moment on slower devices: show the list's
  // skeleton meanwhile instead of a blank screen.
  if (!themeReady || !cacheReady) {
    return (
      <View
        style={[
          styles.root,
          { backgroundColor: colors.background, paddingTop: insets.top + spacing.xxl * 4 },
        ]}
      >
        <BreedListSkeleton width={width} />
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <NavigationContainer theme={isDark ? darkNavTheme : lightNavTheme} linking={linking}>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <Provider store={store}>
        <SafeAreaProvider>
          <AppShell />
        </SafeAreaProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});

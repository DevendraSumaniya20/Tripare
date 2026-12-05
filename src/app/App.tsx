import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { Provider } from 'react-redux';
import { darkColors, lightColors, type ColorTokens } from '../core/theme';
import { store } from '../presentation/store';
import RootNavigator from '../presentation/navigation/RootNavigator';
import { useNetworkListener } from './providers/useNetworkListener';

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

const lightNavTheme = navTheme(DefaultTheme, lightColors);
const darkNavTheme = navTheme(DarkTheme, darkColors);

export default function App() {
  const isDarkMode = useColorScheme() === 'dark';
  useNetworkListener();

  return (
    <GestureHandlerRootView style={styles.root}>
      <Provider store={store}>
        <SafeAreaProvider>
          <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
          <NavigationContainer theme={isDarkMode ? darkNavTheme : lightNavTheme}>
            <RootNavigator />
          </NavigationContainer>
        </SafeAreaProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});

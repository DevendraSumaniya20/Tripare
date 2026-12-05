import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { darkColors, lightColors, type ColorTokens } from '../../core/theme';
import { useAppSelector } from '../store';

/** Resolves the saved preference: "system" follows the device, otherwise forced light/dark. */
export function useTheme(): { colors: ColorTokens; isDark: boolean } {
  const preference = useAppSelector(state => state.settings.themePreference);
  const system = useColorScheme();
  const isDark =
    preference === 'system' ? system === 'dark' : preference === 'dark';
  return { colors: isDark ? darkColors : lightColors, isDark };
}

/** Builds a stylesheet from the active colors, rebuilt only when the scheme changes. */
export function useThemedStyles<T>(factory: (colors: ColorTokens) => T): T {
  const { colors } = useTheme();
  return useMemo(() => factory(colors), [factory, colors]);
}

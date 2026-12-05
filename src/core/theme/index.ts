import { moderateScale } from 'react-native-size-matters';

export { darkColors, lightColors, type ColorTokens } from './colors';

export const spacing = {
  xs: moderateScale(4),
  sm: moderateScale(8),
  md: moderateScale(12),
  lg: moderateScale(16),
  xl: moderateScale(24),
  xxl: moderateScale(32),
} as const;

export const radius = {
  sm: moderateScale(8),
  md: moderateScale(14),
  lg: moderateScale(20),
  pill: 999,
} as const;

// Same name on both platforms: iOS reads the PostScript name, Android the file name.
export const fonts = {
  display: 'DMSerifDisplay-Regular',
} as const;

export const fontSize = {
  caption: moderateScale(11),
  small: moderateScale(13),
  body: moderateScale(15),
  title: moderateScale(18),
  display: moderateScale(28),
} as const;

export const columnsForWidth = (width: number): number =>
  width >= 900 ? 4 : width >= 600 ? 3 : 2;

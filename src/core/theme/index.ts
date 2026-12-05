import { moderateScale } from 'react-native-size-matters';

export { darkColors, lightColors, type ColorTokens } from './colors';

/** 4pt grid, scaled for screen size. */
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

export const fontSize = {
  caption: moderateScale(11),
  small: moderateScale(13),
  body: moderateScale(15),
  title: moderateScale(18),
  display: moderateScale(28),
} as const;

/** Grid columns by window width: phones 2, small tablets 3, large tablets 4. */
export const columnsForWidth = (width: number): number =>
  width >= 900 ? 4 : width >= 600 ? 3 : 2;

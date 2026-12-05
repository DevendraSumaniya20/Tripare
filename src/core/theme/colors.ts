const palette = {
  orange700: '#A93D15',
  orange600: '#C2481A',
  orange300: '#FF9A66',
  orange200: '#FF8A50',
  orange100: '#FEF3ED',
  orange900: '#3A2418',
  cream50: '#FAF7F4',
  cream100: '#F3EEE9',
  cream200: '#E9E2DB',
  ink900: '#1F1B18',
  ink600: '#5E5650',
  ink400: '#9A918A',
  night900: '#121110',
  night800: '#1C1A18',
  night700: '#262321',
  night600: '#34302D',
  night300: '#A59D96',
  night100: '#F4F0EC',
  white: '#FFFFFF',
  green500: '#3BA776',
  red500: '#D9534F',
  amber500: '#D99A2B',
} as const;

export type ColorTokens = {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnAccent: string;
  textOnImage: string;
  accent: string;
  accentPressed: string;
  accentSoft: string;
  success: string;
  warning: string;
  danger: string;
  /** Translucent chip over photos. */
  chipOnImage: string;
  /** Opaque pill over photos. */
  badgeOnImage: string;
  badgeOnImageText: string;
  imageScrim: string;
  shadow: string;
  tabBar: string;
  tabBarText: string;
};

export const lightColors: ColorTokens = {
  background: palette.cream50,
  surface: palette.white,
  surfaceMuted: palette.cream100,
  border: palette.cream200,
  textPrimary: palette.ink900,
  textSecondary: palette.ink600,
  textMuted: palette.ink400,
  textOnAccent: palette.white,
  textOnImage: palette.white,
  accent: palette.orange600,
  accentPressed: palette.orange700,
  accentSoft: palette.orange100,
  success: palette.green500,
  warning: palette.amber500,
  danger: palette.red500,
  chipOnImage: 'rgba(255,255,255,0.24)',
  badgeOnImage: 'rgba(255,255,255,0.92)',
  badgeOnImageText: palette.ink900,
  imageScrim:
    'linear-gradient(to bottom, rgba(0,0,0,0) 40%, rgba(0,0,0,0.68) 100%)',
  shadow: 'rgba(60,40,20,0.08)',
  tabBar: palette.ink900,
  tabBarText: '#BDB4AD',
};

export const darkColors: ColorTokens = {
  background: palette.night900,
  surface: palette.night800,
  surfaceMuted: palette.night700,
  border: palette.night600,
  textPrimary: palette.night100,
  textSecondary: palette.night300,
  textMuted: '#7D756F',
  // Light orange with dark ink reads far better on near-black than white on dark orange.
  textOnAccent: palette.ink900,
  textOnImage: palette.white,
  accent: palette.orange300,
  accentPressed: palette.orange200,
  accentSoft: palette.orange900,
  success: palette.green500,
  warning: palette.amber500,
  danger: '#E5726E',
  chipOnImage: 'rgba(255,255,255,0.2)',
  badgeOnImage: 'rgba(28,26,24,0.88)',
  badgeOnImageText: palette.night100,
  imageScrim:
    'linear-gradient(to bottom, rgba(0,0,0,0) 40%, rgba(0,0,0,0.75) 100%)',
  shadow: 'rgba(0,0,0,0.4)',
  tabBar: palette.night700,
  tabBarText: palette.night300,
};

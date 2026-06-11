/**
 * KidScope design tokens — sourced from Figma file KidScope (g7L9dXOjtV9cnYd9V3S1ah)
 */
export const colors = {
  // Brand
  background: '#FCF8FF',
  surface: '#FFFFFF',
  primary: '#6C5DD3',
  primaryDark: '#5343B9',
  primaryLight: '#F6F2FC',
  primaryMuted: '#F1ECF7',
  textOnPrimary: '#F5F0FF',

  // Typography
  text: '#1C1B22',
  textMuted: '#474553',
  textTertiary: '#787584',

  // Borders & chrome
  border: '#C9C4D5',
  borderLight: '#E5E1EB',
  borderSubtle: 'rgba(201, 196, 213, 0.3)',

  // Semantic — green (points, science, success)
  success: '#007144',
  successDark: '#006D41',
  successDarker: '#005230',
  successBg: '#96F3B9',
  successBgMuted: 'rgba(150, 243, 185, 0.3)',

  // Semantic — peach (quizzes, creativity, warmth)
  peach: '#FFDDB2',
  peachText: '#624000',
  peachTextDark: '#291800',

  // Decorative blurs (welcome screen)
  blurPurple: '#E5DEFF',
  blurGreen: '#99F6BC',

  // UI surfaces
  chipActive: '#F6F2FC',
  chipInactive: '#E5E1EB',
  quickActionBg: '#E5E1EB',
  tabBar: '#F6F2FC',
  overlay: 'rgba(28, 27, 34, 0.45)',
  parentLock: '#1C1B22',

  // Topic icon tiles (child home explore)
  topicScience: '#E5DEFF',
  topicAnimals: '#96F3B9',
  topicHistory: '#FFDDB2',
  topicMath: '#E5E1EB',
  topicArt: '#99F6BC',

  // Insight card
  insight: '#6C5DD3',
  insightBadge: 'rgba(255, 255, 255, 0.2)',

  // Misc
  error: '#EF4444',
  white: '#FFFFFF',
  black: '#000000',

  // Legacy aliases (keep screens working)
  secondary: '#96F3B9',
  accent: '#6C5DD3',
  warning: '#FFDDB2',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const shadows = {
  card: {
    shadowColor: '#11142D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  primaryButton: {
    shadowColor: '#6C5DD3',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 8,
    elevation: 4,
  },
  tabBar: {
    shadowColor: '#11142D',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 8,
  },
};

export const typography = {
  title: { fontSize: 28, fontWeight: '700' as const },
  heading: { fontSize: 22, fontWeight: '700' as const },
  subheading: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  caption: { fontSize: 14, fontWeight: '400' as const },
  small: { fontSize: 12, fontWeight: '400' as const },
};

/** Topic → Figma tile background color */
export const topicTileColors: Record<string, string> = {
  Science: colors.topicScience,
  Animals: colors.topicAnimals,
  'Current Affairs': colors.topicHistory,
  Puzzles: colors.topicMath,
  Sports: colors.topicArt,
  'Life Skills': colors.topicScience,
  Space: colors.topicAnimals,
};

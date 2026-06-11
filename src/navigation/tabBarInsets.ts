import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MIN_BOTTOM_PADDING = 8;

/** Tab bar height + bottom safe area so icons clear the home indicator. */
export function useTabBarInsets(contentHeight: number) {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, MIN_BOTTOM_PADDING);

  return {
    height: contentHeight + bottom,
    paddingBottom: bottom,
    paddingTop: 8,
  };
}

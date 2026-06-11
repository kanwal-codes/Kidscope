import { Pressable, StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ChildHomeScreen } from '../screens/ChildHomeScreen';
import { ChildExploreScreen } from '../screens/ChildExploreScreen';
import { ChildQuizzesScreen } from '../screens/ChildQuizzesScreen';
import { RewardsScreen } from '../screens/RewardsScreen';
import { colors, radius, shadows, typography } from '../theme';
import { ChildTabParamList } from '../types';
import { useTabBarInsets } from './tabBarInsets';

const Tab = createBottomTabNavigator<ChildTabParamList>();

const TAB_CONTENT_HEIGHT = 60;

type TabIcon = keyof typeof Ionicons.glyphMap;

const TAB_ICONS: Record<keyof ChildTabParamList, { active: TabIcon; inactive: TabIcon }> = {
  ChildHome: { active: 'home', inactive: 'home-outline' },
  ChildExplore: { active: 'compass', inactive: 'compass-outline' },
  ChildQuizzes: { active: 'school', inactive: 'school-outline' },
  ChildRewards: { active: 'gift', inactive: 'gift-outline' },
};

function ChildTabBarButton({ children, onPress, accessibilityState }: BottomTabBarButtonProps) {
  const focused = accessibilityState?.selected ?? false;
  return (
    <Pressable onPress={onPress} style={styles.tabBtnWrap}>
      <View style={[styles.tabBtn, focused && styles.tabBtnActive]}>{children}</View>
    </Pressable>
  );
}

function tabIcon(routeName: keyof ChildTabParamList, focused: boolean, color: string, size: number) {
  const icons = TAB_ICONS[routeName];
  return <Ionicons name={focused ? icons.active : icons.inactive} size={size} color={color} />;
}

export function ChildTabs() {
  const tabBarInsets = useTabBarInsets(TAB_CONTENT_HEIGHT);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarButton: (props) => <ChildTabBarButton {...props} />,
        tabBarLabel: ({ focused, color, children }) => (
          <Text
            style={[
              styles.tabLabel,
              { color },
              focused && styles.tabLabelActive,
            ]}
            numberOfLines={1}
          >
            {children}
          </Text>
        ),
        tabBarIcon: ({ color, size, focused }) =>
          tabIcon(route.name as keyof ChildTabParamList, focused, color, size),
        tabBarStyle: {
          ...tabBarInsets,
          backgroundColor: colors.tabBar,
          borderTopWidth: 0,
          ...shadows.tabBar,
        },
      })}
    >
      <Tab.Screen name="ChildHome" component={ChildHomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="ChildExplore" component={ChildExploreScreen} options={{ title: 'Explore' }} />
      <Tab.Screen name="ChildQuizzes" component={ChildQuizzesScreen} options={{ title: 'Quizzes' }} />
      <Tab.Screen name="ChildRewards" component={RewardsScreen} options={{ title: 'Rewards' }} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBtnWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    minWidth: 56,
  },
  tabBtnActive: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  tabLabel: {
    ...typography.small,
    fontSize: 11,
    marginTop: 2,
  },
  tabLabelActive: {
    fontWeight: '700',
  },
});

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ParentHomeScreen } from '../screens/ParentHomeScreen';
import { ParentDashboardScreen } from '../screens/ParentDashboardScreen';
import { ParentInsightsScreen } from '../screens/ParentInsightsScreen';
import { ParentSettingsScreen } from '../screens/ParentSettingsScreen';
import { colors, shadows } from '../theme';
import { ParentTabParamList } from '../types';
import { useTabBarInsets } from './tabBarInsets';

const Tab = createBottomTabNavigator<ParentTabParamList>();

const TAB_CONTENT_HEIGHT = 56;

export function ParentTabs() {
  const tabBarInsets = useTabBarInsets(TAB_CONTENT_HEIGHT);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          ...tabBarInsets,
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          ...shadows.tabBar,
        },
      }}
    >
      <Tab.Screen
        name="ParentHome"
        component={ParentHomeScreen}
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ParentDashboard"
        component={ParentDashboardScreen}
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ParentInsights"
        component={ParentInsightsScreen}
        options={{
          title: 'Insights',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bar-chart-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ParentSettings"
        component={ParentSettingsScreen}
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

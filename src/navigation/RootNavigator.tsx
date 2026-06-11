import { ActivityIndicator, View } from 'react-native';
import { DemoModeBanner } from '../components/DemoModeBanner';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useKidScope } from '../context/KidScopeContext';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { ChildProfileScreen } from '../screens/ChildProfileScreen';
import { PinGateScreen } from '../screens/PinGateScreen';
import { VideoPlayerScreen } from '../screens/VideoPlayerScreen';
import { QuizScreen } from '../screens/QuizScreen';
import { EditParentProfileScreen } from '../screens/EditParentProfileScreen';
import { EditChildProfileScreen } from '../screens/EditChildProfileScreen';
import { ParentTabs } from './ParentTabs';
import { ChildTabs } from './ChildTabs';
import { colors } from '../theme';
import { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { loading, parent, child, appMode } = useKidScope();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <DemoModeBanner />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!parent ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
          </>
        ) : !child ? (
          <Stack.Screen name="ChildProfile" component={ChildProfileScreen} />
        ) : appMode === 'child' ? (
          <>
            <Stack.Screen name="ChildTabs" component={ChildTabs} />
            <Stack.Screen
              name="PinGate"
              component={PinGateScreen}
              options={{ presentation: 'modal' }}
            />
            <Stack.Screen
              name="VideoPlayer"
              component={VideoPlayerScreen}
              options={{ presentation: 'fullScreenModal' }}
            />
            <Stack.Screen name="Quiz" component={QuizScreen} options={{ presentation: 'modal' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="ParentTabs" component={ParentTabs} />
            <Stack.Screen name="EditParentProfile" component={EditParentProfileScreen} />
            <Stack.Screen name="EditChildProfile" component={EditChildProfileScreen} />
            <Stack.Screen
              name="PinGate"
              component={PinGateScreen}
              options={{ presentation: 'modal' }}
            />
            <Stack.Screen
              name="VideoPlayer"
              component={VideoPlayerScreen}
              options={{ presentation: 'fullScreenModal' }}
            />
            <Stack.Screen name="Quiz" component={QuizScreen} options={{ presentation: 'modal' }} />
          </>
        )}
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

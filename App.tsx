import { StatusBar } from 'expo-status-bar';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { KidScopeProvider } from './src/context/KidScopeContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { queryClient } from './src/lib/queryClient';

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <KidScopeProvider>
          <RootNavigator />
          <StatusBar style="dark" />
        </KidScopeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

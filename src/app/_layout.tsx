import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#1F4E46' },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: '#FFF8EC' },
        }}>
        {/* Tabs (Home / Explore) render their own UI, so hide the Stack header */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* category/[id] opens on top of the tabs and gets a Back button */}
        <Stack.Screen name="category/[id]" options={{ title: 'Category' }} />
      </Stack>
    </ThemeProvider>
  );
}

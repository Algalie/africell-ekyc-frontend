import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';

function RootLayoutNav() {
  const { isDark, colors } = useTheme();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="registration" />
        <Stack.Screen name="reregistration" />
        <Stack.Screen name="offlineregistration" />
        <Stack.Screen name="simchange" />
        <Stack.Screen name="choosenumber" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="simquery" />
        <Stack.Screen name="msisdninfo" />
        <Stack.Screen name="forgotpassword" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootLayoutNav />
    </ThemeProvider>
  );
}
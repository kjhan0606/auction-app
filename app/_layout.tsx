import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="curriculum/[month]" />
        <Stack.Screen name="curriculum/week/[week]" />
        <Stack.Screen name="quiz/[week]" options={{ headerShown: true }} />
        <Stack.Screen name="quiz/result" options={{ headerShown: true }} />
      </Stack>
    </>
  );
}

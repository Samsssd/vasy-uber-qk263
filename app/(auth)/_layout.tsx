import { Redirect, Stack } from 'expo-router';
import { View } from 'react-native';
import { useAuth } from '@clerk/expo';
import { LoadingState } from '@/components/LoadingState';

export default function AuthLayout() {
  const { isLoaded, isSignedIn } = useAuth();

  // While Clerk reads the secure-store session, show a branded loader instead
  // of a flash of the auth screen.
  if (!isLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-brand-cream">
        <LoadingState />
      </View>
    );
  }

  // Already signed in → skip the auth flow straight to the recipe.
  if (isSignedIn) return <Redirect href="/" />;

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
    </Stack>
  );
}

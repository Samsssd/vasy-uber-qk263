import { Redirect, Tabs } from 'expo-router';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@clerk/expo';
import { LoadingState } from '@/components/LoadingState';
import { FONT_MEDIUM } from '@/constants/fonts';

export default function TabLayout() {
  const { isLoaded, isSignedIn } = useAuth();

  // Wait for Clerk to resolve the session before deciding where to go.
  if (!isLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-brand-cream">
        <LoadingState />
      </View>
    );
  }

  // Not signed in → bounce to the auth flow. The tab bar is never shown to
  // unauthenticated users.
  if (!isSignedIn) return <Redirect href="/(auth)/sign-in" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#BC3B2C',
        tabBarInactiveTintColor: '#B89B82',
        tabBarStyle: {
          backgroundColor: '#FBF7F1',
          borderTopColor: '#F1E7D9',
          borderTopWidth: 1,
          height: 66,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontFamily: FONT_MEDIUM, fontSize: 12 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Recette',
          tabBarIcon: ({ color }) => <Ionicons name="restaurant" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="liste"
        options={{
          title: 'Liste',
          tabBarIcon: ({ color }) => <Ionicons name="cart" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}

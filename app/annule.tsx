import { useEffect } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';

export default function AnnuleScreen() {
  // Close the lingering Stripe browser tab.
  useEffect(() => {
    WebBrowser.dismissBrowser().catch(() => {});
  }, []);

  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-brand-cream px-8">
      <View className="mb-7 h-24 w-24 items-center justify-center rounded-full bg-brand-sand">
        <Ionicons name="close" size={52} color="#6B2417" />
      </View>

      <Text className="text-center font-sans-black text-3xl text-brand-cocoa">
        Paiement annulé
      </Text>
      <Text className="mt-3 max-w-[280px] text-center font-sans text-[15px] leading-6 text-brand-ember/60">
        Votre paiement n'a pas été finalisé. Aucun montant n'a été débité. Vous pouvez réessayer quand vous le souhaitez.
      </Text>

      <View className="mt-10 w-full max-w-sm">
        <Button variant="primary" fullWidth onPress={() => router.replace('/')} icon="refresh-outline">
          Réessayer
        </Button>
        <View className="mt-3">
          <Button variant="ghost" fullWidth onPress={() => router.replace('/')}>
            Retour à l'accueil
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}

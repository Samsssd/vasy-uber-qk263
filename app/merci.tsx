import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useUser } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  Easing,
  withTiming,
} from 'react-native-reanimated';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import { LoadingState } from '@/components/LoadingState';
import { usePurchaseStore } from '@/store/usePurchaseStore';

export default function MerciScreen() {
  const { user } = useUser();
  const params = useLocalSearchParams();
  const confirmPurchase = usePurchaseStore((s) => s.confirmPurchase);
  const error = usePurchaseStore((s) => s.error);

  const [status, setStatus] = useState<'confirming' | 'done' | 'error'>('confirming');
  const hasConfirmed = useRef(false);

  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  // Close the lingering Stripe browser tab, then confirm the purchase.
  useEffect(() => {
    WebBrowser.dismissBrowser().catch(() => {});

    if (hasConfirmed.current) return;
    hasConfirmed.current = true;

    const sessionId =
      typeof params.session_id === 'string' ? params.session_id : undefined;

    (async () => {
      if (!user?.id) {
        setStatus('error');
        return;
      }
      await confirmPurchase(user.id, sessionId);
      setStatus('done');
      // Animate the checkmark in.
      scale.value = withSpring(1, { damping: 12, stiffness: 140 });
      opacity.value = withDelay(
        250,
        withTiming(1, { duration: 400, easing: Easing.out(Easing.ease) }),
      );
    })();
  }, [user?.id, params.session_id, confirmPurchase, scale, opacity]);

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  if (status === 'confirming') {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-brand-cocoa">
        <LoadingState message="Confirmation du paiement…" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-brand-cocoa px-8">
      <Text className="mb-12 font-sans-black text-sm uppercase tracking-[0.3em] text-brand-saffron/60">
        Vasy Uber
      </Text>

      <Animated.View style={checkStyle} className="mb-7 items-center justify-center">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-brand-olive">
          <Ionicons name="checkmark" size={56} color="#FBF7F1" />
        </View>
      </Animated.View>

      <Animated.View style={fadeStyle} className="items-center">
        <Text className="text-center font-sans-black text-3xl text-brand-paper">
          Paiement confirmé !
        </Text>
        <Text className="mt-3 max-w-[280px] text-center font-sans text-[15px] leading-6 text-brand-paper/60">
          La recette premium de la loubia est maintenant débloquée. Bon appétit et bonne cuisine !
        </Text>

        {error ? (
          <View className="mt-5 rounded-xl bg-red-500/15 px-4 py-3">
            <Text className="font-sans-medium text-xs text-red-300">{error}</Text>
          </View>
        ) : null}
      </Animated.View>

      <View className="mt-10 w-full max-w-sm">
        <Button variant="primary" fullWidth onPress={() => router.replace('/')} icon="restaurant-outline">
          Voir la recette
        </Button>
      </View>
    </SafeAreaView>
  );
}

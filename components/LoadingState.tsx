import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { Text } from '@/components/Text';

interface LoadingStateProps {
  message?: string;
  /** Render inline (flex-1 center) instead of filling the whole screen. */
  inline?: boolean;
}

/**
 * Branded loading state: three saffron dots that pulse in a staggered wave,
 * evoking a gentle simmer. Falls back to a plain message on reduced-motion.
 */
export function LoadingState({ message = 'Préparation en cours…', inline = false }: LoadingStateProps) {
  return (
    <View className={`items-center justify-center ${inline ? 'py-10' : 'flex-1'}`}>
      <View className="flex-row items-center gap-2">
        <Dot delay={0} />
        <Dot delay={200} />
        <Dot delay={400} />
      </View>
      {message ? (
        <Text className="mt-4 font-sans-medium text-sm text-brand-ember/70">{message}</Text>
      ) : null}
    </View>
  );
}

function Dot({ delay }: { delay: number }) {
  const opacity = useSharedValue(0.25);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      ),
    );
  }, [delay, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={style}
      className="h-3.5 w-3.5 rounded-full bg-brand-saffron"
    />
  );
}

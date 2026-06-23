import { View } from 'react-native';
import { Ionicons, type Ionicons as IoniconsType } from '@expo/vector-icons';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';
import type { Recipe } from '@/lib/supabase/tables';

function Feature({ icon, text }: { icon: keyof typeof IoniconsType.glyphMap; text: string }) {
  return (
    <View className="flex-row items-center gap-3">
      <View className="h-7 w-7 items-center justify-center rounded-full bg-brand-saffron/15">
        <Ionicons name={icon} size={15} color="#D9952B" />
      </View>
      <Text className="font-sans-medium text-sm text-brand-paper/90">{text}</Text>
    </View>
  );
}

interface PaywallProps {
  recipe: Recipe;
  loading: boolean;
  error: string | null;
  onPay: () => void;
}

/**
 * Dark cocoa paywall card contrasting the light hero. Saffron price, a short
 * feature list derived from the real recipe, and the payment CTA. Defensive:
 * `onPay` is only ever called from the Button press; payment errors render
 * inline rather than crashing.
 */
export function Paywall({ recipe, loading, error, onPay }: PaywallProps) {
  return (
    <View className="mt-5 overflow-hidden rounded-[28px] bg-brand-cocoa px-6 py-8">
      <View className="items-center">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-saffron/20">
          <Ionicons name="lock-closed" size={28} color="#D9952B" />
        </View>
        <Text className="mt-4 font-sans-bold text-xl text-brand-paper">Recette verrouillée</Text>
        <Text className="mt-2 max-w-[260px] text-center font-sans text-sm leading-5 text-brand-paper/60">
          Débloquez la recette complète : tous les ingrédients et les étapes détaillées, plus votre liste de courses personnelle.
        </Text>
      </View>

      <View className="my-7 items-center">
        <View className="flex-row items-start">
          <Text className="mt-2 font-sans-bold text-xl text-brand-saffron/70">€</Text>
          <Text className="font-sans-black text-6xl text-brand-saffron">50</Text>
        </View>
        <Text className="mt-1 font-sans-medium text-[11px] uppercase tracking-[0.2em] text-brand-paper/50">
          Accès à vie
        </Text>
      </View>

      <View className="gap-3.5">
        <Feature icon="nutrition-outline" text={`${recipe.ingredients.length} ingrédients détaillés`} />
        <Feature icon="list-outline" text={`${recipe.steps.length} étapes pas à pas`} />
        <Feature icon="cart-outline" text="Liste de courses sauvegardée sur votre compte" />
        <Feature icon="infinite-outline" text="Accès à vie, sans pub" />
      </View>

      {error ? (
        <View className="mt-5 rounded-xl bg-red-500/15 px-4 py-3">
          <Text className="font-sans-medium text-sm text-red-300">{error}</Text>
        </View>
      ) : null}

      <View className="mt-7">
        <Button variant="primary" fullWidth loading={loading} onPress={onPay} icon="card-outline">
          Payer 50 € et débloquer
        </Button>
      </View>
    </View>
  );
}

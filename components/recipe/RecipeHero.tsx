import { View } from 'react-native';
import { Ionicons, type Ionicons as IoniconsType } from '@expo/vector-icons';
import { Text } from '@/components/Text';
import type { Recipe } from '@/lib/supabase/tables';

function Chip({ icon, label }: { icon: keyof typeof IoniconsType.glyphMap; label: string }) {
  return (
    <View className="flex-row items-center gap-1.5 rounded-full bg-brand-sand px-3 py-1.5">
      <Ionicons name={icon} size={13} color="#6B2417" />
      <Text className="font-sans-medium text-xs text-brand-ember">{label}</Text>
    </View>
  );
}

interface RecipeHeroProps {
  recipe: Recipe;
  /** When locked, the description is truncated to a teasing snippet. */
  locked?: boolean;
}

/**
 * Hero card for the loubia recipe. A warm tomato band holds the title and a
 * premium badge; below, meta chips (ingredient/step counts, origin) and the
 * description — truncated to a teaser when the recipe is still locked.
 */
export function RecipeHero({ recipe, locked }: RecipeHeroProps) {
  const teaser = recipe.description ? recipe.description.slice(0, 118) : '';
  return (
    <View className="overflow-hidden rounded-[28px] bg-brand-paper shadow-card">
      {/* Tomato band */}
      <View className="relative px-6 pb-9 pt-12">
        <View className="absolute -right-2 top-8 opacity-20">
          <Ionicons name="flame" size={120} color="#FBD9A0" />
        </View>
        <View className="relative">
          <View className="flex-row items-center gap-2">
            <View className="rounded-full bg-white/20 px-3 py-1.5">
              <Text className="font-sans-semibold text-[10px] uppercase tracking-[0.18em] text-brand-paper">
                Recette Premium
              </Text>
            </View>
            <View className="flex-row items-center gap-1 rounded-full bg-brand-saffron/90 px-3 py-1.5">
              <Ionicons name="star" size={11} color="#271A12" />
              <Text className="font-sans-bold text-[10px] uppercase tracking-wider text-brand-cocoa">
                Signature
              </Text>
            </View>
          </View>
          <Text className="mt-5 font-sans-black text-[34px] leading-[1.05] text-brand-paper">
            {recipe.title}
          </Text>
        </View>
      </View>

      {/* Content */}
      <View className="px-6 pb-6 pt-5">
        <View className="flex-row flex-wrap gap-2">
          <Chip icon="nutrition-outline" label={`${recipe.ingredients.length} ingrédients`} />
          <Chip icon="list-outline" label={`${recipe.steps.length} étapes`} />
          <Chip icon="globe-outline" label="Algérie" />
        </View>
        <Text
          className="mt-4 font-sans text-[15px] leading-6 text-brand-ember/80"
          numberOfLines={locked ? 3 : undefined}
        >
          {locked ? `${teaser}…` : (recipe.description ?? '')}
        </Text>
      </View>
    </View>
  );
}

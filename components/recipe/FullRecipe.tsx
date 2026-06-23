import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/Text';
import type { Recipe } from '@/lib/supabase/tables';

function SectionHeader({
  title,
  subtitle,
  icon,
}: {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View className="flex-row items-center gap-3">
      <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-tomato">
        <Ionicons name={icon} size={20} color="#FBF7F1" />
      </View>
      <View>
        <Text className="font-sans-bold text-lg text-brand-cocoa">{title}</Text>
        <Text className="font-sans text-xs text-brand-ember/50">{subtitle}</Text>
      </View>
    </View>
  );
}

function IngredientRow({
  name,
  added,
  onAdd,
}: {
  name: string;
  added: boolean;
  onAdd: () => void;
}) {
  return (
    <View className="flex-row items-center justify-between border-b border-brand-sand py-3">
      <View className="flex-1 flex-row items-center gap-3 pr-3">
        <View className="h-2 w-2 rounded-full bg-brand-saffron" />
        <Text className="flex-1 font-sans text-[15px] leading-6 text-brand-cocoa">{name}</Text>
      </View>
      <Pressable
        onPress={onAdd}
        disabled={added}
        className={`h-9 w-9 items-center justify-center rounded-full ${
          added ? 'bg-brand-olive' : 'bg-brand-sand active:bg-brand-saffron/30'
        }`}
        hitSlop={8}
      >
        <Ionicons name={added ? 'checkmark' : 'add'} size={18} color={added ? '#FBF7F1' : '#6B2417'} />
      </Pressable>
    </View>
  );
}

function StepRow({ index, text }: { index: number; text: string }) {
  return (
    <View className="flex-row gap-3.5 pb-5">
      <View className="h-7 w-7 items-center justify-center rounded-full bg-brand-tomato">
        <Text className="font-sans-bold text-[13px] text-brand-paper">{index}</Text>
      </View>
      <Text className="flex-1 pt-0.5 font-sans text-[15px] leading-[22px] text-brand-cocoa">{text}</Text>
    </View>
  );
}

interface FullRecipeProps {
  recipe: Recipe;
  /** Set of ingredient names already added to the shopping list (shows a check). */
  added: Set<string>;
  onAddIngredient: (name: string) => void;
}

/**
 * Full unlocked recipe: an ingredients section (each row adds to the user's
 * shopping list) and a numbered preparation section. Composed inside the home
 * screen's ScrollView, so a small .map is fine here (not a huge dataset).
 */
export function FullRecipe({ recipe, added, onAddIngredient }: FullRecipeProps) {
  return (
    <View className="mt-6 gap-6">
      <View className="rounded-[24px] bg-brand-paper p-5 shadow-soft">
        <SectionHeader
          title="Ingrédients"
          subtitle="Ajoutez-les à votre liste de courses"
          icon="nutrition-outline"
        />
        <View className="mt-3">
          {recipe.ingredients.map((ing, i) => (
            <IngredientRow
              key={`${i}-${ing}`}
              name={ing}
              added={added.has(ing)}
              onAdd={() => onAddIngredient(ing)}
            />
          ))}
        </View>
      </View>

      <View className="rounded-[24px] bg-brand-paper p-5 shadow-soft">
        <SectionHeader title="Préparation" subtitle="Suivez les étapes" icon="list-outline" />
        <View className="mt-4">
          {recipe.steps.map((step, i) => (
            <StepRow key={i} index={i + 1} text={step} />
          ))}
        </View>
      </View>
    </View>
  );
}

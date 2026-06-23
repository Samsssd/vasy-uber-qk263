import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAuth, useUser } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { ScreenWrapper } from '@/components/ScreenWrapper';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { Text } from '@/components/Text';
import { RecipeHero } from '@/components/recipe/RecipeHero';
import { Paywall } from '@/components/recipe/Paywall';
import { FullRecipe } from '@/components/recipe/FullRecipe';
import { useRecipeStore } from '@/store/useRecipeStore';
import { usePurchaseStore } from '@/store/usePurchaseStore';
import { useShoppingListStore } from '@/store/useShoppingListStore';
import { openStripeCheckout } from '@/lib/payments/checkout';

const PRICE_CENTS = 5000; // 50,00 €

export default function HomeScreen() {
  const { user, isLoaded: userLoaded } = useUser();
  const { signOut } = useAuth();

  const recipe = useRecipeStore((s) => s.recipe);
  const recipeLoading = useRecipeStore((s) => s.loading);
  const recipeError = useRecipeStore((s) => s.error);
  const fetchRecipe = useRecipeStore((s) => s.fetchRecipe);

  const hasAccess = usePurchaseStore((s) => s.hasAccess);
  const purchaseLoading = usePurchaseStore((s) => s.loading);
  const purchaseError = usePurchaseStore((s) => s.error);
  const fetchPurchaseByUser = usePurchaseStore((s) => s.fetchPurchaseByUser);
  const createPurchase = usePurchaseStore((s) => s.createPurchase);

  const addItem = useShoppingListStore((s) => s.addItem);

  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [added, setAdded] = useState<Set<string>>(new Set());

  // Load the recipe once.
  useEffect(() => {
    fetchRecipe();
  }, [fetchRecipe]);

  // Re-check access whenever the screen focuses (e.g. returning from /merci).
  useFocusEffect(
    useCallback(() => {
      if (user?.id) fetchPurchaseByUser(user.id);
    }, [user?.id, fetchPurchaseByUser]),
  );

  const onPay = async () => {
    if (!user?.id || !recipe) return;
    setPaying(true);
    setPayError(null);
    try {
      // Record intent as a pending purchase before leaving for Stripe.
      await createPurchase(user.id, recipe.id, PRICE_CENTS);
      // Open the hosted Stripe Checkout page (return deep links → /merci, /annule).
      await openStripeCheckout({
        productName: recipe.title,
        amount: PRICE_CENTS,
        currency: 'EUR',
      });
    } catch (e) {
      setPayError(e instanceof Error ? e.message : 'Paiement impossible. Réessayez.');
    } finally {
      setPaying(false);
    }
  };

  const onAddIngredient = async (name: string) => {
    if (!user?.id) return;
    await addItem(user.id, name);
    setAdded((prev) => new Set(prev).add(name));
  };

  // ---- States: loading / error / empty / populated ----
  if (recipeLoading && !recipe) {
    return (
      <ScreenWrapper scroll={false}>
        <LoadingState message="Mijotage de la recette…" />
      </ScreenWrapper>
    );
  }

  if (recipeError) {
    return (
      <ScreenWrapper scroll={false}>
        <EmptyState
          icon="alert-circle-outline"
          title="Oups, la marmite a débordé"
          message={recipeError}
          actionLabel="Réessayer"
          onAction={() => fetchRecipe()}
        />
      </ScreenWrapper>
    );
  }

  if (!recipe) {
    return (
      <ScreenWrapper scroll={false}>
        <EmptyState
          icon="restaurant-outline"
          title="Aucune recette"
          message="La recette n'est pas encore disponible. Revenez bientôt."
          actionLabel="Rafraîchir"
          onAction={() => fetchRecipe()}
        />
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      {/* Header */}
      <View className="flex-row items-center justify-between py-4">
        <View>
          <Text className="font-sans-black text-[22px] tracking-tight text-brand-cocoa">
            VASY UBER
          </Text>
          <Text className="font-sans text-xs text-brand-ember/50">La loubia, comme à la maison</Text>
        </View>
        <Pressable
          onPress={() => signOut()}
          hitSlop={10}
          className="h-10 w-10 items-center justify-center rounded-full bg-brand-sand active:bg-brand-saffron/30"
        >
          <Ionicons name="log-out-outline" size={19} color="#6B2417" />
        </Pressable>
      </View>

      <RecipeHero recipe={recipe} locked={!hasAccess} />

      {purchaseLoading && !hasAccess ? (
        <LoadingState inline message="Vérification de votre accès…" />
      ) : hasAccess ? (
        <FullRecipe recipe={recipe} added={added} onAddIngredient={onAddIngredient} />
      ) : (
        <Paywall
          recipe={recipe}
          loading={paying}
          error={payError ?? purchaseError}
          onPay={onPay}
        />
      )}

      <View className="h-8" />
    </ScreenWrapper>
  );
}

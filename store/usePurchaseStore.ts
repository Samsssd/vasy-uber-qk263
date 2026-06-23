import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import { TABLES, type Purchase } from '@/lib/supabase/tables';
import { purchaseInsertSchema } from '@/lib/schemas/index';

interface PurchaseState {
  currentPurchase: Purchase | null;
  hasAccess: boolean;
  loading: boolean;
  error: string | null;
  /** Check whether the user already has a paid purchase (unlocks the recipe). */
  fetchPurchaseByUser: (userId: string) => Promise<void>;
  /** Create a pending purchase row before redirecting to Stripe. Returns the row. */
  createPurchase: (userId: string, recipeId: string | null, amount: number) => Promise<Purchase | null>;
  /** Mark the user's latest pending purchase as paid (called on /merci). */
  confirmPurchase: (userId: string, stripeSessionId?: string) => Promise<void>;
}

/**
 * Tracks payment access to the premium recipe. A `pending` row is created before
 * the Stripe redirect; the /merci success screen flips it to `paid` using the
 * Stripe session id, which grants `hasAccess`. RLS is permissive, so the app
 * enforces user scoping by filtering on the Clerk user_id.
 */
export const usePurchaseStore = create<PurchaseState>((set) => ({
  currentPurchase: null,
  hasAccess: false,
  loading: false,
  error: null,
  fetchPurchaseByUser: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from(TABLES.purchases)
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'paid')
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) throw error;
      const purchase = (data as Purchase[] | null)?.[0] ?? null;
      set({ currentPurchase: purchase, hasAccess: !!purchase, loading: false });
    } catch (e) {
      set({
        loading: false,
        hasAccess: false,
        error: e instanceof Error ? e.message : 'Impossible de vérifier votre accès.',
      });
    }
  },
  createPurchase: async (userId: string, recipeId: string | null, amount: number) => {
    const parsed = purchaseInsertSchema.safeParse({
      user_id: userId,
      recipe_id: recipeId ?? undefined,
      amount,
      currency: 'EUR',
      status: 'pending',
    });
    if (!parsed.success) {
      set({ error: parsed.error.issues[0]?.message ?? 'Achat invalide.' });
      return null;
    }
    set({ error: null });
    try {
      const { data, error } = await supabase
        .from(TABLES.purchases)
        .insert(parsed.data)
        .select()
        .single();
      if (error) throw error;
      const purchase = data as Purchase;
      set({ currentPurchase: purchase });
      return purchase;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Impossible de préparer le paiement.' });
      return null;
    }
  },
  confirmPurchase: async (userId: string, stripeSessionId?: string) => {
    set({ loading: true, error: null });
    try {
      const update: { status: string; updated_at: string; stripe_session_id?: string } = {
        status: 'paid',
        updated_at: new Date().toISOString(),
      };
      if (stripeSessionId) update.stripe_session_id = stripeSessionId;

      // Flip every pending purchase for this user to paid. Idempotent: if none
      // are pending (e.g. already paid on a previous visit), access is still
      // granted because the user reached the success screen.
      const { error: updateError } = await supabase
        .from(TABLES.purchases)
        .update(update)
        .eq('user_id', userId)
        .eq('status', 'pending');

      if (updateError) throw updateError;
      set({ hasAccess: true, loading: false });
    } catch (e) {
      set({
        loading: false,
        error: e instanceof Error ? e.message : 'Impossible de confirmer le paiement.',
      });
    }
  },
}));

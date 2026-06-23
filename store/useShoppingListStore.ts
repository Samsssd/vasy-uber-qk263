import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import { TABLES, type ShoppingListItem } from '@/lib/supabase/tables';
import { shoppingListItemInsertSchema } from '@/lib/schemas/index';

interface ShoppingListState {
  items: ShoppingListItem[];
  loading: boolean;
  error: string | null;
  /** Load all items for a given Clerk user_id, newest first. */
  fetchItems: (userId: string) => Promise<void>;
  /** Add a new ingredient to the user's list. */
  addItem: (userId: string, name: string, quantity?: string) => Promise<void>;
  /** Toggle the checked state of an item (optimistic). */
  toggleItem: (id: string, is_checked: boolean) => Promise<void>;
  /** Remove an item from the list (optimistic). */
  deleteItem: (id: string) => Promise<void>;
}

/**
 * Personal shopping list, scoped to the Clerk user_id. All four states
 * (loading / error / empty / populated) are surfaced via `items`, `loading`
 * and `error` so screens can render each explicitly. Mutations apply optimistic
 * updates then fall back to a full refresh on error.
 */
export const useShoppingListStore = create<ShoppingListState>((set, get) => ({
  items: [],
  loading: false,
  error: null,
  fetchItems: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from(TABLES.shopping_list_items)
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ items: (data as ShoppingListItem[] | null) ?? [], loading: false });
    } catch (e) {
      set({
        loading: false,
        error: e instanceof Error ? e.message : 'Impossible de charger la liste.',
      });
    }
  },
  addItem: async (userId: string, name: string, quantity?: string) => {
    // Validate before hitting Supabase.
    const parsed = shoppingListItemInsertSchema.safeParse({
      user_id: userId,
      name: name.trim(),
      quantity: quantity?.trim() || null,
      is_checked: false,
    });
    if (!parsed.success) {
      set({ error: parsed.error.issues[0]?.message ?? 'Ingrédient invalide.' });
      return;
    }
    set({ error: null });
    try {
      const { data, error } = await supabase
        .from(TABLES.shopping_list_items)
        .insert(parsed.data)
        .select()
        .single();

      if (error) throw error;
      const created = data as ShoppingListItem;
      set({ items: [created, ...get().items] });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : "Impossible d'ajouter l'ingrédient.",
      });
      // Refresh to guarantee UI matches the server.
      await get().fetchItems(userId);
    }
  },
  toggleItem: async (id: string, is_checked: boolean) => {
    const prev = get().items;
    // Optimistic update.
    set({ items: prev.map((it) => (it.id === id ? { ...it, is_checked } : it)), error: null });
    try {
      const { error } = await supabase
        .from(TABLES.shopping_list_items)
        .update({ is_checked })
        .eq('id', id);
      if (error) throw error;
    } catch (e) {
      // Roll back.
      set({ items: prev, error: e instanceof Error ? e.message : 'Mise à jour impossible.' });
    }
  },
  deleteItem: async (id: string) => {
    const prev = get().items;
    set({ items: prev.filter((it) => it.id !== id), error: null });
    try {
      const { error } = await supabase.from(TABLES.shopping_list_items).delete().eq('id', id);
      if (error) throw error;
    } catch (e) {
      set({ items: prev, error: e instanceof Error ? e.message : 'Suppression impossible.' });
    }
  },
}));

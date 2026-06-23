import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import { TABLES, type Recipe } from '@/lib/supabase/tables';

interface RecipeState {
  recipe: Recipe | null;
  loading: boolean;
  error: string | null;
  /** Fetch the premium recipe (by id when provided, otherwise the first premium one). */
  fetchRecipe: (id?: string) => Promise<void>;
}

/**
 * Loads the loubia recipe from Supabase. The whole product is this single
 * premium recipe, so fetchRecipe() reads the first `is_premium = true` row when
 * no id is given. Handles loading / error / empty states explicitly.
 */
export const useRecipeStore = create<RecipeState>((set) => ({
  recipe: null,
  loading: false,
  error: null,
  fetchRecipe: async (id?: string) => {
    set({ loading: true, error: null });
    try {
      let query = supabase.from(TABLES.recipes).select('*').eq('is_premium', true);
      if (id) query = query.eq('id', id);
      const { data, error } = await query.order('created_at', { ascending: true }).limit(1);

      if (error) throw error;
      const row = (data as Recipe[] | null)?.[0] ?? null;
      set({ recipe: row, loading: false });
    } catch (e) {
      set({
        recipe: null,
        loading: false,
        error: e instanceof Error ? e.message : 'Impossible de charger la recette.',
      });
    }
  },
}));

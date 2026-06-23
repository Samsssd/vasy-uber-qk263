/**
 * Single source of truth for Supabase table names. Every table is prefixed with
 * the app id (app_3f064b) because the shared database hosts many apps. Always
 * reference tables via TABLES — never type a raw table-name string elsewhere.
 */
export const TABLES = {
  recipes: 'app_3f064b_recipes',
  shopping_list_items: 'app_3f064b_shopping_list_items',
  purchases: 'app_3f064b_purchases',
} as const;

export type Tables = typeof TABLES;

/** A recipe row (ingredients/steps are stored as jsonb arrays of strings). */
export interface Recipe {
  id: string;
  title: string;
  description: string | null;
  ingredients: string[];
  steps: string[];
  image_url: string | null;
  is_premium: boolean;
  created_at: string;
}

/** A personal shopping-list item, scoped to a Clerk user_id. */
export interface ShoppingListItem {
  id: string;
  user_id: string;
  name: string;
  quantity: string | null;
  is_checked: boolean;
  created_at: string;
}

/** A purchase / payment record tracking access to premium recipes. */
export interface Purchase {
  id: string;
  user_id: string;
  recipe_id: string | null;
  amount: number;
  currency: string;
  status: string; // 'pending' | 'paid' | 'cancelled'
  stripe_session_id: string | null;
  created_at: string;
  updated_at: string;
}

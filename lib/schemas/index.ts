import { z } from 'zod';

/**
 * Zod schemas validating every write to Supabase. Use the inferred `*Insert`
 * types when constructing payloads, and re-parse rows read back from the
 * database (numeric columns may arrive as strings — use z.coerce where needed).
 */

export const recipeInsertSchema = z.object({
  title: z.string().min(1, 'Le titre est requis'),
  description: z.string().optional(),
  ingredients: z.array(z.string()).default([]),
  steps: z.array(z.string()).default([]),
  image_url: z.string().url().optional().or(z.literal('')),
  is_premium: z.boolean().default(true),
});
export type RecipeInsert = z.infer<typeof recipeInsertSchema>;

export const shoppingListItemInsertSchema = z.object({
  user_id: z.string().min(1),
  name: z.string().min(1, "Le nom de l'ingrédient est requis"),
  quantity: z.string().optional(),
  is_checked: z.boolean().default(false),
});
export type ShoppingListItemInsert = z.infer<typeof shoppingListItemInsertSchema>;

export const purchaseInsertSchema = z.object({
  user_id: z.string().min(1),
  recipe_id: z.string().uuid().optional(),
  amount: z.number().int().positive("Le montant doit être un entier positif (en centimes)"),
  currency: z.string().default('EUR'),
  status: z.string().default('pending'),
});
export type PurchaseInsert = z.infer<typeof purchaseInsertSchema>;

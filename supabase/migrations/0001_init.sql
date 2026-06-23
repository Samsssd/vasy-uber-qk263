-- ============================================================================
-- VASY UBER — initial schema
-- Every table is prefixed with the app id (app_3f064b) because this database
-- is shared across many apps. Idempotent: safe to re-run.
-- ============================================================================

-- ---- Tables ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_3f064b_recipes (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  ingredients jsonb not null default '[]'::jsonb,
  steps       jsonb not null default '[]'::jsonb,
  image_url   text,
  is_premium  boolean default true,
  created_at  timestamptz not null default now()
);

CREATE TABLE IF NOT EXISTS public.app_3f064b_shopping_list_items (
  id          uuid primary key default gen_random_uuid(),
  user_id     text not null,
  name        text not null,
  quantity    text,
  is_checked  boolean default false,
  created_at  timestamptz not null default now()
);

CREATE TABLE IF NOT EXISTS public.app_3f064b_purchases (
  id                uuid primary key default gen_random_uuid(),
  user_id           text not null,
  recipe_id         uuid,
  amount            integer not null,
  currency          text not null default 'EUR',
  status            text not null default 'pending',
  stripe_session_id text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- ---- Grants ----------------------------------------------------------------
GRANT SELECT, INSERT, UPDATE, DELETE
  ON public.app_3f064b_recipes,
       public.app_3f064b_shopping_list_items,
       public.app_3f064b_purchases
  TO anon, authenticated;

-- ---- Row Level Security ----------------------------------------------------
ALTER TABLE public.app_3f064b_recipes            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_3f064b_shopping_list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_3f064b_purchases          ENABLE ROW LEVEL SECURITY;

-- Permissive policies (client-side access with the anon key; user scoping is
-- enforced in the app by filtering on the Clerk user_id). CREATE POLICY has no
-- IF NOT EXISTS, so DROP first then CREATE.
DROP POLICY IF EXISTS "app_3f064b_recipes_all" ON public.app_3f064b_recipes;
CREATE POLICY "app_3f064b_recipes_all" ON public.app_3f064b_recipes
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "app_3f064b_shopping_list_items_all" ON public.app_3f064b_shopping_list_items;
CREATE POLICY "app_3f064b_shopping_list_items_all" ON public.app_3f064b_shopping_list_items
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "app_3f064b_purchases_all" ON public.app_3f064b_purchases;
CREATE POLICY "app_3f064b_purchases_all" ON public.app_3f064b_purchases
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- ---- Seed: the loubia recipe (the whole product is THIS recipe) ------------
-- Dollar-quote every string literal so French apostrophes never break parsing.
INSERT INTO public.app_3f064b_recipes (title, description, ingredients, steps, image_url, is_premium)
SELECT
  $$Loubia Algérienne d'Or$$,
  $$La loubia, star incontestée des tables algériennes : des haricots blancs mijotés longuement dans une sauce tomate profonde, parfumée au cumin et au ras el hanout. Un plat réconfortant, généreux et profondément savoureux, à savorer trempé dans un bon pain maison. La recette familiale, transmise et perfectionnée — version premium complète.$$,
  $$[
    "500 g de haricots blancs (lingots secs)",
    "6 tomates bien mûres",
    "2 cuillères à soupe de concentré de tomate",
    "2 gros oignons",
    "4 gousses d'ail",
    "1/2 verre d'huile d'olive",
    "1 cuillère à café de cumin",
    "1 cuillère à café de paprika",
    "1 cuillère à café de ras el hanout",
    "1 pincée de piment doux (facultatif)",
    "1 feuille de laurier",
    "Sel et poivre noir du moulin",
    "1 bouquet de coriandre fraîche"
  ]$$::jsonb,
  $$[
    "La veille, faites tremper les haricots blancs dans une grande quantité d'eau froide. Le lendemain matin, égouttez-les et rincez-les.",
    "Placez les haricots dans une marmite, couvrez largement d'eau froide et portez à ébullition. Écumez la surface, puis laissez mijoter 45 minutes à feu doux jusqu'à ce qu'ils commencent à tendrir.",
    "Pendant ce temps, préparez la sauce : râpez les tomates, hachez finement les oignons et écrasez l'ail.",
    "Dans une poêle, faites revenir l'oignon dans l'huile d'olive jusqu'à ce qu'il devienne translucide. Ajoutez l'ail, le concentré de tomate et les tomates râpées.",
    "Assaisonnez avec le cumin, le paprika, le ras el hanout, le piment, le laurier, le sel et le poivre. Laissez la sauce réduire et concentrer pendant 10 minutes.",
    "Versez la sauce sur les haricots, mélangez délicatement et ajoutez de l'eau chaude si nécessaire pour juste les couvrir.",
    "Couvrez et laissez mijoter à feu très doux pendant 1h à 1h30, en remuant de temps en temps, jusqu'à ce que la sauce épaississe et que les haricots soient fondants sans s'écraser.",
    "Parsemez de coriandre fraîche ciselée et servez bien chaud, avec un pain maison pour saucer."
  ]$$::jsonb,
  NULL,
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.app_3f064b_recipes WHERE title = $$Loubia Algérienne d'Or$$
);

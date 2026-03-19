# Migration Supabase : `public_id` pour `blog_posts` et `news`

Ce document décrit une migration SQL et la commande à exécuter pour
automatiser l'ajout de `public_id`.

## Objectif

- ajouter `public_id` sur `blog_posts` et `news`
- fixer les lignes existantes avec `slug` ou UUID
- contraintes uniques + index pour performance

## Script SQL (à mettre à jour et exécuter)

```sql
-- Add column and index for blog_posts
ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS public_id TEXT;

UPDATE public.blog_posts
SET public_id = COALESCE(NULLIF(public_id, ''),
  CASE
    WHEN slug IS NOT NULL AND slug <> '' THEN slug
    ELSE gen_random_uuid()::text
  END)
WHERE public_id IS NULL OR public_id = '';

ALTER TABLE public.blog_posts
  ADD CONSTRAINT IF NOT EXISTS blog_posts_public_id_unique UNIQUE (public_id);

CREATE INDEX IF NOT EXISTS idx_blog_posts_public_id ON public.blog_posts(public_id);

-- Add column and index for news
ALTER TABLE public.news
  ADD COLUMN IF NOT EXISTS public_id TEXT;

UPDATE public.news
SET public_id = COALESCE(NULLIF(public_id, ''),
  CASE
    WHEN title IS NOT NULL AND title <> '' THEN lower(
      regexp_replace(title, '[^a-zA-Z0-9]+', '-', 'g')
    )
    ELSE gen_random_uuid()::text
  END)
WHERE public_id IS NULL OR public_id = '';

ALTER TABLE public.news
  ADD CONSTRAINT IF NOT EXISTS news_public_id_unique UNIQUE (public_id);

CREATE INDEX IF NOT EXISTS idx_news_public_id ON public.news(public_id);
```

## Commande unique (script non manuel)

```bash
# depuis le projet
supabase db push --force
# ou si tu as une migration file tu peux lancer :
supabase migration run

# si tu veux à partir du SQL dans ce fichier (un seul appel) :
sql_path="supabase/migrations/20260401000000_add_blog_posts_public_id.sql"
psql "${SUPABASE_DB_URL}" -f "$sql_path"
```

> Remplace `${SUPABASE_DB_URL}` par ton URL de connexion Supabase ou utilise le CLI Supabase qui lit la config.

## Validation

1. Vérifier 1 post :
   `SELECT id, slug, public_id
    FROM blog_posts LIMIT 5;`
2. Vérifier news :
   `SELECT id, title, public_id
    FROM news LIMIT 5;`

## Observations

- Nul besoin de saisie manuelle 1 par 1.
- La migration est « automatique » tant que tu lances un des scripts ci-dessus.
- Le fichier `supabase/migrations/20260401000000_add_blog_posts_public_id.sql`
  est inclus dans le repo.

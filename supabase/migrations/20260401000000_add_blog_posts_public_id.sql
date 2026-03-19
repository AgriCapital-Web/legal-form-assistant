-- 20260401 - Add public_id to blog_posts for persistence-safe article URLs
ALTER TABLE public.blog_posts
ADD COLUMN IF NOT EXISTS public_id TEXT;

-- Ensure existing posts have a unique public_id set (reuse slug when available)
UPDATE public.blog_posts
SET public_id = COALESCE(NULLIF(public_id, ''), CASE WHEN slug IS NOT NULL AND slug <> '' THEN slug ELSE gen_random_uuid()::text END)
WHERE public_id IS NULL OR public_id = '';

-- Add unique constraint and index for faster lookup
ALTER TABLE public.blog_posts
ADD CONSTRAINT IF NOT EXISTS blog_posts_public_id_unique UNIQUE (public_id);

CREATE INDEX IF NOT EXISTS idx_blog_posts_public_id ON public.blog_posts(public_id);

-- Also include news table if applicable for future gravity
ALTER TABLE public.news
ADD COLUMN IF NOT EXISTS public_id TEXT;

UPDATE public.news
SET public_id = COALESCE(NULLIF(public_id, ''), CASE WHEN title IS NOT NULL AND title <> '' THEN lower(regexp_replace(title, '[^a-zA-Z0-9]+', '-', 'g')) ELSE gen_random_uuid()::text END)
WHERE public_id IS NULL OR public_id = '';

ALTER TABLE public.news
ADD CONSTRAINT IF NOT EXISTS news_public_id_unique UNIQUE (public_id);

CREATE INDEX IF NOT EXISTS idx_news_public_id ON public.news(public_id);

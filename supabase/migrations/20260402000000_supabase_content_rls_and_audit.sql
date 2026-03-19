-- 20260402 - Mise à jour finale : public_id + RLS + table audit + rôles

-- 1. Maintenir public_id pour blog_posts et news (déjà présent, idempotent) :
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

ALTER TABLE public.news
  ADD COLUMN IF NOT EXISTS public_id TEXT;

UPDATE public.news
SET public_id = COALESCE(NULLIF(public_id, ''),
  CASE
    WHEN title IS NOT NULL AND title <> '' THEN lower(regexp_replace(title, '[^a-zA-Z0-9]+', '-', 'g'))
    ELSE gen_random_uuid()::text
  END)
WHERE public_id IS NULL OR public_id = '';

ALTER TABLE public.news
  ADD CONSTRAINT IF NOT EXISTS news_public_id_unique UNIQUE (public_id);

CREATE INDEX IF NOT EXISTS idx_news_public_id ON public.news(public_id);

-- 2. Nouvelle table d'audit de sécurité pour mots de passe compromis
CREATE TABLE IF NOT EXISTS public.password_breach_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  pwned_count integer NOT NULL,
  source text NOT NULL,
  checked_at timestamp with time zone DEFAULT now()
);

-- 3. RLS pour public blog/news simplifié (lecture publique, modification restreinte aux admins)
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;

CREATE POLICY if_not_restrict_blog_posts ON public.blog_posts
  FOR SELECT USING (is_published IS TRUE);

CREATE POLICY editor_can_write_blog_posts ON public.blog_posts
  FOR ALL USING (auth.role() = 'authenticated' AND auth.uid() IS NOT NULL AND auth.role() = 'authenticated' AND (auth.uid() = author_id OR auth.role() = 'admin'))
  WITH CHECK (auth.role() = 'admin' OR auth.uid() = author_id);

CREATE POLICY if_not_restrict_news ON public.news
  FOR SELECT USING (is_published IS TRUE);

CREATE POLICY editor_can_write_news ON public.news
  FOR ALL USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'admin');

-- 4. Audit RLS pour la table password_breach_audit
ALTER TABLE public.password_breach_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY password_audit_select ON public.password_breach_audit
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY password_audit_insert ON public.password_breach_audit
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY password_audit_no_update_delete ON public.password_breach_audit
  FOR UPDATE USING (false);

CREATE POLICY password_audit_no_delete ON public.password_breach_audit
  FOR DELETE USING (false);

-- 5. Indexes & optimisation supplémentaires
CREATE INDEX IF NOT EXISTS idx_password_breach_audit_user_id ON public.password_breach_audit(user_id);
CREATE INDEX IF NOT EXISTS idx_password_breach_audit_checked_at ON public.password_breach_audit(checked_at);


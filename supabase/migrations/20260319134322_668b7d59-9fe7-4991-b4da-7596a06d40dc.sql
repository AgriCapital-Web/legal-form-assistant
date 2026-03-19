
-- Create invoices table for admin-generated invoices
CREATE TABLE IF NOT EXISTS public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  request_id uuid,
  request_type text DEFAULT 'company',
  invoice_number text NOT NULL DEFAULT ('INV-' || substr(md5(random()::text), 1, 8)),
  amount numeric NOT NULL,
  currency text DEFAULT 'XOF',
  description text,
  items jsonb DEFAULT '[]'::jsonb,
  status text DEFAULT 'pending',
  due_date timestamp with time zone,
  paid_at timestamp with time zone,
  payment_provider text DEFAULT 'fedapay',
  payment_transaction_id text,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage all invoices" ON public.invoices FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Users can view own invoices" ON public.invoices FOR SELECT USING (auth.uid() = user_id);

-- Add public_id to blog_posts if not populated - generate for existing posts
UPDATE public.blog_posts SET public_id = substr(md5(id::text || random()::text), 1, 8) WHERE public_id IS NULL;

-- Add public_id to news if not populated
UPDATE public.news SET public_id = substr(md5(id::text || random()::text), 1, 8) WHERE public_id IS NULL;

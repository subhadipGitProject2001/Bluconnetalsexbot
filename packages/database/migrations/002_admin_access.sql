CREATE TABLE IF NOT EXISTS public.admin_access (
  user_id text PRIMARY KEY,
  created_by_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

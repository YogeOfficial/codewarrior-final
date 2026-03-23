-- Admin RBAC: user_roles table
-- Run this in your Supabase SQL editor

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'user'
    CHECK (role IN ('user', 'moderator', 'admin', 'super_admin')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Users can read their own role (needed by AdminContext)
CREATE POLICY "Users can view own role"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

-- Admins/super_admins can manage all roles
CREATE POLICY "Admins can manage roles"
  ON public.user_roles FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles r
      WHERE r.user_id = auth.uid()
        AND r.role IN ('admin', 'super_admin')
    )
  );

-- Trigger to keep updated_at fresh
CREATE TRIGGER update_user_roles_updated_at
  BEFORE UPDATE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ────────────────────────────────────────────────────────────────────────────
-- IMPORTANT: Grant yourself super_admin access.
-- Replace 'YOUR-USER-UUID' with your actual UUID from auth.users table.
-- ────────────────────────────────────────────────────────────────────────────
-- INSERT INTO public.user_roles (user_id, role)
-- VALUES ('YOUR-USER-UUID', 'super_admin')
-- ON CONFLICT (user_id) DO UPDATE SET role = 'super_admin';

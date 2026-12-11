-- Require two-step login (aal2) for database-level admin access, as a second layer
-- behind the server checks in lib/admin.ts. Run once in the Supabase SQL editor.
-- Admins must enrol an authenticator app on /admin/login first (the page guides them).
create or replace function public.is_tenant_admin(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_memberships m
    where m.tenant_id = p_tenant_id and m.user_id = auth.uid()
  ) and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2';
$$;

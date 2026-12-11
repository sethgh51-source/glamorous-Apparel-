import 'server-only';
import { BUSINESS_ID } from '@/lib/site';
import { securityEvent } from '@/lib/log';
import { createSupabaseServerClient } from '@/lib/supabase/server';

// Two-step login is required for every admin. ADMIN_REQUIRE_MFA=false exists only as an emergency
// switch (for example if both admins lose their authenticator app). Remove it again straight afterwards.
const REQUIRE_MFA = process.env.ADMIN_REQUIRE_MFA !== 'false';

export async function getAdminContext() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { supabase: null, user: null, isAdmin: false, reason: 'not-configured' as const };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isAdmin: false, reason: 'no-user' as const };
  const { data: membership } = await supabase
    .from('admin_memberships')
    .select('user_id')
    .eq('tenant_id', BUSINESS_ID)
    .eq('user_id', user.id)
    .maybeSingle();
  if (!membership) return { supabase, user, isAdmin: false, reason: 'not-admin' as const };

  if (REQUIRE_MFA) {
    const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (assurance?.currentLevel !== 'aal2') return { supabase, user, isAdmin: false, reason: 'mfa-required' as const };
  }
  return { supabase, user, isAdmin: true, reason: 'ok' as const };
}

export async function requireAdmin() {
  const context = await getAdminContext();
  if (!context.user || !context.isAdmin) {
    await securityEvent('admin_access_denied', { reason: context.reason, userId: context.user?.id ?? null });
    throw new Error('FORBIDDEN');
  }
  return context;
}

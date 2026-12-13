-- All profile mutations must pass through the authenticated oasis-admin-users Edge Function.
-- This preserves last-administrator safeguards, auth bans, and audit logging.
DROP POLICY IF EXISTS admin_delete_profiles ON public.profiles;
DROP POLICY IF EXISTS admin_insert_profiles ON public.profiles;
DROP POLICY IF EXISTS admin_update_profiles ON public.profiles;

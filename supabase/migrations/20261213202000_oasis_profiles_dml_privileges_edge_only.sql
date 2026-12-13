-- Defense in depth: authenticated users may read allowed profiles but cannot mutate them directly.
-- Profile creation and management are handled by SECURITY DEFINER onboarding trigger and service-role Edge Function.
REVOKE INSERT, UPDATE, DELETE ON TABLE public.profiles FROM authenticated;

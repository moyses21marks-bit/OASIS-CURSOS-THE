-- Trigger functions are invoked by their triggers; clients do not need direct EXECUTE.
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

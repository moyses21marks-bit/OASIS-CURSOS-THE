-- Ajustes aplicados ao projeto Supabase OASIS-CURSOS-THE
-- Migration executada com sucesso no projeto em 12/12/2026.

-- Funções internas de trigger/event trigger não devem ser RPCs públicas.
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;

-- Separar permissões de INSERT e UPDATE do estado compartilhado.
DROP POLICY IF EXISTS oasis_admin_secretaria_write_state ON public.oasis_app_state;

CREATE POLICY oasis_admin_secretaria_insert_state
ON public.oasis_app_state FOR INSERT TO authenticated
WITH CHECK (
  updated_by = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid()) AND p.active = true
      AND p.role IN ('administrador'::public.app_role, 'secretaria'::public.app_role)
  )
);

CREATE POLICY oasis_admin_secretaria_update_state
ON public.oasis_app_state FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid()) AND p.active = true
      AND p.role IN ('administrador'::public.app_role, 'secretaria'::public.app_role)
  )
)
WITH CHECK (
  updated_by = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid()) AND p.active = true
      AND p.role IN ('administrador'::public.app_role, 'secretaria'::public.app_role)
  )
);

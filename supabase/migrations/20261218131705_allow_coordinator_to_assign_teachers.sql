CREATE POLICY coordinator_read_professor_profiles ON public.profiles
FOR SELECT TO authenticated
USING (private."current_role"() = 'coordenador'::public.app_role AND role='professor'::public.app_role);

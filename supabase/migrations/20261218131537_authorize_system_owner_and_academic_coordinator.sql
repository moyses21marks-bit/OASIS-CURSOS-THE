CREATE OR REPLACE FUNCTION private."current_role"()
RETURNS public.app_role
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT CASE WHEN p.role = 'responsavel_sistema'::public.app_role
              THEN 'administrador'::public.app_role
              ELSE p.role END
  FROM public.profiles p
  WHERE p.id = (SELECT auth.uid()) AND p.active = true
$$;

CREATE POLICY coordinator_read_students ON public.students
FOR SELECT TO authenticated
USING (private."current_role"() = 'coordenador'::public.app_role);

CREATE POLICY coordinator_manage_classes ON public.classes
FOR ALL TO authenticated
USING (private."current_role"() = 'coordenador'::public.app_role)
WITH CHECK (private."current_role"() = 'coordenador'::public.app_role);

CREATE POLICY coordinator_manage_attendance ON public.attendance
FOR ALL TO authenticated
USING (private."current_role"() = 'coordenador'::public.app_role)
WITH CHECK (private."current_role"() = 'coordenador'::public.app_role);

CREATE POLICY coordinator_manage_grades ON public.grades
FOR ALL TO authenticated
USING (private."current_role"() = 'coordenador'::public.app_role)
WITH CHECK (private."current_role"() = 'coordenador'::public.app_role);

CREATE POLICY coordinator_manage_lesson_plans ON public.lesson_plans
FOR ALL TO authenticated
USING (private."current_role"() = 'coordenador'::public.app_role)
WITH CHECK (private."current_role"() = 'coordenador'::public.app_role);

CREATE POLICY coordinator_read_app_state ON public.oasis_app_state
FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.profiles p
  WHERE p.id = (SELECT auth.uid()) AND p.active = true
    AND p.role = 'coordenador'::public.app_role
));

CREATE OR REPLACE FUNCTION public.save_oasis_app_state(p_payload jsonb,p_expected_updated_at timestamptz)
RETURNS TABLE(saved boolean,current_updated_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE v_updated_at timestamptz; v_old_payload jsonb; v_old_students jsonb; v_new_students jsonb; v_old_count integer; v_new_count integer; v_i integer; v_role public.app_role;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' THEN RAISE EXCEPTION 'Payload inválido.'; END IF;
 SELECT p.role INTO v_role FROM public.profiles p WHERE p.id=auth.uid() AND p.active=true;
 IF v_role NOT IN ('administrador'::public.app_role,'responsavel_sistema'::public.app_role,'secretaria'::public.app_role) THEN RAISE EXCEPTION 'Perfil sem permissão para registrar matrículas.'; END IF;
 SELECT s.payload,s.updated_at INTO v_old_payload,v_updated_at FROM public.oasis_app_state s WHERE s.state_key='main' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Estado principal do OÁSIS não encontrado.'; END IF;
 IF v_updated_at IS DISTINCT FROM p_expected_updated_at THEN RETURN QUERY SELECT false,v_updated_at; RETURN; END IF;
 IF v_role='secretaria'::public.app_role THEN
   v_old_students:=coalesce(v_old_payload->'students','[]'::jsonb); v_new_students:=coalesce(p_payload->'students','[]'::jsonb);
   IF jsonb_typeof(v_old_students)<>'array' OR jsonb_typeof(v_new_students)<>'array' THEN RAISE EXCEPTION 'A Secretaria só pode acrescentar novas matrículas.'; END IF;
   IF (p_payload-'students') IS DISTINCT FROM (v_old_payload-'students') THEN RAISE EXCEPTION 'A Secretaria não pode alterar configurações ou outros registros.'; END IF;
   v_old_count:=jsonb_array_length(v_old_students); v_new_count:=jsonb_array_length(v_new_students);
   IF v_new_count<=v_old_count THEN RAISE EXCEPTION 'A Secretaria só pode cadastrar novas matrículas; edição e exclusão não são permitidas.'; END IF;
   IF v_old_count>0 THEN FOR v_i IN 0..(v_old_count-1) LOOP
     IF (v_old_students->v_i) IS DISTINCT FROM (v_new_students->v_i) THEN RAISE EXCEPTION 'Matrículas já salvas não podem ser alteradas pela Secretaria.'; END IF;
   END LOOP; END IF;
   FOR v_i IN v_old_count..(v_new_count-1) LOOP
     IF jsonb_typeof(v_new_students->v_i)<>'object' OR nullif(btrim(v_new_students->v_i->>'id'),'') IS NULL THEN RAISE EXCEPTION 'Cada nova matrícula precisa ser um registro válido com identificador.'; END IF;
   END LOOP;
   IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_new_students) WITH ORDINALITY e(value,ord) WHERE e.ord>v_old_count GROUP BY e.value->>'id' HAVING count(*)>1) THEN RAISE EXCEPTION 'Identificador de matrícula duplicado.'; END IF;
   IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_new_students) WITH ORDINALITY e(value,ord) WHERE e.ord>v_old_count AND EXISTS (SELECT 1 FROM jsonb_array_elements(v_old_students) o(value) WHERE o.value->>'id'=e.value->>'id')) THEN RAISE EXCEPTION 'Identificador de matrícula já utilizado.'; END IF;
 END IF;
 UPDATE public.oasis_app_state s SET payload=p_payload,updated_by=auth.uid(),updated_at=clock_timestamp() WHERE s.state_key='main' RETURNING s.updated_at INTO v_updated_at;
 RETURN QUERY SELECT true,v_updated_at;
END;
$function$;
GRANT EXECUTE ON FUNCTION public.save_oasis_app_state(jsonb,timestamptz) TO authenticated;
REVOKE ALL ON FUNCTION public.save_oasis_app_state(jsonb,timestamptz) FROM PUBLIC,anon;

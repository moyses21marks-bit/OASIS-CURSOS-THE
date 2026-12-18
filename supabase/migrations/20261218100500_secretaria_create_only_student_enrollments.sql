create or replace function public.save_oasis_app_state(
  p_payload jsonb,
  p_expected_updated_at timestamptz
)
returns table(saved boolean, current_updated_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_updated_at timestamptz;
  v_old_payload jsonb;
  v_old_students jsonb;
  v_new_students jsonb;
  v_old_count integer;
  v_new_count integer;
  v_i integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if p_payload is null or jsonb_typeof(p_payload) <> 'object' then
    raise exception 'Payload inválido.';
  end if;

  if not exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.active = true
      and p.role in ('administrador'::public.app_role, 'secretaria'::public.app_role)
  ) then
    raise exception 'Perfil sem permissão para registrar matrículas.';
  end if;

  select s.payload, s.updated_at
    into v_old_payload, v_updated_at
    from public.oasis_app_state s
   where s.state_key = 'main'
   for update;

  if not found then
    raise exception 'Estado principal do OÁSIS não encontrado.';
  end if;

  if v_updated_at is distinct from p_expected_updated_at then
    return query select false, v_updated_at;
    return;
  end if;

  if exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.active = true
      and p.role = 'secretaria'::public.app_role
  ) then
    v_old_students := coalesce(v_old_payload -> 'students', '[]'::jsonb);
    v_new_students := coalesce(p_payload -> 'students', '[]'::jsonb);

    if jsonb_typeof(v_old_students) <> 'array'
       or jsonb_typeof(v_new_students) <> 'array' then
      raise exception 'A Secretaria só pode acrescentar novas matrículas.';
    end if;

    if (p_payload - 'students') is distinct from (v_old_payload - 'students') then
      raise exception 'A Secretaria não pode alterar configurações ou outros registros.';
    end if;

    v_old_count := jsonb_array_length(v_old_students);
    v_new_count := jsonb_array_length(v_new_students);

    if v_new_count <= v_old_count then
      raise exception 'A Secretaria só pode cadastrar novas matrículas; edição e exclusão não são permitidas.';
    end if;

    for v_i in 0..(v_old_count - 1) loop
      if (v_old_students -> v_i) is distinct from (v_new_students -> v_i) then
        raise exception 'Matrículas já salvas não podem ser alteradas pela Secretaria.';
      end if;
    end loop;

    for v_i in v_old_count..(v_new_count - 1) loop
      if jsonb_typeof(v_new_students -> v_i) <> 'object'
         or nullif(btrim(v_new_students -> v_i ->> 'id'), '') is null then
        raise exception 'Cada nova matrícula precisa ser um registro válido com identificador.';
      end if;
    end loop;

    if exists (
      select 1
        from jsonb_array_elements(v_new_students) as e(value)
       group by e.value ->> 'id'
      having count(*) > 1
    ) then
      raise exception 'Identificador de matrícula duplicado.';
    end if;
  end if;

  update public.oasis_app_state as s
     set payload = p_payload,
         updated_by = auth.uid(),
         updated_at = clock_timestamp()
   where s.state_key = 'main'
  returning s.updated_at into v_updated_at;

  return query select true, v_updated_at;
end;
$function$;

revoke all on function public.save_oasis_app_state(jsonb, timestamptz) from public, anon;
grant execute on function public.save_oasis_app_state(jsonb, timestamptz) to authenticated;

-- Cada persona tiene las puertas según su propia hora.
alter table privado.miembros add column zona text;

drop function public.entrar(text);

create function public.entrar(p_correo text, p_zona text)
returns json
language plpgsql security definer set search_path = ''
as $$
declare
  v_correo text := lower(trim(p_correo));
  v_id uuid;
  v_zona text;
begin
  if v_correo is null or length(v_correo) > 254
     or v_correo !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'correo_invalido';
  end if;

  insert into privado.miembros (correo, orden)
  select v_correo, array_agg(s.id order by random()) from privado.sorpresas s
  on conflict (correo) do nothing;

  select id, zona into v_id, v_zona from privado.miembros where correo = v_correo;

  -- La zona se guarda la primera vez y ya no cambia.
  if v_zona is null then
    select name into v_zona from pg_catalog.pg_timezone_names
    where name = p_zona and name like '%/%' and name !~ '^(posix|right)/';
    update privado.miembros set zona = coalesce(v_zona, 'Europe/Madrid')
    where id = v_id and zona is null;
    select zona into v_zona from privado.miembros where id = v_id;
  end if;

  return json_build_object(
    'ahora', now(),
    'zona', v_zona,
    'abiertas', coalesce(
      (select json_agg(dia order by dia) from privado.aperturas where miembro_id = v_id),
      '[]'::json),
    'dia_dorado',
      (select dia from privado.billete_dorado where ganador_id = v_id),
    'dorado_encontrado',
      (select ganado_en is not null from privado.billete_dorado where id = 1),
    'premio_final', privado.premio_de(v_id)
  );
end;
$$;

create or replace function public.abrir(p_correo text, p_dia int)
returns json
language plpgsql security definer set search_path = ''
as $$
declare
  v_miembro privado.miembros;
  v_sorpresa smallint;
  v_nuevas int;
  v_codigo text;
  v_hoy date;
begin
  if p_dia is null or p_dia not between 1 and 24 then
    raise exception 'dia_invalido';
  end if;
  select * into v_miembro from privado.miembros
  where correo = lower(trim(p_correo)) for update;
  if not found then
    raise exception 'sin_miembro';
  end if;

  -- Reloj del servidor, en la zona horaria guardada de cada persona.
  v_hoy := (now() at time zone coalesce(v_miembro.zona, 'Europe/Madrid'))::date;
  if v_hoy < make_date(2026, 12, p_dia) then
    raise exception 'dia_bloqueado';
  end if;

  -- Cada puerta solo se puede abrir su día. Las ya abiertas se pueden volver a ver.
  if v_hoy > make_date(2026, 12, p_dia)
     and not exists (select 1 from privado.aperturas
                     where miembro_id = v_miembro.id and dia = p_dia) then
    raise exception 'dia_caducado';
  end if;

  insert into privado.aperturas (miembro_id, dia, sorpresa_id)
  values (v_miembro.id, p_dia, v_miembro.orden[p_dia])
  on conflict (miembro_id, dia) do nothing;
  get diagnostics v_nuevas = row_count;

  -- Solo una apertura nueva puede ganar. El UPDATE bloquea la fila,
  -- así que dos personas a la vez nunca ganan las dos.
  if v_nuevas = 1 then
    update privado.billete_dorado
       set ganador_id = v_miembro.id, dia = p_dia, ganado_en = now()
     where id = 1 and ganado_en is null and now() >= sale_desde;
  end if;

  select sorpresa_id into v_sorpresa from privado.aperturas
  where miembro_id = v_miembro.id and dia = p_dia;

  select codigo into v_codigo from privado.billete_dorado
  where ganador_id = v_miembro.id and dia = p_dia;

  return (
    select json_build_object(
      'titulo', s.titulo, 'texto', s.texto, 'imagen', s.imagen, 'video', s.video,
      'enlace_url', s.enlace_url, 'enlace_etiqueta', s.enlace_etiqueta,
      'codigo_dorado', v_codigo,
      'dorado_encontrado',
        (select ganado_en is not null from privado.billete_dorado where id = 1),
      'premio_final', privado.premio_de(v_miembro.id))
    from privado.sorpresas s where s.id = v_sorpresa
  );
end;
$$;


revoke all on function public.entrar(text, text) from public;
grant execute on function public.entrar(text, text) to anon;

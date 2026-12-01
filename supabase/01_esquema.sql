-- Las tablas viven en un esquema que la API no expone.
-- La web solo puede usar las funciones entrar() y abrir().
create schema if not exists privado;

create table privado.miembros (
  id        uuid primary key default gen_random_uuid(),
  correo    text not null unique,
  orden     smallint[] not null,          -- orden[dia] = sorpresa que le toca
  creado_en timestamptz not null default now()
);

create table privado.sorpresas (
  id              smallint primary key check (id between 1 and 24),
  titulo          text not null,
  texto           text,
  imagen          text,
  video           text,
  enlace_url      text,
  enlace_etiqueta text
);

create table privado.aperturas (
  miembro_id  uuid not null references privado.miembros on delete cascade,
  dia         smallint not null check (dia between 1 and 24),
  sorpresa_id smallint not null references privado.sorpresas,
  abierta_en  timestamptz not null default now(),
  primary key (miembro_id, dia)
);

-- Un único billete dorado: la tabla no admite una segunda fila.
create table privado.billete_dorado (
  id         smallint primary key default 1 check (id = 1),
  sale_desde timestamptz not null,
  codigo     text not null,
  ganador_id uuid references privado.miembros on delete set null,
  dia        smallint,
  ganado_en  timestamptz
);

alter table privado.miembros       enable row level security;
alter table privado.sorpresas      enable row level security;
alter table privado.aperturas      enable row level security;
alter table privado.billete_dorado enable row level security;

-- Momento secreto: un día al azar entre el 5 y el 22 de diciembre,
-- entre las 10:00 y las 22:00 (hora de España).
insert into privado.billete_dorado (sale_desde, codigo)
values (
  (timestamp '2026-12-05 10:00'
     + floor(random() * 18) * interval '1 day'
     + random() * interval '12 hours') at time zone 'Europe/Madrid',
  'ORO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
);

create function public.entrar(p_correo text)
returns json
language plpgsql security definer set search_path = ''
as $$
declare
  v_correo text := lower(trim(p_correo));
  v_id uuid;
begin
  if v_correo is null or length(v_correo) > 254
     or v_correo !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'correo_invalido';
  end if;

  insert into privado.miembros (correo, orden)
  select v_correo, array_agg(s.id order by random()) from privado.sorpresas s
  on conflict (correo) do nothing;

  select id into v_id from privado.miembros where correo = v_correo;

  return json_build_object(
    'ahora', now(),
    'abiertas', coalesce(
      (select json_agg(dia order by dia) from privado.aperturas where miembro_id = v_id),
      '[]'::json),
    'dia_dorado',
      (select dia from privado.billete_dorado where ganador_id = v_id)
  );
end;
$$;

create function public.abrir(p_correo text, p_dia int)
returns json
language plpgsql security definer set search_path = ''
as $$
declare
  v_miembro privado.miembros;
  v_sorpresa smallint;
  v_nuevas int;
  v_codigo text;
begin
  if p_dia is null or p_dia not between 1 and 24 then
    raise exception 'dia_invalido';
  end if;
  -- La fecha la decide el reloj del servidor.
  if (now() at time zone 'Europe/Madrid')::date < make_date(2026, 12, p_dia) then
    raise exception 'dia_bloqueado';
  end if;

  select * into v_miembro from privado.miembros
  where correo = lower(trim(p_correo)) for update;
  if not found then
    raise exception 'sin_miembro';
  end if;

  -- Cada puerta solo se puede abrir su día. Las ya abiertas se pueden volver a ver.
  if (now() at time zone 'Europe/Madrid')::date > make_date(2026, 12, p_dia)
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
      'codigo_dorado', v_codigo)
    from privado.sorpresas s where s.id = v_sorpresa
  );
end;
$$;

revoke all on function public.entrar(text), public.abrir(text, int) from public;
grant execute on function public.entrar(text), public.abrir(text, int) to anon;

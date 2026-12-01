-- 10 billetes plateados: acceso gratuito a la Escuela Superior de IA.
create table privado.billetes_plata (
  id         smallint primary key check (id between 1 and 10),
  sale_desde timestamptz not null,
  codigo     text not null unique,
  ganador_id uuid unique references privado.miembros on delete set null,
  dia        smallint,
  ganado_en  timestamptz
);
alter table privado.billetes_plata enable row level security;

-- Uno cada dos días, del 3 al 22 de diciembre, en un momento al azar (10:00-22:00 en España).
insert into privado.billetes_plata (id, sale_desde, codigo)
select n,
  (timestamp '2026-12-03 10:00'
     + ((n - 1) * 2 + floor(random() * 2)) * interval '1 day'
     + random() * interval '12 hours') at time zone 'Europe/Madrid',
  'PLATA-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
from generate_series(1, 10) as n;

create or replace function public.entrar(p_correo text, p_zona text)
returns json language plpgsql security definer set search_path = ''
as $$
declare
  v_correo text := lower(trim(p_correo));
  v_id uuid;
  v_zona text;
  v_previa boolean;
begin
  if v_correo is null or length(v_correo) > 254
     or v_correo !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'correo_invalido';
  end if;
  insert into privado.miembros (correo, orden)
  select v_correo, array_agg(s.id order by random()) from privado.sorpresas s
  on conflict (correo) do nothing;
  select id, zona, vista_previa into v_id, v_zona, v_previa from privado.miembros where correo = v_correo;

  if v_zona is null then
    select name into v_zona from pg_catalog.pg_timezone_names
    where name = p_zona and name like '%/%' and name !~ '^(posix|right)/';
    update privado.miembros set zona = coalesce(v_zona, 'Europe/Madrid') where id = v_id and zona is null;
    select zona into v_zona from privado.miembros where id = v_id;
  end if;

  return json_build_object(
    'ahora', now(),
    'zona', v_zona,
    'vista_previa', v_previa,
    'abiertas', case when v_previa then '[]'::json else
      coalesce((select json_agg(dia order by dia) from privado.aperturas where miembro_id = v_id), '[]'::json) end,
    'dia_dorado', (select dia from privado.billete_dorado where ganador_id = v_id and not v_previa),
    'dorado_encontrado', (select ganado_en is not null from privado.billete_dorado where id = 1),
    'dia_plata', (select dia from privado.billetes_plata where ganador_id = v_id and not v_previa),
    'plata_encontrados', (select count(*) from privado.billetes_plata where ganado_en is not null),
    'premio_final', case when v_previa then null else privado.premio_de(v_id) end
  );
end;
$$;

create or replace function public.abrir(p_correo text, p_dia int)
returns json language plpgsql security definer set search_path = ''
as $$
declare
  v_miembro privado.miembros;
  v_sorpresa smallint;
  v_nuevas int;
  v_codigo text;
  v_plata text;
  v_hoy date;
begin
  if p_dia is null or p_dia not between 1 and 24 then raise exception 'dia_invalido'; end if;
  select * into v_miembro from privado.miembros where correo = lower(trim(p_correo)) for update;
  if not found then raise exception 'sin_miembro'; end if;

  -- Vista previa: sin fechas, sin guardar nada y sin tocar los billetes reales.
  -- Puerta 2: dorado falso. Puerta 3: plateado falso. Puerta 24: premio final.
  if v_miembro.vista_previa then
    return (
      select json_build_object('titulo', s.titulo, 'texto', s.texto, 'imagen', s.imagen, 'video', s.video,
        'enlace_url', s.enlace_url, 'enlace_etiqueta', s.enlace_etiqueta,
        'codigo_dorado', case when p_dia = 2 then 'ORO-DEMO-NO-VALIDO' end,
        'codigo_plata', case when p_dia = 3 then 'PLATA-DEMO-NO-VALIDO' end,
        'dorado_encontrado', (select ganado_en is not null from privado.billete_dorado where id = 1),
        'plata_encontrados', (select count(*) from privado.billetes_plata where ganado_en is not null),
        'premio_final', case when p_dia = 24 then
          (select json_build_object('titulo', f.titulo, 'texto', f.texto, 'enlace_url', f.enlace_url, 'enlace_etiqueta', f.enlace_etiqueta)
           from privado.premio_final f) end)
      from privado.sorpresas s where s.id = v_miembro.orden[p_dia]
    );
  end if;

  v_hoy := (now() at time zone coalesce(v_miembro.zona, 'Europe/Madrid'))::date;
  if v_hoy < make_date(2026, 12, p_dia) then raise exception 'dia_bloqueado'; end if;
  if v_hoy > make_date(2026, 12, p_dia)
     and not exists (select 1 from privado.aperturas where miembro_id = v_miembro.id and dia = p_dia) then
    raise exception 'dia_caducado';
  end if;

  insert into privado.aperturas (miembro_id, dia, sorpresa_id)
  values (v_miembro.id, p_dia, v_miembro.orden[p_dia])
  on conflict (miembro_id, dia) do nothing;
  get diagnostics v_nuevas = row_count;

  -- Solo una apertura nueva puede ganar, y cada persona un billete como máximo.
  if v_nuevas = 1
     and not exists (select 1 from privado.billete_dorado where ganador_id = v_miembro.id)
     and not exists (select 1 from privado.billetes_plata where ganador_id = v_miembro.id) then
    update privado.billete_dorado
       set ganador_id = v_miembro.id, dia = p_dia, ganado_en = now()
     where id = 1 and ganado_en is null and now() >= sale_desde;
    if not found then
      -- SKIP LOCKED: dos personas a la vez nunca reciben el mismo billete.
      update privado.billetes_plata
         set ganador_id = v_miembro.id, dia = p_dia, ganado_en = now()
       where id = (select id from privado.billetes_plata
                    where ganado_en is null and now() >= sale_desde
                    order by sale_desde limit 1 for update skip locked);
    end if;
  end if;

  select sorpresa_id into v_sorpresa from privado.aperturas where miembro_id = v_miembro.id and dia = p_dia;
  select codigo into v_codigo from privado.billete_dorado where ganador_id = v_miembro.id and dia = p_dia;
  select codigo into v_plata from privado.billetes_plata where ganador_id = v_miembro.id and dia = p_dia;

  return (
    select json_build_object('titulo', s.titulo, 'texto', s.texto, 'imagen', s.imagen, 'video', s.video,
      'enlace_url', s.enlace_url, 'enlace_etiqueta', s.enlace_etiqueta,
      'codigo_dorado', v_codigo, 'codigo_plata', v_plata,
      'dorado_encontrado', (select ganado_en is not null from privado.billete_dorado where id = 1),
      'plata_encontrados', (select count(*) from privado.billetes_plata where ganado_en is not null),
      'premio_final', privado.premio_de(v_miembro.id))
    from privado.sorpresas s where s.id = v_sorpresa
  );
end;
$$;

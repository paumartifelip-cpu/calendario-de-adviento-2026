-- 5 suscripciones a Rumbo (aplicado como "premios_rumbo_y_reparto_unico").
-- La migración además corrigió un fallo: quien ganaba un mes gratis podía ganar
-- otro premio otro día. Ahora public.abrir() reparte todos los premios en una
-- sola función y usa privado.tiene_premio(). Al añadir un premio nuevo, hay que
-- incluirlo en tiene_premio(). privado.abrir_base() quedó sin uso.
create table privado.premios_rumbo (
  id         smallint primary key check (id between 1 and 5),
  sale_desde timestamptz not null,
  codigo     text not null unique,
  ganador_id uuid unique references privado.miembros on delete set null,
  dia        smallint,
  ganado_en  timestamptz
);
alter table privado.premios_rumbo enable row level security;

insert into privado.premios_rumbo (id, sale_desde, codigo)
select n,
  (timestamp '2026-12-04 10:00' + ((n - 1) * 3 + floor(random() * 3)) * interval '1 day'
     + random() * interval '12 hours') at time zone 'Europe/Madrid',
  'RUMBO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
from generate_series(1, 5) as n;

create function privado.tiene_premio(p_miembro uuid)
returns boolean language sql stable set search_path = ''
as $$
  select exists (select 1 from privado.billete_dorado where ganador_id = p_miembro)
      or exists (select 1 from privado.foco where ganador_id = p_miembro)
      or exists (select 1 from privado.premios_curso where ganador_id = p_miembro)
      or exists (select 1 from privado.billetes_plata where ganador_id = p_miembro)
      or exists (select 1 from privado.premios_mes where ganador_id = p_miembro)
      or exists (select 1 from privado.premios_rumbo where ganador_id = p_miembro);
$$;
revoke all on function privado.tiene_premio(uuid) from public, anon, authenticated;

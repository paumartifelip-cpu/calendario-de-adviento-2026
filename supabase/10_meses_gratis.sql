-- 10 regalos de un mes gratis de Skool (aplicado como "premios_mes_gratis").
-- Además, la migración movió las funciones anteriores al esquema privado
-- (entrar_base y abrir_base) y creó entrar() y abrir() encima, que añaden este
-- premio con la prioridad más baja y un premio especial por persona.
create table privado.premios_mes (
  id         smallint primary key check (id between 1 and 10),
  sale_desde timestamptz not null,
  codigo     text not null unique,
  ganador_id uuid unique references privado.miembros on delete set null,
  dia        smallint,
  ganado_en  timestamptz
);
alter table privado.premios_mes enable row level security;

insert into privado.premios_mes (id, sale_desde, codigo)
select n,
  (timestamp '2026-12-03 10:00' + ((n - 1) * 2 + floor(random() * 2)) * interval '1 day'
     + random() * interval '12 hours') at time zone 'Europe/Madrid',
  'MES-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
from generate_series(1, 10) as n;

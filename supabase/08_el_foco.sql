-- "El Foco": una única mención en un vídeo de YouTube (aplicado como "premio_el_foco").
-- La migración también actualizó entrar() y abrir(): prioridad dorado, foco y
-- plateado, y como máximo un premio especial por persona.
create table privado.foco (
  id         smallint primary key default 1 check (id = 1),
  sale_desde timestamptz not null,
  codigo     text not null,
  ganador_id uuid unique references privado.miembros on delete set null,
  dia        smallint,
  ganado_en  timestamptz
);
alter table privado.foco enable row level security;

-- Momento secreto entre el 7 y el 21 de diciembre.
insert into privado.foco (sale_desde, codigo) values (
  (timestamp '2026-12-07 10:00' + floor(random() * 15) * interval '1 day'
     + random() * interval '12 hours') at time zone 'Europe/Madrid',
  'FOCO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)));

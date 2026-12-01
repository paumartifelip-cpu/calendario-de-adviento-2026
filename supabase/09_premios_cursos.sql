-- 3 accesos a Google Antigravity Premium y 3 a "Diseño que te deja K.O."
-- (aplicado como "premios_cursos"). La migración también actualizó entrar() y
-- abrir(): prioridad dorado, foco, cursos y plateado; un premio por persona.
create table privado.premios_curso (
  id         smallint primary key check (id between 1 and 6),
  curso      text not null check (curso in ('antigravity', 'ko')),
  sale_desde timestamptz not null,
  codigo     text not null unique,
  ganador_id uuid unique references privado.miembros on delete set null,
  dia        smallint,
  ganado_en  timestamptz
);
alter table privado.premios_curso enable row level security;

insert into privado.premios_curso (id, curso, sale_desde, codigo)
select n, case when n % 2 = 1 then 'antigravity' else 'ko' end,
  (timestamp '2026-12-04 10:00' + ((n - 1) * 3 + floor(random() * 3)) * interval '1 day'
     + random() * interval '12 hours') at time zone 'Europe/Madrid',
  case when n % 2 = 1 then 'ANTI-' else 'KO-' end || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
from generate_series(1, 6) as n;

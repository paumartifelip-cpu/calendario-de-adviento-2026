-- SOLO ANTES DE LANZAR: borra TODOS los registros.
-- Conserva las sorpresas, el premio final y el diseño.
begin;

-- Borra todos los correos, sus puertas abiertas y la vista previa.
delete from privado.miembros where true;

-- Billete dorado sin ganador, con código nuevo y otro momento secreto
-- (el 22 o el 23 de diciembre).
update privado.billete_dorado set
  sale_desde = (timestamp '2026-12-22 10:00'
      + floor(random() * 2) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'ORO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where id = 1;

-- Los 20 plateados (llamadas), libres, con códigos y momentos nuevos (uno al día, del 3 al 22).
update privado.billetes_plata set
  sale_desde = (timestamp '2026-12-03 10:00' + (id - 1) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'PLATA-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where id between 1 and 20;

-- El Foco, libre, con código y momento nuevos (del 7 al 21).
update privado.foco set
  sale_desde = (timestamp '2026-12-07 10:00' + floor(random() * 15) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'FOCO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where id = 1;

-- Los 6 premios de cursos, libres, con códigos y momentos nuevos (del 4 al 21).
update privado.premios_curso set
  sale_desde = (timestamp '2026-12-04 10:00' + ((id - 1) * 3 + floor(random() * 3)) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = case curso when 'antigravity' then 'ANTI-' else 'KO-' end
      || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where id between 1 and 6;

-- Los 10 meses gratis, libres, con códigos y momentos nuevos (del 3 al 22).
update privado.premios_mes set
  sale_desde = (timestamp '2026-12-03 10:00' + ((id - 1) * 2 + floor(random() * 2)) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'MES-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where id between 1 and 10;

-- Las 5 suscripciones a Rumbo, libres, con códigos y momentos nuevos (del 4 al 18).
update privado.premios_rumbo set
  sale_desde = (timestamp '2026-12-04 10:00' + ((id - 1) * 3 + floor(random() * 3)) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'RUMBO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where id between 1 and 5;

commit;

-- Esperado: miembros = 0, puertas = 0, sorpresas = 24, billete_libre = true
select (select count(*) from privado.miembros)  as miembros,
       (select count(*) from privado.aperturas) as puertas,
       (select count(*) from privado.sorpresas) as sorpresas,
       (select ganador_id is null and ganado_en is null
          from privado.billete_dorado where id = 1) as billete_libre;

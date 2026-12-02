-- SOLO ANTES DE LANZAR: borra TODOS los registros.
-- Conserva las sorpresas, el premio final y el diseño.
begin;

-- Borra todos los correos, sus puertas abiertas y la vista previa.
delete from privado.miembros where true;

-- El billete dorado, sin ganador, con códigos nuevos y momentos secretos
-- entre el 22 y el 23 de diciembre.
update privado.billete_dorado set
  sale_desde = (timestamp '2026-12-22 10:00' + random() * interval '36 hours') at time zone 'Europe/Madrid',
  codigo = 'ORO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where id = 1;

-- Los 3 plateados (llamadas), libres, con códigos y momentos nuevos (uno en cada tercio del mes).
update privado.billetes_plata set
  sale_desde = (timestamp '2026-12-03 10:00' + ((id - 1) * 7 + floor(random() * 6)) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'PLATA-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where id between 1 and 3;

-- El Foco, libre, con código y momento nuevos (del 7 al 21).
update privado.foco set
  sale_desde = (timestamp '2026-12-07 10:00' + floor(random() * 15) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'FOCO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where id = 1;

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

-- La clase de inglés con Silvia, libre, con código y momento nuevos (del 8 al 20).
update privado.premios_alumnos set
  sale_desde = (timestamp '2026-12-08 10:00' + floor(random() * 13) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'SILVIA-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where clave = 'silvia';

-- La sesión con Ixaso, libre, con código y momento nuevos (del 10 al 21).
update privado.premios_alumnos set
  sale_desde = (timestamp '2026-12-10 10:00' + floor(random() * 12) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'IXASO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where clave = 'ixaso';

-- El vale de Héctor (ceviche en Lima), libre, con código y momento nuevos (del 11 al 21).
update privado.premios_alumnos set
  sale_desde = (timestamp '2026-12-11 10:00' + floor(random() * 11) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'HECTOR-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where clave = 'hector';

-- La consultoría de Pablo (chef de Asturias), libre, con código y momento nuevos (del 12 al 22).
update privado.premios_alumnos set
  sale_desde = (timestamp '2026-12-12 10:00' + floor(random() * 11) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'PABLO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where clave = 'pablo';

-- La clase de alemán de Jennifer, libre, con código y momento nuevos (del 13 al 21).
update privado.premios_alumnos set
  sale_desde = (timestamp '2026-12-13 10:00' + floor(random() * 9) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'JENNIFER-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where clave = 'jennifer';

-- La cena de tacos de Miguel, libre, con código y momento nuevos (del 14 al 22).
update privado.premios_alumnos set
  sale_desde = (timestamp '2026-12-14 10:00' + floor(random() * 9) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'MIGUEL-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where clave = 'miguel';

-- El café de Henry, libre, con código y momento nuevos (del 14 al 22).
update privado.premios_alumnos set
  sale_desde = (timestamp '2026-12-14 10:00' + floor(random() * 9) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'HENRY-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where clave = 'henry';

-- Los camarones de Fernando, libre, con código y momento nuevos (del 15 al 22).
update privado.premios_alumnos set
  sale_desde = (timestamp '2026-12-15 10:00' + floor(random() * 8) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'FERNANDO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where clave = 'fernando';

-- La experiencia turística de Gaby (VAS Travel), libre, con código y momento nuevos (del 16 al 22).
update privado.premios_alumnos set
  sale_desde = (timestamp '2026-12-16 10:00' + floor(random() * 7) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'GABY-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where clave = 'gaby';

-- Las 30 plazas de la consultoría de Michelle Cano, libres, con códigos y momentos nuevos (del 3 al 22).
update privado.premios_alumnos set
  sale_desde = (timestamp '2026-12-03 10:00' + floor(random() * 20) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'MICHELLE-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  ganador_id = null,
  dia = null,
  ganado_en = null
where clave = 'michelle';

commit;

-- Esperado: miembros = 0, puertas = 0, sorpresas = 24, billete_libre = true
select (select count(*) from privado.miembros)  as miembros,
       (select count(*) from privado.aperturas) as puertas,
       (select count(*) from privado.sorpresas) as sorpresas,
       (select ganador_id is null and ganado_en is null
          from privado.billete_dorado where id = 1) as billete_libre;

-- Ejecutar antes de lanzar el calendario.
begin;

-- 1) Borra solo los correos ficticios (sus puertas abiertas se borran con ellos).
delete from privado.miembros
where correo like 'prueba%@example.com';

-- 2) Reinicia el billete solo si no tiene un ganador real.
--    Nuevo momento secreto (el 22 o el 23 de diciembre) y nuevo código.
update privado.billete_dorado set
  sale_desde = (timestamp '2026-12-22 10:00'
      + floor(random() * 2) * interval '1 day'
      + random() * interval '12 hours') at time zone 'Europe/Madrid',
  codigo = 'ORO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  dia = null,
  ganado_en = null
where id = 1 and ganador_id is null;

commit;

-- Resultado esperado: pruebas = 0 y billete_libre = true
select
  (select count(*) from privado.miembros where correo like 'prueba%@example.com') as pruebas,
  (select ganador_id is null and ganado_en is null from privado.billete_dorado where id = 1) as billete_libre;

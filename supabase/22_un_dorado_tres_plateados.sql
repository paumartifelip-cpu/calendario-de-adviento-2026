-- Aplicado como "un_dorado_y_tres_plateados_sin_borrar".
-- Un solo billete dorado de 100 € (id 1, el 22 o el 23) y 3 billetes plateados (ids 1 a 3).
-- Los demás no se borraron: tienen sale_desde = 'infinity' y nunca salen.
update privado.billete_dorado set sale_desde = 'infinity' where id in (2, 3) and ganador_id is null;
update privado.billetes_plata set sale_desde = 'infinity' where id > 3 and ganador_id is null;

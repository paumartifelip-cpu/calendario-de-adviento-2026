-- Aplicado como "veinte_plateados_llamada".
-- 20 billetes plateados: una llamada de 15 a 20 minutos con Pau.
-- Uno por día del 3 al 22 de diciembre. Vuelven a repartirse dentro de abrir()
-- (después de los cursos y antes del mes gratis) y cuentan como premio normal.
alter table privado.billetes_plata drop constraint billetes_plata_id_check;
alter table privado.billetes_plata add constraint billetes_plata_id_check check (id between 1 and 20);

-- La bolsa admite más de 24 sorpresas (aplicado como "bolsa_de_34_sorpresas").
-- Cada miembro tiene un orden al azar de toda la bolsa y usa las 24 primeras,
-- así que recibe 24 distintas y no todos reciben las mismas.
-- Los textos se cargan directamente en Supabase: este repositorio es público.
-- Quien ya estuviera registrado antes de ampliar la bolsa conserva su orden.
alter table privado.sorpresas drop constraint sorpresas_id_check;
alter table privado.sorpresas add constraint sorpresas_id_check check (id between 1 and 500);

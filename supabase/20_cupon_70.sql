-- Aplicado como "cupon_para_el_70_por_ciento".
-- El cupón (Escuela Superior de IA por 9 €) lo recibe alrededor del 70 % de las personas,
-- tengan o no otro premio: miembros.recibe_cupon se sortea al registrarse (random() < 0.7).
-- Llega en la primera puerta nueva a partir de su dia_cupon (10-20). Sirve para quien lo
-- gana o para regalarlo.
alter table privado.miembros add column recibe_cupon boolean not null default (random() < 0.7);

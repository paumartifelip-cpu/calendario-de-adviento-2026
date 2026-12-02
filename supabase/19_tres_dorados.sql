-- Aplicado como "tres_billetes_dorados" y "corregir_reparto_del_foco".
-- Hay tres billetes dorados (100 € cada uno), en momentos secretos entre el 22 y el 23
-- de diciembre. Una persona no puede ganar dos. Un dorado lo puede ganar alguien que ya
-- tenga otro premio. La web no dice cuántos hay: solo si ya ha salido alguno.
alter table privado.billete_dorado drop constraint billete_dorado_id_check;
alter table privado.billete_dorado add constraint billete_dorado_id_check check (id between 1 and 3);
create unique index billete_dorado_un_ganador on privado.billete_dorado (ganador_id) where ganador_id is not null;

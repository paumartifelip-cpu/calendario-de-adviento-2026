-- Modo de vista previa (aplicado en Supabase como "modo_vista_previa").
-- Un miembro con vista_previa = true puede abrir cualquier puerta: no se guarda
-- ninguna apertura ni se toca el billete real. La puerta 2 muestra un billete
-- falso y la 24 el premio final. Las funciones entrar() y abrir() completas
-- están en esa migración.
alter table privado.miembros add column vista_previa boolean not null default false;

-- Se activa a mano, por correo (no guardar correos en el repositorio):
-- update privado.miembros set vista_previa = true where correo = '...';

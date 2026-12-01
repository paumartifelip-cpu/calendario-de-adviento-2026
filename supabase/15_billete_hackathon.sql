-- Aplicado como "billete_hackathon": quien abre las 24 puertas recibe un billete
-- directo al hackathon con un código personal. Solo con las 24 se devuelve.
create or replace function privado.premio_de(p_miembro uuid)
returns json language sql stable set search_path = ''
as $$
  select json_build_object('titulo', titulo, 'texto', texto,
    'enlace_url', enlace_url, 'enlace_etiqueta', enlace_etiqueta,
    'codigo_hackathon', 'HACK-' || upper(substr(md5('hackathon:' || p_miembro::text), 1, 8)))
  from privado.premio_final
  where (select count(*) from privado.aperturas where miembro_id = p_miembro) = 24;
$$;
revoke all on function privado.premio_de(uuid) from public, anon, authenticated;

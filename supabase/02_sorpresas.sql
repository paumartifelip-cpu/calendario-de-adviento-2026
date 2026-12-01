-- Las 24 sorpresas (se guardan en Supabase). Por ahora son de prueba.
-- Campos opcionales: imagen, video, enlace_url, enlace_etiqueta.
insert into privado.sorpresas (id, titulo, texto) values
  (1, 'Prueba 1: Bienvenida', 'Un abrazo navideño para empezar.'),
  (2, 'Prueba 2: Reto del día', 'Preséntate en la comunidad.'),
  (3, 'Prueba 3: Truco rápido', 'Aquí irá un consejo práctico.'),
  (4, 'Prueba 4: Plantilla', 'Aquí irá una plantilla descargable.'),
  (5, 'Prueba 5: Vídeo secreto', 'Aquí irá un vídeo corto.'),
  (6, 'Prueba 6: Prompt', 'Aquí irá un prompt para copiar.'),
  (7, 'Prueba 7: Herramienta', 'Aquí irá una herramienta recomendada.'),
  (8, 'Prueba 8: Mini clase', 'Aquí irá una mini clase.'),
  (9, 'Prueba 9: Libro', 'Aquí irá una recomendación de lectura.'),
  (10, 'Prueba 10: Pregunta', '¿Qué quieres conseguir el año que viene?'),
  (11, 'Prueba 11: Checklist', 'Aquí irá una lista de pasos.'),
  (12, 'Prueba 12: Idea', 'Aquí irá una idea para probar hoy.'),
  (13, 'Prueba 13: Mensaje', 'Aquí irá un mensaje personal.'),
  (14, 'Prueba 14: Audio', 'Aquí irá un audio especial.'),
  (15, 'Prueba 15: Ejemplo real', 'Aquí irá un caso práctico.'),
  (16, 'Prueba 16: Reto en grupo', 'Ayuda hoy a otro miembro.'),
  (17, 'Prueba 17: Atajo', 'Aquí irá un atajo para ahorrar tiempo.'),
  (18, 'Prueba 18: Recurso', 'Aquí irá un recurso descargable.'),
  (19, 'Prueba 19: Entre bastidores', 'Aquí irá algo que nadie ha visto.'),
  (20, 'Prueba 20: Directo', 'Aquí irá una invitación a un directo.'),
  (21, 'Prueba 21: Guía', 'Aquí irá una guía paso a paso.'),
  (22, 'Prueba 22: Reflexión', '¿De qué estás más orgulloso este año?'),
  (23, 'Prueba 23: Plan', 'Aquí irá un plan para empezar enero.'),
  (24, 'Prueba 24: Felicitación', '¡Gracias por formar parte de la comunidad!')
on conflict (id) do update set titulo = excluded.titulo, texto = excluded.texto;

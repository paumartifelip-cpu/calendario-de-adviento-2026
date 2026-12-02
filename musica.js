// Animación para las sorpresas de música (unos 10 segundos): disco que gira,
// ecualizador y notas que flotan. Suena "Jingle Bells" (melodía tradicional).
(() => {
  const DURACION = 10000;
  const NOTAS = ["♪", "♫", "♬", "🎵", "🎶"];
  const COLORES = ["#ffffff", "#fde047", "#f472b6", "#60a5fa", "#34d399"];
  const $ = (id) => document.getElementById(id);
  const gala = $("musica");
  const lienzo = $("musica-lienzo");
  const boton = $("musica-seguir");
  const botonSonido = $("musica-sonido");
  const azar = (min, max) => min + Math.random() * (max - min);

  window.celebrarMusica = (titulo) => new Promise((terminar) => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const relojes = [];
    let fotograma;
    let notas = [];

    $("musica-titulo").textContent = titulo || "Canción de Navidad";
    boton.hidden = true;
    gala.showModal();

    const audio = window.sonidoDorado?.tocar(0, "musica");
    let silencio = false;
    botonSonido.hidden = !audio;
    botonSonido.textContent = "🔊 Sonido";
    const alternarSonido = () => {
      silencio = !silencio;
      audio.silenciar(silencio);
      botonSonido.textContent = silencio ? "🔇 Silenciado" : "🔊 Sonido";
    };
    botonSonido.addEventListener("click", alternarSonido);

    const ctx = lienzo.getContext("2d");
    function ajustar() {
      const escala = Math.min(devicePixelRatio || 1, 2);
      lienzo.width = innerWidth * escala;
      lienzo.height = innerHeight * escala;
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
    }
    function dibujar() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (notas.length < 60 && Math.random() < 0.25) {
        notas.push({ x: azar(0, innerWidth), y: innerHeight + 30, vy: azar(0.8, 2.2), fase: azar(0, 6), r: azar(20, 44), texto: NOTAS[Math.floor(azar(0, NOTAS.length))], color: COLORES[Math.floor(azar(0, COLORES.length))] });
      }
      ctx.textAlign = "center";
      for (const n of notas) {
        n.y -= n.vy;
        n.fase += 0.04;
        ctx.globalAlpha = Math.max(0, Math.min(1, n.y / 200));
        ctx.fillStyle = n.color;
        ctx.font = `${n.r}px serif`;
        ctx.fillText(n.texto, n.x + Math.sin(n.fase) * 18, n.y);
      }
      ctx.globalAlpha = 1;
      notas = notas.filter((n) => n.y > -50);
      fotograma = requestAnimationFrame(dibujar);
    }

    const habilitar = () => { boton.hidden = false; boton.focus(); };
    if (quieto) {
      habilitar();
    } else {
      ajustar();
      addEventListener("resize", ajustar);
      fotograma = requestAnimationFrame(dibujar);
      relojes.push(setTimeout(habilitar, DURACION));
    }

    const alCancelar = (e) => { if (boton.hidden) e.preventDefault(); };
    const cerrar = () => gala.close();
    function alCerrar() {
      relojes.forEach(clearTimeout);
      cancelAnimationFrame(fotograma);
      audio?.parar();
      removeEventListener("resize", ajustar);
      botonSonido.removeEventListener("click", alternarSonido);
      gala.removeEventListener("cancel", alCancelar);
      boton.removeEventListener("click", cerrar);
      ctx.clearRect(0, 0, lienzo.width, lienzo.height);
      terminar();
    }
    gala.addEventListener("cancel", alCancelar);
    gala.addEventListener("close", alCerrar, { once: true });
    boton.addEventListener("click", cerrar);
  });
})();

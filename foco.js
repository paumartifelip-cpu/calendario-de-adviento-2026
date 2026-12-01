// "El Foco": una mención en el canal de YouTube (unos 24 segundos).
// Luces, cámara, cuenta atrás, claqueta y estreno. Los tiempos de textos,
// claqueta y pantalla están en estilos.css; aquí van el confeti y el sonido.
(() => {
  const DURACION = 24000;
  const ACCION = 12000; // golpe de claqueta y estreno
  const COLORES = ["#ff0033", "#ffd23f", "#2ec4ff", "#7cff6b", "#ff7ac8", "#ffffff", "#8b5cf6"];
  const $ = (id) => document.getElementById(id);
  const gala = $("foco");
  const lienzo = $("foco-lienzo");
  const boton = $("foco-seguir");
  const saltar = $("foco-saltar");
  const botonSonido = $("foco-sonido");
  const azar = (min, max) => min + Math.random() * (max - min);

  window.celebrarFoco = (codigo, { saltable = false } = {}) => new Promise((terminar) => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const relojes = [];
    let fotograma;
    let listo = false;
    let trozos = [];
    let lloviendo = false;

    $("foco-codigo").textContent = codigo;
    boton.hidden = true;
    saltar.hidden = !saltable;
    gala.showModal();

    const audio = window.sonidoDorado?.tocar(codigo.length, "foco");
    let silencio = false;
    botonSonido.hidden = !audio;
    botonSonido.textContent = "🔊 Sonido";
    botonSonido.setAttribute("aria-pressed", "false");
    const alternarSonido = () => {
      silencio = !silencio;
      audio.silenciar(silencio);
      botonSonido.textContent = silencio ? "🔇 Silenciado" : "🔊 Sonido";
      botonSonido.setAttribute("aria-pressed", String(silencio));
    };
    botonSonido.addEventListener("click", alternarSonido);

    function habilitar() {
      listo = true;
      boton.hidden = false;
      saltar.hidden = true;
      boton.focus();
    }

    const ctx = lienzo.getContext("2d");
    function ajustar() {
      const escala = Math.min(devicePixelRatio || 1, 2);
      lienzo.width = innerWidth * escala;
      lienzo.height = innerHeight * escala;
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
    }

    function trozo(x, y, vx, vy) {
      trozos.push({
        x, y, vx, vy, giro: azar(0, 6), vgiro: azar(-0.3, 0.3), ancho: azar(6, 13), alto: azar(4, 9),
        serpentina: Math.random() < 0.08, color: COLORES[Math.floor(azar(0, COLORES.length))], vida: 260,
      });
    }

    // Dos cañones desde las esquinas inferiores.
    function canones(cantidad) {
      const fuerza = Math.max(15, innerHeight / 34);
      for (let i = 0; i < cantidad; i++) {
        trozo(0, innerHeight, azar(2, innerWidth / 55 + 4), -azar(fuerza * 0.45, fuerza * 1.15));
        trozo(innerWidth, innerHeight, -azar(2, innerWidth / 55 + 4), -azar(fuerza * 0.45, fuerza * 1.15));
      }
    }

    function dibujar() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (lloviendo && trozos.length < 420 && Math.random() < 0.65) trozo(azar(0, innerWidth), -12, azar(-1, 1), azar(1, 3));
      for (const p of trozos) {
        p.vx *= 0.985;
        p.vy = Math.min(p.vy + 0.22, 3.2 + p.alto / 5);
        p.x += p.vx + Math.sin(p.giro) * 0.7;
        p.y += p.vy;
        p.giro += p.vgiro;
        p.vida--;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / 40));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.giro);
        if (p.serpentina) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-16, 0);
          ctx.bezierCurveTo(-8, -10, 8, 10, 16, 0);
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.ancho / 2, -p.alto / 2, p.ancho, p.alto * Math.abs(Math.cos(p.giro * 1.7)) + 1);
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      trozos = trozos.filter((p) => p.vida > 0 && p.y < innerHeight + 30);
      fotograma = requestAnimationFrame(dibujar);
    }

    const enMs = (ms, tarea) => relojes.push(setTimeout(tarea, ms));
    if (quieto) {
      habilitar();
    } else {
      ajustar();
      addEventListener("resize", ajustar);
      fotograma = requestAnimationFrame(dibujar);
      enMs(ACCION, () => { canones(110); lloviendo = true; navigator.vibrate?.([250, 90, 250, 90, 500]); });
      enMs(14300, () => canones(70));
      enMs(18000, () => canones(50));
      enMs(21700, () => canones(120));
      enMs(DURACION, habilitar);
    }

    const alCancelar = (e) => { if (!listo && !saltable) e.preventDefault(); };
    const cerrar = () => gala.close();
    function alCerrar() {
      relojes.forEach(clearTimeout);
      cancelAnimationFrame(fotograma);
      audio?.parar();
      removeEventListener("resize", ajustar);
      botonSonido.removeEventListener("click", alternarSonido);
      gala.removeEventListener("cancel", alCancelar);
      boton.removeEventListener("click", cerrar);
      saltar.removeEventListener("click", cerrar);
      ctx.clearRect(0, 0, lienzo.width, lienzo.height);
      terminar();
    }
    gala.addEventListener("cancel", alCancelar);
    gala.addEventListener("close", alCerrar, { once: true });
    boton.addEventListener("click", cerrar);
    saltar.addEventListener("click", cerrar);
  });
})();

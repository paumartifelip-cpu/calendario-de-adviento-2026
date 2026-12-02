// Clase de inglés personalizada con Silvia (unos 17 segundos): un día de playa en
// Mar del Plata, globos con frases en inglés y una postal. Solo toca a un estudiante.
// Los tiempos de textos, globos y postal están en estilos.css.
(() => {
  const DURACION = 17000;
  const SALTO = 7800; // llega la postal
  const COLORES = ["#ffffff", "#bde6ff", "#74b9ff", "#ffd54a", "#ffffff", "#a5f3fc"];
  const $ = (id) => document.getElementById(id);
  const gala = $("silvia");
  const lienzo = $("silvia-lienzo");
  const boton = $("silvia-seguir");
  const saltar = $("silvia-saltar");
  const botonSonido = $("silvia-sonido");
  const azar = (min, max) => min + Math.random() * (max - min);

  window.celebrarSilvia = (codigo, { saltable = false } = {}) => new Promise((terminar) => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const relojes = [];
    let fotograma;
    let listo = false;
    let lloviendo = false;
    let trozos = [];

    $("silvia-codigo").textContent = codigo;
    boton.hidden = true;
    saltar.hidden = !saltable;
    gala.showModal();

    const audio = window.sonidoDorado?.tocar(codigo.length, "silvia");
    let silencio = false;
    botonSonido.hidden = !audio;
    botonSonido.textContent = "🔊 Sonido";
    const alternarSonido = () => {
      silencio = !silencio;
      audio.silenciar(silencio);
      botonSonido.textContent = silencio ? "🔇 Silenciado" : "🔊 Sonido";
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
    function pieza(x, y, vx, vy) {
      trozos.push({ x, y, vx, vy, r: azar(4, 9), giro: azar(0, 6), vida: azar(120, 210), color: COLORES[Math.floor(azar(0, COLORES.length))], burbuja: Math.random() < 0.35 });
    }
    function estallido(cantidad, fuerza) {
      for (let i = 0; i < cantidad; i++) {
        const a = azar(0, Math.PI * 2);
        const v = azar(fuerza * 0.25, fuerza);
        pieza(innerWidth / 2, innerHeight * 0.45, Math.cos(a) * v, Math.sin(a) * v - 3);
      }
    }
    function dibujar() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const densidad = Math.min(1, Math.max(0.3, innerWidth / 1100));
      if (lloviendo && trozos.length < 240 * densidad && Math.random() < 0.4 * densidad) {
        pieza(azar(0, innerWidth), -14, azar(-0.4, 0.4), azar(0.9, 2.2));
      }
      for (const p of trozos) {
        p.vx *= 0.983;
        p.vy = Math.min(p.vy + 0.17, 3.4);
        p.x += p.vx;
        p.y += p.vy;
        p.giro += 0.1;
        p.vida--;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / 35));
        ctx.translate(p.x, p.y);
        if (p.burbuja) { // burbujas de mar
          ctx.strokeStyle = "rgba(255,255,255,.9)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 1.3, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.rotate(p.giro);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r * Math.abs(Math.cos(p.giro)) + 1);
        }
        ctx.restore();
      }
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
      enMs(SALTO, () => { estallido(180, 19); lloviendo = true; navigator.vibrate?.([150, 70, 300]); });
      enMs(11600, () => estallido(70, 12));
      enMs(14800, () => estallido(110, 15));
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

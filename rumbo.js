// Premio Rumbo (unos 16 segundos): fichas de colores, una brújula que busca el
// norte y la marca que aterriza. Los tiempos de textos están en estilos.css.
(() => {
  const DURACION = 16000;
  const LLEGADA = 8800; // la brújula encuentra el norte
  const COLORES = ["#12b981", "#fcd34d", "#7dd3fc", "#bef264", "#f9a8d4", "#fdba74", "#f0abfc"];
  const $ = (id) => document.getElementById(id);
  const gala = $("rumbo");
  const lienzo = $("rumbo-lienzo");
  const boton = $("rumbo-seguir");
  const saltar = $("rumbo-saltar");
  const botonSonido = $("rumbo-sonido");
  const azar = (min, max) => min + Math.random() * (max - min);

  window.celebrarRumbo = (codigo, { saltable = false } = {}) => new Promise((terminar) => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const relojes = [];
    let fotograma;
    let listo = false;
    let lloviendo = false;
    let trozos = [];

    $("rumbo-codigo").textContent = codigo;
    boton.hidden = true;
    saltar.hidden = !saltable;
    gala.showModal();

    const audio = window.sonidoDorado?.tocar(codigo.length, "rumbo");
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

    function pieza(x, y, vx, vy) {
      trozos.push({
        x, y, vx, vy, giro: azar(0, 6), r: azar(4, 9), vida: azar(120, 220),
        moneda: Math.random() < 0.4, color: COLORES[Math.floor(azar(0, COLORES.length))],
      });
    }
    function estallido(cantidad, fuerza) {
      for (let i = 0; i < cantidad; i++) {
        const a = azar(0, Math.PI * 2);
        const v = azar(fuerza * 0.25, fuerza);
        pieza(innerWidth / 2, innerHeight * 0.42, Math.cos(a) * v, Math.sin(a) * v - 3);
      }
    }

    function dibujar() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const densidad = Math.min(1, Math.max(0.3, innerWidth / 1100));
      if (lloviendo && trozos.length < 280 * densidad && Math.random() < 0.45 * densidad) {
        pieza(azar(0, innerWidth), -14, azar(-0.5, 0.5), azar(1, 2.6));
      }
      for (const p of trozos) {
        p.vx *= 0.982;
        p.vy = Math.min(p.vy + 0.2, 3.8);
        p.x += p.vx;
        p.y += p.vy;
        p.giro += 0.12;
        p.vida--;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / 35));
        ctx.translate(p.x, p.y);
        if (p.moneda) { // moneda girando
          ctx.scale(Math.max(0.15, Math.abs(Math.cos(p.giro))), 1);
          ctx.fillStyle = "#f5b301";
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 1.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#ffe08a";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.75, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.rotate(p.giro);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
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
      enMs(LLEGADA, () => { estallido(190, 19); lloviendo = true; navigator.vibrate?.([150, 70, 300]); });
      enMs(11800, () => estallido(60, 12));
      enMs(14400, () => estallido(100, 15));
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

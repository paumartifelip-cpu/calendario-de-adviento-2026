// El regalo (unos 16 segundos): cae una caja, se sacude tres veces y se abre.
// Los tiempos de la caja, textos y tarjeta están en estilos.css.
(() => {
  const DURACION = 16000;
  const APERTURA = 7000; // salta la tapa
  const COLORES = ["#ffffff", "#f6d9a6", "#e0453a", "#2f9e6a", "#7fd4ff", "#ffd23f"];
  const $ = (id) => document.getElementById(id);
  const gala = $("regalo");
  const lienzo = $("regalo-lienzo");
  const boton = $("regalo-seguir");
  const saltar = $("regalo-saltar");
  const botonSonido = $("regalo-sonido");
  const azar = (min, max) => min + Math.random() * (max - min);

  window.celebrarRegalo = (codigo, { saltable = false } = {}) => new Promise((terminar) => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const relojes = [];
    let fotograma;
    let listo = false;
    let nevando = false;
    let trozos = [];

    $("regalo-codigo").textContent = codigo;
    boton.hidden = true;
    saltar.hidden = !saltable;
    gala.showModal();

    const audio = window.sonidoDorado?.tocar(codigo.length, "regalo");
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

    // Surtidor que sale de la caja: confeti y regalitos.
    function surtidor(cantidad) {
      for (let i = 0; i < cantidad; i++) {
        trozos.push({
          x: innerWidth / 2 + azar(-60, 60), y: innerHeight * 0.55, vx: azar(-1, 1) * Math.min(14, innerWidth / 80),
          vy: -azar(5, Math.max(14, innerHeight / 40)), giro: azar(0, 6), r: azar(4, 9), vida: azar(110, 190),
          color: COLORES[Math.floor(azar(0, COLORES.length))], emoji: Math.random() < 0.07 ? "🎁" : null,
        });
      }
    }

    function dibujar() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const densidad = Math.min(1, Math.max(0.35, innerWidth / 1100));
      if (nevando && trozos.length < 300 * densidad && Math.random() < 0.5 * densidad) {
        trozos.push({ x: azar(0, innerWidth), y: -10, vx: azar(-0.4, 0.4), vy: azar(0.8, 2), giro: 0, r: azar(2, 5), vida: 500, color: "#ffffff", copo: true });
      }
      for (const p of trozos) {
        p.vx *= 0.985;
        if (!p.copo) p.vy = Math.min(p.vy + 0.24, 4);
        p.x += p.vx;
        p.y += p.vy;
        p.giro += 0.09;
        p.vida--;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / 35));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.copo ? 0 : p.giro);
        ctx.fillStyle = p.color;
        if (p.emoji) {
          ctx.font = `${p.r * 4}px serif`;
          ctx.fillText(p.emoji, 0, 0);
        } else if (p.copo) {
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.7, 0, Math.PI * 2);
          ctx.fill();
        } else {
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
      [3000, 4300, 5600].forEach((ms) => enMs(ms, () => navigator.vibrate?.(150)));
      enMs(APERTURA, () => { surtidor(220); nevando = true; navigator.vibrate?.([200, 80, 350]); });
      enMs(APERTURA + 500, () => surtidor(90));
      enMs(13600, () => surtidor(110));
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

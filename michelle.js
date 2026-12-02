// Consultoría de redes sociales 2027 con Michelle Cano (unos 11 segundos).
// Los tiempos de ingredientes, vaso y vale están en estilos.css.
(() => {
  const DURACION = 14500;
  const SALTO = 6500; // llega el vale
  const COLORES = ["#ffffff", "#f472b6", "#a855f7", "#fb923c", "#facc15"];
  const $ = (id) => document.getElementById(id);
  const gala = $("michelle");
  const lienzo = $("michelle-lienzo");
  const boton = $("michelle-seguir");
  const botonSonido = $("michelle-sonido");
  const azar = (min, max) => min + Math.random() * (max - min);

  window.celebrarMichelle = (codigo) => new Promise((terminar) => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const relojes = [];
    let fotograma;
    let trozos = [];

    $("michelle-codigo").textContent = codigo;
    boton.hidden = true;
    gala.showModal();

    const audio = window.sonidoDorado?.tocar(codigo.length, "michelle");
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
    function estallido(cantidad, fuerza) {
      for (let i = 0; i < cantidad; i++) {
        const a = azar(0, Math.PI * 2);
        const v = azar(fuerza * 0.25, fuerza);
        trozos.push({ x: innerWidth / 2, y: innerHeight * 0.45, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, r: azar(4, 9), giro: azar(0, 6), vida: azar(100, 170), color: COLORES[Math.floor(azar(0, COLORES.length))] });
      }
    }
    function dibujar() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of trozos) {
        p.vx *= 0.982;
        p.vy = Math.min(p.vy + 0.2, 3.6);
        p.x += p.vx;
        p.y += p.vy;
        p.giro += 0.11;
        p.vida--;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / 30));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.giro);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r * Math.abs(Math.cos(p.giro)) + 1);
        ctx.restore();
      }
      trozos = trozos.filter((p) => p.vida > 0 && p.y < innerHeight + 30);
      fotograma = requestAnimationFrame(dibujar);
    }

    const habilitar = () => { boton.hidden = false; boton.focus(); };
    const enMs = (ms, tarea) => relojes.push(setTimeout(tarea, ms));
    if (quieto) {
      habilitar();
    } else {
      ajustar();
      addEventListener("resize", ajustar);
      fotograma = requestAnimationFrame(dibujar);
      enMs(SALTO, () => { estallido(170, 18); navigator.vibrate?.([120, 60, 240]); });
      enMs(9000, () => estallido(90, 14));
      enMs(11800, () => estallido(120, 16));
      enMs(13300, () => estallido(170, 19)); // traca final
      enMs(DURACION, habilitar);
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

// El cupón de regalo de la Escuela Superior de IA (unos 13 segundos).
// El código llega del servidor: no está escrito en ningún archivo de la web.
(() => {
  const DURACION = 13000;
  const ROTURA = 5800; // se rompe el lazo
  const COLORES = ["#7c3aed", "#b794ff", "#f59e0b", "#fcd34d", "#ede9fe", "#ffffff"];
  const lienzo = document.getElementById("cupon-lienzo");
  const azar = (min, max) => min + Math.random() * (max - min);
  const $ = (id) => document.getElementById(id);
  const gala = $("cupon");
  const boton = $("cupon-seguir");
  const botonSonido = $("cupon-sonido");

  window.celebrarCupon = (codigo, cuenta) => new Promise((terminar) => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("cupon-codigo").textContent = codigo;
    $("cupon-aviso").textContent = "";
    const pintarCuenta = () => { $("cupon-cuenta").textContent = cuenta(); };
    pintarCuenta();
    const reloj = setInterval(pintarCuenta, 1000);
    boton.hidden = !quieto;
    gala.showModal();

    const audio = window.sonidoDorado?.tocar(codigo.length, "cupon");
    let silencio = false;
    botonSonido.hidden = !audio;
    botonSonido.textContent = "🔊 Sonido";
    const alternarSonido = () => {
      silencio = !silencio;
      audio.silenciar(silencio);
      botonSonido.textContent = silencio ? "🔇 Silenciado" : "🔊 Sonido";
    };
    const ctx = lienzo.getContext("2d");
    let trozos = [];
    let lloviendo = false;
    let fotograma;
    const relojes = [];
    const enMs = (ms, tarea) => relojes.push(setTimeout(tarea, ms));
    function ajustar() {
      const escala = Math.min(devicePixelRatio || 1, 2);
      lienzo.width = innerWidth * escala;
      lienzo.height = innerHeight * escala;
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
    }
    function pieza(x, y, vx, vy) {
      trozos.push({ x, y, vx, vy, giro: azar(0, 6), r: azar(4, 9), vida: azar(110, 200), cupon: Math.random() < 0.08, color: COLORES[Math.floor(azar(0, COLORES.length))] });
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
      if (lloviendo && trozos.length < 260 * densidad && Math.random() < 0.45 * densidad) {
        pieza(azar(0, innerWidth), -14, azar(-0.5, 0.5), azar(1, 2.6));
      }
      for (const p of trozos) {
        p.vx *= 0.982;
        p.vy = Math.min(p.vy + 0.2, 3.8);
        p.x += p.vx;
        p.y += p.vy;
        p.giro += 0.11;
        p.vida--;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / 35));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.giro);
        if (p.cupon) {
          ctx.font = `${p.r * 3.4}px serif`;
          ctx.fillText("🎟️", 0, 0);
        } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r * Math.abs(Math.cos(p.giro)) + 1);
        }
        ctx.restore();
      }
      trozos = trozos.filter((p) => p.vida > 0 && p.y < innerHeight + 30);
      fotograma = requestAnimationFrame(dibujar);
    }

    const habilitar = () => { boton.hidden = false; };
    if (quieto) {
      habilitar();
    } else {
      ajustar();
      addEventListener("resize", ajustar);
      fotograma = requestAnimationFrame(dibujar);
      enMs(ROTURA, () => { estallido(200, 20); lloviendo = true; navigator.vibrate?.([180, 70, 350]); });
      enMs(8100, () => estallido(80, 13));
      enMs(11800, () => estallido(90, 14));
      enMs(DURACION, habilitar);
    }
    // Esc no corta la celebración antes de tiempo.
    const alCancelar = (e) => { if (boton.hidden) e.preventDefault(); };
    gala.addEventListener("cancel", alCancelar);
    const copiar = async () => {
      try {
        await navigator.clipboard.writeText(codigo);
        $("cupon-aviso").textContent = "¡Código copiado!";
      } catch {
        $("cupon-aviso").textContent = "Mantén pulsado el código para copiarlo";
      }
    };
    const cerrar = () => gala.close();
    function alCerrar() {
      clearInterval(reloj);
      relojes.forEach(clearTimeout);
      cancelAnimationFrame(fotograma);
      removeEventListener("resize", ajustar);
      gala.removeEventListener("cancel", alCancelar);
      audio?.parar();
      botonSonido.removeEventListener("click", alternarSonido);
      $("cupon-copiar").removeEventListener("click", copiar);
      boton.removeEventListener("click", cerrar);
      terminar();
    }
    botonSonido.addEventListener("click", alternarSonido);
    $("cupon-copiar").addEventListener("click", copiar);
    boton.addEventListener("click", cerrar);
    gala.addEventListener("close", alCerrar, { once: true });
  });
})();

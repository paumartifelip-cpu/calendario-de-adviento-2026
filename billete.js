// Celebración a pantalla completa del billete dorado (unos 26 segundos).
// Los tiempos de textos y billete están en estilos.css; aquí van las partículas.
(() => {
  const DURACION = 26000;
  const DESTELLO = 11000; // momento en que aparece el billete
  const ORO = ["#fff7d1", "#ffe58a", "#f3cd5e", "#dfab35", "#b8862f", "#ffffff"];
  const gala = document.getElementById("gala");
  const lienzo = document.getElementById("gala-lienzo");
  const boton = document.getElementById("gala-seguir");
  const saltar = document.getElementById("gala-saltar");
  const botonSonido = document.getElementById("gala-sonido");
  const azar = (min, max) => min + Math.random() * (max - min);

  window.celebrarBilleteDorado = (codigo, { saltable = false } = {}) => new Promise((terminar) => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const retrasos = [];
    let fotograma;
    let listo = false;
    let trozos = [];

    const letras = [...codigo].map((letra, i) => {
      const span = document.createElement("span");
      span.textContent = letra;
      span.style.animationDelay = `${19.8 + i * 0.28}s`;
      return span;
    });
    const cajaCodigo = document.getElementById("gala-codigo");
    cajaCodigo.replaceChildren(...letras);
    cajaCodigo.setAttribute("aria-label", codigo);

    boton.hidden = true;
    saltar.hidden = !saltable; // la primera vez se ve entera
    gala.showModal();

    const audio = window.sonidoDorado?.tocar(letras.length);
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

    function estallido(x, y, cantidad, fuerza) {
      for (let i = 0; i < cantidad; i++) {
        const angulo = azar(0, Math.PI * 2);
        const velocidad = azar(fuerza * 0.25, fuerza);
        trozos.push({
          x, y, vx: Math.cos(angulo) * velocidad, vy: Math.sin(angulo) * velocidad,
          peso: 0.09, vida: azar(70, 130), r: azar(2, 5), giro: azar(0, 6),
          color: ORO[Math.floor(azar(0, ORO.length))],
        });
      }
    }

    let inicio;
    function dibujar(t) {
      inicio ??= t;
      const paso = t - inicio;
      ctx.clearRect(0, 0, innerWidth, innerHeight);

      // Antes del destello, chispas que suben; después, lluvia de oro.
      const antes = paso < DESTELLO;
      // Cuando ya sale el código, cae menos confeti para que se lea bien.
      if (trozos.length < 700 && (paso < 17000 || Math.random() < 0.5)) {
        for (let i = 0; i < (antes || paso >= 17000 ? 1 : 3); i++) {
          trozos.push(antes
            ? { x: innerWidth / 2 + azar(-120, 120), y: innerHeight / 2 + azar(20, 160), vx: azar(-0.3, 0.3), vy: azar(-2.2, -0.7), peso: 0, vida: azar(40, 90), r: azar(1, 2.5), giro: 0, color: ORO[1] }
            : { x: azar(0, innerWidth), y: -10, vx: azar(-0.6, 0.6), vy: azar(1.2, 3.5), peso: 0.01, vida: 400, r: azar(2, 5), giro: azar(0, 6), color: ORO[Math.floor(azar(0, ORO.length))] });
        }
      }

      for (const p of trozos) {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + p.peso;
        p.x += p.vx;
        p.y += p.vy;
        p.giro += 0.12;
        p.vida--;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / 30));
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.giro);
        ctx.fillRect(-p.r, -p.r * Math.abs(Math.cos(p.giro)), p.r * 2, p.r * 2 * Math.abs(Math.cos(p.giro)) + 1);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      trozos = trozos.filter((p) => p.vida > 0 && p.y < innerHeight + 20);
      fotograma = requestAnimationFrame(dibujar);
    }

    const enMs = (ms, tarea) => retrasos.push(setTimeout(tarea, ms));
    if (quieto) {
      habilitar();
    } else {
      ajustar();
      addEventListener("resize", ajustar);
      fotograma = requestAnimationFrame(dibujar);
      const centro = () => estallido(innerWidth / 2, innerHeight / 2, 260, 17);
      const cohete = () => estallido(innerWidth * azar(0.1, 0.9), innerHeight * azar(0.1, 0.6), 80, 8);
      enMs(DESTELLO, () => { centro(); navigator.vibrate?.([200, 80, 400]); });
      for (let ms = DESTELLO + 900; ms < DURACION; ms += 750) enMs(ms, cohete);
      enMs(14800, centro); // el título
      enMs(18700, centro); // los 100 €
      enMs(23700, () => { centro(); navigator.vibrate?.(300); }); // ¡Enhorabuena!
      enMs(DURACION - 800, () => { cohete(); cohete(); cohete(); });
      enMs(DURACION, habilitar);
    }

    // Esc no cierra la celebración antes de tiempo.
    const alCancelar = (e) => { if (!listo && !saltable) e.preventDefault(); };
    const cerrar = () => gala.close();
    function alCerrar() {
      retrasos.forEach(clearTimeout);
      cancelAnimationFrame(fotograma);
      audio?.parar();
      botonSonido.removeEventListener("click", alternarSonido);
      removeEventListener("resize", ajustar);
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

// Billete directo al Hackathon (unos 22 segundos). Solo llega al abrir las 24 puertas.
// Los tiempos de textos y billete están en estilos.css.
(() => {
  const DURACION = 22000;
  const ACCESO = 12400; // "acceso concedido"
  const COLORES = ["#34f5a4", "#22d3ee", "#a78bfa", "#f0fdf4", "#facc15"];
  const SIMBOLOS = "01{}<>/=+*#";
  const $ = (id) => document.getElementById(id);
  const gala = $("hackathon");
  const lienzo = $("hack-lienzo");
  const boton = $("hack-seguir");
  const saltar = $("hack-saltar");
  const botonSonido = $("hack-sonido");
  const azar = (min, max) => min + Math.random() * (max - min);
  const elegir = (lista) => lista[Math.floor(Math.random() * lista.length)];

  window.celebrarHackathon = (codigo, { saltable = false } = {}) => new Promise((terminar) => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const relojes = [];
    let fotograma;
    let listo = false;
    let abierto = false;
    let chispas = [];

    $("hack-codigo").textContent = codigo;
    boton.hidden = true;
    saltar.hidden = !saltable;
    gala.showModal();

    const audio = window.sonidoDorado?.tocar(codigo.length, "hackathon");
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
    let columnas = [];
    function ajustar() {
      const escala = Math.min(devicePixelRatio || 1, 2);
      lienzo.width = innerWidth * escala;
      lienzo.height = innerHeight * escala;
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
      columnas = Array.from({ length: Math.ceil(innerWidth / 34) }, (_, i) => ({ x: i * 34 + 8, y: azar(-innerHeight, 0), v: azar(2, 5) }));
    }

    function estallido(cantidad, fuerza) {
      for (let i = 0; i < cantidad; i++) {
        const a = azar(0, Math.PI * 2);
        const v = azar(fuerza * 0.25, fuerza);
        chispas.push({
          x: innerWidth / 2, y: innerHeight * 0.45, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2,
          vida: azar(60, 140), r: azar(12, 22), color: elegir(COLORES), texto: elegir(SIMBOLOS),
        });
      }
    }

    function dibujar() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.textAlign = "center";
      // lluvia de código: intensa al principio, suave cuando aparece el billete
      ctx.font = "16px ui-monospace, Menlo, monospace";
      for (const c of columnas) {
        c.y += c.v;
        if (c.y > innerHeight + 160) c.y = azar(-300, 0);
        for (let k = 0; k < 8; k++) {
          ctx.globalAlpha = (abierto ? 0.14 : 0.42) * (1 - k / 8);
          ctx.fillStyle = "#34f5a4";
          ctx.fillText(elegir(SIMBOLOS), c.x, c.y - k * 20);
        }
      }
      for (const p of chispas) {
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.12;
        p.x += p.vx;
        p.y += p.vy;
        p.vida--;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / 35));
        ctx.fillStyle = p.color;
        ctx.font = `700 ${p.r}px ui-monospace, Menlo, monospace`;
        ctx.fillText(p.texto, p.x, p.y);
      }
      ctx.globalAlpha = 1;
      chispas = chispas.filter((p) => p.vida > 0);
      fotograma = requestAnimationFrame(dibujar);
    }

    const enMs = (ms, tarea) => relojes.push(setTimeout(tarea, ms));
    if (quieto) {
      habilitar();
    } else {
      ajustar();
      addEventListener("resize", ajustar);
      fotograma = requestAnimationFrame(dibujar);
      enMs(ACCESO, () => { estallido(150, 18); navigator.vibrate?.([200, 80, 200, 80, 500]); });
      enMs(13600, () => { abierto = true; estallido(180, 22); });
      enMs(17600, () => estallido(90, 14));
      enMs(19800, () => estallido(150, 18));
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

// Premios de los cursos (unos 20 segundos cada uno), con dos animaciones distintas:
// "ko" es un combate de boxeo y "antigravity" apaga la gravedad.
// Los tiempos de textos y tarjeta están en estilos.css.
(() => {
  const DURACION = 20000;
  const CURSOS = {
    ko: {
      clase: "ko", nombre: "Diseño que te deja K.O.", imagen: "imagenes/curso-ko.jpg",
      intros: ["En esta esquina del ring…", "Un diseño que pega muy fuerte…", "¡Prepárate para el combate!"],
      titulo: "¡Has ganado por K.O.!", final: "🥊 ¡El cinturón es tuyo! 🥊",
      colores: ["#d6341f", "#2f7d4f", "#0f1c33", "#2563eb", "#ffb020", "#ffffff"],
    },
    antigravity: {
      clase: "anti", nombre: "Google Antigravity Premium", imagen: "imagenes/curso-antigravity.jpg",
      intros: ["¿Notas algo raro?", "Todo está empezando a perder peso…", "Gravedad desactivada en…"],
      titulo: "¡Gravedad cero!", final: "💎 Ya estás en el nivel Premium 💎",
      colores: ["#fff4cf", "#f1cf7a", "#d3a64a", "#ffffff"],
    },
  };
  const $ = (id) => document.getElementById(id);
  const gala = $("curso");
  const lienzo = $("curso-lienzo");
  const boton = $("curso-seguir");
  const saltar = $("curso-saltar");
  const botonSonido = $("curso-sonido");
  const azar = (min, max) => min + Math.random() * (max - min);

  window.nombreCurso = (curso) => CURSOS[curso]?.nombre || "";

  window.celebrarCurso = (curso, codigo, { saltable = false } = {}) => new Promise((terminar) => {
    const datos = CURSOS[curso];
    const esKo = curso === "ko";
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const relojes = [];
    let fotograma;
    let listo = false;
    let activo = false; // empieza el confeti o la ingravidez
    let trozos = [];

    gala.className = `curso ${datos.clase}`;
    datos.intros.forEach((texto, i) => { $(`curso-intro-${i + 1}`).textContent = texto; });
    $("curso-imagen").src = datos.imagen;
    $("curso-h").textContent = datos.titulo;
    $("curso-nombre").textContent = datos.nombre;
    $("curso-final").textContent = datos.final;
    $("curso-codigo").textContent = codigo;
    boton.hidden = true;
    saltar.hidden = !saltable;
    gala.showModal();

    const audio = window.sonidoDorado?.tocar(codigo.length, curso);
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
    const color = () => datos.colores[Math.floor(azar(0, datos.colores.length))];

    function estallido(x, y, cantidad, fuerza) {
      for (let i = 0; i < cantidad; i++) {
        const a = azar(0, Math.PI * 2);
        const v = azar(fuerza * 0.2, fuerza);
        trozos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, giro: a, r: azar(3, 9), vida: azar(60, 130), color: color(), forma: Math.floor(azar(0, 3)) });
      }
    }

    function forma(p) {
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      ctx.beginPath();
      if (esKo && p.forma === 0) { // estrella de golpe
        for (let i = 0; i < 10; i++) {
          const largo = i % 2 ? p.r * 0.45 : p.r * 1.4;
          ctx.lineTo(Math.cos((i * Math.PI) / 5) * largo, Math.sin((i * Math.PI) / 5) * largo);
        }
        ctx.fill();
      } else if (esKo) {
        if (p.forma === 1) { ctx.arc(0, 0, p.r * 0.75, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      } else if (p.forma === 0) { // diamante
        ctx.moveTo(0, -p.r * 1.3); ctx.lineTo(p.r, -p.r * 0.2); ctx.lineTo(0, p.r * 1.3); ctx.lineTo(-p.r, -p.r * 0.2);
        ctx.closePath(); ctx.lineWidth = 1.5; ctx.stroke();
      } else { // polvo de oro
        ctx.arc(0, 0, p.r * 0.32, 0, Math.PI * 2); ctx.fill();
      }
    }

    function dibujar() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      // En pantallas estrechas caen menos piezas, para que se lea el texto.
      const densidad = Math.min(1, Math.max(0.3, innerWidth / 1100));
      if (activo && trozos.length < 420 * densidad && Math.random() < (esKo ? 0.5 : 0.7) * densidad) {
        // El confeti del combate cae; en gravedad cero todo sube.
        trozos.push({ x: azar(0, innerWidth), y: esKo ? -12 : innerHeight + 12, vx: azar(-0.5, 0.5), vy: esKo ? azar(1, 3) : -azar(0.5, 2.2), giro: azar(0, 6), r: azar(3, 9), vida: 460, color: color(), forma: Math.floor(azar(0, 3)) });
      }
      for (const p of trozos) {
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + (esKo ? 0.1 : -0.035);
        p.x += p.vx + (esKo ? 0 : Math.sin(p.giro) * 0.4);
        p.y += p.vy;
        p.giro += esKo ? 0.11 : 0.025;
        p.vida--;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / 35));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.giro);
        forma(p);
        ctx.restore();
      }
      trozos = trozos.filter((p) => p.vida > 0 && p.y > -40 && p.y < innerHeight + 40);
      fotograma = requestAnimationFrame(dibujar);
    }

    const enMs = (ms, tarea) => relojes.push(setTimeout(tarea, ms));
    if (quieto) {
      habilitar();
    } else {
      ajustar();
      addEventListener("resize", ajustar);
      fotograma = requestAnimationFrame(dibujar);
      const centro = (n, f) => estallido(innerWidth / 2, innerHeight / 2, n, f);
      if (esKo) {
        [[7600, 0.3, 0.4], [8800, 0.72, 0.55], [10000, 0.5, 0.45]].forEach(([ms, x, y]) => enMs(ms, () => {
          estallido(innerWidth * x, innerHeight * y, 55, 15);
          navigator.vibrate?.(120);
        }));
        enMs(11400, () => { centro(220, 22); navigator.vibrate?.(500); });
        enMs(13400, () => { activo = true; centro(90, 16); });
        enMs(17000, () => centro(70, 14));
      } else {
        enMs(11000, () => { activo = true; centro(170, 17); navigator.vibrate?.([100, 100, 300]); });
        enMs(13800, () => centro(60, 10));
        enMs(17000, () => centro(60, 10));
      }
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

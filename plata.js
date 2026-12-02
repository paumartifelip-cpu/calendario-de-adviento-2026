// Celebración del billete plateado (unos 18 segundos): una noche azul, un remolino
// de nieve que se condensa en un rayo de luz y el billete que se despliega desde él.
// Los tiempos de textos y billete están en estilos.css.
(() => {
  const DURACION = 22000;
  const APERTURA = 6600; // momento en que se despliega el billete
  const PLATA = ["#ffffff", "#e8eefc", "#c3cde6", "#9fb4ff", "#7c76f5"];
  const SIMBOLOS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789#%&";
  const $ = (id) => document.getElementById(id);
  const gala = $("plata");
  const lienzo = $("plata-lienzo");
  const boton = $("plata-seguir");
  const saltar = $("plata-saltar");
  const botonSonido = $("plata-sonido");
  const azar = (min, max) => min + Math.random() * (max - min);
  const color = () => PLATA[Math.floor(azar(0, PLATA.length))];

  window.celebrarBilletePlata = (codigo, { saltable = false } = {}) => new Promise((terminar) => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const relojes = [];
    let fotograma;
    let listo = false;

    const cajaCodigo = $("plata-codigo");
    cajaCodigo.setAttribute("aria-label", codigo);
    cajaCodigo.textContent = codigo;
    boton.hidden = true;
    saltar.hidden = !saltable;
    gala.showModal();

    const audio = window.sonidoDorado?.tocar(codigo.length, "plata");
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

    // Remolino: cada copo gira alrededor del centro y se va acercando.
    const radioMax = () => Math.hypot(innerWidth, innerHeight) / 2;
    const remolino = Array.from({ length: 240 }, () => ({
      angulo: azar(0, Math.PI * 2), radio: azar(0.25, 1.15), giro: azar(0.006, 0.016), r: azar(0.8, 2.8), color: color(),
    }));
    let cristales = [];
    let ondas = [];
    let copos = [];

    function estrella(x, y, r, rotacion, tono, alfa) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotacion);
      ctx.globalAlpha = alfa;
      ctx.fillStyle = tono;
      ctx.beginPath(); // destello de cuatro puntas
      for (let i = 0; i < 8; i++) {
        const largo = i % 2 ? r * 0.25 : r;
        ctx.lineTo(Math.cos((i * Math.PI) / 4) * largo, Math.sin((i * Math.PI) / 4) * largo);
      }
      ctx.fill();
      ctx.restore();
    }

    let inicio;
    function dibujar(t) {
      inicio ??= t;
      const paso = t - inicio;
      const cx = innerWidth / 2;
      const cy = innerHeight / 2;
      ctx.clearRect(0, 0, innerWidth, innerHeight);

      if (paso < APERTURA) {
        const avance = paso / APERTURA;
        const entrada = Math.min(1, paso / 1500);
        for (const c of remolino) {
          c.angulo += c.giro * (1 + avance * avance * 6);
          const radio = c.radio * radioMax() * Math.max(0.02, 1 - avance ** 3);
          estrella(cx + Math.cos(c.angulo) * radio, cy + Math.sin(c.angulo) * radio * 0.6, c.r * 2.2, c.angulo, c.color, entrada);
        }
      } else {
        for (const o of ondas) {
          o.r += 14;
          o.alfa *= 0.955;
          ctx.globalAlpha = o.alfa;
          ctx.strokeStyle = "#cfd9ff";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, o.r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ondas = ondas.filter((o) => o.alfa > 0.02);
        for (const p of cristales) {
          p.vx *= 0.975;
          p.vy = p.vy * 0.975 + 0.04;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += 0.08;
          p.vida--;
          estrella(p.x, p.y, p.r, p.rot, p.color, Math.max(0, Math.min(1, p.vida / 30)));
        }
        cristales = cristales.filter((p) => p.vida > 0);
        if (copos.length < 110 && Math.random() < 0.7) {
          copos.push({ x: azar(0, innerWidth), y: -10, v: azar(0.6, 1.8), r: azar(2, 6), fase: azar(0, 6), color: color() });
        }
        for (const c of copos) {
          c.y += c.v;
          estrella(c.x + Math.sin(t / 700 + c.fase) * 14, c.y, c.r, t / 900 + c.fase, c.color, 0.8);
        }
        copos = copos.filter((c) => c.y < innerHeight + 10);
      }
      ctx.globalAlpha = 1;
      fotograma = requestAnimationFrame(dibujar);
    }

    function explosion(x, y, cantidad, fuerza) {
      for (let i = 0; i < cantidad; i++) {
        const a = azar(0, Math.PI * 2);
        const v = azar(fuerza * 0.2, fuerza);
        cristales.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: a, r: azar(3, 10), vida: azar(60, 120), color: color() });
      }
    }

    // El código se descifra de izquierda a derecha.
    function descifrar() {
      let vuelta = 0;
      const reloj = setInterval(() => {
        const fijas = Math.floor(++vuelta / 4);
        cajaCodigo.textContent = [...codigo]
          .map((letra, i) => (i < fijas || letra === "-" ? letra : SIMBOLOS[Math.floor(azar(0, SIMBOLOS.length))]))
          .join("");
        if (fijas >= codigo.length) clearInterval(reloj);
      }, 60);
      relojes.push(reloj);
    }

    const enMs = (ms, tarea) => relojes.push(setTimeout(tarea, ms));
    if (quieto) {
      habilitar();
    } else {
      ajustar();
      addEventListener("resize", ajustar);
      fotograma = requestAnimationFrame(dibujar);
      enMs(APERTURA, () => {
        explosion(innerWidth / 2, innerHeight / 2, 180, 20);
        ondas.push({ r: 10, alfa: 1 });
        navigator.vibrate?.([120, 60, 240]);
      });
      enMs(APERTURA + 250, () => ondas.push({ r: 10, alfa: 0.8 }));
      enMs(12400, descifrar);
      enMs(12400, () => { cajaCodigo.style.visibility = "visible"; });
      enMs(13900, () => explosion(innerWidth / 2, innerHeight * 0.55, 60, 10)); // sello de la llamada
      for (let ms = 15500; ms < DURACION; ms += 600) {
        enMs(ms, () => explosion(innerWidth * azar(0.12, 0.88), innerHeight * azar(0.12, 0.6), 45, 8));
      }
      enMs(18800, () => explosion(innerWidth / 2, innerHeight / 2, 160, 18));
      enMs(20600, () => { explosion(innerWidth / 2, innerHeight / 2, 220, 22); navigator.vibrate?.([150, 60, 300]); }); // traca final
      enMs(DURACION, habilitar);
      cajaCodigo.style.visibility = "hidden";
    }

    const alCancelar = (e) => { if (!listo && !saltable) e.preventDefault(); };
    const cerrar = () => gala.close();
    function alCerrar() {
      relojes.forEach((r) => { clearTimeout(r); clearInterval(r); });
      cancelAnimationFrame(fotograma);
      audio?.parar();
      removeEventListener("resize", ajustar);
      botonSonido.removeEventListener("click", alternarSonido);
      gala.removeEventListener("cancel", alCancelar);
      boton.removeEventListener("click", cerrar);
      saltar.removeEventListener("click", cerrar);
      cajaCodigo.style.visibility = "";
      terminar();
    }
    gala.addEventListener("cancel", alCancelar);
    gala.addEventListener("close", alCerrar, { once: true });
    boton.addEventListener("click", cerrar);
    saltar.addEventListener("click", cerrar);
  });
})();

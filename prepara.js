// Antes de cada premio: una cuenta atrás de 10 segundos para que la persona prepare
// el móvil y grabe su reacción o haga una captura para el grupo de WhatsApp.
// El aro se anima con CSS; aquí solo se cambian el número y los estados.
(() => {
  const SEGUNDOS = 10;
  const INICIO = 900; // pequeña pausa antes de empezar a contar
  const $ = (id) => document.getElementById(id);
  const gala = $("prepara");
  const numero = $("prepara-numero");
  const listo = $("prepara-listo");
  const botonSonido = $("prepara-sonido");

  window.prepararMovil = () => new Promise((terminar) => {
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const relojes = [];
    let acabado = false;

    numero.textContent = SEGUNDOS;
    gala.classList.remove("ya", "final", "contando");
    listo.hidden = true;
    gala.showModal();
    void gala.offsetWidth;          // reinicia la animación del aro
    gala.classList.add("contando");

    const audio = window.sonidoDorado?.tocar(0, "prepara");
    let silencio = false;
    botonSonido.hidden = !audio;
    botonSonido.textContent = "🔊 Sonido";
    const alternarSonido = () => {
      silencio = !silencio;
      audio.silenciar(silencio);
      botonSonido.textContent = silencio ? "🔇 Silenciado" : "🔊 Sonido";
    };
    botonSonido.addEventListener("click", alternarSonido);

    function acabar() {
      if (acabado) return;
      acabado = true;
      gala.classList.add("ya");
      numero.textContent = "¡AHORA!";
      relojes.push(setTimeout(() => gala.close(), quieto ? 0 : 900));
    }

    for (let k = 1; k <= SEGUNDOS; k++) {
      relojes.push(setTimeout(() => {
        const quedan = SEGUNDOS - k;
        if (quedan === 0) return acabar();
        if (quedan <= 3) gala.classList.add("final");
        numero.textContent = quedan;
        numero.classList.remove("cambia");
        void numero.offsetWidth;
        numero.classList.add("cambia");
      }, INICIO + k * 1000));
    }
    relojes.push(setTimeout(() => { listo.hidden = false; }, 2500));

    const alCancelar = (e) => e.preventDefault(); // Esc no lo salta: para eso está el botón
    function alCerrar() {
      relojes.forEach(clearTimeout);
      audio?.parar();
      gala.classList.remove("contando");
      botonSonido.removeEventListener("click", alternarSonido);
      listo.removeEventListener("click", acabar);
      gala.removeEventListener("cancel", alCancelar);
      terminar();
    }
    listo.addEventListener("click", acabar);
    gala.addEventListener("cancel", alCancelar);
    gala.addEventListener("close", alCerrar, { once: true });
  });
})();

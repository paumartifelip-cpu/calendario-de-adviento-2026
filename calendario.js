(() => {
  const ANIO = 2026;
  const DIAS = 24;
  // Hasta este día (incluido) se pueden abrir las puertas atrasadas.
  const MARGEN = 5;
  // Cada persona tiene las puertas según su hora. La zona se detecta la
  // primera vez y a partir de ahí manda la que guarda el servidor.
  const ZONA_DISPOSITIVO = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Madrid";
  const CLAVE_CORREO = `adviento-${ANIO}-correo`;
  // La clave "publishable" está pensada para ir en la web: solo permite
  // llamar a las funciones entrar() y abrir().
  const API = "https://qghlwktmnryxhhwuoifg.supabase.co/rest/v1/rpc/";
  const API_KEY = "sb_publishable_jadt5Xi2w12auImNxyWXGA_clg-zbjG";

  const $ = (id) => document.getElementById(id);
  const calendario = $("calendario");
  const ventana = $("ventana");

  function crearFormato(zona) {
    const opciones = {
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hourCycle: "h23",
    };
    try {
      return new Intl.DateTimeFormat("en-CA", { ...opciones, timeZone: zona });
    } catch { // zona que este navegador no reconoce
      return new Intl.DateTimeFormat("en-CA", opciones);
    }
  }
  let formato = crearFormato(ZONA_DISPOSITIVO);

  let desfase = 0; // diferencia entre el reloj del servidor y el del dispositivo
  function ahora() {
    const p = Object.fromEntries(
      formato.formatToParts(new Date(Date.now() + desfase)).map(({ type, value }) => [type, value])
    );
    return {
      fecha: `${p.year}-${p.month}-${p.day}`,
      segundosDelDia: p.hour * 3600 + p.minute * 60 + Number(p.second),
    };
  }

  const fechaDe = (dia) => `${ANIO}-12-${String(dia).padStart(2, "0")}`;
  // Las fechas AAAA-MM-DD se pueden comparar como texto.
  const disponible = (dia) => vistaPrevia || ahora().fecha >= fechaDe(dia);

  const enMargen = () => ahora().fecha <= fechaDe(MARGEN);
  const caducada = (dia) => !vistaPrevia && !enMargen() && ahora().fecha > fechaDe(dia);

  // El correo se recuerda en este navegador; lo demás vive en el servidor.
  const memoria = {
    leer() { try { return localStorage.getItem(CLAVE_CORREO); } catch { return null; } },
    guardar(v) { try { localStorage.setItem(CLAVE_CORREO, v); } catch { /* opcional */ } },
    borrar() { try { localStorage.removeItem(CLAVE_CORREO); } catch { /* opcional */ } },
  };
  let correo = null;
  let abiertas = new Set();
  let diaDorado = null;
  let doradoEncontrado = false;
  let diaCupon = null;
  let diaExtra = null;
  let claveExtra = null;
  // Premios sugeridos por los estudiantes: cómo se presentan y qué animación usan.
  const EXTRAS = {
    silvia: {
      marca: "🗣️ Clase de inglés", frase: "Clase personalizada con Silvia de Mar del Plata",
      compartir: "🗣️ ¡Me ha tocado una clase de inglés personalizada con Silvia en el Calendario de Adviento de Skool!",
      celebrar: (codigo, saltable) => celebrarSilvia(codigo, { saltable }),
    },
    ixaso: {
      marca: "🎯 Sesión de objetivos 2027", frase: "90 minutos con Ixaso, desde el País Vasco",
      compartir: "🎯 ¡Me ha tocado una sesión de 90 minutos con Ixaso para trabajar mis objetivos de 2027 en el Calendario de Adviento de Skool!",
      celebrar: (codigo) => celebrarIxaso(codigo),
    },
    hector: {
      marca: "🍽️ Vale para comer", frase: "Ceviche y chicha morada con Héctor en Lima, Perú",
      compartir: "🍽️ ¡Me ha tocado un vale para comer ceviche y chicha morada con Héctor en Lima en el Calendario de Adviento de Skool!",
      celebrar: (codigo) => celebrarHector(codigo),
    },
    pablo: {
      marca: "👨‍🍳 Consultoría", frase: "30 minutos con Pablo, chef de Asturias",
      compartir: "👨‍🍳 ¡Me ha tocado una consultoría de 30 minutos con Pablo, chef de Asturias, en el Calendario de Adviento de Skool!",
      celebrar: (codigo) => celebrarPablo(codigo),
    },
    jennifer: {
      marca: "🇩🇪 Clase de alemán", frase: "Clase de alemán con Jennifer",
      compartir: "🇩🇪 ¡Me ha tocado una clase de alemán con Jennifer en el Calendario de Adviento de Skool! Sehr gut!",
      celebrar: (codigo) => celebrarJennifer(codigo),
    },
    miguel: {
      marca: "🌮 Cena de tacos", frase: "Tacos al pastor en Ciudad de México, a cargo de Miguel Espinosa",
      compartir: "🌮 ¡Me ha tocado una cena de tacos al pastor en Ciudad de México con Miguel Espinosa en el Calendario de Adviento de Skool!",
      celebrar: (codigo) => celebrarMiguel(codigo),
    },
    henry: {
      marca: "☕ Café colombiano", frase: "1 kg de café colombiano, regalo de Henry",
      compartir: "☕ ¡Me ha tocado 1 kg de café colombiano de Henry en el Calendario de Adviento de Skool!",
      celebrar: (codigo) => celebrarHenry(codigo),
    },
    fernando: {
      marca: "🦐 Camarones de Tampico", frase: "3 kg de camarones de Tampico, Tamaulipas, de Fernando",
      compartir: "🦐 ¡Me han tocado 3 kg de camarones de Tampico, Tamaulipas, de Fernando en el Calendario de Adviento de Skool!",
      celebrar: (codigo) => celebrarFernando(codigo),
    },
    gaby: {
      marca: "✈️ Experiencia turística", frase: "Para 2 personas, en la ciudad que elijas · Regalo de Gaby (VAS Travel)",
      detalle: "Ciudades: Ciudad de México, Cancún, Mérida, Guadalajara, Puebla, Boca del Río, Bogotá, Medellín, Buenos Aires, Mendoza, Santiago de Chile, Ciudad de Panamá, Madrid, Barcelona, París y Londres. Según la ciudad: autobús turístico, visita guiada o paseo en barco. Tienes 12 meses para disfrutarla, con reserva previa y según disponibilidad.",
      compartir: "✈️ ¡Me ha tocado una experiencia turística para 2 personas, regalo de Gaby (VAS Travel), en el Calendario de Adviento de Skool!",
      celebrar: (codigo) => celebrarGaby(codigo),
    },
    michelle: {
      marca: "📲 Consultoría de redes sociales", frase: "Cómo organizar y planear tus redes sociales en 2027, a cargo de Michelle Cano",
      compartir: "📲 ¡Me ha tocado una consultoría con Michelle Cano para organizar mis redes sociales en 2027 en el Calendario de Adviento de Skool!",
      celebrar: (codigo) => celebrarMichelle(codigo),
    },
  };
  let diaPlata = null;
  let diaFoco = null;
  let focoEncontrado = false;
  let diaMes = null;
  let mesEncontrados = 0;
  let diaRumbo = null;
  let diaCurso = null;
  let cursoGanado = null;
  let cursosEncontrados = { antigravity: 0, ko: 0 };
  let premioFinal = null;
  let vistaPrevia = false; // lo decide el servidor: todas las puertas abiertas para probar
  let mensajeCompartir = "";

  async function llamar(funcion, datos) {
    const respuesta = await fetch(API + funcion, {
      method: "POST",
      headers: { apikey: API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(datos),
      signal: AbortSignal.timeout(15000),
    });
    const cuerpo = await respuesta.json();
    if (!respuesta.ok) throw new Error(cuerpo.message || "error");
    return cuerpo;
  }

  function mostrarSesion() {
    $("entrada").hidden = Boolean(correo);
    calendario.hidden = !correo;
    $("panel").hidden = !correo;
    $("sesion").hidden = !correo;
    $("sesion-correo").textContent = (correo || "") + (vistaPrevia ? " (vista previa)" : "");
  }

  // Con contraseña se puede registrar un correo nuevo; sin ella, solo entrar con uno ya registrado.
  async function entrar(valor, clave) {
    const limpio = valor.trim().toLowerCase();
    const estado = clave === undefined
      ? await llamar("entrar", { p_correo: limpio, p_zona: ZONA_DISPOSITIVO })
      : await llamar("entrar_con_clave", { p_correo: limpio, p_zona: ZONA_DISPOSITIVO, p_clave: clave });
    correo = limpio;
    desfase = Date.parse(estado.ahora) - Date.now();
    formato = crearFormato(estado.zona);
    abiertas = new Set(estado.abiertas);
    diaDorado = estado.dia_dorado;
    doradoEncontrado = estado.dorado_encontrado;
    diaCupon = estado.dia_cupon_recibido;
    diaExtra = estado.dia_extra;
    claveExtra = estado.clave_extra;
    diaPlata = estado.dia_plata;
    diaFoco = estado.dia_foco;
    focoEncontrado = estado.foco_encontrado;
    diaCurso = estado.dia_curso;
    diaMes = estado.dia_mes;
    diaRumbo = estado.dia_rumbo;
    mesEncontrados = estado.mes_encontrados;
    cursoGanado = estado.curso_ganado;
    cursosEncontrados = { antigravity: estado.antigravity_encontrados, ko: estado.ko_encontrados };
    premioFinal = estado.premio_final;
    vistaPrevia = Boolean(estado.vista_previa);
    memoria.guardar(correo);
    mostrarSesion();
    pintar();
    actualizar();
  }

  function salir() {
    memoria.borrar();
    correo = null;
    abiertas = new Set();
    diaDorado = null;
    doradoEncontrado = false;
    diaCupon = null;
    diaExtra = null;
    claveExtra = null;
    diaPlata = null;
    diaFoco = null;
    focoEncontrado = false;
    diaCurso = null;
    cursoGanado = null;
    cursosEncontrados = { antigravity: 0, ko: 0 };
    diaMes = null;
    mesEncontrados = 0;
    diaRumbo = null;
    premioFinal = null;
    vistaPrevia = false;
    formato = crearFormato(ZONA_DISPOSITIVO);
    $("correo").value = "";
    mostrarSesion();
  }

  const puertas = [];
  for (let dia = 1; dia <= DIAS; dia++) {
    const li = document.createElement("li");
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "puerta";
    boton.innerHTML = `<span class="numero">${dia}</span><span class="marca" aria-hidden="true"></span>`;
    boton.addEventListener("click", () => abrir(dia, boton));
    li.append(boton);
    calendario.append(li);
    puertas.push(boton);
  }

  // Días seguidos hasta hoy. Si la de hoy aún no está abierta, la racha sigue viva.
  function racha() {
    const { fecha } = ahora();
    let dia = DIAS;
    while (dia > 0 && fechaDe(dia) > fecha) dia--;
    if (fecha === fechaDe(dia) && !abiertas.has(dia)) dia--;
    let seguidos = 0;
    while (abiertas.has(dia - seguidos)) seguidos++;
    return seguidos;
  }
  const enDias = (n) => (n === 1 ? "1 día" : `${n} días seguidos`);

  function pintarPanel() {
    const { fecha } = ahora();
    const seguidos = racha();
    const pendienteHoy = puertas.some((_, i) => fecha === fechaDe(i + 1) && !abiertas.has(i + 1));
    $("racha-titulo").textContent = seguidos ? `🔥 ${enDias(seguidos)}` : "🔥 Tu racha";
    $("racha-texto").textContent = pendienteHoy
      ? (seguidos ? "Abre la puerta de hoy para no perderla" : "Abre la puerta de hoy para empezarla")
      : (seguidos ? "¡Sigue así!" : "Vuelve para empezar una");

    let perdidas = 0;
    for (let dia = 1; dia <= DIAS; dia++) if (caducada(dia) && !abiertas.has(dia)) perdidas++;
    $("progreso").value = abiertas.size;
    $("progreso-titulo").textContent = `🎁 ${abiertas.size} de ${DIAS} puertas`;
    $("progreso-texto").textContent = premioFinal ? "¡Premio final conseguido!"
      : perdidas ? "El premio final pedía las 24, pero quedan sorpresas"
      : "Ábrelas todas y gana el premio final";
    $("ver-premio").hidden = !premioFinal;

    // Solo dice si ha salido, nunca quién lo tiene ni cuándo sale.
    $("letrero-oro").classList.toggle("salido", doradoEncontrado);
    $("letrero-oro").textContent = doradoEncontrado
      ? "🏆 El billete dorado de 100 € YA ha salido"
      : "🎫 El billete dorado de 100 € todavía NO ha salido 👀";
  }

  function pintar() {
    const hoy = ahora().fecha;
    puertas.forEach((boton, i) => {
      const dia = i + 1;
      const libre = disponible(dia);
      const abierta = libre && abiertas.has(dia);
      const esHoy = hoy === fechaDe(dia);
      const perdida = caducada(dia) && !abierta;

      boton.classList.toggle("bloqueada", !libre);
      boton.classList.toggle("disponible", libre && !abierta && !perdida);
      boton.classList.toggle("perdida", perdida);
      boton.classList.toggle("abierta", abierta);
      boton.classList.toggle("hoy", esHoy);
      boton.classList.toggle("dorada", dia === diaDorado);
      boton.classList.toggle("con-cupon", dia === diaCupon);
      boton.classList.toggle("con-hack", dia === DIAS && abierta && Boolean(premioFinal));
      boton.classList.toggle("con-silvia", dia === diaExtra && claveExtra === "silvia");
      boton.classList.toggle("con-ixaso", dia === diaExtra && claveExtra === "ixaso");
      boton.classList.toggle("con-hector", dia === diaExtra && claveExtra === "hector");
      boton.classList.toggle("con-pablo", dia === diaExtra && claveExtra === "pablo");
      boton.classList.toggle("con-jennifer", dia === diaExtra && claveExtra === "jennifer");
      for (const clave of ["miguel", "henry", "fernando", "gaby", "michelle"]) boton.classList.toggle(`con-${clave}`, dia === diaExtra && claveExtra === clave);
      boton.classList.toggle("plateada", dia === diaPlata);
      boton.classList.toggle("estelar", dia === diaFoco);
      boton.classList.toggle("con-regalo", dia === diaMes);
      boton.classList.toggle("con-rumbo", dia === diaRumbo);
      boton.classList.toggle("con-ko", dia === diaCurso && cursoGanado === "ko");
      boton.classList.toggle("con-anti", dia === diaCurso && cursoGanado === "antigravity");

      const situacion = !libre ? "bloqueado"
        : abierta ? "abierto"
        : perdida ? "cerrado, ya pasó su día"
        : "listo para abrir";
      boton.setAttribute("aria-label", `Día ${dia}${esHoy ? ", hoy" : ""}: ${situacion}`);
    });
    pintarPanel();
  }

  let temporizadorAviso;
  function avisar(mensaje) {
    const aviso = $("aviso");
    aviso.textContent = mensaje;
    aviso.classList.add("visible");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => aviso.classList.remove("visible"), 2600);
  }

  function crear(etiqueta, propiedades) {
    return Object.assign(document.createElement(etiqueta), propiedades);
  }

  function rechazar(boton, mensaje) {
    boton.classList.remove("temblor");
    void boton.offsetWidth; // reinicia la animación
    boton.classList.add("temblor");
    avisar(mensaje);
  }

  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

  function confeti(boton, dorado) {
    const caja = boton.getBoundingClientRect();
    const colores = dorado
      ? ["#fff3c4", "#f3d581", "#dfb04f", "#b8862f"]
      : ["#ffffff", "#ffffff", "#f6d9a6", "#1f4a3a", "#faf3e8"];
    for (let i = 0; i < (dorado ? 150 : 70); i++) {
      const trozo = crear("span", { className: "confeti" });
      const lado = 4 + Math.random() * 7;
      trozo.style.cssText = `left:${caja.left + caja.width / 2}px;top:${caja.top + caja.height / 2}px;` +
        `width:${lado}px;height:${lado}px;background:${colores[i % colores.length]};` +
        `border-radius:${i % 3 ? "50%" : "1px"}`;
      document.body.append(trozo);
      const angulo = Math.random() * Math.PI * 2;
      const fuerza = 50 + Math.random() * (dorado ? 280 : 170);
      const x = Math.cos(angulo) * fuerza;
      const y = Math.sin(angulo) * fuerza - 60;
      trozo.animate([
        { transform: "translate(0, 0) rotate(0)", opacity: 1 },
        { transform: `translate(${x}px, ${y}px) rotate(200deg)`, opacity: 1, offset: .55 },
        { transform: `translate(${x * 1.15}px, ${y + 160}px) rotate(420deg)`, opacity: 0 },
      ], { duration: 1100 + Math.random() * 600, easing: "cubic-bezier(.15,.7,.4,1)", fill: "forwards" })
        .finished.then(() => trozo.remove());
    }
  }

  // La hoja de la puerta gira sobre su bisagra y deja ver la luz de dentro.
  async function animarApertura(boton, dia, dorado) {
    if (sinMovimiento) return;
    const hueco = crear("span", { className: "hueco" });
    const hoja = crear("span", { className: "hoja", textContent: dia });
    hueco.setAttribute("aria-hidden", "true");
    hoja.setAttribute("aria-hidden", "true");
    boton.append(hueco, hoja);
    boton.classList.add("abriendose");
    await esperar(250);
    confeti(boton, dorado);
    await esperar(850);
    hueco.remove();
    hoja.remove();
    boton.classList.remove("abriendose");
  }

  let abriendo = false;
  async function abrir(dia, boton) {
    if (!disponible(dia)) {
      return rechazar(boton, `Paciencia: esta puerta se abre el ${dia} de diciembre`);
    }
    if (caducada(dia) && !abiertas.has(dia)) {
      return rechazar(boton, dia <= MARGEN
        ? `Las puertas del 1 al ${MARGEN} solo se podían abrir hasta el ${MARGEN} de diciembre`
        : `Esta puerta solo se podía abrir el ${dia} de diciembre`);
    }
    if (abriendo) return;
    sonidoDorado.preparar(); // el audio solo se puede activar durante el clic
    abriendo = true;
    boton.setAttribute("aria-busy", "true");
    try {
      // El servidor vuelve a comprobar la fecha antes de entregar la sorpresa.
      const datos = await llamar("abrir", { p_correo: correo, p_dia: dia });
      const esNueva = !abiertas.has(dia);
      if (esNueva) await animarApertura(boton, dia, Boolean(datos.codigo_dorado));
      abiertas.add(dia);
      if (datos.codigo_dorado) diaDorado = dia;
      if (datos.cupon) diaCupon = dia;
      if (datos.extra) {
        diaExtra = dia;
        claveExtra = datos.extra.clave;
      }
      if (datos.codigo_plata) diaPlata = dia;
      if (datos.codigo_foco) diaFoco = dia;
      focoEncontrado = datos.foco_encontrado;
      if (datos.codigo_curso) {
        diaCurso = dia;
        cursoGanado = datos.curso;
      }
      cursosEncontrados = { antigravity: datos.antigravity_encontrados, ko: datos.ko_encontrados };
      if (datos.codigo_mes) diaMes = dia;
      if (datos.codigo_rumbo) diaRumbo = dia;
      mesEncontrados = datos.mes_encontrados;
      doradoEncontrado = datos.dorado_encontrado;
      premioFinal = datos.premio_final;
      pintar();
      // Antes de un premio nuevo, unos segundos para preparar el móvil y grabar la reacción.
      const hayPremio = datos.codigo_dorado || datos.codigo_foco || datos.codigo_curso || datos.codigo_mes
        || datos.codigo_rumbo || datos.codigo_plata || datos.extra || datos.premio_final;
      if (esNueva && hayPremio) await prepararMovil();
      // La primera vez la celebración se ve entera; al repetirla se puede saltar.
      if (datos.codigo_dorado) {
        await celebrarBilleteDorado(datos.codigo_dorado, { saltable: !esNueva });
      } else if (datos.codigo_foco) {
        await celebrarFoco(datos.codigo_foco, { saltable: !esNueva });
      } else if (datos.codigo_curso) {
        await celebrarCurso(datos.curso, datos.codigo_curso, { saltable: !esNueva });
      } else if (datos.codigo_mes) {
        await celebrarRegalo(datos.codigo_mes, { saltable: !esNueva });
      } else if (datos.codigo_rumbo) {
        await celebrarRumbo(datos.codigo_rumbo, { saltable: !esNueva });
      } else if (datos.extra && EXTRAS[datos.extra.clave]) {
        await EXTRAS[datos.extra.clave].celebrar(datos.extra.codigo, !esNueva);
      } else if (datos.codigo_plata) {
        await celebrarBilletePlata(datos.codigo_plata, { saltable: !esNueva });
      }
      if (esNueva && datos.cupon?.codigo) {
        // Puede llegar junto a otro premio. Al volver a abrir la puerta no se repite.
        await celebrarCupon(datos.cupon.codigo, () => textoCaducidad(datos.cupon.caduca));
      }
      // Las sorpresas de música tienen su propia animación la primera vez.
      if (esNueva && datos.enlace_etiqueta === "Escuchar la canción") await celebrarMusica(datos.titulo);
      // El servidor solo envía este premio a quien tiene las 24 puertas abiertas.
      if (esNueva && datos.premio_final) await celebrarHackathon(codigoHackathon(datos.premio_final));
      mostrarSorpresa(dia, datos);
    } catch (error) {
      if (error.message === "dia_bloqueado") avisar("Esta puerta todavía no se puede abrir");
      else if (error.message === "dia_caducado") avisar("Esta puerta ya se ha cerrado");
      else if (error.message === "sin_miembro") salir();
      else avisar("No se ha podido abrir. Revisa tu conexión y prueba otra vez");
    } finally {
      abriendo = false;
      boton.removeAttribute("aria-busy");
    }
  }

  // Tiempo que le queda al cupón, según el reloj del servidor.
  function textoCaducidad(caduca) {
    const resta = Math.floor((Date.parse(caduca) - (Date.now() + desfase)) / 1000);
    if (resta <= 0) return "Este cupón ha caducado";
    const reloj = [resta / 3600, (resta % 3600) / 60, resta % 60]
      .map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");
    return `Caduca en ${reloj}`;
  }

  let relojCupon;
  function mostrarCupon(cupon) {
    clearInterval(relojCupon);
    $("boleto-cupon").hidden = !cupon;
    if (!cupon) return;
    const pintarCupon = () => {
      const texto = textoCaducidad(cupon.caduca);
      const vigente = Boolean(cupon.codigo) && texto !== "Este cupón ha caducado";
      $("boleto-cupon-codigo").textContent = vigente ? cupon.codigo : "";
      $("boleto-cupon-cuenta").textContent = vigente ? texto : "Este cupón ha caducado";
    };
    pintarCupon();
    relojCupon = setInterval(pintarCupon, 1000);
  }

  function mostrarSorpresa(dia, datos) {
    $("ventana-dia").textContent = `${dia} de diciembre`;
    $("ventana-titulo").textContent = datos.titulo;

    $("boleto").hidden = !datos.codigo_dorado;
    $("boleto-codigo").textContent = datos.codigo_dorado || "";
    mostrarCupon(datos.cupon);
    $("boleto-extra").hidden = !datos.extra;
    $("boleto-extra-codigo").textContent = datos.extra?.codigo || "";
    $("boleto-extra-marca").textContent = EXTRAS[datos.extra?.clave]?.marca || "";
    $("boleto-extra-frase").textContent = EXTRAS[datos.extra?.clave]?.frase || "";
    $("boleto-extra-detalle").textContent = EXTRAS[datos.extra?.clave]?.detalle || "";
    $("boleto-plata").hidden = !datos.codigo_plata;
    $("boleto-plata-codigo").textContent = datos.codigo_plata || "";
    $("boleto-foco").hidden = !datos.codigo_foco;
    $("boleto-foco-codigo").textContent = datos.codigo_foco || "";
    $("boleto-rumbo").hidden = !datos.codigo_rumbo;
    $("boleto-rumbo-codigo").textContent = datos.codigo_rumbo || "";
    $("boleto-mes").hidden = !datos.codigo_mes;
    $("boleto-mes-codigo").textContent = datos.codigo_mes || "";
    $("boleto-curso").hidden = !datos.codigo_curso;
    $("boleto-curso").className = `boleto curso-${datos.curso}`;
    $("boleto-curso-nombre").textContent = nombreCurso(datos.curso);
    $("boleto-curso-codigo").textContent = datos.codigo_curso || "";

    const caja = $("ventana-contenido");
    caja.replaceChildren();
    if (datos.imagen) caja.append(crear("img", { src: datos.imagen, alt: datos.titulo }));
    if (datos.video) caja.append(crear("video", { src: datos.video, controls: true, playsInline: true }));
    if (datos.texto) {
      // Los textos largos, como los cuentos, se muestran en formato de lectura.
      const className = datos.texto.length > 350 ? "lectura" : "";
      caja.append(crear("p", { textContent: datos.texto, className }));
    }
    if (datos.enlace_url) {
      caja.append(crear("a", {
        href: datos.enlace_url,
        textContent: datos.enlace_etiqueta || "Abrir",
        target: "_blank",
        rel: "noopener",
      }));
    }
    mostrarPremio(premioFinal);

    // El mensaje nunca incluye el código del billete.
    const seguidos = racha();
    mensajeCompartir = (datos.codigo_dorado
      ? "🌟 ¡He encontrado el BILLETE DORADO de 100 € en el Calendario de Adviento de Skool!"
      : datos.codigo_foco
      ? "🎬 ¡Me ha tocado EL FOCO en el Calendario de Adviento de Skool! ¡Voy a tener una mención en un vídeo de YouTube!"
      : datos.codigo_curso
      ? `🎓 ¡He ganado gratis el curso ${nombreCurso(datos.curso)} en el Calendario de Adviento de Skool!`
      : datos.codigo_mes
      ? "🎁 ¡Me ha tocado un mes gratis de Skool para regalar a un amigo o familiar en el Calendario de Adviento!"
      : datos.codigo_plata
      ? "❄️ ¡Me ha tocado un BILLETE PLATEADO en el Calendario de Adviento de Skool! Tengo una llamada con Pau."
      : datos.extra && EXTRAS[datos.extra.clave]
      ? EXTRAS[datos.extra.clave].compartir
      : datos.codigo_rumbo
      ? "🧭 ¡Me ha tocado una suscripción a Rumbo en el Calendario de Adviento de Skool!"
      : `🎁 Puerta ${dia} del Calendario de Adviento de Skool: me ha tocado «${datos.titulo}». ¿Y a ti?`)
      + (seguidos > 1 ? `\n🔥 Llevo ${enDias(seguidos)}.` : "");
    prepararCompartir(true);
    ventana.showModal();
  }

  const codigoHackathon = (premio) => premio.codigo_hackathon || (vistaPrevia ? "HACK-DEMO-NO-VALIDO" : "");

  function mostrarPremio(premio) {
    const caja = $("premio");
    caja.hidden = !premio;
    caja.replaceChildren();
    if (!premio) return;
    caja.append(crear("p", { className: "premio-marca", textContent: "🏆 Premio final" }));
    caja.append(crear("h3", { textContent: premio.titulo }));
    if (codigoHackathon(premio)) {
      caja.append(crear("p", { className: "premio-codigo", textContent: codigoHackathon(premio) }));
    }
    if (premio.texto) caja.append(crear("p", { textContent: premio.texto }));
    if (premio.enlace_url) {
      caja.append(crear("a", {
        href: premio.enlace_url, textContent: premio.enlace_etiqueta || "Abrir",
        target: "_blank", rel: "noopener",
      }));
    }
  }

  function prepararCompartir(visible) {
    $("compartir").hidden = !visible;
    $("compartir-estado").textContent = "";
  }

  $("compartir").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(mensajeCompartir);
      $("compartir-estado").textContent = "¡Copiado! Ahora pégalo en la comunidad";
    } catch {
      $("compartir-estado").textContent = `Copia este mensaje: ${mensajeCompartir}`;
    }
  });

  $("ver-premio").addEventListener("click", () => {
    $("ventana-dia").textContent = "24 de 24 puertas";
    $("ventana-titulo").textContent = "¡Lo has conseguido!";
    $("boleto").hidden = true;
    mostrarCupon(null);
    $("boleto-extra").hidden = true;
    $("boleto-plata").hidden = true;
    $("boleto-foco").hidden = true;
    $("boleto-curso").hidden = true;
    $("boleto-mes").hidden = true;
    $("boleto-rumbo").hidden = true;
    $("ventana-contenido").replaceChildren();
    mostrarPremio(premioFinal);
    prepararCompartir(false);
    ventana.showModal();
  });

  $("entrada").addEventListener("submit", async (e) => {
    e.preventDefault();
    const campo = $("correo");
    if (!campo.value.trim() || !campo.checkValidity()) return avisar("Escribe un correo válido");
    const enviar = e.target.querySelector("button");
    enviar.disabled = true;
    try {
      await entrar(campo.value, $("clave").value);
      $("clave").value = "";
    } catch (error) {
      if (error.message === "contrasena_incorrecta") {
        $("clave").focus();
        avisar($("clave").value.trim()
          ? "La contraseña no es correcta. La tienes en Skool"
          : "Es tu primera vez: escribe la contraseña que está en Skool");
        return;
      }
      avisar(error.message === "correo_invalido"
        ? "Escribe un correo válido"
        : "No se ha podido entrar. Revisa tu conexión y prueba otra vez");
    } finally {
      enviar.disabled = false;
    }
  });
  $("salir").addEventListener("click", salir);

  // Al volver a la pestaña, trae lo que se haya abierto en otro dispositivo.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && correo && !vistaPrevia) entrar(correo).catch(() => {});
  });

  const recordado = memoria.leer();
  if (recordado) {
    entrar(recordado).catch(() => {
      mostrarSesion();
      $("correo").value = recordado;
      avisar("No se ha podido cargar tu calendario");
    });
  } else {
    mostrarSesion();
  }

  $("cerrar").addEventListener("click", () => ventana.close());
  ventana.addEventListener("click", (e) => { if (e.target === ventana) ventana.close(); });
  ventana.addEventListener("close", () => $("ventana-contenido").replaceChildren());

  // Cuenta atrás hasta la siguiente puerta; al cambiar de día se repinta sola.
  let fechaPintada;
  function actualizar() {
    const { fecha, segundosDelDia } = ahora();
    const cambioDeDia = fecha !== fechaPintada;
    if (cambioDeDia) {
      fechaPintada = fecha;
      pintar();
    }

    const resta = 86400 - segundosDelDia;
    const reloj = [resta / 3600, (resta % 3600) / 60, resta % 60]
      .map((n) => String(Math.floor(n)).padStart(2, "0"))
      .join(":");

    // El aviso de arriba cambia cuando termina el margen.
    if (cambioDeDia) $("aviso-regla").innerHTML = enMargen()
      ? `<strong>📅 Hasta el ${MARGEN} de diciembre puedes ponerte al día</strong> y abrir las puertas atrasadas.<br>
         <strong>Desde el día ${MARGEN + 1}, cada puerta solo se abre en su día:</strong> si no entras, la pierdes.`
      : `<strong>⚠️ Cada puerta solo se puede abrir en su día.</strong><br>Si no entras, la pierdes.`;

    let mensaje;
    if (fecha < fechaDe(1)) mensaje = "El calendario empieza el 1 de diciembre";
    else if (fecha < fechaDe(MARGEN)) mensaje = `La próxima puerta se abre en ${reloj}`;
    else if (fecha === fechaDe(MARGEN)) mensaje = `Último día para ponerte al día: quedan ${reloj}`;
    else if (fecha <= fechaDe(DIAS)) mensaje = `La puerta de hoy se cierra en ${reloj}`;
    else mensaje = "¡Feliz Navidad!";
    $("estado").textContent = mensaje;
  }
  actualizar();
  setInterval(actualizar, 1000);

  // Nieve suave de fondo (se desactiva si el sistema pide reducir el movimiento).
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const lienzo = $("nieve");
    const ctx = lienzo.getContext("2d");
    let copos = [];

    function ajustar() {
      const escala = devicePixelRatio || 1;
      lienzo.width = innerWidth * escala;
      lienzo.height = innerHeight * escala;
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
      copos = Array.from({ length: Math.min(90, Math.round(innerWidth / 14)) }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        r: Math.random() * 1.8 + 0.6,
        v: Math.random() * 0.4 + 0.15,
        fase: Math.random() * Math.PI * 2,
      }));
    }

    function nevar(t) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      for (const c of copos) {
        c.y = c.y > innerHeight + 4 ? -4 : c.y + c.v;
        ctx.beginPath();
        ctx.arc(c.x + Math.sin(t / 2000 + c.fase) * 8, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(nevar);
    }

    addEventListener("resize", ajustar);
    ajustar();
    requestAnimationFrame(nevar);
  }
})();

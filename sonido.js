// Banda sonora del billete dorado, generada con Web Audio (sin archivos de audio).
// Los tiempos coinciden con la animación de billete.js y estilos.css.
(() => {
  let ctx = null;

  // Una nota con ataque y caída suaves. Puede deslizar el tono de f a f2.
  function nota(a, salida, t, f, dur, vol, tipo = "sine", f2 = f, ataque = 0.01) {
    const osc = a.createOscillator();
    const gan = a.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(f, t);
    if (f2 !== f) osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
    gan.gain.setValueAtTime(0.0001, t);
    gan.gain.exponentialRampToValueAtTime(vol, t + ataque);
    gan.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gan).connect(salida);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  // Ruido filtrado: sirve para redobles, golpes y platillos.
  function ruido(a, salida, t, dur, vol, tipo, f, f2 = f, ataque = 0.01) {
    const muestras = Math.ceil(a.sampleRate * dur);
    const buffer = a.createBuffer(1, muestras, a.sampleRate);
    const datos = buffer.getChannelData(0);
    for (let i = 0; i < muestras; i++) datos[i] = Math.random() * 2 - 1;
    const fuente = a.createBufferSource();
    const filtro = a.createBiquadFilter();
    const gan = a.createGain();
    fuente.buffer = buffer;
    filtro.type = tipo;
    filtro.frequency.setValueAtTime(f, t);
    if (f2 !== f) filtro.frequency.exponentialRampToValueAtTime(f2, t + dur);
    gan.gain.setValueAtTime(0.0001, t);
    gan.gain.exponentialRampToValueAtTime(vol, t + ataque);
    gan.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    fuente.connect(filtro).connect(gan).connect(salida);
    fuente.start(t);
  }

  const latido = (a, s, t, v) => {
    nota(a, s, t, 95, 0.22, v, "sine", 45);
    nota(a, s, t + 0.24, 80, 0.2, v * 0.7, "sine", 40);
  };
  const campana = (a, s, t, f, v = 0.12) => {
    nota(a, s, t, f, 1.4, v);
    nota(a, s, t, f * 2.76, 0.5, v * 0.3);
  };
  const metales = (a, s, t, notas, dur, v = 0.07) => notas.forEach((f) => {
    nota(a, s, t, f, dur, v, "sawtooth", f, 0.04);
    nota(a, s, t, f * 1.004, dur, v, "triangle", f * 1.004, 0.04);
  });
  const golpe = (a, s, t, v = 0.5) => {
    nota(a, s, t, 130, 0.8, v, "sine", 35);
    ruido(a, s, t, 0.5, v * 0.5, "lowpass", 900, 90);
  };

  const [DO, MI, SOL, DO5, MI5, SOL5, DO6] = [261.6, 329.6, 392, 523.3, 659.3, 784, 1046.5];

  function partitura(a, s, t0, letras) {
    const en = (seg) => t0 + seg;

    // 0–11 s: latidos cada vez más rápidos y un zumbido que sube
    for (let t = 0.5, pausa = 1.5; t < 10.5; t += pausa, pausa = Math.max(0.42, pausa * 0.88)) {
      latido(a, s, en(t), 0.25 + t * 0.03);
    }
    nota(a, s, en(1), 70, 9.9, 0.07, "sawtooth", 280, 8);
    [0.6, 3.7, 7].forEach((t, i) => campana(a, s, en(t), [DO5, MI5, SOL5][i], 0.09));
    ruido(a, s, en(7.5), 3.45, 0.3, "bandpass", 250, 7000, 3.3); // subida final

    // 11 s: explosión y fanfarria mientras entra el billete
    golpe(a, s, en(11), 0.65);
    ruido(a, s, en(11), 2.6, 0.22, "highpass", 4500);
    [[11.15, [DO, MI, SOL], 0.28], [11.5, [DO, MI, SOL], 0.28], [11.85, [DO, MI, SOL], 0.28], [12.2, [MI, SOL, DO5], 0.7], [13, [SOL, DO5, MI5], 2]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur));
    for (let i = 0; i < 22; i++) campana(a, s, en(11.3 + i * 0.13), [DO6, MI5 * 2, SOL5 * 2][i % 3], 0.03);

    // «BILLETE» y «DORADO»
    golpe(a, s, en(15.05));
    metales(a, s, en(15.05), [DO, SOL, DO5], 0.8);
    golpe(a, s, en(16.05));
    metales(a, s, en(16.05), [MI, DO5, MI5], 1.2);
    // «¡Y es tuyo!»
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(17.5 + i * 0.14), f));

    // Tin, tin, tin: campanillas durante todo el suspense y toda la celebración
    destellos(a, s, en(1.5), en(10.8), 0.5, 0.022);
    destellos(a, s, en(11.2), en(18.5), 0.16, 0.035);

    // Contador de 0 a 100 €: un "tin" por cada salto, cada vez más agudo
    for (let k = 1; k <= 20; k++) campana(a, s, en(18.7 + k * 0.105), 880 * 2 ** (k / 13), 0.1);
    // ¡100 €!
    golpe(a, s, en(20.95), 0.75);
    metales(a, s, en(20.95), [SOL, DO5, MI5, SOL5], 1.3, 0.065);
    for (let i = 0; i < 18; i++) campana(a, s, en(21 + i * 0.06), i % 2 ? 2637 : 1976, 0.07);

    // Un tintineo por cada letra del código, cada vez más agudo
    for (let i = 0; i < letras; i++) campana(a, s, en(21.6 + i * 0.22), 700 * 2 ** (i / 12), 0.11);
    ruido(a, s, en(22.9), 1.9, 0.2, "bandpass", 400, 6000, 1.8);
    destellos(a, s, en(21.4), en(30.5), 0.13, 0.035);

    // 24,8 s: ¡Enhorabuena!
    golpe(a, s, en(24.8), 0.65);
    ruido(a, s, en(24.8), 2.8, 0.22, "highpass", 4000);
    [[24.8, [DO5, MI5, SOL5], 0.25], [25.1, [DO5, MI5, SOL5], 0.25], [25.4, [DO, SOL, DO5, MI5, SOL5, DO6], 2.6]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));

    // Lluvia de monedas: muchas monedas que tintinean al caer, y traca final
    for (let t = 25.6; t < 30.3; t += 0.07 + Math.random() * 0.09) {
      const f = [2349, 2637, 3136, 3520][Math.floor(Math.random() * 4)];
      nota(a, s, en(t), f, 0.18, 0.05, "square");
      nota(a, s, en(t), f * 1.5, 0.3, 0.035, "sine");
    }
    aplausos(a, s, en(25), 5.5, 0.16);
    golpe(a, s, en(28.6), 0.75);
    metales(a, s, en(28.6), [DO, SOL, DO5, MI5, SOL5, DO6], 2.4, 0.055);
    [DO6, MI5 * 2, SOL5 * 2, DO6 * 2].forEach((f, i) => campana(a, s, en(28.7 + i * 0.1), f, 0.13));
  }

  // Campanillas sueltas al azar entre "desde" y "hasta" (el "tin, tin, tin").
  function destellos(a, s, desde, hasta, cada, vol) {
    const escala = [1568, 1760, 2093, 2349, 2637, 3136, 3520];
    for (let t = desde; t < hasta; t += cada * (0.6 + Math.random() * 0.8)) {
      campana(a, s, t, escala[Math.floor(Math.random() * escala.length)], vol);
    }
  }

  // Final más largo para las animaciones cortas: más campanillas, traca y aplausos.
  function finalLargo(a, s, t0) {
    const en = (seg) => t0 + seg;
    destellos(a, s, en(10.6), en(14.2), 0.15, 0.03);
    aplausos(a, s, en(11.5), 3.2, 0.13);
    golpe(a, s, en(11.8), 0.5);
    golpe(a, s, en(13.3), 0.65);
    metales(a, s, en(13.3), [DO, SOL, DO5, MI5, SOL5, DO6], 2.2, 0.05);
  }

  // Billete plateado: cristalino y etéreo, distinto del dorado.
  function partituraPlata(a, s, t0, letras) {
    const en = (seg) => t0 + seg;
    const escala = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];

    // 0–6,6 s: viento, un acorde de fondo y campanillas cada vez más rápidas
    ruido(a, s, en(0.1), 6.4, 0.16, "bandpass", 300, 1800, 3);
    [130.8, 196, 261.6].forEach((f) => nota(a, s, en(0.3), f, 6.2, 0.06, "triangle", f, 2.5));
    for (let t = 0.6, i = 0, pausa = 0.55; t < 6.1; t += pausa, i++, pausa = Math.max(0.08, pausa * 0.9)) {
      campana(a, s, en(t), escala[i % escala.length] * (i % 3 ? 1 : 2), 0.045);
    }
    ruido(a, s, en(4.8), 1.8, 0.28, "highpass", 600, 9000, 1.7);

    // 6,6 s: el cristal se abre
    golpe(a, s, en(6.6), 0.45);
    ruido(a, s, en(6.6), 2.2, 0.24, "highpass", 6000);
    escala.forEach((f, i) => campana(a, s, en(6.65 + i * 0.07), f * 2, 0.06));
    [261.6, 329.6, 392, 493.9].forEach((f) => nota(a, s, en(6.8), f, 4.5, 0.07, "triangle", f, 0.4));

    // Título y premio
    [659.3, 784, 987.8, 1318.5].forEach((f, i) => campana(a, s, en(8.8 + i * 0.16), f, 0.14));
    [784, 987.8, 1174.7].forEach((f, i) => campana(a, s, en(10.6 + i * 0.2), f, 0.12));

    // 12,4 s: el código se descifra
    for (let i = 0; i < letras * 4; i++) nota(a, s, en(12.4 + i * 0.06), 1200 + ((i * 397) % 1400), 0.045, 0.035, "square");
    for (let i = 0; i < letras; i++) campana(a, s, en(12.63 + i * 0.24), escala[i % escala.length], 0.05);

    // 13,9 s: sello con la duración de la llamada
    golpe(a, s, en(13.9), 0.55);
    campana(a, s, en(13.95), 1568, 0.14);

    // 15,5 s: melodía final
    [[15.5, 523.3], [15.72, 659.3], [15.94, 784], [16.16, 1046.5], [16.55, 987.8], [16.8, 1046.5]]
      .forEach(([t, f]) => campana(a, s, en(t), f, 0.16));
    metales(a, s, en(16.8), [261.6, 329.6, 392, 523.3], 2.4, 0.04);

    // Tin, tin, tin plateado desde que se abre el billete hasta el final
    destellos(a, s, en(6.9), en(21.8), 0.15, 0.03);
    // El teléfono suena: «ring, ring»
    [15.5, 16.4, 17.3].forEach((t) => {
      for (let k = 0; k < 8; k++) nota(a, s, en(t + k * 0.05), k % 2 ? 1320 : 1660, 0.05, 0.07, "square");
    });
    // Traca final
    golpe(a, s, en(18.8), 0.55);
    golpe(a, s, en(20.6), 0.7);
    aplausos(a, s, en(18.6), 3.4, 0.15);
    metales(a, s, en(20.6), [DO, SOL, DO5, MI5, SOL5, DO6], 1.6, 0.05);
    [1568, 2093, 2637, 3136].forEach((f, i) => campana(a, s, en(20.7 + i * 0.1), f, 0.12));
  }

  // "El Foco": plató de televisión, redoble, cuenta atrás, claqueta y público.
  function aplausos(a, s, desde, dur, vol) {
    const total = Math.round(dur * 55);
    for (let i = 0; i < total; i++) {
      const avance = i / total;
      const envolvente = Math.min(1, avance * 8) * Math.min(1, (1 - avance) * 3);
      ruido(a, s, desde + avance * dur + Math.random() * 0.04, 0.035 + Math.random() * 0.03,
        Math.max(0.001, vol * envolvente * (0.45 + Math.random())), "bandpass", 900 + Math.random() * 1900, undefined, 0.002);
    }
  }

  function partituraFoco(a, s, t0) {
    const en = (seg) => t0 + seg;

    // Se encienden los focos
    [0.4, 3.4, 4.6].forEach((t) => {
      golpe(a, s, en(t), 0.35);
      nota(a, s, en(t), 1800, 0.07, 0.12, "square", 600);
    });

    // Redoble que va creciendo
    for (let t = 1, pausa = 0.11; t < 10.4; t += pausa, pausa = Math.max(0.045, pausa * 0.992)) {
      ruido(a, s, en(t), 0.06, 0.03 + ((t - 1) / 9.4) * 0.17, "bandpass", 1700, undefined, 0.003);
    }

    // Cuenta atrás: 3, 2, 1
    [7.4, 8.5, 9.6].forEach((t, i) => {
      nota(a, s, en(t), 660 + i * 110, 0.32, 0.2, "square");
      golpe(a, s, en(t), 0.3);
    });

    // Claqueta y estreno
    ruido(a, s, en(11.5), 0.09, 0.7, "highpass", 1800, undefined, 0.002);
    golpe(a, s, en(12), 0.7);
    ruido(a, s, en(12), 2.4, 0.2, "highpass", 4500);
    aplausos(a, s, en(12.1), 6.5, 0.17);
    [[12.1, [DO, MI, SOL], 0.18], [12.34, [DO, MI, SOL], 0.18], [12.58, [MI, SOL, DO5], 0.18], [12.84, [SOL, DO5, MI5], 1.4]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur));

    golpe(a, s, en(14.3), 0.6); // «¡Vas a salir en mi canal!»
    metales(a, s, en(14.3), [DO, SOL, DO5, MI5], 1.3, 0.055);
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(16.4 + i * 0.13), f));
    [SOL5, DO6, MI5 * 2].forEach((f, i) => campana(a, s, en(18 + i * 0.18), f));
    campana(a, s, en(19.8), 1318.5, 0.2); // aviso de notificación
    campana(a, s, en(19.98), 1760, 0.2);

    // Ovación final
    golpe(a, s, en(21.7), 0.65);
    aplausos(a, s, en(21.6), 5, 0.2);
    [[21.7, [DO5, MI5, SOL5], 0.22], [21.98, [DO5, MI5, SOL5], 0.22], [22.26, [DO, SOL, DO5, MI5, SOL5, DO6], 2.6]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.05));
  }

  // Curso "Diseño K.O.": campana de ring, público, tres golpes y el K.O.
  function partituraKo(a, s, t0) {
    const en = (seg) => t0 + seg;
    const ring = (t, veces) => {
      for (let i = 0; i < veces; i++) {
        [1180, 1770, 2960].forEach((f, j) => nota(a, s, en(t + i * 0.28), f, 0.9, 0.16 / (j + 1), "triangle"));
      }
    };
    ring(0.3, 3);
    aplausos(a, s, en(0.8), 6.4, 0.05);
    for (let t = 1, pausa = 0.75; t < 7.2; t += pausa, pausa = Math.max(0.3, pausa * 0.9)) latido(a, s, en(t), 0.3);
    ring(6.9, 2);
    [7.6, 8.8, 10].forEach((t, i) => {
      ruido(a, s, en(t - 0.35), 0.34, 0.2, "bandpass", 300, 2500, 0.3); // el guante viene
      golpe(a, s, en(t), 0.7 + i * 0.05);
      ruido(a, s, en(t), 0.12, 0.55, "lowpass", 2600, 300, 0.003);
    });
    golpe(a, s, en(11.4), 0.85);
    nota(a, s, en(11.4), 220, 1.8, 0.2, "sawtooth", 55);
    ring(11.9, 5);
    aplausos(a, s, en(12.2), 7.5, 0.18);
    [[13.4, [DO, MI, SOL], 0.2], [13.65, [DO, MI, SOL], 0.2], [13.9, [SOL, DO5, MI5], 1.3]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur));
    golpe(a, s, en(16.8), 0.6); // sello GRATIS
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(17.6 + i * 0.11), f));
    metales(a, s, en(18.6), [DO, SOL, DO5, MI5, SOL5], 2.2, 0.05);
    ring(18.6, 3);
  }

  // Curso "Antigravity": zumbido espacial, la gravedad se apaga y todo flota.
  function partituraAntigravity(a, s, t0) {
    const en = (seg) => t0 + seg;
    [55, 82.4, 110].forEach((f) => nota(a, s, en(0.1), f, 10.7, 0.09, "triangle", f, 3));
    [1.2, 2.5, 4, 5.2, 6.3, 7.3].forEach((t, i) => nota(a, s, en(t), 900 + i * 120, 1.1, 0.07, "sine", 450 + i * 60));
    [8.2, 9.1, 10].forEach((t, i) => {
      nota(a, s, en(t), 440 * 2 ** (i / 4), 0.5, 0.2, "sine");
      latido(a, s, en(t), 0.4);
    });
    nota(a, s, en(10.3), 700, 0.7, 0.18, "sawtooth", 40); // se apaga la gravedad
    golpe(a, s, en(11), 0.6);
    nota(a, s, en(11), 90, 3.2, 0.13, "sine", 1400, 0.8); // todo sube
    ruido(a, s, en(11), 3, 0.18, "bandpass", 200, 7000, 1.5);
    [220, 277.2, 329.6, 415.3, 554.4].forEach((f) => nota(a, s, en(12), f, 8.5, 0.05, "triangle", f * 1.005, 1.6));
    const cristal = [880, 1108.7, 1318.5, 1661.2, 2217.5];
    for (let i = 0; i < 38; i++) campana(a, s, en(11.4 + i * 0.22), cristal[(i * 3) % 5], 0.035);
    [659.3, 830.6, 987.8].forEach((f, i) => campana(a, s, en(13.8 + i * 0.18), f, 0.13));
    golpe(a, s, en(17), 0.5); // sello GRATIS
    campana(a, s, en(17.05), 1661.2, 0.14);
    cristal.forEach((f, i) => campana(a, s, en(18 + i * 0.12), f, 0.1));
  }

  // El regalo: cascabeles, tres sacudidas, el "pop" de la tapa y una melodía alegre.
  function partituraRegalo(a, s, t0) {
    const en = (seg) => t0 + seg;
    const cascabel = (t, v) => {
      ruido(a, s, en(t), 0.12, v, "highpass", 7000, undefined, 0.003);
      [4186, 5274, 6272].forEach((f) => nota(a, s, en(t), f, 0.16, v * 0.16));
    };
    for (let t = 0.2, i = 0; t < 6.4; t += i % 4 === 3 ? 0.46 : 0.23, i++) cascabel(t, 0.12);
    golpe(a, s, en(1.2), 0.5); // la caja aterriza
    [3, 4.3, 5.6].forEach((t, i) => {
      for (let j = 0; j < 6; j++) {
        golpe(a, s, en(t + j * 0.1), 0.2 + i * 0.06);
        cascabel(t + j * 0.1, 0.16);
      }
      nota(a, s, en(t), 300 + i * 120, 0.75, 0.12, "triangle", 600 + i * 220);
    });
    ruido(a, s, en(6.1), 0.9, 0.25, "bandpass", 300, 6000, 0.85);
    nota(a, s, en(7), 180, 0.22, 0.5, "sine", 900); // ¡pop!
    golpe(a, s, en(7), 0.6);
    ruido(a, s, en(7), 2.2, 0.2, "highpass", 5000);
    aplausos(a, s, en(7.3), 3.5, 0.1);
    const melodia = [659.3, 659.3, 659.3, 659.3, 659.3, 659.3, 659.3, 784, 523.3, 587.3, 659.3];
    [0, 0.25, 0.5, 1, 1.25, 1.5, 2, 2.25, 2.5, 2.82, 3.05].forEach((t, i) => campana(a, s, en(7.6 + t), melodia[i], 0.15));
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(11.2 + i * 0.14), f));
    [SOL5, DO6].forEach((f, i) => campana(a, s, en(12.4 + i * 0.18), f));
    golpe(a, s, en(13.6), 0.55);
    for (let t = 13.6; t < 15.6; t += 0.19) cascabel(t, 0.1);
    metales(a, s, en(13.6), [DO, MI, SOL, DO5, MI5], 2.4, 0.05);
  }

  // Rumbo: monedas, la brújula que busca el norte y una subida optimista.
  function partituraRumbo(a, s, t0) {
    const en = (seg) => t0 + seg;
    const moneda = (t, v = 0.12) => {
      nota(a, s, en(t), 1975.5, 0.09, v, "square");
      nota(a, s, en(t + 0.07), 2637, 0.4, v, "triangle");
    };
    // cada ficha de colores entra con un "pop" más agudo
    for (let i = 0; i < 10; i++) {
      const t = 0.8 + i * 0.5;
      nota(a, s, en(t), 300 + i * 55, 0.14, 0.2, "sine", 600 + i * 90);
    }
    [130.8, 164.8, 196].forEach((f) => nota(a, s, en(0.4), f, 6, 0.045, "triangle", f, 2));
    // tic-tac de la brújula, cada vez más rápido
    for (let t = 6.2, pausa = 0.26; t < 8.6; t += pausa, pausa = Math.max(0.045, pausa * 0.87)) {
      ruido(a, s, en(t), 0.03, 0.3, "bandpass", 2600, undefined, 0.002);
    }
    ruido(a, s, en(7.6), 1.2, 0.2, "bandpass", 300, 6000, 1.1);
    // ¡norte!
    golpe(a, s, en(8.8), 0.6);
    campana(a, s, en(8.8), 1046.5, 0.2);
    for (let i = 0; i < 14; i++) moneda(8.9 + i * 0.11, 0.06);
    // cinco letras de "rumbo"
    [DO5, 587.3, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(9.2 + i * 0.16), f, 0.15));
    // la gráfica sube
    [261.6, 293.7, 329.6, 392, 440, DO5, 587.3, MI5].forEach((f, i) => nota(a, s, en(10.6 + i * 0.15), f, 0.35, 0.13, "triangle"));
    metales(a, s, en(11.8), [DO, MI, SOL, DO5], 1.3, 0.05);
    moneda(13);
    moneda(13.25);
    golpe(a, s, en(14.4), 0.55);
    aplausos(a, s, en(14.3), 2.6, 0.12);
    [[14.4, [SOL, DO5, MI5], 0.22], [14.66, [SOL, DO5, MI5], 0.22], [14.92, [DO, SOL, DO5, MI5, SOL5, DO6], 2.3]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.05));
  }

  // El cupón de regalo: cascabeles, redoble, el lazo que estalla y caja registradora.
  function partituraCupon(a, s, t0) {
    const en = (seg) => t0 + seg;
    const cascabel = (t, v) => {
      ruido(a, s, en(t), 0.12, v, "highpass", 7000, undefined, 0.003);
      [4186, 5274].forEach((f) => nota(a, s, en(t), f, 0.16, v * 0.18));
    };
    for (let t = 0.2, i = 0; t < 4.2; t += i % 4 === 3 ? 0.44 : 0.22, i++) cascabel(t, 0.1);
    [DO5, MI5, SOL5].forEach((f, i) => campana(a, s, en(0.5 + i * 1.1), f, 0.09));
    golpe(a, s, en(3), 0.5); // aterriza el paquete
    // sacudida y redoble hasta romper el lazo
    for (let t = 4.1, pausa = 0.12; t < 5.7; t += pausa, pausa = Math.max(0.045, pausa * 0.93)) {
      ruido(a, s, en(t), 0.05, 0.08 + (t - 4.1) * 0.1, "bandpass", 1800, undefined, 0.003);
    }
    ruido(a, s, en(4.9), 0.9, 0.25, "bandpass", 300, 6500, 0.85);
    nota(a, s, en(5.8), 180, 0.22, 0.5, "sine", 950); // ¡pop!
    golpe(a, s, en(5.8), 0.65);
    ruido(a, s, en(5.8), 2.2, 0.2, "highpass", 5000);
    aplausos(a, s, en(6), 3, 0.1);
    [[5.95, [DO, MI, SOL], 0.2], [6.2, [DO, MI, SOL], 0.2], [6.45, [SOL, DO5, MI5], 1.1]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.06));
    nota(a, s, en(7.35), 500, 0.35, 0.14, "sawtooth", 160); // se tacha 290 €
    golpe(a, s, en(8.05), 0.6); // 9 €
    [1318.5, 1760, 2637].forEach((f, i) => campana(a, s, en(8.1 + i * 0.08), f, 0.18));
    golpe(a, s, en(8.8), 0.35); // −97 %
    for (let i = 0; i < 12; i++) campana(a, s, en(9.5 + i * 0.07), 700 * 2 ** (i / 12), 0.09);
    [0, 0.25, 0.5].forEach((t) => latido(a, s, en(10.6 + t), 0.3));
    golpe(a, s, en(11.8), 0.55);
    for (let t = 11.8; t < 13.2; t += 0.18) cascabel(t, 0.1);
    [[11.8, [DO5, MI5, SOL5], 0.2], [12.05, [DO5, MI5, SOL5], 0.2], [12.3, [DO, SOL, DO5, MI5, SOL5, DO6], 2.2]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));
  }

  // Billete del Hackathon: teclado, 24 pitidos que suben, acceso concedido y fanfarria.
  function partituraHackathon(a, s, t0) {
    const en = (seg) => t0 + seg;
    const teclear = (desde, hasta) => {
      for (let t = desde; t < hasta; t += 0.07 + Math.random() * 0.07) ruido(a, s, en(t), 0.025, 0.22, "bandpass", 3200, undefined, 0.002);
    };
    [55, 82.4].forEach((f) => nota(a, s, en(0.1), f, 12, 0.07, "sawtooth", f, 2));
    teclear(0.5, 1.9);
    teclear(2.4, 3.8);
    // un pitido por cada una de las 24 puertas
    for (let i = 0; i < 24; i++) {
      nota(a, s, en(4.2 + i * 0.25), 330 * 2 ** (i / 14), 0.16, 0.12, "square");
      if (i % 4 === 0) latido(a, s, en(4.2 + i * 0.25), 0.3);
    }
    teclear(10.4, 11.3);
    ruido(a, s, en(11), 1.4, 0.3, "bandpass", 250, 7000, 1.35);
    // acceso concedido
    golpe(a, s, en(12.4), 0.7);
    [0, 0.14, 0.28].forEach((t, i) => nota(a, s, en(12.4 + t), 880 * (1 + i * 0.5), 0.3, 0.16, "square"));
    // entra el billete
    golpe(a, s, en(13.6), 0.75);
    nota(a, s, en(13.6), 200, 1.6, 0.18, "sawtooth", 45);
    ruido(a, s, en(13.6), 2.6, 0.2, "highpass", 4500);
    aplausos(a, s, en(13.9), 5, 0.15);
    [[13.75, [DO, MI, SOL], 0.2], [14, [DO, MI, SOL], 0.2], [14.25, [MI, SOL, DO5], 0.2], [14.5, [SOL, DO5, MI5], 1.5]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur));
    golpe(a, s, en(15.4), 0.55); // título
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(16.4 + i * 0.13), f));
    golpe(a, s, en(17.6), 0.45); // sello 24/24
    for (let i = 0; i < 13; i++) campana(a, s, en(18.2 + i * 0.07), 700 * 2 ** (i / 12), 0.09);
    golpe(a, s, en(19.8), 0.7);
    aplausos(a, s, en(19.7), 4.5, 0.2);
    [[19.8, [DO5, MI5, SOL5], 0.22], [20.08, [DO5, MI5, SOL5], 0.22], [20.36, [DO, SOL, DO5, MI5, SOL5, DO6], 2.8]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));
  }

  // Silvia: olas, gaviotas, marimba por cada frase en inglés y una fanfarria alegre.
  function partituraSilvia(a, s, t0) {
    const en = (seg) => t0 + seg;
    const ola = (t, dur, v) => ruido(a, s, en(t), dur, v, "bandpass", 350, 1800, dur * 0.45);
    for (let t = 0; t < 15; t += 2.6) ola(t, 2.6, 0.13);
    const gaviota = (t) => {
      nota(a, s, en(t), 1500, 0.3, 0.08, "sine", 2300);
      nota(a, s, en(t + 0.34), 2300, 0.4, 0.08, "sine", 1300);
    };
    [0.9, 4.4, 9.5].forEach(gaviota);
    const marimba = (t, f) => { nota(a, s, en(t), f, 0.5, 0.2, "triangle"); nota(a, s, en(t), f * 4, 0.12, 0.06, "sine"); };
    // una nota por cada globo con una frase
    [[2, MI5], [3, SOL5], [4, DO5], [5, 880], [6, MI5], [6.8, SOL5], [7.4, DO6], [7.9, 1318.5]].forEach(([t, f]) => marimba(t, f));
    nota(a, s, en(0.5), 392, 0.35, 0.18, "triangle"); // Hello!
    nota(a, s, en(0.75), 523.3, 0.5, 0.2, "triangle");
    // llega la postal
    ruido(a, s, en(6.9), 0.9, 0.22, "bandpass", 300, 6000, 0.85);
    nota(a, s, en(7.8), 180, 0.22, 0.45, "sine", 900);
    golpe(a, s, en(7.8), 0.6);
    ruido(a, s, en(7.8), 2.2, 0.2, "highpass", 5000);
    aplausos(a, s, en(8), 3.2, 0.1);
    [[7.95, [DO, MI, SOL], 0.2], [8.2, [DO, MI, SOL], 0.2], [8.45, [SOL, DO5, MI5], 1.1]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));
    golpe(a, s, en(9.6), 0.45); // título
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(10.4 + i * 0.13), f));
    for (let i = 0; i < 11; i++) campana(a, s, en(12.4 + i * 0.07), 700 * 2 ** (i / 12), 0.08);
    golpe(a, s, en(14.8), 0.6);
    [[14.8, [DO5, MI5, SOL5], 0.22], [15.06, [DO5, MI5, SOL5], 0.22], [15.32, [DO, SOL, DO5, MI5, SOL5, DO6], 2.2]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.05));
    aplausos(a, s, en(14.7), 2.8, 0.14);
  }

  // Ixaso: cuenta atrás de año, tres "checks" y fanfarria (corta).
  function partituraIxaso(a, s, t0) {
    const en = (seg) => t0 + seg;
    [130.8, 196].forEach((f) => nota(a, s, en(0.2), f, 6, 0.05, "triangle", f, 2));
    for (let i = 0; i < 9; i++) nota(a, s, en(2.2 + i * 0.1), 300 + i * 70, 0.1, 0.14, "square"); // el contador del año
    golpe(a, s, en(3.2), 0.5);
    campana(a, s, en(3.25), 1318.5, 0.15);
    [4.4, 5.2, 6].forEach((t, i) => { nota(a, s, en(t), 600 + i * 150, 0.12, 0.16, "square"); campana(a, s, en(t + 0.08), [MI5, SOL5, DO6][i], 0.12); });
    ruido(a, s, en(5.8), 0.8, 0.2, "bandpass", 300, 6000, 0.75);
    golpe(a, s, en(6.6), 0.65);
    ruido(a, s, en(6.6), 2, 0.2, "highpass", 5000);
    aplausos(a, s, en(6.8), 3.5, 0.13);
    [[6.7, [DO, MI, SOL], 0.2], [6.96, [DO, MI, SOL], 0.2], [7.22, [SOL, DO5, MI5], 1.2]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));
    golpe(a, s, en(7.4), 0.4);
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(8.2 + i * 0.12), f, 0.13));
    golpe(a, s, en(9), 0.55);
    metales(a, s, en(9), [DO, SOL, DO5, MI5, SOL5], 1.8, 0.05);
  }

  // Héctor: cuchillo, vaso que se llena, ritmo andino y fanfarria (corta).
  function partituraHector(a, s, t0) {
    const en = (seg) => t0 + seg;
    [1.4, 1.9, 2.4, 2.9, 3.4].forEach((t, i) => {   // cada ingrediente cae al bol
      nota(a, s, en(t + 0.5), 500 - i * 40, 0.18, 0.18, "sine", 120);
      ruido(a, s, en(t + 0.52), 0.07, 0.25, "bandpass", 1800, undefined, 0.002);
    });
    ruido(a, s, en(4.3), 2, 0.16, "bandpass", 500, 1600, 1.6); // la chicha se sirve
    [4.5, 4.7, 4.9, 5.1].forEach((t, i) => nota(a, s, en(t), 330 + i * 40, 0.25, 0.1, "triangle"));
    // ritmo andino: notas pulsadas
    [[5.6, SOL5], [5.8, MI5], [6, SOL5], [6.2, DO5]].forEach(([t, f]) => { nota(a, s, en(t), f, 0.28, 0.15, "triangle"); nota(a, s, en(t), f * 2, 0.1, 0.05, "sine"); });
    ruido(a, s, en(6.4), 0.7, 0.2, "bandpass", 300, 6000, 0.65);
    golpe(a, s, en(6.5), 0.65);
    ruido(a, s, en(6.5), 2, 0.2, "highpass", 5000);
    aplausos(a, s, en(6.7), 3.5, 0.13);
    [[6.6, [DO, MI, SOL], 0.2], [6.86, [DO, MI, SOL], 0.2], [7.12, [SOL, DO5, MI5], 1.1]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));
    golpe(a, s, en(7.4), 0.4);
    [MI5, SOL5, DO6, MI5 * 2].forEach((f, i) => campana(a, s, en(8.2 + i * 0.12), f, 0.12));
    golpe(a, s, en(9), 0.55);
    metales(a, s, en(9), [DO, SOL, DO5, MI5, SOL5], 1.8, 0.05);
  }

  // Pablo: olla, sidra escanciada y gaita asturiana (corta).
  function partituraPablo(a, s, t0) {
    const en = (seg) => t0 + seg;
    ruido(a, s, en(2.2), 2.4, 0.16, "highpass", 4000, undefined, 0.3);                 // la olla chisporrotea
    [2.5, 2.9, 3.3, 3.8].forEach((t, i) => nota(a, s, en(t), 900 + i * 180, 0.1, 0.14, "square", 600)); // la tapa
    ruido(a, s, en(4.5), 1.9, 0.18, "bandpass", 600, 3000, 1.4);                         // chorro de sidra
    for (let i = 0; i < 10; i++) nota(a, s, en(5.2 + i * 0.1), 700 + (i % 4) * 160, 0.08, 0.07, "sine", 1400);
    // gaita: bordón continuo y melodía
    [110, 165].forEach((f) => nota(a, s, en(5.5), f, 5, 0.06, "sawtooth", f * 1.003, 0.3));
    [[5.8, SOL5], [6.05, 880], [6.3, SOL5], [6.55, MI5]].forEach(([t, f]) => nota(a, s, en(t), f, 0.28, 0.1, "sawtooth", f, 0.03));
    ruido(a, s, en(6.4), 0.7, 0.2, "bandpass", 300, 6000, 0.65);
    golpe(a, s, en(6.5), 0.65);
    ruido(a, s, en(6.5), 2, 0.2, "highpass", 5000);
    aplausos(a, s, en(6.7), 3.5, 0.13);
    [[6.6, [DO, MI, SOL], 0.2], [6.86, [DO, MI, SOL], 0.2], [7.12, [SOL, DO5, MI5], 1.1]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));
    golpe(a, s, en(7.4), 0.4);
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(8.2 + i * 0.12), f, 0.12));
    golpe(a, s, en(9), 0.55);
    metales(a, s, en(9), [DO, SOL, DO5, MI5, SOL5], 1.8, 0.05);
  }

  // Jennifer: tiza en la pizarra, timbre de colegio y banda alemana ("um-pa-pa").
  function partituraJennifer(a, s, t0) {
    const en = (seg) => t0 + seg;
    campana(a, s, en(0.3), 1568, 0.16); campana(a, s, en(0.55), 2093, 0.16);              // ¡Hallo!
    [[1.8, 3.2], [3.2, 4.6], [4.6, 5.8]].forEach(([d, h]) => {                              // la tiza escribe
      for (let t = d + 0.05; t < h - 0.2; t += 0.09) ruido(a, s, en(t), 0.05, 0.16, "bandpass", 2600 + Math.random() * 1200, undefined, 0.003);
      nota(a, s, en(h - 0.1), 660, 0.2, 0.12, "triangle");
    });
    // banda alemana
    [[5.2, DO, 0], [5.45, SOL, 1], [5.7, SOL, 1], [5.95, DO, 0], [6.2, SOL, 1], [6.45, SOL, 1]]
      .forEach(([t, f, alto]) => nota(a, s, en(t), f * (alto ? 1 : 0.5), 0.22, alto ? 0.07 : 0.18, "sawtooth", f * (alto ? 1 : 0.5), 0.02));
    ruido(a, s, en(5.8), 0.8, 0.22, "bandpass", 300, 6000, 0.75);
    golpe(a, s, en(6.5), 0.7);
    ruido(a, s, en(6.5), 2, 0.2, "highpass", 5000);
    aplausos(a, s, en(6.7), 3.5, 0.13);
    [[6.6, [DO, MI, SOL], 0.2], [6.86, [DO, MI, SOL], 0.2], [7.12, [SOL, DO5, MI5], 1.2]]
      .forEach(([t, f, d]) => metales(a, s, en(t), f, d, 0.06));
    golpe(a, s, en(7.4), 0.4);
    [0, 0.5, 1, 1.5].forEach((o) => { nota(a, s, en(8.2 + o), 130.8, 0.22, 0.18, "sawtooth"); metales(a, s, en(8.45 + o), [SOL, DO5], 0.2, 0.035); });
    golpe(a, s, en(8.8), 0.5);                       // sello «Sehr gut!»
    campana(a, s, en(8.82), 2093, 0.2);               // timbre de colegio
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(9.4 + i * 0.12), f, 0.12));
    golpe(a, s, en(9.9), 0.5);
    metales(a, s, en(9.9), [DO, SOL, DO5, MI5, SOL5], 1.4, 0.05);
  }

  // Miguel: el trompo chisporrotea, el cuchillo corta y suena el mariachi.
  function partituraMiguel(a, s, t0) {
    const en = (seg) => t0 + seg;
    for (let t = 1.4; t < 5.8; t += 0.06) ruido(a, s, en(t), 0.05, 0.1, "highpass", 5000, undefined, 0.003);   // chisporroteo
    [3.3, 3.8, 4.3, 4.8].forEach((t) => { ruido(a, s, en(t - 0.05), 0.08, 0.3, "bandpass", 3000, undefined, 0.002); nota(a, s, en(t), 700, 0.2, 0.14, "triangle", 300); });
    [[5.2, SOL, 0], [5.45, DO5, 0], [5.7, MI5, 1], [5.95, SOL5, 1], [6.2, MI5, 1]].forEach(([t, f]) => metales(a, s, en(t), [f], 0.22, 0.07));  // trompetas
    [110, 146.8].forEach((f, i) => { for (let k = 0; k < 6; k++) nota(a, s, en(2 + k * 0.5 + i * 0.25), f, 0.28, 0.12, "triangle"); });          // guitarrón
    ruido(a, s, en(5.8), 0.8, 0.22, "bandpass", 300, 6000, 0.75);
    golpe(a, s, en(6.5), 0.7);
    ruido(a, s, en(6.5), 2, 0.2, "highpass", 5000);
    aplausos(a, s, en(6.7), 3.5, 0.13);
    [[6.6, [DO, MI, SOL], 0.2], [6.86, [DO, MI, SOL], 0.2], [7.12, [SOL, DO5, MI5], 1.1]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));
    golpe(a, s, en(7.4), 0.4);
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(8.2 + i * 0.12), f, 0.12));
    golpe(a, s, en(8.8), 0.45);
    golpe(a, s, en(9.4), 0.55);
    metales(a, s, en(9.4), [DO, SOL, DO5, MI5, SOL5], 1.6, 0.05);
  }

  // Henry: granos que caen, café que se sirve y cumbia con guacharaca.
  function partituraHenry(a, s, t0) {
    const en = (seg) => t0 + seg;
    for (let i = 0; i < 12; i++) { const t = 1.2 + i * 0.3 + 0.55; ruido(a, s, en(t), 0.05, 0.22, "bandpass", 1500 + (i % 3) * 500, undefined, 0.002); nota(a, s, en(t), 420, 0.08, 0.12, "sine", 200); }
    ruido(a, s, en(4.2), 1.6, 0.14, "bandpass", 500, 1700, 1.3);
    // cumbia: bajo, guacharaca y acordeón
    for (let k = 0; k < 8; k++) { nota(a, s, en(4.4 + k * 0.25), k % 2 ? 98 : 73.4, 0.2, 0.18, "triangle"); ruido(a, s, en(4.4 + k * 0.25 + 0.12), 0.06, 0.18, "bandpass", 4500, undefined, 0.003); }
    [[5.3, SOL5], [5.55, 880], [5.8, SOL5], [6.05, MI5]].forEach(([t, f]) => nota(a, s, en(t), f, 0.24, 0.09, "sawtooth", f, 0.03));
    ruido(a, s, en(5.8), 0.8, 0.22, "bandpass", 300, 6000, 0.75);
    golpe(a, s, en(6.5), 0.7);
    ruido(a, s, en(6.5), 2, 0.2, "highpass", 5000);
    aplausos(a, s, en(6.7), 3.5, 0.13);
    [[6.6, [DO, MI, SOL], 0.2], [6.86, [DO, MI, SOL], 0.2], [7.12, [SOL, DO5, MI5], 1.1]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));
    golpe(a, s, en(7.4), 0.4);
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(8.2 + i * 0.12), f, 0.12));
    golpe(a, s, en(8.8), 0.45);
    golpe(a, s, en(9.4), 0.55);
    metales(a, s, en(9.4), [DO, SOL, DO5, MI5, SOL5], 1.6, 0.05);
  }

  // Fernando: olas, camarones que saltan al agua y arpa jarocha.
  function partituraFernando(a, s, t0) {
    const en = (seg) => t0 + seg;
    for (let t = 0.3; t < 6; t += 2.4) ruido(a, s, en(t), 2.4, 0.13, "bandpass", 350, 1700, 1.1);
    [2, 2.5, 3, 3.5, 4, 4.5, 5].forEach((t, i) => { nota(a, s, en(t), 900 + i * 60, 0.15, 0.1, "sine", 300); ruido(a, s, en(t + 0.85), 0.2, 0.22, "bandpass", 700, 200, 0.01); }); // salto y chapuzón
    [DO5, MI5, SOL5, DO6, SOL5, MI5, DO5, SOL].forEach((f, i) => { nota(a, s, en(4.3 + i * 0.18), f, 0.4, 0.1, "triangle"); nota(a, s, en(4.3 + i * 0.18), f * 2, 0.12, 0.04, "sine"); }); // arpa
    ruido(a, s, en(5.8), 0.8, 0.22, "bandpass", 300, 6000, 0.75);
    golpe(a, s, en(6.5), 0.7);
    ruido(a, s, en(6.5), 2, 0.2, "highpass", 5000);
    aplausos(a, s, en(6.7), 3.5, 0.13);
    [[6.6, [DO, MI, SOL], 0.2], [6.86, [DO, MI, SOL], 0.2], [7.12, [SOL, DO5, MI5], 1.1]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));
    golpe(a, s, en(7.4), 0.4);
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(8.2 + i * 0.12), f, 0.12));
    golpe(a, s, en(8.8), 0.45);
    golpe(a, s, en(9.4), 0.55);
    metales(a, s, en(9.4), [DO, SOL, DO5, MI5, SOL5], 1.6, 0.05);
  }

  // Gaby (VAS Travel): aviso de aeropuerto, avión que pasa y una bandera por país.
  function partituraGaby(a, s, t0) {
    const en = (seg) => t0 + seg;
    [[0.4, 784], [0.75, 659.3], [1.1, 523.3]].forEach(([t, f]) => campana(a, s, en(t), f, 0.18)); // «ding, dong»
    ruido(a, s, en(1.2), 2.4, 0.26, "bandpass", 200, 1600, 1.1);                                  // el avión pasa
    nota(a, s, en(1.2), 90, 2.4, 0.09, "sawtooth", 140, 1);
    [DO5, MI5, SOL5, DO6, SOL5, MI5, SOL5, DO6].forEach((f, i) => { nota(a, s, en(3.2 + i * 0.3), f, 0.3, 0.16, "triangle"); nota(a, s, en(3.2 + i * 0.3), f * 3, 0.08, 0.05, "sine"); });
    ruido(a, s, en(5.8), 0.8, 0.22, "bandpass", 300, 6000, 0.75);
    golpe(a, s, en(6.5), 0.7);
    ruido(a, s, en(6.5), 2, 0.2, "highpass", 5000);
    [[6.6, [DO, MI, SOL], 0.2], [6.86, [DO, MI, SOL], 0.2], [7.12, [SOL, DO5, MI5], 1.2]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));
    golpe(a, s, en(7.4), 0.4);
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(8.2 + i * 0.12), f, 0.12));
    golpe(a, s, en(8.8), 0.45);
    golpe(a, s, en(9.4), 0.55);
    metales(a, s, en(9.4), [DO, SOL, DO5, MI5, SOL5], 1.6, 0.05);
  }

  // Michelle: notificaciones del móvil, "me gusta" y un calendario que se completa.
  function partituraMichelle(a, s, t0) {
    const en = (seg) => t0 + seg;
    [1.6, 2.1, 2.6, 3.1].forEach((t, i) => { campana(a, s, en(t), 1318.5 + i * 120, 0.15); campana(a, s, en(t + 0.12), 1760 + i * 120, 0.12); }); // avisos
    for (let i = 0; i < 10; i++) nota(a, s, en(1.8 + i * 0.17), 900 + Math.random() * 600, 0.08, 0.06, "sine", 1600);                    // "me gusta"
    for (let i = 0; i < 12; i++) { nota(a, s, en(3.9 + i * 0.15), 440 * 2 ** (i / 12), 0.12, 0.12, "triangle"); ruido(a, s, en(3.9 + i * 0.15), 0.03, 0.15, "bandpass", 3000, undefined, 0.002); } // los meses
    ruido(a, s, en(5.8), 0.8, 0.22, "bandpass", 300, 6000, 0.75);
    golpe(a, s, en(6.5), 0.7);
    ruido(a, s, en(6.5), 2, 0.2, "highpass", 5000);
    [[6.6, [DO, MI, SOL], 0.2], [6.86, [DO, MI, SOL], 0.2], [7.12, [SOL, DO5, MI5], 1.2]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));
    golpe(a, s, en(7.4), 0.4);
    [DO5, MI5, SOL5, DO6].forEach((f, i) => campana(a, s, en(8.2 + i * 0.12), f, 0.12));
    golpe(a, s, en(8.8), 0.45);
    golpe(a, s, en(9.4), 0.55);
    metales(a, s, en(9.4), [DO, SOL, DO5, MI5, SOL5], 1.6, 0.05);
  }

  // Música: «Jingle Bells» (melodía tradicional) con campanas, cascabeles y bajo.
  function partituraMusica(a, s, t0) {
    const en = (seg) => t0 + seg;
    const N = { DO: 523.3, RE: 587.3, MI: 659.3, FA: 698.5, SOL: 784 };
    const melodia = [
      ["MI", 1], ["MI", 1], ["MI", 2], ["MI", 1], ["MI", 1], ["MI", 2],
      ["MI", 1], ["SOL", 1], ["DO", 1.5], ["RE", 0.5], ["MI", 4],
      ["FA", 1], ["FA", 1], ["FA", 1.5], ["FA", 0.5], ["FA", 1], ["MI", 1], ["MI", 1], ["MI", 0.5], ["MI", 0.5],
      ["SOL", 1], ["SOL", 1], ["FA", 1], ["RE", 1], ["DO", 4],
    ];
    const pulso = 0.27;
    let t = 0.8;
    for (const [n, d] of melodia) {
      campana(a, s, en(t), N[n], 0.16);
      nota(a, s, en(t), N[n], pulso * d * 0.9, 0.08, "triangle");
      t += pulso * d;
    }
    // bajo y cascabeles al ritmo
    for (let k = 0; k < Math.floor((t - 0.8) / pulso); k++) {
      const tk = 0.8 + k * pulso;
      if (k % 2 === 0) nota(a, s, en(tk), k % 4 === 0 ? 130.8 : 196, 0.22, 0.14, "triangle");
      ruido(a, s, en(tk + 0.02), 0.08, 0.1, "highpass", 7000, undefined, 0.003);
    }
    golpe(a, s, en(t), 0.5);
    metales(a, s, en(t), [DO, MI, SOL, DO5], 1.4, 0.045);
    destellos(a, s, en(t), en(t + 1.6), 0.12, 0.03);
  }

  // Prepara tu móvil: un fondo suave que crece, un "tic" discreto por segundo,
  // notas ascendentes en los últimos segundos y un acorde brillante al final.
  function partituraPrepara(a, s, inicio) {
    // Intro (3,4 s): la caja cae, tiembla y se abre: «¡Aquí hay un premio!»
    const yo = (seg) => inicio + seg;
    golpe(a, s, yo(0.75), 0.45);                                                     // la caja aterriza
    for (let i = 0; i < 8; i++) {                                                     // tiembla
      ruido(a, s, yo(0.8 + i * 0.1), 0.06, 0.12, "bandpass", 1400, undefined, 0.003);
      ruido(a, s, yo(0.8 + i * 0.1), 0.12, 0.08, "highpass", 7000, undefined, 0.003);  // cascabeles
    }
    nota(a, s, yo(1.5), 180, 0.22, 0.4, "sine", 900);                                // ¡pop!
    golpe(a, s, yo(1.5), 0.5);
    [1046.5, 1318.5, 1568, 2093, 2637].forEach((f, i) => campana(a, s, yo(1.55 + i * 0.08), f, 0.13));  // destellos
    metales(a, s, yo(1.8), [DO, MI, SOL, DO5], 1.2, 0.05);                           // «¡Aquí hay un premio!»

    // Después, la cuenta atrás de siempre
    const t0 = inicio + 3.4;
    const en = (seg) => t0 + seg;
    [130.8, 196, 261.6].forEach((f, i) => nota(a, s, en(0.3), f, 10.8, 0.035 + i * 0.008, "triangle", f, 6));  // fondo
    nota(a, s, en(0.3), 60, 10.6, 0.05, "sawtooth", 240, 9);                                                       // tensión que sube
    for (let t = 0.4, pausa = 0.95; t < 10.8; t += pausa, pausa = Math.max(0.36, pausa * 0.93)) latido(a, s, en(t), 0.24 + t * 0.02);
    for (let k = 1; k <= 10; k++) {
      const t = 0.9 + k;
      if (k < 7) nota(a, s, en(t), 1760, 0.05, 0.06, "sine");                        // tic
      else {                                                                          // 3, 2, 1: pitidos fuertes
        nota(a, s, en(t), [740, 830, 990][k - 7] || 1175, 0.28, 0.2, "square");
        campana(a, s, en(t), [523.3, 659.3, 784][k - 7] || 1046.5, 0.12);
      }
    }
    ruido(a, s, en(9.6), 1.3, 0.2, "bandpass", 300, 7000, 1.2);                    // sube el aire
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => campana(a, s, en(10.9 + i * 0.07), f, 0.14));  // ¡ahora!
    golpe(a, s, en(10.9), 0.55);
    ruido(a, s, en(10.88), 0.05, 0.5, "highpass", 3500, undefined, 0.002);         // obturador: clic…
    ruido(a, s, en(10.98), 0.09, 0.35, "bandpass", 1800, undefined, 0.002);        // …y clac
  }


  // Hay que llamarla durante un clic: los móviles no dejan activar audio de otra forma.
  function preparar() {
    try {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state !== "running") ctx.resume().catch(() => {});
    } catch { /* sin audio: la animación funciona igual */ }
  }

  // Empieza la banda sonora y devuelve los controles para silenciarla o pararla.
  function tocar(letras, tipo = "oro") {
    preparar();
    if (!ctx) return null;
    const volumen = ctx.createGain();
    const limitador = ctx.createDynamicsCompressor(); // evita saturaciones
    volumen.gain.value = 0.8;
    volumen.connect(limitador).connect(ctx.destination);
    const banda = { oro: partitura, plata: partituraPlata, foco: partituraFoco, ko: partituraKo, antigravity: partituraAntigravity, regalo: partituraRegalo, rumbo: partituraRumbo, cupon: partituraCupon, hackathon: partituraHackathon, silvia: partituraSilvia, ixaso: partituraIxaso, hector: partituraHector, pablo: partituraPablo, jennifer: partituraJennifer, miguel: partituraMiguel, henry: partituraHenry, fernando: partituraFernando, gaby: partituraGaby, michelle: partituraMichelle, musica: partituraMusica, prepara: partituraPrepara }[tipo];
    const t0 = ctx.currentTime + 0.05;
    banda(ctx, volumen, t0, letras);
    if (["ixaso", "hector", "pablo", "jennifer", "miguel", "henry", "fernando", "gaby", "michelle"].includes(tipo)) finalLargo(ctx, volumen, t0);
    return {
      silenciar(si) { volumen.gain.setTargetAtTime(si ? 0 : 0.8, ctx.currentTime, 0.03); },
      parar() {
        volumen.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        setTimeout(() => volumen.disconnect(), 500);
      },
    };
  }

  window.sonidoDorado = { preparar, tocar, partitura, partituraPlata, partituraFoco, partituraKo, partituraAntigravity, partituraRegalo, partituraRumbo, partituraCupon, partituraHackathon, partituraSilvia, partituraIxaso, partituraHector, partituraPablo, partituraJennifer, partituraMiguel, partituraHenry, partituraFernando, partituraGaby, partituraMichelle, partituraMusica, partituraPrepara };
})();

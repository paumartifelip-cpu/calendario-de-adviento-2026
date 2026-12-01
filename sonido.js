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

    // Aparecen los 100 €
    golpe(a, s, en(18.7), 0.65);
    metales(a, s, en(18.7), [SOL, DO5, MI5, SOL5], 1, 0.06);
    for (let i = 0; i < 12; i++) campana(a, s, en(18.75 + i * 0.07), i % 2 ? 2637 : 1976, 0.06);

    // Un tintineo por cada letra del código, cada vez más agudo
    for (let i = 0; i < letras; i++) campana(a, s, en(19.8 + i * 0.28), 700 * 2 ** (i / 12), 0.11);
    ruido(a, s, en(21.8), 1.9, 0.2, "bandpass", 400, 6000, 1.8);

    // 23,7 s: ¡Enhorabuena!
    golpe(a, s, en(23.7), 0.65);
    ruido(a, s, en(23.7), 2.8, 0.22, "highpass", 4000);
    [[23.7, [DO5, MI5, SOL5], 0.25], [24, [DO5, MI5, SOL5], 0.25], [24.3, [DO, SOL, DO5, MI5, SOL5, DO6], 2.6]]
      .forEach(([t, acorde, dur]) => metales(a, s, en(t), acorde, dur, 0.055));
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
    const banda = { oro: partitura, plata: partituraPlata, foco: partituraFoco, ko: partituraKo, antigravity: partituraAntigravity, regalo: partituraRegalo, rumbo: partituraRumbo, cupon: partituraCupon, hackathon: partituraHackathon }[tipo];
    banda(ctx, volumen, ctx.currentTime + 0.05, letras);
    return {
      silenciar(si) { volumen.gain.setTargetAtTime(si ? 0 : 0.8, ctx.currentTime, 0.03); },
      parar() {
        volumen.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        setTimeout(() => volumen.disconnect(), 500);
      },
    };
  }

  window.sonidoDorado = { preparar, tocar, partitura, partituraPlata, partituraFoco, partituraKo, partituraAntigravity, partituraRegalo, partituraRumbo, partituraCupon, partituraHackathon };
})();

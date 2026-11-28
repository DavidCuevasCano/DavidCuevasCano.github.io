function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function colorHex(texto) {
  const limpio = String(texto || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(limpio)) return limpio.toLowerCase();
  return "";
}

function tintaSobre(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  const rojo = (n >> 16) & 255;
  const verde = (n >> 8) & 255;
  const azul = n & 255;
  const luma = (rojo * 299 + verde * 587 + azul * 114) / 1000;
  return luma > 160 ? "#1c1917" : "#ffffff";
}

const FUENTES_LANDING = {
  editorial: { titulo: "Fraunces", texto: "Manrope", hoja: "fraunces:500,600,700|manrope:400,500,700" },
  geometrica: { titulo: "Syne", texto: "Outfit", hoja: "syne:500,700,800|outfit:400,500,700" },
  tecnica: { titulo: "Space Grotesk", texto: "IBM Plex Sans", hoja: "space-grotesk:500,700|ibm-plex-sans:400,500" },
  clasica: { titulo: "Newsreader", texto: "Source Sans 3", hoja: "newsreader:500,600,700|source-sans-3:400,600" },
};

function capaAlta(anim) {
  const piezas = [".marco", ".lienzo", ".cabecera", ".portada", ".fila", ".banda", ".columna", ".techo", ".faja", ".cierre", ".poster", ".riel", ".via"];
  return piezas.map((pieza) => `body.anim-${anim} ${pieza}`).join(",\n    ") + " { position: relative; z-index: 1; }";
}

function cssAnimacion(anim) {
  if (anim === "quieta") {
    return `body.anim-quieta .cielo { animation: none; }`;
  }
  if (anim === "entrada") {
    return `@keyframes sube {
      from { opacity: 0; transform: translateY(36px); }
      to { opacity: 1; transform: none; }
    }
    body.anim-entrada h1,
    body.anim-entrada .frase,
    body.anim-entrada .texto,
    body.anim-entrada .nota,
    body.anim-entrada .oficio,
    body.anim-entrada .boton,
    body.anim-entrada article,
    body.anim-entrada .cifra,
    body.anim-entrada .cierre,
    body.anim-entrada .banda,
    body.anim-entrada .gigante { animation: sube 0.9s cubic-bezier(.16,.84,.32,1) both; }
    body.anim-entrada .frase { animation-delay: 0.12s; }
    body.anim-entrada .texto { animation-delay: 0.22s; }
    body.anim-entrada .boton { animation-delay: 0.32s; }
    body.anim-entrada article:nth-child(1) { animation-delay: 0.2s; }
    body.anim-entrada article:nth-child(2) { animation-delay: 0.34s; }
    body.anim-entrada article:nth-child(3) { animation-delay: 0.48s; }
    body.anim-entrada .cierre,
    body.anim-entrada .banda { animation-delay: 0.4s; }`;
  }
  if (anim === "brillo") {
    return `@keyframes barrido { to { background-position: 220% 0; } }
    @keyframes halo {
      50% { box-shadow: 0 0 0 8px color-mix(in srgb, var(--acento) 0%, transparent), 0 0 28px var(--acento); }
    }
    body.anim-brillo h1 { color: var(--tinta); }
    body.anim-brillo .lado h1 { color: var(--sobre); }
    @supports ((-webkit-background-clip: text) or (background-clip: text)) {
      body.anim-brillo h1 {
        background-image: linear-gradient(105deg, var(--tinta) 0%, var(--tinta) 38%, var(--acento) 50%, var(--tinta) 62%, var(--tinta) 100%);
        background-size: 220% 100%;
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        animation: barrido 3.6s linear infinite;
      }
      body.anim-brillo .lado h1 {
        background-image: linear-gradient(105deg, var(--sobre) 0%, var(--sobre) 38%, #fff 50%, var(--sobre) 62%, var(--sobre) 100%);
      }
    }
    body.anim-brillo .boton,
    body.anim-brillo .regla { animation: halo 2.4s ease-in-out infinite; }`;
  }
  if (anim === "deriva") {
    return `@keyframes orbita {
      from { transform: translate3d(0, 0, 0) scale(1); }
      to { transform: translate3d(14vw, 8vh, 0) scale(1.3); }
    }
    .aura { position: fixed; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; }
    .aura i {
      position: absolute; width: 46vw; height: 46vw; border-radius: 50%;
      background: var(--acento); filter: blur(36px); opacity: 0.55;
      animation: orbita 14s ease-in-out infinite alternate;
    }
    .aura i:nth-child(1) { left: -8vw; top: -6vh; }
    .aura i:nth-child(2) {
      left: 48vw; top: 8vh; width: 34vw; height: 34vw;
      background: color-mix(in srgb, var(--tinta) 40%, var(--acento));
      animation-duration: 18s; animation-direction: alternate-reverse;
    }
    .aura i:nth-child(3) { left: 20vw; top: 58vh; width: 40vw; height: 40vw; opacity: 0.35; animation-duration: 22s; }
    ${capaAlta("deriva")}`;
  }
  if (anim === "flotar") {
    return `@keyframes flotar {
      from { transform: translateY(0); }
      to { transform: translateY(-14px); }
    }
    body.anim-flotar h1,
    body.anim-flotar article,
    body.anim-flotar .cifra,
    body.anim-flotar .boton { animation: flotar 4.6s ease-in-out infinite alternate; }
    body.anim-flotar article:nth-child(2),
    body.anim-flotar .cifra:nth-child(2) { animation-delay: .45s; }
    body.anim-flotar article:nth-child(3),
    body.anim-flotar .cifra:nth-child(3) { animation-duration: 5.6s; }`;
  }
  if (anim === "corte") {
    return `@keyframes corte {
      from { clip-path: inset(0 100% 0 0); }
      to { clip-path: inset(0 0 0 0); }
    }
    body.anim-corte h1,
    body.anim-corte .frase,
    body.anim-corte .nota,
    body.anim-corte article,
    body.anim-corte .cifra { animation: corte 1s cubic-bezier(.16,.84,.32,1) both; }
    body.anim-corte article:nth-child(2) { animation-delay: .15s; }
    body.anim-corte article:nth-child(3) { animation-delay: .3s; }
    body.anim-corte .cifra:nth-child(2) { animation-delay: .12s; }`;
  }
  if (anim === "marca") {
    return `@keyframes cinta { to { transform: translateX(-50%); } }
    body.anim-marca { padding-bottom: 3.4rem; }
    .cinta {
      position: fixed; left: 0; right: 0; bottom: 0; z-index: 3; overflow: hidden; pointer-events: none;
      background: var(--acento); color: var(--sobre);
    }
    .cinta span {
      display: inline-block; white-space: nowrap; padding: .7rem 0;
      font: 700 .82rem/1 var(--texto); letter-spacing: .16em; text-transform: uppercase;
      animation: cinta 22s linear infinite;
    }`;
  }
  if (anim === "latido") {
    return `@keyframes latido {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.07); }
    }
    body.anim-latido h1,
    body.anim-latido .boton,
    body.anim-latido .cifra b { animation: latido 2.2s ease-in-out infinite; display: inline-block; }
    body.anim-latido .cifra:nth-child(2) b { animation-delay: .25s; }
    body.anim-latido .cifra:nth-child(3) b { animation-delay: .5s; }`;
  }
  if (anim === "giro") {
    return `@keyframes giro {
      from { transform: rotate(-2deg); }
      to { transform: rotate(2deg); }
    }
    body.anim-giro h1,
    body.anim-giro article { animation: giro 5.5s ease-in-out infinite alternate; }
    body.anim-giro article:nth-child(2) { animation-duration: 7s; }
    body.anim-giro article:nth-child(3) { animation-duration: 4.4s; }`;
  }
  if (anim === "subrayado") {
    return `@keyframes subrayado {
      0%, 100% { transform: scaleX(0); }
      45%, 55% { transform: scaleX(1); }
    }
    body.anim-subrayado h1 { position: relative; }
    body.anim-subrayado h1::after {
      content: "";
      position: absolute; left: 0; bottom: .06em; width: 100%; height: .07em;
      background: var(--acento); transform-origin: left center;
      animation: subrayado 3.4s ease-in-out infinite;
    }`;
  }
  if (anim === "puntos") {
    return `@keyframes puntos { to { background-position: 36px 36px; } }
    .puntos {
      position: fixed; inset: 0; z-index: 0; pointer-events: none; opacity: .55;
      background-image: radial-gradient(circle, var(--acento) 1.6px, transparent 1.8px);
      background-size: 26px 26px;
      animation: puntos 9s linear infinite;
    }
    ${capaAlta("puntos")}`;
  }
  if (anim === "velo") {
    return `@keyframes velo {
      from { transform: translateX(-130%) rotate(14deg); }
      to { transform: translateX(130%) rotate(14deg); }
    }
    .velo {
      position: fixed; top: -30%; bottom: -30%; width: 28vw; z-index: 2; pointer-events: none;
      background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--tinta) 22%, transparent), transparent);
      animation: velo 7.5s ease-in-out infinite;
    }`;
  }
  return `@keyframes desplaza { to { background-position: 56px 56px, 56px 56px; } }
    .malla {
      position: fixed; inset: -30%; z-index: 0; pointer-events: none;
      background-image:
        linear-gradient(color-mix(in srgb, var(--acento) 45%, transparent) 1px, transparent 1px),
        linear-gradient(90deg, color-mix(in srgb, var(--acento) 45%, transparent) 1px, transparent 1px);
      background-size: 56px 56px;
      animation: desplaza 16s linear infinite;
      -webkit-mask-image: radial-gradient(circle at 25% 15%, #000 10%, transparent 68%);
      mask-image: radial-gradient(circle at 25% 15%, #000 10%, transparent 68%);
    }
    ${capaAlta("rejilla")}`;
}

function capaAnimacion(anim, nombre) {
  if (anim === "deriva") return `<div class="aura" aria-hidden="true"><i></i><i></i><i></i></div>`;
  if (anim === "rejilla") return `<div class="malla" aria-hidden="true"></div>`;
  if (anim === "velo") return `<div class="velo" aria-hidden="true"></div>`;
  if (anim === "puntos") return `<div class="puntos" aria-hidden="true"></div>`;
  if (anim === "marca") {
    const trozo = `${nombre} · `;
    const cinta = trozo.repeat(8);
    return `<div class="cinta" aria-hidden="true"><span>${cinta}${cinta}</span></div>`;
  }
  return "";
}

function documentoLanding(clase, css, cuerpo, p) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${p.nombre}</title>
  <link rel="preconnect" href="https://fonts.bunny.net">
  <link href="https://fonts.bunny.net/css?family=${p.fuente.hoja}" rel="stylesheet">
  <style>
    ${css}
    ${cssAnimacion(p.anim)}
  </style>
</head>
<body class="${clase} anim-${p.anim}">
${capaAnimacion(p.anim, p.nombre)}
${cuerpo}
</body>
</html>
`;
}

function baseCss(p) {
  return `:root {
      --fondo: ${p.fondo}; --tinta: ${p.tinta}; --acento: ${p.acento}; --sobre: ${p.sobre};
      --titulo: "${p.fuente.titulo}", Georgia, serif;
      --texto: "${p.fuente.texto}", "Segoe UI", sans-serif;
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { margin: 0; color: var(--tinta); color-scheme: ${p.esquema}; font-family: var(--texto); }
    a { color: inherit; }
    h1, h2, h3, article span, .gigante { font-family: var(--titulo); font-weight: 600; }
    .oficio { margin: 0 0 .7rem; color: var(--acento); letter-spacing: .16em; text-transform: uppercase; font: 700 .75rem/1.3 var(--texto); }
    .nota { max-width: 40rem; line-height: 1.55; }
    .cifras { display: flex; flex-wrap: wrap; gap: 1rem 2rem; margin: 1.2rem 0; }
    .cifra { margin: 0; }
    .cifra b { display: block; font-family: var(--titulo); font-size: clamp(2rem, 5vw, 3.4rem); line-height: .9; letter-spacing: -.04em; }
    .cifra span { display: block; margin-top: .25rem; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; }
    }`;
}

function htmlMarea(p) {
  const css = `${baseCss(p)}
    body { background: var(--fondo); overflow-x: hidden; }
    .cielo {
      position: fixed; inset: -25%; z-index: 0; pointer-events: none;
      background:
        radial-gradient(circle at 18% 20%, color-mix(in srgb, var(--acento) 70%, transparent), transparent 26%),
        radial-gradient(circle at 82% 8%, color-mix(in srgb, var(--tinta) 22%, transparent), transparent 24%),
        radial-gradient(circle at 70% 85%, color-mix(in srgb, var(--acento) 42%, transparent), transparent 28%);
      filter: blur(6px);
      animation: flota 16s ease-in-out infinite alternate;
    }
    @keyframes flota { to { transform: translate3d(6%, 4%, 0) scale(1.12); } }
    .marco { position: relative; z-index: 1; }
    nav, .hero, .rejilla, .cierre { width: min(1120px, calc(100% - 8vw)); margin-left: auto; margin-right: auto; }
    nav { display: flex; justify-content: space-between; align-items: center; padding: 1.4rem 0; font-weight: 700; }
    nav b { letter-spacing: 0.14em; text-transform: uppercase; font: 700 0.75rem/1 var(--texto); }
    .hero { min-height: 86vh; display: flex; flex-direction: column; justify-content: flex-end; padding-bottom: 4rem; }
    h1 { margin: 0; font-size: clamp(4.2rem, 13vw, 9.2rem); line-height: 0.84; letter-spacing: -0.055em; }
    .frase { max-width: 16em; margin: 1rem 0 0; font-size: clamp(1.35rem, 2.4vw, 2.05rem); line-height: 1.25; }
    .texto { max-width: 36rem; line-height: 1.55; opacity: 0.82; }
    .boton { display: inline-block; margin-top: 1.4rem; padding: 0.95rem 1.35rem; border-radius: 999px; background: var(--acento); color: var(--sobre); text-decoration: none; font-weight: 800; }
    .rejilla { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.9rem; padding-bottom: 3rem; }
    article {
      padding: 1.4rem 1.2rem 1.5rem; border-radius: 1.5rem;
      background: color-mix(in srgb, var(--fondo) 55%, transparent);
      border: 1px solid color-mix(in srgb, var(--tinta) 18%, transparent);
      backdrop-filter: blur(18px);
    }
    article span { display: block; color: var(--acento); font-family: var(--titulo); font-size: 2.6rem; line-height: 1; }
    article h3 { margin: 0.6rem 0 0; font-size: 1.45rem; }
    article p { margin: 0.4rem 0 0; line-height: 1.45; }
    .cierre {
      display: flex; justify-content: space-between; gap: 1.5rem; flex-wrap: wrap; align-items: end;
      margin-bottom: 2.5rem; padding: 1.8rem 1.5rem; border-radius: 1.8rem;
      background: linear-gradient(135deg, color-mix(in srgb, var(--acento) 78%, var(--fondo)), var(--acento));
      color: var(--sobre);
    }
    .cierre h2 { margin: 0; font-size: clamp(2rem, 4vw, 3.4rem); letter-spacing: -0.04em; line-height: 0.95; }
    .cierre p { margin: 0.25rem 0; font-weight: 700; }
    @media (max-width: 700px) { .hero { min-height: 78vh; } }`;
  const cuerpo = `<div class="cielo"></div>
<div class="marco">
  <nav><b>${p.nombre}</b><span>${p.ciudad}</span></nav>
  <header class="hero">
    ${p.oficio}
    <h1>${p.nombre}</h1>
    ${p.frase ? `<p class="frase">${p.frase}</p>` : ""}
    ${p.texto ? `<p class="texto">${p.texto}</p>` : ""}
    ${p.texto2}
    ${p.cifras}
    <p><a class="boton" href="${p.destino}">${p.boton}</a></p>
  </header>
  ${p.tarjetas ? `<section class="rejilla">${p.tarjetas}</section>` : ""}
  <section class="cierre" id="contacto">
    <h2>${p.frase || p.nombre}</h2>
    <div>${p.contacto}</div>
  </section>
</div>`;
  return documentoLanding("marea", css, cuerpo, p);
}

function htmlCartel(p) {
  const css = `${baseCss(p)}
    body { background: var(--fondo); }
    .lienzo { min-height: 100vh; display: grid; grid-template-columns: 1.05fr 0.95fr; }
    .lado {
      position: relative; overflow: hidden; background: var(--acento); color: var(--sobre);
      padding: 7vh 6vw; display: flex; flex-direction: column; justify-content: space-between; min-height: 100vh;
    }
    .lado .marca { position: relative; z-index: 1; letter-spacing: 0.16em; text-transform: uppercase; font: 700 0.78rem/1 var(--texto); }
    .lado h1 { position: relative; z-index: 1; margin: 0; font-size: clamp(3.4rem, 6.4vw, 6.4rem); line-height: 0.88; letter-spacing: -0.045em; }
    .gigante {
      position: absolute; right: -0.08em; bottom: -0.18em; z-index: 0;
      font-family: var(--titulo); font-size: 46vw; line-height: 0.7; opacity: 0.16;
    }
    .otro { padding: 7vh 5vw; display: flex; flex-direction: column; justify-content: center; }
    .frase { margin: 0 0 1.4rem; font-size: 1.35rem; line-height: 1.35; }
    article { display: grid; grid-template-columns: auto 1fr; gap: 0.9rem 1rem; align-items: start; padding: 1.15rem 0; border-top: 1px solid color-mix(in srgb, var(--tinta) 22%, transparent); }
    article span { font-family: var(--titulo); font-size: 1.8rem; color: var(--acento); line-height: 1; }
    article h3 { margin: 0; font-size: 1.35rem; }
    article p { margin: 0.3rem 0 0; grid-column: 2; }
    .pie { margin-top: 1.6rem; }
    .pie a, .boton { display: inline-block; margin: 0.35rem 0.8rem 0 0; font-weight: 800; }
    .boton { padding: 0.85rem 1.15rem; border-radius: 999px; background: var(--acento); color: var(--sobre); text-decoration: none; }
    @media (max-width: 800px) {
      .lienzo { grid-template-columns: 1fr; }
      .lado { min-height: 70vh; }
    }`;
  const cuerpo = `<div class="lienzo">
  <section class="lado">
    <p class="marca">${p.ciudad || p.nombre}</p>
    <h1>${p.nombre}</h1>
    <b class="gigante">${p.inicial}</b>
  </section>
  <section class="otro">
    ${p.oficio}
    ${p.frase ? `<p class="frase">${p.frase}</p>` : ""}
    ${p.texto ? `<p>${p.texto}</p>` : ""}
    ${p.texto2}
    ${p.cifras}
    ${p.tarjetas || ""}
    <div class="pie" id="contacto">
      <a class="boton" href="${p.destino}">${p.boton}</a>
      ${p.contacto}
    </div>
  </section>
</div>`;
  return documentoLanding("cartel", css, cuerpo, p);
}

function htmlRevista(p) {
  const css = `${baseCss(p)}
    body { background: var(--fondo); }
    .cabecera, .portada, .fila, .banda { width: min(1180px, calc(100% - 6vw)); margin-left: auto; margin-right: auto; }
    .cabecera {
      display: flex; justify-content: space-between; gap: 1rem; padding: 1rem 0;
      border-bottom: 1px solid color-mix(in srgb, var(--tinta) 22%, transparent);
      letter-spacing: 0.18em; text-transform: uppercase; font: 700 0.72rem/1 var(--texto);
    }
    .portada { padding: 6vh 0 3rem; }
    h1 { margin: 0; font-size: clamp(4.4rem, 12vw, 8.8rem); line-height: 0.82; letter-spacing: -0.055em; }
    .regla { width: 7.5rem; height: 0.7rem; margin: 1.1rem 0 1.2rem; background: var(--acento); }
    .frase { max-width: 28rem; margin: 0; font-size: clamp(1.3rem, 2vw, 1.8rem); line-height: 1.3; }
    .fila { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); border-top: 1px solid color-mix(in srgb, var(--tinta) 22%, transparent); }
    article { padding: 1.6rem 1.2rem 2rem 0; }
    article span { display: block; font-family: var(--titulo); font-size: clamp(3.5rem, 7vw, 5.5rem); line-height: 0.8; color: var(--acento); opacity: 0.45; }
    article h3 { margin: 0.2rem 0 0; font-size: 1.5rem; }
    .banda {
      margin-top: 1rem; margin-bottom: 0; width: 100%; max-width: none;
      padding: 2.4rem 8vw; background: var(--acento); color: var(--sobre);
      display: flex; justify-content: space-between; gap: 1.5rem; flex-wrap: wrap; align-items: end;
    }
    .banda h2 { margin: 0; font-size: clamp(2.2rem, 5vw, 4rem); letter-spacing: -0.04em; line-height: 0.9; }
    .banda a { font-weight: 800; }
    @media (max-width: 700px) { article { padding-right: 0; } }`;
  const cuerpo = `<header class="cabecera"><span>${p.nombre}</span><span>${p.ciudad}</span></header>
<section class="portada">
  ${p.oficio}
  <h1>${p.nombre}</h1>
  <div class="regla"></div>
  ${p.frase ? `<p class="frase">${p.frase}</p>` : ""}
  ${p.texto ? `<p class="frase">${p.texto}</p>` : ""}
  ${p.texto2}
  ${p.cifras}
  <p><a class="boton" href="${p.destino}" style="display:inline-block;margin-top:1.2rem;padding:.9rem 1.2rem;border-radius:999px;background:var(--acento);color:var(--sobre);text-decoration:none;font-weight:800">${p.boton}</a></p>
</section>
${p.tarjetas ? `<section class="fila">${p.tarjetas}</section>` : ""}
<section class="banda" id="contacto">
  <h2>${p.frase || p.nombre}</h2>
  <div>${p.contacto}</div>
</section>`;
  return documentoLanding("revista", css, cuerpo, p);
}

function htmlVitrina(p) {
  const css = `${baseCss(p)}
    body { background: var(--fondo); }
    .marco { width: min(1140px, calc(100% - 8vw)); margin: 0 auto; padding-bottom: 3rem; }
    nav { display: flex; justify-content: space-between; padding: 1.4rem 0; font-weight: 700; }
    .techo { display: grid; grid-template-columns: 1.4fr .7fr; gap: 2rem; align-items: end; min-height: 78vh; padding-bottom: 3rem; }
    .techo .cifras { flex-direction: column; align-items: flex-start; }
    h1 { margin: 0; font-size: clamp(3.8rem, 9vw, 7.4rem); line-height: .84; letter-spacing: -.05em; }
    .frase { font-size: clamp(1.25rem, 2vw, 1.7rem); max-width: 18em; }
    .mosaico { display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: .8rem; }
    .mosaico article:first-child { grid-row: span 2; }
    article {
      padding: 1.3rem; border-radius: 1.4rem; min-height: 9rem;
      background: color-mix(in srgb, var(--tinta) 8%, transparent);
      border: 1px solid color-mix(in srgb, var(--tinta) 16%, transparent);
    }
    article span { display: block; color: var(--acento); font-size: 2.2rem; line-height: 1; }
    article h3 { margin: .45rem 0 0; }
    .pie { display: flex; justify-content: space-between; gap: 1.5rem; flex-wrap: wrap; margin-top: 2rem; padding-top: 1.2rem; border-top: 1px solid color-mix(in srgb, var(--tinta) 20%, transparent); }
    .boton { display: inline-block; margin-top: .8rem; padding: .9rem 1.2rem; border-radius: 999px; background: var(--acento); color: var(--sobre); text-decoration: none; font-weight: 800; }
    @media (max-width: 800px) {
      .techo, .mosaico { grid-template-columns: 1fr; }
      .mosaico article:first-child { grid-row: auto; }
      .techo { min-height: 0; padding-top: 8vh; }
    }`;
  const cuerpo = `<div class="marco">
  <nav><b>${p.nombre}</b><span>${p.ciudad}</span></nav>
  <header class="techo">
    <div>
      ${p.oficio}
      <h1>${p.nombre}</h1>
      ${p.frase ? `<p class="frase">${p.frase}</p>` : ""}
      ${p.texto ? `<p class="nota">${p.texto}</p>` : ""}
      <p><a class="boton" href="${p.destino}">${p.boton}</a></p>
    </div>
    ${p.cifras}
  </header>
  ${p.texto2}
  ${p.tarjetas ? `<section class="mosaico">${p.tarjetas}</section>` : ""}
  <footer class="pie" id="contacto">${p.contacto}</footer>
</div>`;
  return documentoLanding("vitrina", css, cuerpo, p);
}

function htmlEstudio(p) {
  const css = `${baseCss(p)}
    body { background: var(--fondo); }
    .columna { width: min(680px, calc(100% - 12vw)); margin: 0 auto; padding: 10vh 0 4rem; text-align: center; }
    h1 { margin: 0; font-size: clamp(3.2rem, 8vw, 6rem); line-height: .88; letter-spacing: -.045em; }
    .frase { font-size: 1.35rem; }
    .lista { margin-top: 2.4rem; text-align: left; }
    article { padding: .9rem 0 .9rem 1rem; border-left: 3px solid var(--acento); }
    article span { color: var(--acento); }
    article h3 { display: inline; margin: 0 .5rem 0 .4rem; font-size: 1.25rem; }
    article p { margin: .25rem 0 0; }
    .cifras { justify-content: center; }
    .boton { display: inline-block; margin-top: 1rem; padding: .9rem 1.2rem; border-radius: 999px; background: var(--acento); color: var(--sobre); text-decoration: none; font-weight: 800; }
    #contacto { margin-top: 2rem; }`;
  const cuerpo = `<main class="columna">
  ${p.oficio}
  <h1>${p.nombre}</h1>
  ${p.frase ? `<p class="frase">${p.frase}</p>` : ""}
  ${p.texto ? `<p class="nota" style="margin-left:auto;margin-right:auto">${p.texto}</p>` : ""}
  ${p.texto2 ? `<div style="margin-left:auto;margin-right:auto">${p.texto2}</div>` : ""}
  ${p.cifras}
  ${p.tarjetas ? `<section class="lista">${p.tarjetas}</section>` : ""}
  <p><a class="boton" href="${p.destino}">${p.boton}</a></p>
  <div id="contacto">${p.contacto}</div>
</main>`;
  return documentoLanding("estudio", css, cuerpo, p);
}

function htmlFajas(p) {
  const css = `${baseCss(p)}
    body { background: var(--fondo); }
    .faja { padding: 7vh 8vw; }
    .llena { background: var(--acento); color: var(--sobre); }
    .llena .oficio { color: var(--sobre); }
    h1 { margin: 0; font-size: clamp(3.8rem, 11vw, 8rem); line-height: .84; letter-spacing: -.05em; }
    .faja article { display: grid; grid-template-columns: auto 1fr; gap: .3rem 1rem; align-items: baseline; padding: 1rem 0; border-top: 1px solid color-mix(in srgb, var(--tinta) 22%, transparent); }
    .faja article span { color: var(--acento); font-size: 1.8rem; }
    .faja article h3 { margin: 0; }
    .faja article p { grid-column: 2; margin: 0; }
    .boton { display: inline-block; margin-top: 1.2rem; padding: .9rem 1.2rem; border-radius: 999px; background: var(--fondo); color: var(--tinta); text-decoration: none; font-weight: 800; }
    @media (max-width: 700px) { .faja { padding: 6vh 6vw; } }`;
  const cuerpo = `<section class="faja llena">
  ${p.oficio}
  <h1>${p.nombre}</h1>
  ${p.frase ? `<p class="frase">${p.frase}</p>` : ""}
</section>
<section class="faja">
  ${p.texto ? `<p class="nota">${p.texto}</p>` : ""}
  ${p.texto2}
  ${p.cifras}
</section>
${p.tarjetas ? `<section class="faja">${p.tarjetas}</section>` : ""}
<section class="faja llena" id="contacto">
  <p><a class="boton" href="${p.destino}">${p.boton}</a></p>
  ${p.contacto}
</section>`;
  return documentoLanding("fajas", css, cuerpo, p);
}

function htmlPoster(p) {
  const css = `${baseCss(p)}
    body { background: var(--acento); }
    .poster { min-height: 100vh; padding: 1rem; }
    .hoja {
      min-height: calc(100vh - 2rem); background: var(--fondo); color: var(--tinta);
      padding: 7vh 6vw; display: flex; flex-direction: column; justify-content: space-between; gap: 2rem;
    }
    h1 { margin: 0; font-size: clamp(3.8rem, 11vw, 8.2rem); line-height: .82; letter-spacing: -.05em; }
    .frase { font-size: clamp(1.2rem, 2vw, 1.7rem); max-width: 16em; }
    .pie { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: .8rem; }
    article span { display: block; color: var(--acento); font-size: 1.5rem; }
    article h3 { margin: .2rem 0 0; font-size: 1.2rem; }
    .boton { display: inline-block; margin-top: 1rem; padding: .85rem 1.15rem; border-radius: 999px; background: var(--acento); color: var(--sobre); text-decoration: none; font-weight: 800; }`;
  const cuerpo = `<div class="poster"><div class="hoja">
  <header>
    ${p.oficio}
    <h1>${p.nombre}</h1>
    ${p.frase ? `<p class="frase">${p.frase}</p>` : ""}
    ${p.texto ? `<p class="nota">${p.texto}</p>` : ""}
    ${p.texto2}
    ${p.cifras}
    <p><a class="boton" href="${p.destino}">${p.boton}</a></p>
  </header>
  ${p.tarjetas ? `<section class="pie">${p.tarjetas}</section>` : ""}
  <footer id="contacto">${p.contacto}</footer>
</div></div>`;
  return documentoLanding("poster", css, cuerpo, p);
}

function htmlRiel(p) {
  const css = `${baseCss(p)}
    body { background: var(--fondo); }
    .riel { display: grid; grid-template-columns: minmax(15rem, 30vw) 1fr; min-height: 100vh; }
    .carril {
      position: sticky; top: 0; height: 100vh; box-sizing: border-box;
      background: var(--acento); color: var(--sobre);
      padding: 5vh 1.4rem; display: flex; flex-direction: column; justify-content: space-between;
    }
    .carril .oficio { color: var(--sobre); }
    .carril h1 { margin: 0; font-size: clamp(2.4rem, 4vw, 4.2rem); line-height: .88; letter-spacing: -.04em; }
    .cuerpo { padding: 7vh 6vw 4rem; }
    .cuerpo article { padding: 1rem 0; border-bottom: 1px solid color-mix(in srgb, var(--tinta) 22%, transparent); }
    .cuerpo article span { color: var(--acento); font-size: 1.4rem; margin-right: .6rem; }
    .cuerpo article h3 { display: inline; margin: 0; }
    .boton { display: inline-block; padding: .8rem 1.1rem; border-radius: 999px; background: var(--fondo); color: var(--tinta); text-decoration: none; font-weight: 800; }
    @media (max-width: 800px) {
      .riel { grid-template-columns: 1fr; }
      .carril { position: relative; height: auto; }
    }`;
  const cuerpo = `<div class="riel">
  <aside class="carril">
    <div>
      ${p.oficio}
      <h1>${p.nombre}</h1>
      ${p.frase ? `<p>${p.frase}</p>` : ""}
    </div>
    <div>
      <p><a class="boton" href="${p.destino}">${p.boton}</a></p>
      <div id="contacto">${p.contacto}</div>
    </div>
  </aside>
  <main class="cuerpo">
    ${p.texto ? `<p class="nota">${p.texto}</p>` : ""}
    ${p.texto2}
    ${p.cifras}
    ${p.tarjetas || ""}
  </main>
</div>`;
  return documentoLanding("riel", css, cuerpo, p);
}

function htmlPasos(p) {
  const css = `${baseCss(p)}
    body { background: var(--fondo); }
    .via { width: min(820px, calc(100% - 10vw)); margin: 0 auto; padding: 8vh 0 4rem; }
    h1 { margin: 0; font-size: clamp(3.4rem, 9vw, 6.6rem); line-height: .86; letter-spacing: -.05em; }
    .linea { margin-top: 2rem; margin-left: .4rem; border-left: 2px solid var(--acento); padding-left: 1.3rem; }
    .linea article { padding: 0 0 1.5rem; }
    .linea article span { display: block; color: var(--acento); font-size: 1.35rem; }
    .linea article h3 { margin: .15rem 0 0; }
    .boton { display: inline-block; margin-top: 1rem; padding: .85rem 1.15rem; border-radius: 999px; background: var(--acento); color: var(--sobre); text-decoration: none; font-weight: 800; }
    #contacto { margin-top: 2rem; }`;
  const cuerpo = `<main class="via">
  ${p.oficio}
  <h1>${p.nombre}</h1>
  ${p.frase ? `<p class="frase">${p.frase}</p>` : ""}
  ${p.texto ? `<p class="nota">${p.texto}</p>` : ""}
  ${p.texto2}
  ${p.cifras}
  <p><a class="boton" href="${p.destino}">${p.boton}</a></p>
  ${p.tarjetas ? `<section class="linea">${p.tarjetas}</section>` : ""}
  <div id="contacto">${p.contacto}</div>
</main>`;
  return documentoLanding("pasos", css, cuerpo, p);
}

function textoLanding(valor, tope, aviso) {
  const limpio = String(valor || "").trim();
  if (limpio.length > tope) return { error: aviso };
  return { texto: limpio };
}

function generarLanding(datos) {
  const nombre = String(datos.nombre || "").trim();
  if (!nombre) return { error: "Hace falta el nombre de la empresa.", html: "" };
  if (nombre.length > 80) return { error: "El nombre pasa de 80 caracteres.", html: "" };
  const fondo = colorHex(datos.fondo);
  const tinta = colorHex(datos.tinta);
  const acento = colorHex(datos.acento);
  if (!fondo || !tinta || !acento) return { error: "Los tres colores tienen que ser #rrggbb.", html: "" };
  const frase = textoLanding(datos.frase, 180, "La frase pasa de 180 caracteres.");
  const texto = textoLanding(datos.texto, 800, "El párrafo pasa de 800 caracteres.");
  const texto2 = textoLanding(datos.texto2, 800, "El segundo párrafo pasa de 800 caracteres.");
  const oficio = textoLanding(datos.oficio, 40, "El oficio pasa de 40 caracteres.");
  const ciudad = textoLanding(datos.ciudad, 60, "La ciudad pasa de 60 caracteres.");
  const direccion = textoLanding(datos.direccion, 120, "La dirección pasa de 120 caracteres.");
  const horario = textoLanding(datos.horario, 80, "El horario pasa de 80 caracteres.");
  const largo = [frase, texto, texto2, oficio, ciudad, direccion, horario].find((pieza) => pieza.error);
  if (largo) return { error: largo.error, html: "" };
  const telefono = String(datos.telefono || "").trim();
  if (telefono.length > 30) return { error: "El teléfono pasa de 30 caracteres.", html: "" };
  const email = String(datos.email || "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "El correo no tiene forma de correo.", html: "" };
  }
  const servicios = (datos.servicios || [])
    .slice(0, 6)
    .map((servicio) => ({
      titulo: String(servicio.titulo || "").trim(),
      linea: String(servicio.linea || "").trim(),
    }))
    .filter((servicio) => servicio.titulo);
  if (servicios.some((servicio) => servicio.titulo.length > 60 || servicio.linea.length > 180)) {
    return { error: "Un servicio pasa del tamaño previsto.", html: "" };
  }
  const cifras = (datos.cifras || [])
    .slice(0, 3)
    .map((cifra) => ({
      numero: String(cifra.numero || "").trim(),
      etiqueta: String(cifra.etiqueta || "").trim(),
    }))
    .filter((cifra) => cifra.numero);
  if (cifras.some((cifra) => cifra.numero.length > 16 || cifra.etiqueta.length > 32)) {
    return { error: "Una cifra pasa del tamaño previsto.", html: "" };
  }
  const botonTexto = String(datos.boton || "").trim() || "Contactar";
  if (botonTexto.length > 24) return { error: "El botón pasa de 24 caracteres.", html: "" };
  const destino = email ? `mailto:${encodeURIComponent(email)}` : telefono ? `tel:${telefono.replace(/[^\d+]/g, "")}` : "#contacto";
  const disenos = ["marea", "cartel", "revista", "vitrina", "estudio", "fajas", "poster", "riel", "pasos"];
  const diseno = disenos.includes(datos.diseno) ? datos.diseno : "marea";
  const animaciones = ["quieta", "entrada", "brillo", "deriva", "rejilla", "flotar", "corte", "marca", "velo", "latido", "giro", "subrayado", "puntos"];
  const pedida = datos.animacion === "estática" || datos.animacion === "estatica" ? "quieta" : datos.animacion;
  const anim = animaciones.includes(pedida) ? pedida : "deriva";
  const fuente = FUENTES_LANDING[datos.fuente] || FUENTES_LANDING.editorial;
  const tarjetas = servicios
    .map(
      (servicio, indice) => `<article>
        <span>${String(indice + 1).padStart(2, "0")}</span>
        <h3>${escaparHtml(servicio.titulo)}</h3>
        ${servicio.linea ? `<p>${escaparHtml(servicio.linea)}</p>` : ""}
      </article>`
    )
    .join("\n");
  const contacto = [
    ciudad.texto ? `<p>${escaparHtml(ciudad.texto)}</p>` : "",
    direccion.texto ? `<p>${escaparHtml(direccion.texto)}</p>` : "",
    horario.texto ? `<p>${escaparHtml(horario.texto)}</p>` : "",
    telefono ? `<p><a href="tel:${escaparHtml(telefono.replace(/[^\d+]/g, ""))}">${escaparHtml(telefono)}</a></p>` : "",
    email ? `<p><a href="mailto:${escaparHtml(email)}">${escaparHtml(email)}</a></p>` : "",
  ].join("\n") || `<p>${escaparHtml(nombre)}</p>`;
  const cifrasHtml = cifras
    .map((cifra) => `<p class="cifra"><b>${escaparHtml(cifra.numero)}</b>${cifra.etiqueta ? `<span>${escaparHtml(cifra.etiqueta)}</span>` : ""}</p>`)
    .join("\n");
  const pieza = {
    nombre: escaparHtml(nombre),
    frase: escaparHtml(frase.texto),
    texto: escaparHtml(texto.texto),
    texto2: texto2.texto ? `<p class="nota">${escaparHtml(texto2.texto)}</p>` : "",
    oficio: oficio.texto ? `<p class="oficio">${escaparHtml(oficio.texto)}</p>` : "",
    cifras: cifrasHtml ? `<div class="cifras">${cifrasHtml}</div>` : "",
    ciudad: escaparHtml(ciudad.texto),
    boton: escaparHtml(botonTexto),
    destino,
    inicial: escaparHtml(Array.from(nombre)[0] || ""),
    tarjetas,
    contacto,
    fondo,
    tinta,
    acento,
    sobre: tintaSobre(acento),
    esquema: tintaSobre(fondo) === "#ffffff" ? "dark" : "light",
    anim,
    fuente,
  };
  const plantillas = {
    marea: htmlMarea,
    cartel: htmlCartel,
    revista: htmlRevista,
    vitrina: htmlVitrina,
    estudio: htmlEstudio,
    fajas: htmlFajas,
    poster: htmlPoster,
    riel: htmlRiel,
    pasos: htmlPasos,
  };
  const html = plantillas[diseno](pieza);
  return { error: "", html, diseno, animacion: anim, fuente: FUENTES_LANDING[datos.fuente] ? datos.fuente : "editorial" };
}

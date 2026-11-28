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
    body.anim-entrada .boton,
    body.anim-entrada article,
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
    body.anim-deriva .marco,
    body.anim-deriva .lienzo,
    body.anim-deriva .cabecera,
    body.anim-deriva .portada,
    body.anim-deriva .fila,
    body.anim-deriva .banda { position: relative; z-index: 1; }`;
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
    body.anim-rejilla .marco,
    body.anim-rejilla .lienzo,
    body.anim-rejilla .cabecera,
    body.anim-rejilla .portada,
    body.anim-rejilla .fila,
    body.anim-rejilla .banda { position: relative; z-index: 1; }`;
}

function capaAnimacion(anim) {
  if (anim === "deriva") return `<div class="aura" aria-hidden="true"><i></i><i></i><i></i></div>`;
  if (anim === "rejilla") return `<div class="malla" aria-hidden="true"></div>`;
  return "";
}

function documentoLanding(clase, css, cuerpo, titulo, anim) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${titulo}</title>
  <link rel="preconnect" href="https://fonts.bunny.net">
  <link href="https://fonts.bunny.net/css?family=fraunces:500,600,700|manrope:400,500,700" rel="stylesheet">
  <style>
    ${css}
    ${cssAnimacion(anim)}
  </style>
</head>
<body class="${clase} anim-${anim}">
${capaAnimacion(anim)}
${cuerpo}
</body>
</html>
`;
}

function baseCss(fondo, tinta, acento, sobre, esquema) {
  return `:root { --fondo: ${fondo}; --tinta: ${tinta}; --acento: ${acento}; --sobre: ${sobre}; }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { margin: 0; color: var(--tinta); color-scheme: ${esquema}; font-family: Manrope, "Segoe UI", sans-serif; }
    a { color: inherit; }
    h1, h2, h3 { font-family: Fraunces, Georgia, serif; font-weight: 600; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; }
    }`;
}

function htmlMarea(p) {
  const css = `${baseCss(p.fondo, p.tinta, p.acento, p.sobre, p.esquema)}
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
    nav b { letter-spacing: 0.14em; text-transform: uppercase; font: 700 0.75rem/1 Manrope, sans-serif; }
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
    article span { display: block; color: var(--acento); font-family: Fraunces, Georgia, serif; font-size: 2.6rem; line-height: 1; }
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
    <h1>${p.nombre}</h1>
    ${p.frase ? `<p class="frase">${p.frase}</p>` : ""}
    ${p.texto ? `<p class="texto">${p.texto}</p>` : ""}
    <p><a class="boton" href="${p.destino}">${p.boton}</a></p>
  </header>
  ${p.tarjetas ? `<section class="rejilla">${p.tarjetas}</section>` : ""}
  <section class="cierre" id="contacto">
    <h2>${p.frase || p.nombre}</h2>
    <div>${p.contacto}</div>
  </section>
</div>`;
  return documentoLanding("marea", css, cuerpo, p.nombre, p.anim);
}

function htmlCartel(p) {
  const css = `${baseCss(p.fondo, p.tinta, p.acento, p.sobre, p.esquema)}
    body { background: var(--fondo); }
    .lienzo { min-height: 100vh; display: grid; grid-template-columns: 1.05fr 0.95fr; }
    .lado {
      position: relative; overflow: hidden; background: var(--acento); color: var(--sobre);
      padding: 7vh 6vw; display: flex; flex-direction: column; justify-content: space-between; min-height: 100vh;
    }
    .lado .marca { position: relative; z-index: 1; letter-spacing: 0.16em; text-transform: uppercase; font: 700 0.78rem/1 Manrope, sans-serif; }
    .lado h1 { position: relative; z-index: 1; margin: 0; font-size: clamp(3.4rem, 6.4vw, 6.4rem); line-height: 0.88; letter-spacing: -0.045em; }
    .gigante {
      position: absolute; right: -0.08em; bottom: -0.18em; z-index: 0;
      font-family: Fraunces, Georgia, serif; font-size: 46vw; line-height: 0.7; opacity: 0.16;
    }
    .otro { padding: 7vh 5vw; display: flex; flex-direction: column; justify-content: center; }
    .frase { margin: 0 0 1.4rem; font-size: 1.35rem; line-height: 1.35; }
    article { display: grid; grid-template-columns: auto 1fr; gap: 0.9rem 1rem; align-items: start; padding: 1.15rem 0; border-top: 1px solid color-mix(in srgb, var(--tinta) 22%, transparent); }
    article span { font-family: Fraunces, Georgia, serif; font-size: 1.8rem; color: var(--acento); line-height: 1; }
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
    ${p.frase ? `<p class="frase">${p.frase}</p>` : ""}
    ${p.texto ? `<p>${p.texto}</p>` : ""}
    ${p.tarjetas || ""}
    <div class="pie" id="contacto">
      <a class="boton" href="${p.destino}">${p.boton}</a>
      ${p.contacto}
    </div>
  </section>
</div>`;
  return documentoLanding("cartel", css, cuerpo, p.nombre, p.anim);
}

function htmlRevista(p) {
  const css = `${baseCss(p.fondo, p.tinta, p.acento, p.sobre, p.esquema)}
    body { background: var(--fondo); }
    .cabecera, .portada, .fila, .banda { width: min(1180px, calc(100% - 6vw)); margin-left: auto; margin-right: auto; }
    .cabecera {
      display: flex; justify-content: space-between; gap: 1rem; padding: 1rem 0;
      border-bottom: 1px solid color-mix(in srgb, var(--tinta) 22%, transparent);
      letter-spacing: 0.18em; text-transform: uppercase; font: 700 0.72rem/1 Manrope, sans-serif;
    }
    .portada { padding: 6vh 0 3rem; }
    h1 { margin: 0; font-size: clamp(4.4rem, 12vw, 8.8rem); line-height: 0.82; letter-spacing: -0.055em; }
    .regla { width: 7.5rem; height: 0.7rem; margin: 1.1rem 0 1.2rem; background: var(--acento); }
    .frase { max-width: 28rem; margin: 0; font-size: clamp(1.3rem, 2vw, 1.8rem); line-height: 1.3; }
    .fila { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); border-top: 1px solid color-mix(in srgb, var(--tinta) 22%, transparent); }
    article { padding: 1.6rem 1.2rem 2rem 0; }
    article span { display: block; font-family: Fraunces, Georgia, serif; font-size: clamp(3.5rem, 7vw, 5.5rem); line-height: 0.8; color: var(--acento); opacity: 0.45; }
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
  <h1>${p.nombre}</h1>
  <div class="regla"></div>
  ${p.frase ? `<p class="frase">${p.frase}</p>` : ""}
  ${p.texto ? `<p class="frase">${p.texto}</p>` : ""}
  <p><a class="boton" href="${p.destino}" style="display:inline-block;margin-top:1.2rem;padding:.9rem 1.2rem;border-radius:999px;background:var(--acento);color:var(--sobre);text-decoration:none;font-weight:800">${p.boton}</a></p>
</section>
${p.tarjetas ? `<section class="fila">${p.tarjetas}</section>` : ""}
<section class="banda" id="contacto">
  <h2>${p.frase || p.nombre}</h2>
  <div>${p.contacto}</div>
</section>`;
  return documentoLanding("revista", css, cuerpo, p.nombre, p.anim);
}

function generarLanding(datos) {
  const nombre = String(datos.nombre || "").trim();
  if (!nombre) return { error: "Hace falta el nombre de la empresa.", html: "" };
  const fondo = colorHex(datos.fondo);
  const tinta = colorHex(datos.tinta);
  const acento = colorHex(datos.acento);
  if (!fondo || !tinta || !acento) return { error: "Los tres colores tienen que ser #rrggbb.", html: "" };
  const frase = String(datos.frase || "").trim();
  const texto = String(datos.texto || "").trim();
  const ciudad = String(datos.ciudad || "").trim();
  const telefono = String(datos.telefono || "").trim();
  const email = String(datos.email || "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "El correo no tiene forma de correo.", html: "" };
  }
  const servicios = (datos.servicios || [])
    .map((servicio) => ({
      titulo: String(servicio.titulo || "").trim(),
      linea: String(servicio.linea || "").trim(),
    }))
    .filter((servicio) => servicio.titulo);
  const botonTexto = String(datos.boton || "").trim() || "Contactar";
  const destino = email ? `mailto:${encodeURIComponent(email)}` : telefono ? `tel:${telefono.replace(/[^\d+]/g, "")}` : "#contacto";
  const disenos = ["marea", "cartel", "revista"];
  const diseno = disenos.includes(datos.diseno) ? datos.diseno : "marea";
  const animaciones = ["quieta", "entrada", "brillo", "deriva", "rejilla"];
  const anim = animaciones.includes(datos.animacion) ? datos.animacion : "deriva";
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
    ciudad ? `<p>${escaparHtml(ciudad)}</p>` : "",
    telefono ? `<p><a href="tel:${escaparHtml(telefono.replace(/[^\d+]/g, ""))}">${escaparHtml(telefono)}</a></p>` : "",
    email ? `<p><a href="mailto:${escaparHtml(email)}">${escaparHtml(email)}</a></p>` : "",
  ].join("\n") || `<p>${escaparHtml(nombre)}</p>`;
  const pieza = {
    nombre: escaparHtml(nombre),
    frase: escaparHtml(frase),
    texto: escaparHtml(texto),
    ciudad: escaparHtml(ciudad),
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
  };
  const html = diseno === "cartel" ? htmlCartel(pieza) : diseno === "revista" ? htmlRevista(pieza) : htmlMarea(pieza);
  return { error: "", html, diseno, animacion: anim };
}

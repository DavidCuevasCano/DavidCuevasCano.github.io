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
  const inicial = escaparHtml(Array.from(nombre)[0] || "");
  const esquema = tintaSobre(fondo) === "#ffffff" ? "dark" : "light";
  const efectos = ["aurora", "rejilla", "orbita", "pulso", "calma"];
  const efecto = efectos.includes(datos.efecto) ? datos.efecto : "aurora";
  const generador = "https://davidcuevascano.github.io/herramientas/landing/";
  const tarjetas = servicios
    .map(
      (servicio, indice) => `<article>
        <span>${String(indice + 1).padStart(2, "0")}</span>
        <h3>${escaparHtml(servicio.titulo)}</h3>
        ${servicio.linea ? `<p>${escaparHtml(servicio.linea)}</p>` : ""}
      </article>`
    )
    .join("\n");
  const datosContacto = [
    ciudad ? `<p>${escaparHtml(ciudad)}</p>` : "",
    telefono ? `<p><a href="tel:${escaparHtml(telefono.replace(/[^\d+]/g, ""))}">${escaparHtml(telefono)}</a></p>` : "",
    email ? `<p><a href="mailto:${escaparHtml(email)}">${escaparHtml(email)}</a></p>` : "",
  ].join("\n");
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escaparHtml(nombre)}</title>
  <meta name="description" content="${escaparHtml(frase || texto || nombre)}">
  <link rel="preconnect" href="https://fonts.bunny.net">
  <link href="https://fonts.bunny.net/css?family=fraunces:500,600,700|manrope:400,500,700" rel="stylesheet">
  <style>
    :root { --fondo: ${fondo}; --tinta: ${tinta}; --acento: ${acento}; --sobre: ${tintaSobre(acento)}; }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      color: var(--tinta);
      color-scheme: ${esquema};
      font-family: Manrope, "Segoe UI", sans-serif;
      background:
        radial-gradient(920px 520px at 100% -8%, color-mix(in srgb, var(--acento) 34%, transparent), transparent 58%),
        radial-gradient(680px 420px at -12% 18%, color-mix(in srgb, var(--tinta) 8%, transparent), transparent 60%),
        var(--fondo);
    }
    a { color: inherit; }
    .barra {
      position: sticky;
      top: 0;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.8rem 1.2rem;
      background: color-mix(in srgb, var(--fondo) 78%, transparent);
      border-bottom: 1px solid color-mix(in srgb, var(--tinta) 12%, transparent);
      backdrop-filter: blur(16px);
    }
    .marca {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      min-width: 0;
      color: inherit;
      font-weight: 700;
      text-decoration: none;
    }
    .marca i {
      display: grid;
      place-items: center;
      width: 2rem;
      height: 2rem;
      flex: 0 0 auto;
      border-radius: 0.65rem;
      background: var(--acento);
      color: var(--sobre);
      font-style: normal;
      font-family: Fraunces, Georgia, serif;
    }
    .marca span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .portada, .servicios, .cierre, footer { width: min(1080px, calc(100% - 2.4rem)); margin-left: auto; margin-right: auto; }
    .portada {
      display: grid;
      grid-template-columns: 1.35fr 0.75fr;
      gap: 1.6rem;
      align-items: stretch;
      padding: 3.2rem 0 2.4rem;
    }
    .kicker {
      margin: 0 0 0.8rem;
      color: var(--acento);
      letter-spacing: 0.16em;
      text-transform: uppercase;
      font: 700 0.74rem/1 Manrope, sans-serif;
    }
    h1 {
      margin: 0;
      font-family: Fraunces, Georgia, serif;
      font-weight: 600;
      font-size: clamp(3rem, 7vw, 5.6rem);
      letter-spacing: -0.045em;
      line-height: 0.92;
      overflow-wrap: anywhere;
    }
    .frase { max-width: 36rem; margin: 1rem 0 0; font-size: 1.35rem; line-height: 1.35; }
    .texto { max-width: 38rem; margin: 0.8rem 0 0; line-height: 1.55; opacity: 0.82; }
    .acciones { display: flex; flex-wrap: wrap; gap: 0.55rem; margin-top: 1.4rem; }
    .boton {
      display: inline-flex;
      align-items: center;
      padding: 0.82rem 1.15rem;
      border-radius: 999px;
      background: var(--acento);
      color: var(--sobre);
      text-decoration: none;
      font-weight: 700;
    }
    .fantasma {
      background: transparent;
      color: var(--tinta);
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--tinta) 35%, transparent);
    }
    .sello {
      position: relative;
      overflow: hidden;
      display: grid;
      place-items: center;
      min-height: 240px;
      border-radius: 1.8rem;
      color: var(--sobre);
      background:
        radial-gradient(circle at 18% 12%, color-mix(in srgb, var(--sobre) 42%, transparent), transparent 26%),
        linear-gradient(155deg, var(--acento), color-mix(in srgb, var(--acento) 42%, var(--fondo)));
    }
    .sello::after {
      content: "";
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(-28deg, transparent, transparent 16px, color-mix(in srgb, var(--sobre) 16%, transparent) 16px, color-mix(in srgb, var(--sobre) 16%, transparent) 17px);
    }
    .sello b {
      position: relative;
      z-index: 1;
      font-family: Fraunces, Georgia, serif;
      font-size: clamp(5rem, 12vw, 8rem);
      font-weight: 600;
      line-height: 0.8;
    }
    .ui { position: relative; min-height: 100vh; }
    .velo { position: fixed; inset: 0; pointer-events: none; z-index: 0; }
    .portada, .cierre, footer { position: relative; z-index: 1; }
    .fx, .interruptor { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    .efectos { display: flex; flex-wrap: wrap; gap: 0.3rem; }
    .efectos label, .cerrar {
      padding: 0.32rem 0.6rem;
      border-radius: 999px;
      border: 1px solid color-mix(in srgb, var(--tinta) 28%, transparent);
      font: 700 0.72rem/1 Manrope, sans-serif;
      cursor: pointer;
    }
    #fx-aurora:checked ~ .ui label[for="fx-aurora"],
    #fx-rejilla:checked ~ .ui label[for="fx-rejilla"],
    #fx-orbita:checked ~ .ui label[for="fx-orbita"],
    #fx-pulso:checked ~ .ui label[for="fx-pulso"],
    #fx-calma:checked ~ .ui label[for="fx-calma"] { background: var(--acento); color: var(--sobre); border-color: transparent; }
    #fx-aurora:checked ~ .ui .velo {
      background:
        radial-gradient(ellipse 42% 38% at 12% 18%, color-mix(in srgb, var(--acento) 72%, transparent), transparent 70%),
        radial-gradient(ellipse 36% 42% at 88% 8%, color-mix(in srgb, var(--tinta) 24%, transparent), transparent 72%),
        radial-gradient(ellipse 48% 36% at 72% 92%, color-mix(in srgb, var(--acento) 48%, transparent), transparent 74%);
      animation: deriva 16s ease-in-out infinite alternate;
    }
    #fx-rejilla:checked ~ .ui .velo {
      background-image:
        linear-gradient(color-mix(in srgb, var(--acento) 34%, transparent) 1px, transparent 1px),
        linear-gradient(90deg, color-mix(in srgb, var(--acento) 34%, transparent) 1px, transparent 1px);
      background-size: 46px 46px;
      mask-image: radial-gradient(ellipse at 50% 28%, #000 15%, transparent 72%);
    }
    #fx-orbita:checked ~ .ui .sello::before {
      content: "";
      position: absolute;
      width: 145%;
      height: 145%;
      border-radius: 50%;
      border: 2px solid color-mix(in srgb, var(--sobre) 70%, transparent);
      border-right-color: transparent;
      animation: giro 12s linear infinite;
      z-index: 1;
    }
    #fx-pulso:checked ~ .ui .sello { animation: pulso 3.2s ease-in-out infinite; }
    @keyframes deriva {
      from { transform: translate3d(-3%, -2%, 0) scale(1); }
      to { transform: translate3d(4%, 3%, 0) scale(1.12); }
    }
    @keyframes giro { to { transform: rotate(360deg); } }
    @keyframes pulso {
      0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--acento) 0%, transparent); }
      50% { box-shadow: 0 0 42px 8px color-mix(in srgb, var(--acento) 55%, transparent); }
    }
    .taller {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 6;
      overflow: auto;
      background: color-mix(in srgb, var(--fondo) 90%, #000);
      backdrop-filter: blur(14px);
    }
    #abrir-taller:checked ~ .ui .taller { display: block; }
    .taller-caja { width: min(1080px, calc(100% - 2.4rem)); margin: 1.2rem auto 2rem; }
    .taller-top { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 0.8rem; }
    .taller iframe { width: 100%; height: 720px; margin-top: 0.8rem; border: 0; border-radius: 1rem; background: var(--fondo); }
    .servicios { padding-bottom: 1.4rem; }
    .rejilla { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.75rem; }
    article {
      padding: 1.15rem 1.05rem 1.25rem;
      border-radius: 1.15rem;
      background: color-mix(in srgb, var(--tinta) 7%, transparent);
      border: 1px solid color-mix(in srgb, var(--tinta) 14%, transparent);
    }
    article span {
      display: block;
      color: var(--acento);
      font-family: Fraunces, Georgia, serif;
      font-size: 1.8rem;
      line-height: 1;
    }
    article h3 { margin: 0.65rem 0 0; font-size: 1.2rem; }
    article p { margin: 0.4rem 0 0; line-height: 1.45; opacity: 0.82; }
    .cierre { padding-bottom: 1rem; }
    .panel {
      display: grid;
      grid-template-columns: 1.2fr 0.8fr;
      gap: 1.2rem;
      align-items: end;
      padding: 1.7rem 1.4rem;
      border-radius: 1.5rem;
      background: color-mix(in srgb, var(--acento) 16%, var(--fondo));
      border: 1px solid color-mix(in srgb, var(--acento) 48%, transparent);
    }
    .panel h2 {
      margin: 0;
      font-family: Fraunces, Georgia, serif;
      font-size: clamp(2rem, 4vw, 3.1rem);
      font-weight: 600;
      letter-spacing: -0.04em;
      line-height: 1;
    }
    .datos p { margin: 0.35rem 0; font-size: 1.08rem; font-weight: 700; }
    .datos a { text-decoration-thickness: 1px; text-underline-offset: 0.18em; }
    footer { padding: 0.4rem 0 2rem; opacity: 0.66; font-size: 0.88rem; }
    @media (max-width: 800px) {
      .portada, .panel { grid-template-columns: 1fr; }
      .sello { min-height: 150px; }
    }
    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      .velo, .sello, .sello::before { animation: none; }
    }
  </style>
</head>
<body>
  ${efectos.map((id) => `<input class="fx" type="radio" name="fx" id="fx-${id}"${id === efecto ? " checked" : ""}>`).join("\n  ")}
  <input class="interruptor" type="checkbox" id="abrir-taller">
  <div class="ui">
  <div class="velo" aria-hidden="true"></div>
  <div class="barra">
    <a class="marca" href="#inicio"><i>${inicial}</i><span>${escaparHtml(nombre)}</span></a>
    <div class="efectos">
      <label for="fx-aurora">Aurora</label>
      <label for="fx-rejilla">Rejilla</label>
      <label for="fx-orbita">Órbita</label>
      <label for="fx-pulso">Pulso</label>
      <label for="fx-calma">Calma</label>
    </div>
    <a class="boton" href="${destino}">${escaparHtml(botonTexto)}</a>
  </div>
  <header class="portada" id="inicio">
    <div>
      ${ciudad ? `<p class="kicker">${escaparHtml(ciudad)}</p>` : ""}
      <h1>${escaparHtml(nombre)}</h1>
      ${frase ? `<p class="frase">${escaparHtml(frase)}</p>` : ""}
      ${texto ? `<p class="texto">${escaparHtml(texto)}</p>` : ""}
      <p class="acciones">
        <a class="boton" href="${destino}">${escaparHtml(botonTexto)}</a>
        <label class="boton fantasma" for="abrir-taller">Servicios</label>
      </p>
    </div>
    <div class="sello" aria-hidden="true"><b>${inicial}</b></div>
  </header>
  <section class="taller" id="servicios">
    <div class="taller-caja">
      <div class="taller-top">
        <p class="kicker">Servicios</p>
        <label class="cerrar" for="abrir-taller">Cerrar</label>
      </div>
      ${tarjetas ? `<div class="rejilla">\n${tarjetas}\n</div>` : `<p>Todavía no hay servicios escritos.</p>`}
      <p class="kicker">Generador</p>
      <iframe src="${generador}" title="Generador de landing"></iframe>
    </div>
  </section>
  <section class="cierre" id="contacto">
    <div class="panel">
      <div>
        <p class="kicker">Contacto</p>
        <h2>${escaparHtml(frase || nombre)}</h2>
      </div>
      <div class="datos">
        ${datosContacto || `<p>${escaparHtml(nombre)}</p>`}
      </div>
    </div>
  </section>
  <footer><p>${escaparHtml(nombre)}${ciudad ? ` · ${escaparHtml(ciudad)}` : ""}</p></footer>
  </div>
</body>
</html>
`;
  return { error: "", html };
}

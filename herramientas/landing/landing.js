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
  const tarjetas = servicios
    .map(
      (servicio) => `<article>
        <h2>${escaparHtml(servicio.titulo)}</h2>
        <p>${escaparHtml(servicio.linea)}</p>
      </article>`
    )
    .join("\n");
  const contacto = [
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
  <style>
    :root { --fondo: ${fondo}; --tinta: ${tinta}; --acento: ${acento}; --sobre: ${tintaSobre(acento)}; }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--fondo); color: var(--tinta); font-family: Georgia, "Iowan Old Style", serif; }
    a { color: inherit; }
    .hero { padding: 4.5rem 1.4rem 3rem; max-width: 980px; margin: 0 auto; }
    .ciudad { letter-spacing: 0.16em; text-transform: uppercase; font: 600 0.75rem/1 system-ui, sans-serif; opacity: 0.75; }
    h1 { margin: 0.4rem 0 0; font-size: clamp(2.4rem, 7vw, 4.6rem); letter-spacing: -0.04em; line-height: 0.95; }
    .frase { max-width: 36rem; font-size: 1.35rem; }
    .texto { max-width: 38rem; font-family: system-ui, sans-serif; line-height: 1.5; }
    .boton { display: inline-block; margin-top: 0.6rem; padding: 0.75rem 1.1rem; background: var(--acento); color: var(--sobre); text-decoration: none; font: 650 0.95rem/1 system-ui, sans-serif; border-radius: 999px; }
    .servicios { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.8rem; max-width: 980px; margin: 0 auto; padding: 0 1.4rem 3rem; }
    article { padding: 1.1rem 1rem 1.2rem; border-top: 3px solid var(--acento); background: color-mix(in srgb, var(--tinta) 8%, transparent); }
    article h2 { margin: 0; font-family: system-ui, sans-serif; font-size: 1.15rem; }
    article p { margin: 0.4rem 0 0; font-family: system-ui, sans-serif; }
    footer { padding: 1.4rem; font-family: system-ui, sans-serif; }
    footer div { max-width: 980px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 0.4rem 1.4rem; }
    footer p { margin: 0; }
  </style>
</head>
<body>
  <header class="hero">
    ${ciudad ? `<p class="ciudad">${escaparHtml(ciudad)}</p>` : ""}
    <h1>${escaparHtml(nombre)}</h1>
    ${frase ? `<p class="frase">${escaparHtml(frase)}</p>` : ""}
    ${texto ? `<p class="texto">${escaparHtml(texto)}</p>` : ""}
    <p><a class="boton" href="${destino}">${escaparHtml(botonTexto)}</a></p>
  </header>
  ${tarjetas ? `<section class="servicios">\n${tarjetas}\n</section>` : ""}
  <footer id="contacto"><div>
    ${contacto || "<p>Contacto</p>"}
  </div></footer>
</body>
</html>
`;
  return { error: "", html };
}

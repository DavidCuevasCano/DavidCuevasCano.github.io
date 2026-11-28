function revisarSecurityTxt(texto, ahoraMs) {
  const campos = {};
  for (const linea of String(texto || "").split(/\r?\n/)) {
    const limpia = linea.trim();
    if (!limpia || limpia.startsWith("#")) continue;
    const corte = limpia.indexOf(":");
    if (corte < 1) return { error: `Esta línea no es un campo: ${limpia}`, texto: "", aviso: "" };
    const nombre = limpia.slice(0, corte).trim().toLowerCase();
    const valor = limpia.slice(corte + 1).trim();
    if (!campos[nombre]) campos[nombre] = [];
    campos[nombre].push(valor);
  }
  if (!Object.keys(campos).length) return { error: "Pega un security.txt.", texto: "", aviso: "" };
  const filas = [];
  const contactos = campos.contact || [];
  if (!contactos.length) filas.push({ campo: "Contact", estado: "falta", texto: "es obligatorio" });
  for (const contacto of contactos) {
    const vale = /^(mailto:|https:|tel:)/i.test(contacto);
    filas.push({ campo: "Contact", estado: vale ? "ok" : "falta", texto: vale ? contacto : "tiene que ser mailto, https o tel" });
  }
  const caduca = (campos.expires || [])[0] || "";
  if (!caduca) filas.push({ campo: "Expires", estado: "falta", texto: "es obligatorio" });
  else {
    const fecha = Date.parse(caduca);
    if (!Number.isFinite(fecha)) filas.push({ campo: "Expires", estado: "falta", texto: "la fecha no se lee" });
    else if (Number(ahoraMs) > fecha) filas.push({ campo: "Expires", estado: "falta", texto: "ya caducó" });
    else filas.push({ campo: "Expires", estado: "ok", texto: caduca });
  }
  return {
    error: "",
    aviso: filas.some((fila) => fila.estado === "falta") ? "Le faltan cosas al security.txt." : "Contact y Expires están.",
    texto: filas.map((fila) => `${fila.campo}  ${fila.estado}  ${fila.texto}`).join("\n"),
    filas,
  };
}

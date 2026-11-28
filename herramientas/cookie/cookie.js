function revisarCookies(texto) {
  const crudo = String(texto || "").trim();
  if (!crudo) return { error: "Pega una o varias cabeceras Set-Cookie.", texto: "", aviso: "", filas: [] };
  const filas = [];
  for (const linea of crudo.split(/\r?\n/)) {
    const limpia = linea.trim();
    if (!limpia) continue;
    const sinNombre = limpia.replace(/^set-cookie:\s*/i, "");
    const corte = sinNombre.indexOf("=");
    if (corte < 1) return { error: "Cada línea tiene que ser un Set-Cookie con nombre=valor.", texto: "", aviso: "", filas: [] };
    const nombre = sinNombre.slice(0, corte).trim();
    const atributos = sinNombre.slice(corte + 1).split(";").slice(1).map((atributo) => atributo.trim().toLowerCase());
    const tiene = (buscado) => atributos.some((atributo) => atributo === buscado || atributo.startsWith(`${buscado}=`));
    const same = atributos.find((atributo) => atributo.startsWith("samesite="));
    const sameSite = same ? same.split("=")[1] : "";
    const faltas = [];
    if (!tiene("secure")) faltas.push("Secure");
    if (!tiene("httponly")) faltas.push("HttpOnly");
    if (!sameSite) faltas.push("SameSite");
    else if (sameSite === "none" && !tiene("secure")) faltas.push("SameSite=None pide Secure");
    filas.push({
      nombre,
      estado: faltas.length ? "falta" : "ok",
      texto: faltas.length ? `falta ${faltas.join(", ")}` : "Secure, HttpOnly y SameSite",
    });
  }
  if (!filas.length) return { error: "Pega una o varias cabeceras Set-Cookie.", texto: "", aviso: "", filas: [] };
  return {
    error: "",
    aviso: "El valor de la cookie no se repite.",
    texto: filas.map((fila) => `${fila.nombre}  ${fila.estado}  ${fila.texto}`).join("\n"),
    filas,
  };
}

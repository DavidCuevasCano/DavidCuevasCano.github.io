function revisarNat(texto) {
  const filas = [];
  let tieneForward = false;
  for (const linea of String(texto || "").split(/\r?\n/)) {
    const limpia = linea.trim();
    if (!limpia || limpia.startsWith("#")) continue;
    if (/\bchain=forward\b/.test(limpia) && /\baction=accept\b/.test(limpia) && /connection-nat-state=[^\s]*dstnat/.test(limpia)) tieneForward = true;
    if (/\baction=masquerade\b/.test(limpia)) {
      const limitado = /\bsrc-address=/.test(limpia) || /\bsrc-address-list=/.test(limpia);
      filas.push({
        tipo: "masquerade",
        estado: limitado ? "ok" : "revisar",
        texto: limitado ? "limitado por origen" : "sin src-address",
      });
    }
    if (/\baction=dst-nat\b/.test(limpia)) filas.push({ tipo: "dst-nat", estado: "pendiente", texto: "" });
  }
  if (!filas.length) return { error: "No veo masquerade ni dst-nat.", texto: "", aviso: "", filas: [] };
  for (const fila of filas) {
    if (fila.tipo !== "dst-nat") continue;
    fila.estado = tieneForward ? "ok" : "falta";
    fila.texto = tieneForward ? "hay forward de dstnat" : "sin forward de dstnat";
  }
  const aviso = filas.some((fila) => fila.estado === "falta" || fila.estado === "revisar")
    ? "Revisa el masquerade suelto y el dst-nat sin su forward."
    : "El NAT del texto trae origen o forward.";
  return {
    error: "",
    aviso,
    texto: filas.map((fila) => `${fila.tipo}  ${fila.estado}  ${fila.texto}`).join("\n"),
    filas,
  };
}

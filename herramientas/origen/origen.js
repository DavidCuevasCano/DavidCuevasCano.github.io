function revisarOrigen(texto) {
  const filas = [];
  let dentro = false;
  for (const linea of String(texto || "").split(/\r?\n/)) {
    const limpia = linea.trim();
    if (limpia.startsWith("/")) {
      dentro = limpia.startsWith("/ip firewall filter");
      continue;
    }
    if (!dentro || !limpia.startsWith("add ") || !/\bchain=input\b/.test(limpia) || !/\baction=accept\b/.test(limpia)) continue;
    const estado = (limpia.match(/\bconnection-state=([^\s]+)/) || [])[1] || "";
    const partes = estado.split(",").filter(Boolean);
    const soloVuelta = partes.length > 0 && partes.every((parte) => parte === "established" || parte === "related");
    const conOrigen = /\bsrc-address=/.test(limpia) || /\bsrc-address-list=/.test(limpia);
    if (soloVuelta || conOrigen) filas.push({ estado: "ok", texto: soloVuelta ? "solo tráfico de vuelta" : "limitado por origen" });
    else filas.push({ estado: "falta", texto: "accept de input sin origen" });
  }
  if (!filas.length) return { error: "No veo accept de input en /ip firewall filter.", texto: "", aviso: "", filas: [] };
  const avisos = filas.some((fila) => fila.estado === "falta")
    ? "Hay un accept de input que no limita el origen ni se queda en el tráfico de vuelta."
    : "Los accept de input limitan el origen o solo aceptan la vuelta.";
  return {
    error: "",
    aviso: avisos,
    texto: filas.map((fila, indice) => `${indice + 1}  ${fila.estado}  ${fila.texto}`).join("\n"),
    filas,
  };
}

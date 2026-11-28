function revisarHelpers(texto) {
  const filas = [];
  for (const linea of String(texto || "").split(/\r?\n/)) {
    const limpia = linea.trim();
    if (!limpia || limpia.startsWith("#") || limpia.startsWith("Flags")) continue;
    const set = limpia.match(/^set\s+([A-Za-z0-9-]+)/);
    const name = limpia.match(/\bname=("([^"]+)"|([A-Za-z0-9-]+))/);
    const print = limpia.match(/^\d+\s+(?:X\s+)?([A-Za-z0-9-]+)\b/);
    const nombre = set ? set[1] : name ? (name[2] || name[3]) : print ? print[1] : "";
    if (nombre.toLowerCase() !== "sip") continue;
    const apagado = /\bdisabled=yes\b/.test(limpia) || /^\d+\s+X\b/.test(limpia);
    filas.push(apagado
      ? { servicio: "sip", estado: "ok", texto: "apagado" }
      : { servicio: "sip", estado: "falta", texto: "el helper sip sigue activo" });
  }
  if (!filas.length) return { error: "No veo el helper sip. Pega /ip firewall service-port.", texto: "", aviso: "", filas: [] };
  const activo = filas.some((fila) => fila.estado === "falta");
  return {
    error: "",
    aviso: activo
      ? "Con el helper activo, RouterOS reescribe el SIP y la voz se corta."
      : "El helper sip está apagado.",
    texto: filas.map((fila) => `${fila.servicio}  ${fila.estado}  ${fila.texto}`).join("\n"),
    filas,
  };
}

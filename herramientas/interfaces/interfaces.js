function leerInterfaces(texto) {
  const filas = [];
  for (const linea of String(texto || "").split(/\r?\n/)) {
    const limpia = linea.trim();
    if (!limpia || limpia.startsWith("Flags") || limpia.startsWith("Columns") || limpia.startsWith("#")) continue;
    const name = limpia.match(/\bname=("([^"]+)"|([A-Za-z0-9_.:-]+))/);
    const runningCampo = limpia.match(/\brunning=(yes|no|true|false)/i);
    const flag = limpia.match(/^\d+\s+([A-Z]*)\s+/);
    let nombre = name ? (name[2] || name[3]) : "";
    let running = null;
    if (runningCampo) running = /^(yes|true)$/i.test(runningCampo[1]);
    else if (nombre && flag) running = Boolean(flag[1] && flag[1].includes("R"));
    else if (!nombre) {
      const suelta = limpia.match(/^\d+\s+([A-Z]+)?\s+([A-Za-z][\w.-]*)$/);
      if (suelta) {
        nombre = suelta[2];
        running = Boolean(suelta[1] && suelta[1].includes("R"));
      }
    }
    if (!nombre || running === null) continue;
    filas.push({
      nombre,
      estado: running ? "ok" : "falta",
      texto: running ? "running" : "no está running",
    });
  }
  if (!filas.length) return { error: "No veo interfaces. Pega un print terse, con name= o la bandera R.", texto: "", aviso: "", filas: [] };
  const caidas = filas.filter((fila) => fila.estado === "falta").length;
  return {
    error: "",
    aviso: caidas ? `${caidas} sin running.` : "Todas están running.",
    texto: filas.map((fila) => `${fila.nombre}  ${fila.estado}  ${fila.texto}`).join("\n"),
    filas,
  };
}

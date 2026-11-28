function leerLogs(texto) {
  const lineas = String(texto).replace(/\r\n/g, "\n").split("\n").map((linea) => linea.trim()).filter(Boolean);
  if (!lineas.length) return { error: "Pega una o varias líneas de log.", filas: [] };
  const filas = [];
  for (const linea of lineas) {
    const interfaces = linea.match(/\bin:([^\s,]+)/);
    const proto = linea.match(/\bproto\s+([A-Za-z0-9]+)/i);
    const conPuertos = linea.match(/(\d{1,3}(?:\.\d{1,3}){3}):(\d+)\s*->\s*(\d{1,3}(?:\.\d{1,3}){3}):(\d+)/);
    const sinPuertos = linea.match(/(\d{1,3}(?:\.\d{1,3}){3})\s*->\s*(\d{1,3}(?:\.\d{1,3}){3})/);
    if (!proto || (!conPuertos && !sinPuertos)) {
      filas.push({ ok: false, texto: `No parece un log de firewall: ${linea.slice(0, 80)}` });
      continue;
    }
    const origen = conPuertos ? `${conPuertos[1]}:${conPuertos[2]}` : sinPuertos[1];
    const destino = conPuertos ? `${conPuertos[3]}:${conPuertos[4]}` : sinPuertos[2];
    const entrada = interfaces ? interfaces[1] : "—";
    filas.push({
      ok: true,
      texto: `${proto[1]}  ${origen} → ${destino}  entrada ${entrada}`,
    });
  }
  return { error: "", filas };
}

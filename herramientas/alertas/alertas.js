function partirAviso(linea) {
  const iso = linea.match(/^(\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2})?)\s+(.*)$/);
  if (iso) return { cuando: iso[1], texto: iso[2] };
  const ros = linea.match(/^([a-z]{3}\/\d{1,2}\s+\d{2}:\d{2}:\d{2})\s+(.*)$/i);
  if (ros) return { cuando: ros[1], texto: ros[2] };
  const syslog = linea.match(/^([A-Z][a-z]{2}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2})\s+(.*)$/);
  if (syslog) return { cuando: syslog[1], texto: syslog[2] };
  return { cuando: "", texto: linea };
}

function agruparAlertas(texto) {
  const grupos = new Map();
  for (const cruda of String(texto || "").split(/\r?\n/)) {
    const linea = cruda.trim();
    if (!linea || linea.startsWith("#")) continue;
    const aviso = partirAviso(linea);
    if (!aviso.texto) continue;
    const grupo = grupos.get(aviso.texto) || { texto: aviso.texto, cuenta: 0, primera: "", ultima: "" };
    grupo.cuenta += 1;
    if (aviso.cuando) {
      if (!grupo.primera) grupo.primera = aviso.cuando;
      grupo.ultima = aviso.cuando;
    }
    grupos.set(aviso.texto, grupo);
  }
  const filas = [...grupos.values()].sort((a, b) => b.cuenta - a.cuenta);
  if (!filas.length) return { error: "Pega una alerta por línea.", texto: "", aviso: "", filas: [] };
  return {
    error: "",
    aviso: `${filas.length} ${filas.length === 1 ? "texto distinto" : "textos distintos"}.`,
    texto: filas.map((fila) => [String(fila.cuenta), fila.primera, fila.ultima, fila.texto].filter(Boolean).join("  ")).join("\n"),
    filas,
  };
}

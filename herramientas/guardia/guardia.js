function instanteGuardia(linea) {
  const iso = linea.match(/(\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2})?)/);
  if (iso) {
    const ms = Date.parse(iso[1].replace(" ", "T"));
    if (!Number.isNaN(ms)) return { ms, texto: iso[1], soloHora: false };
  }
  const hora = linea.match(/\b(\d{2}):(\d{2})(?::(\d{2}))?\b/);
  if (!hora) return null;
  const ms = (Number(hora[1]) * 3600 + Number(hora[2]) * 60 + Number(hora[3] || 0)) * 1000;
  return { ms, texto: hora[0], soloHora: true };
}

function huecoGuardia(datos) {
  const limite = Number(datos.minutos);
  if (!Number.isFinite(limite) || limite < 1 || limite > 10080) return { error: "Los minutos tienen que estar entre 1 y 10080.", texto: "", aviso: "", filas: [] };
  const marcas = [];
  for (const cruda of String(datos.texto || "").split(/\r?\n/)) {
    const linea = cruda.trim();
    if (!linea) continue;
    const instante = instanteGuardia(linea);
    if (instante) marcas.push(instante);
  }
  if (marcas.length < 2) return { error: "Hacen falta dos líneas con hora.", texto: "", aviso: "", filas: [] };
  const filas = [];
  let anterior = marcas[0].ms;
  let dia = 0;
  for (let i = 1; i < marcas.length; i += 1) {
    let actual = marcas[i].ms;
    if (marcas[i].soloHora && marcas[i - 1].soloHora && actual < anterior - dia) dia += 86400000;
    actual += marcas[i].soloHora ? dia : 0;
    const minutos = (actual - (marcas[i - 1].soloHora ? anterior : marcas[i - 1].ms)) / 60000;
    if (minutos > limite) {
      filas.push({
        desde: marcas[i - 1].texto,
        hasta: marcas[i].texto,
        minutos: Math.round(minutos),
      });
    }
    anterior = marcas[i].soloHora ? actual : marcas[i].ms;
  }
  return {
    error: "",
    aviso: filas.length ? `${filas.length} ${filas.length === 1 ? "hueco" : "huecos"} de más de ${limite} minutos.` : `No hay huecos de más de ${limite} minutos.`,
    texto: filas.map((fila) => `${fila.desde} → ${fila.hasta}  ${fila.minutos} min`).join("\n"),
    filas,
  };
}

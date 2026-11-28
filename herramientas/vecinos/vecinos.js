function leerVecinos(texto) {
  const filas = [];
  for (const linea of String(texto || "").split(/\r?\n/)) {
    if (!/interface=/.test(linea) && !/mac-address=/.test(linea)) continue;
    const campos = {};
    const re = /([A-Za-z0-9-]+)=("(?:[^"\\]|\\.)*"|[^\s]+)/g;
    let hallazgo;
    while ((hallazgo = re.exec(linea))) {
      let valor = hallazgo[2];
      if (valor.startsWith('"') && valor.endsWith('"')) valor = valor.slice(1, -1);
      campos[hallazgo[1].toLowerCase()] = valor;
    }
    const direccion = campos.address || campos.address4 || "";
    if (!campos.interface && !direccion && !campos["mac-address"]) continue;
    filas.push({
      interfaz: campos.interface || "",
      direccion,
      mac: campos["mac-address"] || "",
      identidad: campos.identity || "",
      version: campos.version || "",
    });
  }
  if (!filas.length) return { error: "No veo vecinos. Pega un print terse o detail, con interface= y address=.", texto: "", filas: [] };
  const textoSalida = filas
    .map((fila) => [fila.interfaz, fila.direccion, fila.identidad, fila.version].filter(Boolean).join("  "))
    .join("\n");
  return { error: "", aviso: `${filas.length} vecino${filas.length === 1 ? "" : "s"}.`, texto: textoSalida, filas };
}

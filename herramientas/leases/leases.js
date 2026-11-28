function leerLeases(texto) {
  const filas = [];
  for (const linea of String(texto || "").split(/\r?\n/)) {
    if (!/address=/.test(linea) && !/mac-address=/.test(linea)) continue;
    const campos = {};
    const re = /([A-Za-z0-9-]+)=("(?:[^"\\]|\\.)*"|[^\s]+)/g;
    let hallazgo;
    while ((hallazgo = re.exec(linea))) {
      let valor = hallazgo[2];
      if (valor.startsWith('"') && valor.endsWith('"')) valor = valor.slice(1, -1);
      campos[hallazgo[1].toLowerCase()] = valor;
    }
    const direccion = campos.address || "";
    const mac = campos["mac-address"] || "";
    if (!direccion && !mac) continue;
    filas.push({
      direccion,
      mac,
      nombre: campos["host-name"] || campos.comment || "",
      estado: campos.status || "",
    });
  }
  if (!filas.length) return { error: "No veo leases. Pega un lease print con address= y mac-address=.", texto: "", aviso: "", filas: [] };
  const bound = filas.filter((fila) => fila.estado === "bound").length;
  const aviso = filas.some((fila) => fila.estado)
    ? `${filas.length} leases, ${bound} bound.`
    : `${filas.length} leases.`;
  return {
    error: "",
    aviso,
    texto: filas.map((fila) => [fila.direccion, fila.mac, fila.nombre, fila.estado].filter(Boolean).join("  ")).join("\n"),
    filas,
  };
}

function revisarUsuarios(texto) {
  const filas = [];
  for (const linea of String(texto || "").split(/\r?\n/)) {
    if (!/\bname=/.test(linea) || !/\bgroup=/.test(linea)) continue;
    const campos = {};
    const re = /([A-Za-z0-9-]+)=("(?:[^"\\]|\\.)*"|[^\s]+)/g;
    let hallazgo;
    while ((hallazgo = re.exec(linea))) {
      let valor = hallazgo[2];
      if (valor.startsWith('"') && valor.endsWith('"')) valor = valor.slice(1, -1);
      campos[hallazgo[1].toLowerCase()] = valor;
    }
    if (!campos.name || !campos.group) continue;
    const notas = [];
    if (campos.group === "full") notas.push("grupo full");
    if (/api/i.test(campos.name)) notas.push("el nombre parece de API");
    filas.push({
      nombre: campos.name,
      grupo: campos.group,
      estado: notas.length ? "revisar" : "ok",
      texto: notas.join(", ") || "grupo limitado",
    });
  }
  if (!filas.length) return { error: "No veo usuarios. Pega un /user print o las líneas add.", texto: "", aviso: "", filas: [] };
  return {
    error: "",
    aviso: filas.some((fila) => fila.estado === "revisar")
      ? "Revisa las cuentas con grupo full y las que parecen de API. La contraseña no se repite."
      : "Ninguna cuenta tiene grupo full ni un nombre de API.",
    texto: filas.map((fila) => `${fila.nombre}  ${fila.grupo}  ${fila.estado}  ${fila.texto}`).join("\n"),
    filas,
  };
}

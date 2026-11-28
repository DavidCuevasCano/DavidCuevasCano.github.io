function revisarInput(texto) {
  const lineas = String(texto).replace(/\r\n/g, "\n").split("\n");
  const input = [];
  let enFilter = false;
  for (const cruda of lineas) {
    const linea = cruda.trim();
    if (/^\/ip firewall filter\b/.test(linea)) {
      enFilter = true;
      continue;
    }
    if (linea.startsWith("/")) enFilter = false;
    if (!enFilter || !linea.startsWith("add ")) continue;
    if (!/\bchain=input\b/.test(linea)) continue;
    input.push(linea);
  }
  if (!input.length) {
    return { error: "No veo reglas add chain=input dentro de /ip firewall filter.", filas: [] };
  }
  const tiene = (predicado) => input.some(predicado);
  const establecido = tiene((linea) => /\baction=accept\b/.test(linea) && /connection-state=[^\s]*established/.test(linea));
  const invalidos = tiene((linea) => /\baction=(drop|reject)\b/.test(linea) && /connection-state=[^\s]*invalid/.test(linea));
  const amplia = tiene((linea) => {
    if (!/\baction=(drop|reject)\b/.test(linea)) return false;
    return !/\b(src-address|dst-address|protocol|dst-port|src-port|in-interface|src-address-list)=/.test(linea);
  });
  return {
    error: "",
    filas: [
      {
        titulo: "Acepta establecido y relacionado",
        estado: establecido ? "ok" : "falta",
        detalle: establecido
          ? "Hay un accept de input con connection-state established."
          : "En el texto no aparece un accept de input para established,related.",
      },
      {
        titulo: "Tira los invalid",
        estado: invalidos ? "ok" : "falta",
        detalle: invalidos
          ? "Hay un drop o reject de input para connection-state invalid."
          : "En el texto no aparece un drop de input para los invalid.",
      },
      {
        titulo: "Cierra el resto de input",
        estado: amplia ? "ok" : "falta",
        detalle: amplia
          ? "Hay un drop o reject de input sin filtro de dirección, puerto o protocolo."
          : "En el texto no aparece un drop amplio al final de input. Puede estar en otra cadena o con otro nombre de campo.",
      },
    ],
  };
}

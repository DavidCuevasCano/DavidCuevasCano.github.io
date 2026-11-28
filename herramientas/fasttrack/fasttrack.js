function revisarFasttrack(texto) {
  let fasttrack = false;
  let pcc = false;
  for (const linea of String(texto || "").split(/\r?\n/)) {
    if (/\baction=fasttrack-connection\b/.test(linea) && !/\bdisabled=yes\b/.test(linea)) fasttrack = true;
    if (/\bper-connection-classifier=/.test(linea)) pcc = true;
  }
  if (!fasttrack && !pcc) return { error: "No veo fasttrack ni un clasificador PCC.", texto: "", aviso: "", filas: [] };
  if (fasttrack && pcc) {
    return {
      error: "",
      aviso: "El fasttrack puede saltarse el mangle del PCC.",
      texto: "falta  fasttrack activo y hay PCC",
      filas: [{ estado: "falta", texto: "fasttrack activo y hay PCC" }],
    };
  }
  if (fasttrack) {
    return {
      error: "",
      aviso: "Hay fasttrack y no veo PCC.",
      texto: "ok  fasttrack sin PCC",
      filas: [{ estado: "ok", texto: "fasttrack sin PCC" }],
    };
  }
  return {
    error: "",
    aviso: "Hay PCC y el fasttrack no está activo.",
    texto: "ok  PCC sin fasttrack",
    filas: [{ estado: "ok", texto: "PCC sin fasttrack" }],
  };
}

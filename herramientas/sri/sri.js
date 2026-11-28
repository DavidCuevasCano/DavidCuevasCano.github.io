function revisarSri(texto) {
  const crudo = String(texto || "");
  if (!crudo.trim()) return { error: "Pega un HTML.", texto: "", aviso: "", filas: [] };
  if (crudo.length > 20000) return { error: "El HTML pasa de 20000 caracteres.", texto: "", aviso: "", filas: [] };
  const filas = [];
  let enLinea = 0;
  const re = /<script\b([^>]*)>/gi;
  let hallazgo;
  while ((hallazgo = re.exec(crudo))) {
    const attrs = hallazgo[1];
    const src = attrs.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (!src) {
      enLinea += 1;
      continue;
    }
    const url = src[1] || src[2] || src[3] || "";
    const integrity = /\bintegrity\s*=/i.test(attrs);
    filas.push({
      src: url,
      estado: integrity ? "ok" : "falta",
      texto: integrity ? "tiene integrity" : "sin integrity",
    });
  }
  if (!filas.length && !enLinea) return { error: "No veo etiquetas script.", texto: "", aviso: "", filas: [] };
  const avisos = [];
  if (enLinea) avisos.push(enLinea === 1 ? "Hay un script en línea. SRI no aplica ahí." : `Hay ${enLinea} scripts en línea. SRI no aplica ahí.`);
  if (filas.some((fila) => fila.estado === "falta")) avisos.push("Falta integrity en algún script con src.");
  return {
    error: "",
    aviso: avisos.join(" ") || "Los scripts con src traen integrity.",
    texto: filas.map((fila) => `${fila.estado}  ${fila.texto}  ${fila.src}`).join("\n"),
    filas,
  };
}

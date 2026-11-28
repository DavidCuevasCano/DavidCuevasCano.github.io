function ocultarEnv(texto) {
  const crudo = String(texto || "");
  if (!crudo.trim()) return { error: "Pega un .env.", texto: "", aviso: "" };
  if (crudo.length > 20000) return { error: "El archivo pasa de 20000 caracteres.", texto: "", aviso: "" };
  let ocultos = 0;
  const salida = crudo.split(/\r?\n/).map((linea) => {
    if (!linea.trim() || /^\s*#/.test(linea)) return linea;
    const hallazgo = linea.match(/^(\s*(?:export\s+)?[A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!hallazgo) return linea;
    const valor = hallazgo[2].trim();
    if (valor === "" || valor === '""' || valor === "''") return `${hallazgo[1]}=`;
    ocultos += 1;
    return `${hallazgo[1]}=OCULTO`;
  });
  if (!ocultos) return { error: "No veo variables con valor.", texto: "", aviso: "" };
  return {
    error: "",
    aviso: `${ocultos} ${ocultos === 1 ? "valor oculto" : "valores ocultos"}.`,
    texto: salida.join("\n"),
    ocultos,
  };
}

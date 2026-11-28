function probarRegex(patron, texto, bandera) {
  const fuente = String(patron || "");
  if (!fuente.trim()) return { error: "Escribe un patrón.", texto: "", aviso: "" };
  if (fuente.length > 200) return { error: "El patrón pasa de 200 caracteres.", texto: "", aviso: "" };
  if (/\([^)]*[+*][^)]*\)[+*{]/.test(fuente)) return { error: "Ese patrón puede tardar demasiado.", texto: "", aviso: "" };
  const flags = bandera === "i" ? "gi" : "g";
  let expresion;
  try {
    expresion = new RegExp(fuente, flags);
  } catch (error) {
    return { error: "El patrón no es una expresión válida.", texto: "", aviso: "" };
  }
  const muestra = String(texto || "").slice(0, 4000);
  const hallazgos = [];
  let hallazgo;
  while ((hallazgo = expresion.exec(muestra)) && hallazgos.length < 30) {
    hallazgos.push({ index: hallazgo.index, texto: hallazgo[0] });
    if (hallazgo[0] === "") expresion.lastIndex += 1;
  }
  if (!hallazgos.length) return { error: "", aviso: "No casa nada.", texto: "" };
  return {
    error: "",
    aviso: `${hallazgos.length} coincidencia${hallazgos.length === 1 ? "" : "s"}.`,
    texto: hallazgos.map((pieza) => `${pieza.index}: ${pieza.texto}`).join("\n"),
  };
}

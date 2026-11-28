function revisarCsp(texto) {
  const crudo = String(texto || "").trim();
  if (!crudo) return { error: "Pega una cabecera Content-Security-Policy o la política.", texto: "", aviso: "", filas: [] };
  const cabecera = crudo.match(/content-security-policy\s*:\s*([\s\S]+)/i);
  const politica = (cabecera ? cabecera[1] : crudo).trim();
  if (!politica) return { error: "La política está vacía.", texto: "", aviso: "", filas: [] };
  const filas = [];
  if (/unsafe-inline/i.test(politica)) filas.push({ estado: "falta", texto: "lleva unsafe-inline" });
  if (/unsafe-eval/i.test(politica)) filas.push({ estado: "falta", texto: "lleva unsafe-eval" });
  if (!/(^|;)\s*default-src\s+/i.test(politica)) filas.push({ estado: "falta", texto: "sin default-src" });
  if (!filas.length) filas.push({ estado: "ok", texto: "tiene default-src y no veo unsafe-inline ni unsafe-eval" });
  return {
    error: "",
    aviso: filas.some((fila) => fila.estado === "falta") ? "La política abre huecos o no tiene default-src." : "No veo unsafe-inline, unsafe-eval ni falta de default-src.",
    texto: filas.map((fila) => `${fila.estado}  ${fila.texto}`).join("\n"),
    filas,
  };
}

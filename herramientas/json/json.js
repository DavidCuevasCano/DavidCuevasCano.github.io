function formatearJson(texto) {
  const crudo = String(texto || "").trim();
  if (!crudo) return { error: "Pega un JSON.", texto: "", aviso: "" };
  if (crudo.length > 20000) return { error: "Pasa de 20000 caracteres.", texto: "", aviso: "" };
  try {
    return { error: "", aviso: "JSON válido.", texto: JSON.stringify(JSON.parse(crudo), null, 2) };
  } catch (error) {
    return { error: "No es JSON: " + error.message, texto: "", aviso: "" };
  }
}

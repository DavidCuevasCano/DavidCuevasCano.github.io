function leerCorreo(texto) {
  const crudo = String(texto || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!crudo.trim()) return { error: "Pega las cabeceras del correo.", texto: "", aviso: "", filas: [] };
  const juntas = [];
  for (const linea of crudo.split("\n")) {
    if (/^[ \t]/.test(linea) && juntas.length) juntas[juntas.length - 1] += ` ${linea.trim()}`;
    else juntas.push(linea);
  }
  const auth = juntas.filter((linea) => /^authentication-results\s*:/i.test(linea));
  if (!auth.length) return { error: "No veo Authentication-Results.", texto: "", aviso: "", filas: [] };
  const blob = auth.join(" ").toLowerCase();
  const filas = [];
  for (const nombre of ["spf", "dkim", "dmarc"]) {
    const hallazgo = blob.match(new RegExp(`\\b${nombre}\\s*=\\s*(pass|fail|softfail|neutral|none|temperror|permerror|bestguesspass)`));
    if (!hallazgo) continue;
    const valor = hallazgo[1];
    const mal = valor === "fail" || valor === "softfail" || valor === "permerror";
    filas.push({ nombre, estado: mal ? "falta" : "ok", texto: valor });
  }
  if (!filas.length) return { error: "Authentication-Results no trae spf, dkim ni dmarc.", texto: "", aviso: "", filas: [] };
  return {
    error: "",
    aviso: filas.some((fila) => fila.estado === "falta") ? "Hay un resultado en fail o softfail." : "SPF, DKIM o DMARC salen en pass.",
    texto: filas.map((fila) => `${fila.nombre}  ${fila.estado}  ${fila.texto}`).join("\n"),
    filas,
  };
}

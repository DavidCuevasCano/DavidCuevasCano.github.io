function leerLogins(texto) {
  const cuentas = new Map();
  const re = /login failure for user (\S+) from (\S+)/gi;
  let hallazgo;
  const crudo = String(texto || "");
  while ((hallazgo = re.exec(crudo))) {
    const clave = `${hallazgo[1]} ${hallazgo[2]}`;
    cuentas.set(clave, (cuentas.get(clave) || 0) + 1);
  }
  if (!cuentas.size) return { error: "No veo «login failure for user … from …».", texto: "", aviso: "", filas: [] };
  const filas = [...cuentas.entries()].map(([clave, cuenta]) => {
    const corte = clave.indexOf(" ");
    return { usuario: clave.slice(0, corte), origen: clave.slice(corte + 1), cuenta };
  }).sort((a, b) => b.cuenta - a.cuenta);
  const total = filas.reduce((suma, fila) => suma + fila.cuenta, 0);
  return {
    error: "",
    aviso: `${total} ${total === 1 ? "fallo" : "fallos"}.`,
    texto: filas.map((fila) => `${fila.usuario}  ${fila.origen}  ${fila.cuenta}`).join("\n"),
    filas,
  };
}

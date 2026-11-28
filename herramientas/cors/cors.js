function cabecera(texto, nombre) {
  const hallazgo = String(texto || "").match(new RegExp(`^${nombre}\\s*:\\s*(.+)$`, "im"));
  return hallazgo ? hallazgo[1].trim() : "";
}

function revisarCors(texto) {
  const origen = cabecera(texto, "access-control-allow-origin");
  const credenciales = cabecera(texto, "access-control-allow-credentials");
  if (!origen && !credenciales) return { error: "No veo Access-Control-Allow-Origin ni Allow-Credentials.", texto: "", aviso: "" };
  const estrella = origen === "*";
  const conCredenciales = /^true$/i.test(credenciales);
  let estado = "ok";
  let frase = origen ? `origen ${origen}` : "sin origen";
  if (estrella && conCredenciales) {
    estado = "falta";
    frase = "origen * con credenciales";
  } else if (estrella) {
    estado = "revisar";
    frase = "origen * para cualquiera";
  } else if (conCredenciales) frase = `credenciales para ${origen}`;
  return {
    error: "",
    aviso: estado === "falta" ? "Un origen * no debe ir con credenciales." : "Leído de las cabeceras pegadas.",
    texto: `${estado}  ${frase}`,
    estado,
  };
}

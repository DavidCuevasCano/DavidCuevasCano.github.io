function leerPeticion(texto) {
  const crudo = String(texto || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!crudo) return { error: "Pega una petición.", texto: "", aviso: "" };
  const trozos = crudo.split("\n\n");
  const cabeceras = trozos.shift().split("\n");
  const primera = cabeceras.shift() || "";
  const linea = primera.match(/^([A-Z]+)\s+(\S+)\s+HTTP\/(\d(?:\.\d)?)$/);
  if (!linea) return { error: "La primera línea tiene que ser como GET /ruta HTTP/1.1.", texto: "", aviso: "" };
  const pares = [];
  for (const fila of cabeceras) {
    if (!fila.trim()) continue;
    const corte = fila.indexOf(":");
    if (corte < 1) return { error: `Esta cabecera no tiene forma: ${fila}`, texto: "", aviso: "" };
    pares.push({ nombre: fila.slice(0, corte).trim(), valor: fila.slice(corte + 1).trim() });
  }
  const host = pares.find((par) => par.nombre.toLowerCase() === "host");
  const avisos = [];
  if (!host) avisos.push("Falta Host.");
  const raras = ["x-forwarded-for", "x-original-url", "x-rewrite-url", "x-forwarded-host"];
  for (const par of pares) {
    if (raras.includes(par.nombre.toLowerCase())) avisos.push(`${par.nombre} puede cambiar el destino que ve la aplicación.`);
  }
  const ocultas = new Set(["authorization", "cookie", "proxy-authorization"]);
  const cuerpo = trozos.join("\n\n");
  const lineas = [`${linea[1]} ${linea[2]} HTTP/${linea[3]}`];
  for (const par of pares) {
    const valor = ocultas.has(par.nombre.toLowerCase()) ? "(oculto)" : par.valor;
    lineas.push(`${par.nombre}: ${valor}`);
  }
  if (cuerpo) lineas.push("", `cuerpo: ${cuerpo.length} bytes`);
  return { error: "", aviso: avisos.join(" ") || "No veo cabeceras raras.", texto: lineas.join("\n") };
}

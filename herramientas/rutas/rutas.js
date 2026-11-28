function leerRutas(texto) {
  const filas = [];
  for (const linea of String(texto || "").split(/\r?\n/)) {
    if (!/0\.0\.0\.0\/0/.test(linea)) continue;
    const puerta = linea.match(/\bgateway=("([^"]*)"|(\S+))/);
    const distancia = linea.match(/\bdistance=(\d+)/);
    const check = linea.match(/\bcheck-gateway=(\S+)/);
    filas.push({
      gateway: puerta ? (puerta[2] !== undefined ? puerta[2] : puerta[3]) : "",
      distance: distancia ? distancia[1] : "",
      check: check ? check[1] : "",
      estado: check ? "ok" : "falta",
      texto: check ? `check-gateway=${check[1]}` : "sin check-gateway",
    });
  }
  if (!filas.length) return { error: "No veo rutas por defecto (0.0.0.0/0).", texto: "", aviso: "", filas: [] };
  const textoSalida = filas.map((fila) => [fila.gateway || "(sin puerta)", fila.distance ? `distance=${fila.distance}` : "", `${fila.estado}  ${fila.texto}`].filter(Boolean).join("  ")).join("\n");
  return {
    error: "",
    aviso: filas.length === 1 ? "Una ruta por defecto." : `${filas.length} rutas por defecto.`,
    texto: textoSalida,
    filas,
  };
}

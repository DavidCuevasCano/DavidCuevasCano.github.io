const PEDIDAS = [
  {
    nombre: "strict-transport-security",
    titulo: "Strict-Transport-Security",
    porque: "Sin ella, el navegador no se queda obligado a usar HTTPS en las siguientes visitas.",
  },
  {
    nombre: "content-security-policy",
    titulo: "Content-Security-Policy",
    porque: "Sin ella, el navegador no tiene una lista de orígenes desde los que puede cargar la página.",
  },
  {
    nombre: "x-content-type-options",
    titulo: "X-Content-Type-Options",
    porque: "Conviene el valor nosniff, para que el navegador no adivine el tipo del archivo.",
    valor: (texto) => texto.toLowerCase().includes("nosniff"),
  },
  {
    nombre: "referrer-policy",
    titulo: "Referrer-Policy",
    porque: "Sin ella, el navegador decide solo cuánta dirección de origen envía al salir.",
  },
  {
    nombre: "permissions-policy",
    titulo: "Permissions-Policy",
    porque: "Sin ella, no hay un límite explícito a cámara, micrófono o geolocalización.",
  },
];

function leerCabeceras(texto) {
  const limpio = String(texto).trim();
  if (!limpio) return { error: "Pega las cabeceras de la respuesta.", filas: [] };
  if (/^https?:\/\/\S+$/i.test(limpio)) {
    return { error: "Pega las cabeceras, no la dirección. Esta página no va a buscarla.", filas: [] };
  }
  const mapa = new Map();
  for (const linea of limpio.replace(/\r\n/g, "\n").split("\n")) {
    const corte = linea.indexOf(":");
    if (corte <= 0) continue;
    const nombre = linea.slice(0, corte).trim().toLowerCase();
    const valor = linea.slice(corte + 1).trim();
    if (nombre) mapa.set(nombre, valor);
  }
  if (!mapa.size) return { error: "No reconozco cabeceras. Cada una va en una línea Nombre: valor.", filas: [] };
  const filas = PEDIDAS.map((pedida) => {
    const valor = mapa.get(pedida.nombre) || "";
    if (!valor) return { titulo: pedida.titulo, estado: "falta", detalle: pedida.porque };
    if (pedida.valor && !pedida.valor(valor)) {
      return { titulo: pedida.titulo, estado: "rara", detalle: `Está, pero el valor es «${valor}». ${pedida.porque}` };
    }
    return { titulo: pedida.titulo, estado: "ok", detalle: valor };
  });
  const marco = mapa.get("x-frame-options");
  const politica = mapa.get("content-security-policy") || "";
  if (marco) filas.push({ titulo: "X-Frame-Options", estado: "ok", detalle: marco });
  else if (!/frame-ancestors/i.test(politica)) {
    filas.push({
      titulo: "X-Frame-Options",
      estado: "falta",
      detalle: "No está, y la política de contenido tampoco trae frame-ancestors.",
    });
  }
  return { error: "", filas };
}

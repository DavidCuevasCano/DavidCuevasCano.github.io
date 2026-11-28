function ipPartir(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return null;
  let numero = 0;
  for (const parte of partes) {
    if (!/^\d{1,3}$/.test(parte)) return null;
    const valor = Number(parte);
    if (valor > 255) return null;
    numero = ((numero << 8) + valor) >>> 0;
  }
  return numero;
}

function ipTextoPartir(numero) {
  return [24, 16, 8, 0].map((salto) => (numero >>> salto) & 255).join(".");
}

function partirRed(datos) {
  const coincidencia = String(datos.red || "").trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  const ip = coincidencia ? ipPartir(coincidencia[1]) : null;
  const origen = coincidencia ? Number(coincidencia[2]) : -1;
  if (ip === null || origen > 32) return { error: "La red se escribe como 192.168.1.0/24.", texto: "", aviso: "", filas: [] };
  const destino = Number(String(datos.destino || "").trim().replace(/^\//, ""));
  if (!Number.isInteger(destino) || destino < 1 || destino > 32) return { error: "El prefijo nuevo tiene que estar entre 1 y 32.", texto: "", aviso: "", filas: [] };
  if (destino <= origen) return { error: "El prefijo nuevo tiene que ser más largo que el de la red.", texto: "", aviso: "", filas: [] };
  const trozos = 2 ** (destino - origen);
  if (trozos > 64) return { error: "Salen más de 64 redes. Elige un prefijo más cercano.", texto: "", aviso: "", filas: [] };
  const mascaraOrigen = origen === 0 ? 0 : (0xffffffff << (32 - origen)) >>> 0;
  const base = (ip & mascaraOrigen) >>> 0;
  const mascara = destino === 32 ? 0xffffffff : (0xffffffff << (32 - destino)) >>> 0;
  const tam = 2 ** (32 - destino);
  const filas = [];
  for (let i = 0; i < trozos; i += 1) {
    const red = (base + i * tam) >>> 0;
    const broadcast = (red | (~mascara >>> 0)) >>> 0;
    filas.push({
      red: `${ipTextoPartir(red)}/${destino}`,
      mascara: ipTextoPartir(mascara),
      broadcast: ipTextoPartir(broadcast),
    });
  }
  return {
    error: "",
    aviso: `${filas.length} redes.`,
    texto: filas.map((fila) => `${fila.red}  ${fila.mascara}  ${fila.broadcast}`).join("\n"),
    filas,
  };
}

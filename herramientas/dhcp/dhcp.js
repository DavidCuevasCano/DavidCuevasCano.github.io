function ipANumeroDhcp(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return null;
  let numero = 0;
  for (const parte of partes) {
    if (!/^\d{1,3}$/.test(parte) || Number(parte) > 255) return null;
    numero = ((numero << 8) + Number(parte)) >>> 0;
  }
  return numero;
}

function numeroAIpDhcp(numero) {
  return [24, 16, 8, 0].map((salto) => (numero >>> salto) & 255).join(".");
}

function poolDhcp(texto, nombre) {
  const limpio = String(texto).trim();
  const hallazgo = limpio.match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!hallazgo) return { error: "Escribe la LAN como 192.168.88.1/24.", texto: "" };
  const ip = ipANumeroDhcp(hallazgo[1]);
  const prefijo = Number(hallazgo[2]);
  if (ip === null || prefijo > 32) return { error: "Esa red no es válida.", texto: "" };
  if (prefijo > 30) return { error: "Con /31 o /32 no hay rango de LAN para un DHCP.", texto: "" };
  const mascara = prefijo === 0 ? 0 : (0xffffffff << (32 - prefijo)) >>> 0;
  const red = (ip & mascara) >>> 0;
  const broadcast = (red | ((~mascara) >>> 0)) >>> 0;
  const puerta = red + 1;
  const primero = red + 2;
  const ultimo = broadcast - 1;
  if (primero > ultimo) return { error: "En esa red no cabe un pool además de la puerta de enlace.", texto: "" };
  const pool = /^[A-Za-z][\w.-]{0,30}$/.test(String(nombre || "").trim()) ? String(nombre).trim() : "lan";
  const redTxt = `${numeroAIpDhcp(red)}/${prefijo}`;
  const gw = numeroAIpDhcp(puerta);
  return {
    error: "",
    texto: [
      "# Esqueleto para revisar. La puerta de enlace es la primera dirección útil.",
      "/ip pool",
      `add name=${pool} ranges=${numeroAIpDhcp(primero)}-${numeroAIpDhcp(ultimo)}`,
      "/ip dhcp-server network",
      `add address=${redTxt} gateway=${gw} dns-server=${gw}`,
    ].join("\n"),
  };
}

function lanConSalida(texto, nombre, salida) {
  const pool = poolDhcp(texto, nombre);
  if (pool.error) return { error: pool.error, texto: "", aviso: "" };
  if (!salida || !salida.activa) return { error: "", texto: pool.texto, aviso: "" };
  const rutas = salidaDoble(salida);
  if (rutas.error) return { error: rutas.error, texto: "", aviso: "" };
  return { error: "", texto: `${pool.texto}\n${rutas.texto}`, aviso: rutas.aviso };
}

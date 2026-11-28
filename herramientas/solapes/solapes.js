function ipSolape(ip) {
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

function ipTextoSolape(numero) {
  return [24, 16, 8, 0].map((salto) => (numero >>> salto) & 255).join(".");
}

function leerSolape(texto) {
  const coincidencia = String(texto).trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!coincidencia) return null;
  const ip = ipSolape(coincidencia[1]);
  const prefijo = Number(coincidencia[2]);
  if (ip === null || prefijo > 32) return null;
  const mascara = prefijo === 0 ? 0 : prefijo === 32 ? 0xffffffff : (0xffffffff << (32 - prefijo)) >>> 0;
  const red = (ip & mascara) >>> 0;
  const broadcast = (red | (~mascara >>> 0)) >>> 0;
  return { prefijo, red, broadcast, texto: `${ipTextoSolape(red)}/${prefijo}` };
}

function solaparRedes(texto) {
  const crudas = String(texto || "").split(/\r?\n/);
  const redes = [];
  for (let i = 0; i < crudas.length; i += 1) {
    const linea = crudas[i].trim();
    if (!linea || linea.startsWith("#")) continue;
    const red = leerSolape(linea);
    if (!red) return { error: `La línea ${i + 1} no es una red.`, texto: "", aviso: "" };
    redes.push(red);
  }
  if (redes.length < 2) return { error: "Hacen falta dos redes.", texto: "", aviso: "" };
  const solapes = [];
  const tocadas = new Set();
  for (let i = 0; i < redes.length; i += 1) {
    for (let j = i + 1; j < redes.length; j += 1) {
      const a = redes[i];
      const b = redes[j];
      if (a.red > b.broadcast || b.red > a.broadcast) continue;
      tocadas.add(i);
      tocadas.add(j);
      if (a.red === b.red && a.prefijo === b.prefijo) solapes.push(`${a.texto} está repetida`);
      else if (a.red <= b.red && a.broadcast >= b.broadcast) solapes.push(`${a.texto} contiene a ${b.texto}`);
      else if (b.red <= a.red && b.broadcast >= a.broadcast) solapes.push(`${b.texto} contiene a ${a.texto}`);
      else solapes.push(`${a.texto} y ${b.texto} se pisan`);
    }
  }
  const libres = redes.filter((_, indice) => !tocadas.has(indice)).map((red) => red.texto);
  const partes = [];
  if (solapes.length) partes.push(["Se pisan", ...solapes].join("\n"));
  if (libres.length) partes.push(["No se tocan", ...libres].join("\n"));
  return {
    error: "",
    aviso: `${redes.length} redes, ${solapes.length} solape${solapes.length === 1 ? "" : "s"}.`,
    texto: partes.join("\n\n"),
  };
}

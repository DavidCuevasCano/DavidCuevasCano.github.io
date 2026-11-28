function ipANumero(ip) {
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

function numeroAIp(numero) {
  return [24, 16, 8, 0].map((salto) => (numero >>> salto) & 255).join(".");
}

function mascaraDe(prefijo) {
  if (prefijo <= 0) return 0;
  if (prefijo >= 32) return 0xffffffff;
  return (0xffffffff << (32 - prefijo)) >>> 0;
}

function leerPrefijo(texto) {
  const limpio = String(texto).trim();
  const conBarra = limpio.match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (conBarra) {
    const ip = ipANumero(conBarra[1]);
    const prefijo = Number(conBarra[2]);
    if (ip === null || prefijo > 32) return null;
    return { ip, prefijo };
  }
  const conMascara = limpio.match(/^(\d{1,3}(?:\.\d{1,3}){3})\s+(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (!conMascara) return null;
  const ip = ipANumero(conMascara[1]);
  const mascara = ipANumero(conMascara[2]);
  if (ip === null || mascara === null || !mascaraValida(mascara)) return null;
  return { ip, prefijo: bitsDeMascara(mascara) };
}

function mascaraValida(mascara) {
  const invertida = (~mascara) >>> 0;
  return (invertida & (invertida + 1)) === 0;
}

function bitsDeMascara(mascara) {
  let bits = 0;
  let valor = mascara;
  while (valor & 0x80000000) {
    bits += 1;
    valor = (valor << 1) >>> 0;
  }
  return bits;
}

function describirRed(texto) {
  const leido = leerPrefijo(texto);
  if (!leido) return { error: "Escribe una red como 192.168.88.1/24 o con máscara 255.255.255.0." };
  const mascara = mascaraDe(leido.prefijo);
  const red = (leido.ip & mascara) >>> 0;
  const comodin = (~mascara) >>> 0;
  const broadcast = (red | comodin) >>> 0;
  const total = 2 ** (32 - leido.prefijo);
  let primer = "";
  let ultimo = "";
  let utilizables = 0;
  if (leido.prefijo === 32) {
    primer = numeroAIp(red);
    ultimo = primer;
    utilizables = 1;
  } else if (leido.prefijo === 31) {
    primer = numeroAIp(red);
    ultimo = numeroAIp(broadcast);
    utilizables = 2;
  } else {
    primer = numeroAIp(red + 1);
    ultimo = numeroAIp(broadcast - 1);
    utilizables = total - 2;
  }
  return {
    error: "",
    direccion: numeroAIp(leido.ip),
    prefijo: leido.prefijo,
    red: numeroAIp(red),
    mascara: numeroAIp(mascara),
    comodin: numeroAIp(comodin),
    broadcast: leido.prefijo >= 31 ? "" : numeroAIp(broadcast),
    primer,
    ultimo,
    utilizables,
    routeros: `/ip address add address=${numeroAIp(leido.ip)}/${leido.prefijo}`,
  };
}

function enlacePuntoAPunto(local, remoto, interfaz) {
  const a = ipANumero(local);
  const b = ipANumero(remoto);
  if (a === null || b === null) return { error: "Las dos direcciones del enlace tienen que ser IPv4." };
  if (a === b) return { error: "Los dos extremos no pueden ser la misma dirección." };
  const cara = String(interfaz || "ether1").trim();
  if (!/^[A-Za-z][\w.-]{0,30}$/.test(cara)) return { error: "El nombre de interfaz no sirve." };
  const ipA = numeroAIp(a);
  const ipB = numeroAIp(b);
  return {
    error: "",
    texto: [
      "# Enlace /32. Cada lado pone la dirección del otro en network.",
      "# Lado A",
      `/ip address add address=${ipA}/32 network=${ipB} interface=${cara}`,
      "# Lado B",
      `/ip address add address=${ipB}/32 network=${ipA} interface=${cara}`,
    ].join("\n"),
  };
}

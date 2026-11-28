function ipWireguard(ip) {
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

function ipTexto(numero) {
  return [24, 16, 8, 0].map((salto) => (numero >>> salto) & 255).join(".");
}

function redWireguard(texto) {
  const coincidencia = String(texto).trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!coincidencia) return null;
  const ip = ipWireguard(coincidencia[1]);
  const prefijo = Number(coincidencia[2]);
  if (ip === null || prefijo > 32) return null;
  const mascara = prefijo === 0 ? 0 : prefijo === 32 ? 0xffffffff : (0xffffffff << (32 - prefijo)) >>> 0;
  const red = (ip & mascara) >>> 0;
  const broadcast = (red | (~mascara >>> 0)) >>> 0;
  return { ip, prefijo, red, broadcast, host: ipTexto(ip), redTexto: `${ipTexto(red)}/${prefijo}` };
}

function nombreWireguard(texto, etiqueta) {
  const limpio = String(texto || "").trim();
  if (/^[A-Za-z][\w.-]{0,30}$/.test(limpio)) return limpio;
  return { error: `${etiqueta} no sirve.` };
}

function puertoWireguard(texto) {
  const numero = Number(String(texto).trim());
  if (!Number.isInteger(numero) || numero < 1 || numero > 65535) return 0;
  return numero;
}

function sePisanWireguard(a, b) {
  return a.red <= b.broadcast && b.red <= a.broadcast;
}

function esqueletoWireguard(datos) {
  const nombreA = nombreWireguard(datos.nombreA, "El nombre del lado A");
  const nombreB = nombreWireguard(datos.nombreB, "El nombre del lado B");
  if (nombreA.error) return { error: nombreA.error, ladoA: "", ladoB: "", aviso: "" };
  if (nombreB.error) return { error: nombreB.error, ladoA: "", ladoB: "", aviso: "" };
  if (nombreA === nombreB) return { error: "Los dos lados tienen que llamarse distinto.", ladoA: "", ladoB: "", aviso: "" };
  const tunA = redWireguard(datos.tunA);
  const tunB = redWireguard(datos.tunB);
  if (!tunA || !tunB) return { error: "Las IP del túnel se escriben como 10.255.0.1/30.", ladoA: "", ladoB: "", aviso: "" };
  if (tunA.prefijo !== tunB.prefijo || tunA.red !== tunB.red) {
    return { error: "Las dos IP del túnel tienen que estar en la misma red.", ladoA: "", ladoB: "", aviso: "" };
  }
  if (tunA.ip === tunB.ip) return { error: "Los dos extremos del túnel no pueden ser la misma IP.", ladoA: "", ladoB: "", aviso: "" };
  const lanA = redWireguard(datos.lanA);
  const lanB = redWireguard(datos.lanB);
  if (!lanA || !lanB) return { error: "Cada LAN se escribe como 192.168.10.0/24.", ladoA: "", ladoB: "", aviso: "" };
  if (sePisanWireguard(lanA, lanB)) return { error: "Las dos LAN se pisan.", ladoA: "", ladoB: "", aviso: "" };
  const puerto = puertoWireguard(datos.puerto);
  if (!puerto) return { error: "El puerto va de 1 a 65535.", ladoA: "", ladoB: "", aviso: "" };
  const modo = String(datos.modo || "ambas");
  if (modo !== "ambas" && modo !== "solo-a" && modo !== "solo-b") {
    return { error: "Elige las dos con IP, solo A o solo B.", ladoA: "", ladoB: "", aviso: "" };
  }
  const publicaA = String(datos.publicaA || "").trim();
  const publicaB = String(datos.publicaB || "").trim();
  const ipA = publicaA ? ipWireguard(publicaA) : null;
  const ipB = publicaB ? ipWireguard(publicaB) : null;
  if (publicaA && ipA === null) return { error: "La IP pública de A no es una IPv4.", ladoA: "", ladoB: "", aviso: "" };
  if (publicaB && ipB === null) return { error: "La IP pública de B no es una IPv4.", ladoA: "", ladoB: "", aviso: "" };
  if (modo === "ambas" && (ipA === null || ipB === null)) {
    return { error: "En este modo hacen falta las dos IP públicas.", ladoA: "", ladoB: "", aviso: "" };
  }
  if (modo === "solo-a" && (ipA === null || ipB !== null)) {
    return { error: "Si solo A tiene IP pública, la de B se deja vacía.", ladoA: "", ladoB: "", aviso: "" };
  }
  if (modo === "solo-b" && (ipB === null || ipA !== null)) {
    return { error: "Si solo B tiene IP pública, la de A se deja vacía.", ladoA: "", ladoB: "", aviso: "" };
  }
  if (ipA !== null && ipA === ipB) return { error: "Las dos IP públicas tienen que ser distintas.", ladoA: "", ladoB: "", aviso: "" };

  const ladoA = bloqueWireguard({
    nombre: nombreA,
    iface: "wg-a",
    privada: "PEGAR-PRIVADA-DE-A",
    tun: `${tunA.host}/${tunA.prefijo}`,
    peer: nombreB,
    publicaPeer: "PEGAR-PUBLICA-DE-B",
    permitido: `${tunB.host}/32,${lanB.redTexto}`,
    lanRemota: lanB.redTexto,
    endpoint: ipB === null ? "" : ipTexto(ipB),
    puerto,
    abrePuerto: ipA !== null,
  });
  const ladoB = bloqueWireguard({
    nombre: nombreB,
    iface: "wg-b",
    privada: "PEGAR-PRIVADA-DE-B",
    tun: `${tunB.host}/${tunB.prefijo}`,
    peer: nombreA,
    publicaPeer: "PEGAR-PUBLICA-DE-A",
    permitido: `${tunA.host}/32,${lanA.redTexto}`,
    lanRemota: lanA.redTexto,
    endpoint: ipA === null ? "" : ipTexto(ipA),
    puerto,
    abrePuerto: ipB !== null,
  });
  return {
    error: "",
    aviso: "La pública de un lado se pega en el peer del otro, y la privada se queda en su router. allowed-address ya manda esa LAN por el túnel: la ruta sale desactivada para que no quede duplicada en main. El input tiene que ir antes del drop. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
    ladoA,
    ladoB,
  };
}

function bloqueWireguard(lado) {
  const peer = [
    "add",
    `interface=${lado.iface}`,
    `name=${lado.peer}`,
    `public-key="${lado.publicaPeer}"`,
    `allowed-address=${lado.permitido}`,
  ];
  if (lado.endpoint) peer.push(`endpoint-address=${lado.endpoint}`, `endpoint-port=${lado.puerto}`, "persistent-keepalive=25s");
  const lineas = [
    `# ${lado.nombre}. No está aplicado.`,
    "/interface wireguard",
    `add name=${lado.iface} listen-port=${lado.puerto} mtu=1420 private-key="${lado.privada}"`,
    "/ip address",
    `add address=${lado.tun} interface=${lado.iface}`,
    "/interface wireguard peers",
    peer.join(" "),
    "/ip route",
    `add disabled=yes dst-address=${lado.lanRemota} gateway=${lado.iface} comment="lan-remota"`,
  ];
  if (lado.abrePuerto) {
    lineas.push("/ip firewall filter", `add chain=input action=accept protocol=udp dst-port=${lado.puerto} in-interface-list=WAN comment="wireguard"`);
  }
  return lineas.join("\n");
}

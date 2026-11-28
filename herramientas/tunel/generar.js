function ipValida(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function nombreSeguro(texto, reserva) {
  const limpio = String(texto || "").trim();
  if (/^[A-Za-z][\w.-]{0,30}$/.test(limpio)) return limpio;
  return reserva;
}

function generarTunel(datos) {
  const tipo = datos.tipo;
  const aExt = String(datos.aExt || "").trim();
  const bExt = String(datos.bExt || "").trim();
  const aInt = String(datos.aInt || "").trim();
  const bInt = String(datos.bInt || "").trim();
  if (![aExt, bExt, aInt, bInt].every(ipValida)) {
    return { error: "Las cuatro direcciones tienen que ser IPv4.", ladoA: "", ladoB: "", aviso: "" };
  }
  const nombreA = nombreSeguro(datos.nombreA, "lado-a");
  const nombreB = nombreSeguro(datos.nombreB, "lado-b");
  const cara = nombreSeguro(datos.interfaz, "bridge-tunel");
  if (tipo === "ipip") {
    return {
      error: "",
      aviso: "IPIP no cifra. Sirve dentro de una red que ya sea privada, o encima de otro cifrado.",
      ladoA: [
        `# ${nombreA}. Esqueleto para revisar, no está aplicado.`,
        "/interface ipip",
        `add name=ipip-${nombreB} local-address=${aExt} remote-address=${bExt}`,
        "/ip address",
        `add address=${aInt}/32 network=${bInt} interface=ipip-${nombreB}`,
      ].join("\n"),
      ladoB: [
        `# ${nombreB}. Esqueleto para revisar, no está aplicado.`,
        "/interface ipip",
        `add name=ipip-${nombreA} local-address=${bExt} remote-address=${aExt}`,
        "/ip address",
        `add address=${bInt}/32 network=${aInt} interface=ipip-${nombreA}`,
      ].join("\n"),
    };
  }
  if (tipo === "eoip") {
    const id = Number(datos.tunelId);
    if (!Number.isInteger(id) || id < 0 || id > 65535) {
      return { error: "El tunnel-id de EoIP va de 0 a 65535.", ladoA: "", ladoB: "", aviso: "" };
    }
    return {
      error: "",
      aviso: "EoIP une las dos sedes en la misma capa 2 y no cifra. El tunnel-id tiene que coincidir.",
      ladoA: [
        `# ${nombreA}. Esqueleto para revisar, no está aplicado.`,
        "/interface eoip",
        `add name=eoip-${nombreB} remote-address=${bExt} tunnel-id=${id}`,
        "/interface bridge port",
        `add bridge=${cara} interface=eoip-${nombreB}`,
      ].join("\n"),
      ladoB: [
        `# ${nombreB}. Esqueleto para revisar, no está aplicado.`,
        "/interface eoip",
        `add name=eoip-${nombreA} remote-address=${aExt} tunnel-id=${id}`,
        "/interface bridge port",
        `add bridge=${cara} interface=eoip-${nombreA}`,
      ].join("\n"),
    };
  }
  if (tipo === "l2tp") {
    const usuario = nombreSeguro(datos.usuario, "enlace");
    return {
      error: "",
      aviso: "L2TP sin IPsec viaja en texto plano. Antes de conectar las sedes, securizalo con IPsec. La clave de abajo es para que pongas la tuya personalizada. El envoltorio está en la herramienta IPsec L2TP.",
      ladoA: [
        `# ${nombreA}, cliente. Esqueleto para revisar, no está aplicado.`,
        "/interface l2tp-client",
        `add name=l2tp-${nombreB} connect-to=${bExt} user=${usuario} password="CAMBIA-ESTA-CLAVE"`,
        "/ip address",
        `add address=${aInt}/32 network=${bInt} interface=l2tp-${nombreB}`,
      ].join("\n"),
      ladoB: [
        `# ${nombreB}, servidor. Esqueleto para revisar, no está aplicado.`,
        "/interface l2tp-server server",
        "set enabled=yes",
        "/ppp secret",
        `add name=${usuario} password="CAMBIA-ESTA-CLAVE" service=l2tp local-address=${bInt} remote-address=${aInt}`,
      ].join("\n"),
    };
  }
  return { error: "El tipo tiene que ser ipip, eoip o l2tp.", ladoA: "", ladoB: "", aviso: "" };
}

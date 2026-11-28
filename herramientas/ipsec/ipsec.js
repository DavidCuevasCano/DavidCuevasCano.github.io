function ipIpsec(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function nombreIpsec(texto, reserva) {
  const limpio = String(texto || "").trim();
  if (/^[A-Za-z][\w.-]{0,30}$/.test(limpio)) return limpio;
  return reserva;
}

function esqueletoIpsec(datos) {
  const aExt = String(datos.aExt || "").trim();
  const bExt = String(datos.bExt || "").trim();
  const aInt = String(datos.aInt || "").trim();
  const bInt = String(datos.bInt || "").trim();
  if (![aExt, bExt, aInt, bInt].every(ipIpsec)) {
    return { error: "Las cuatro direcciones tienen que ser IPv4.", ladoA: "", ladoB: "", aviso: "" };
  }
  if (aExt === bExt || aInt === bInt) {
    return { error: "Las direcciones de los dos extremos tienen que ser distintas.", ladoA: "", ladoB: "", aviso: "" };
  }
  const nombreA = nombreIpsec(datos.nombreA, "lado-a");
  const nombreB = nombreIpsec(datos.nombreB, "lado-b");
  const usuario = nombreIpsec(datos.usuario, "enlace");
  const clave = "CAMBIA-ESTA-CLAVE";
  return {
    error: "",
    aviso: "use-ipsec=required rechaza el L2TP en claro. La clave es un hueco: tiene que ser la misma en los dos extremos, y otra distinta de la del usuario PPP. En el servidor, las reglas de input van antes del drop final. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
    ladoA: [
      `# ${nombreA}, cliente. No está aplicado.`,
      "/interface l2tp-client",
      `add name=l2tp-${nombreB} connect-to=${bExt} user=${usuario} password="${clave}" use-ipsec=required ipsec-secret="${clave}"`,
      "/ip address",
      `add address=${aInt}/32 network=${bInt} interface=l2tp-${nombreB}`,
    ].join("\n"),
    ladoB: [
      `# ${nombreB}, servidor. No está aplicado.`,
      "/interface l2tp-server server",
      `set enabled=yes use-ipsec=required ipsec-secret="${clave}" authentication=mschap2`,
      "/ppp secret",
      `add name=${usuario} password="${clave}" service=l2tp local-address=${bInt} remote-address=${aInt}`,
      "/ip firewall filter",
      `add chain=input action=accept protocol=udp dst-port=500,4500,1701 in-interface-list=WAN comment="l2tp-ipsec"`,
      `add chain=input action=accept protocol=ipsec-esp in-interface-list=WAN comment="l2tp-ipsec"`,
    ].join("\n"),
  };
}

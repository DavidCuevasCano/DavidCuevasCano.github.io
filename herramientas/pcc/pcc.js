function ipPcc(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function nombrePcc(texto, etiqueta) {
  const limpio = String(texto || "").trim();
  if (/^[A-Za-z][\w.-]{0,30}$/.test(limpio)) return limpio;
  return { error: `${etiqueta} no sirve.` };
}

function esqueletoPcc(datos) {
  const lan = nombrePcc(datos.lan, "La lista de la LAN");
  const cara1 = nombrePcc(datos.cara1, "La interfaz de la WAN 1");
  const cara2 = nombrePcc(datos.cara2, "La interfaz de la WAN 2");
  if (lan.error) return { error: lan.error, texto: "", aviso: "" };
  if (cara1.error) return { error: cara1.error, texto: "", aviso: "" };
  if (cara2.error) return { error: cara2.error, texto: "", aviso: "" };
  if (cara1 === cara2) return { error: "Las dos WAN tienen que ser interfaces distintas.", texto: "", aviso: "" };
  const puerta1 = String(datos.puerta1 || "").trim();
  const puerta2 = String(datos.puerta2 || "").trim();
  if (!ipPcc(puerta1) || !ipPcc(puerta2)) return { error: "Las dos puertas tienen que ser IPv4.", texto: "", aviso: "" };
  if (puerta1 === puerta2) return { error: "Las dos puertas tienen que ser distintas.", texto: "", aviso: "" };
  const marca = (n, resto) => `per-connection-classifier=both-addresses-and-ports:2/${resto}`;
  return {
    error: "",
    aviso: "El clasificador reparte conexiones, no paquetes sueltos. Las rutas de main son el respaldo si una puerta no contesta. Si hay fasttrack, este tráfico tiene que quedar fuera: fasttrack se salta el mangle. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
    texto: [
      "# RouterOS v7. No está aplicado.",
      "/routing table",
      "add name=wan1 fib",
      "add name=wan2 fib",
      "/ip firewall mangle",
      `add chain=prerouting action=mark-connection connection-mark=no-mark in-interface=${cara1} new-connection-mark=wan1`,
      `add chain=prerouting action=mark-connection connection-mark=no-mark in-interface=${cara2} new-connection-mark=wan2`,
      `add chain=prerouting action=mark-connection connection-mark=no-mark dst-address-type=!local in-interface-list=${lan} ${marca(1, 0)} new-connection-mark=wan1`,
      `add chain=prerouting action=mark-connection connection-mark=no-mark dst-address-type=!local in-interface-list=${lan} ${marca(2, 1)} new-connection-mark=wan2`,
      "add chain=prerouting action=mark-routing connection-mark=wan1 in-interface-list=" + lan + " new-routing-mark=wan1",
      "add chain=prerouting action=mark-routing connection-mark=wan2 in-interface-list=" + lan + " new-routing-mark=wan2",
      "add chain=output action=mark-routing connection-mark=wan1 new-routing-mark=wan1",
      "add chain=output action=mark-routing connection-mark=wan2 new-routing-mark=wan2",
      "/ip route",
      `add dst-address=0.0.0.0/0 gateway=${puerta1} routing-table=wan1 check-gateway=ping`,
      `add dst-address=0.0.0.0/0 gateway=${puerta2} routing-table=wan2 check-gateway=ping`,
      `add dst-address=0.0.0.0/0 gateway=${puerta1} distance=1 check-gateway=ping`,
      `add dst-address=0.0.0.0/0 gateway=${puerta2} distance=2 check-gateway=ping`,
    ].join("\n"),
  };
}

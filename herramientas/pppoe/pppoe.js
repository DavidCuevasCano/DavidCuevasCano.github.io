function nombrePppoe(texto, etiqueta) {
  const limpio = String(texto || "").trim();
  if (/^[A-Za-z][\w.-]{0,30}$/.test(limpio)) return limpio;
  return { error: `${etiqueta} no sirve.` };
}

function ipPppoe(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function esqueletoPppoe(datos) {
  const modo = String(datos.modo || "");
  if (modo !== "cliente" && modo !== "servidor") return { error: "Elige cliente o servidor.", texto: "", aviso: "" };
  const usuario = nombrePppoe(datos.usuario, "El usuario");
  const cara = nombrePppoe(datos.interfaz, "La interfaz");
  if (usuario.error) return { error: usuario.error, texto: "", aviso: "" };
  if (cara.error) return { error: cara.error, texto: "", aviso: "" };
  if (modo === "cliente") {
    return {
      error: "",
      aviso: "La clave es un hueco. add-default-route mete la ruta por defecto por el PPPoE: quítalo si esta línea no es la salida. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
      texto: [
        "# RouterOS v7. No está aplicado.",
        "/interface pppoe-client",
        `add name=pppoe-out1 interface=${cara} user=${usuario} password="CAMBIA-ESTA-CLAVE" add-default-route=yes use-peer-dns=yes disabled=no`,
      ].join("\n"),
    };
  }
  const local = String(datos.local || "").trim();
  const desde = String(datos.desde || "").trim();
  const hasta = String(datos.hasta || "").trim();
  if (!ipPppoe(local) || !ipPppoe(desde) || !ipPppoe(hasta)) {
    return { error: "La IP local y los dos extremos del pool tienen que ser IPv4.", texto: "", aviso: "" };
  }
  return {
    error: "",
    aviso: "Un secreto de ejemplo. La clave es un hueco y el pool tiene que caber en la red que estás usando. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
    texto: [
      "# RouterOS v7. No está aplicado.",
      "/ip pool",
      `add name=pool-pppoe ranges=${desde}-${hasta}`,
      "/ppp profile",
      `add name=clientes local-address=${local} remote-address=pool-pppoe`,
      "/interface pppoe-server server",
      `add service-name=acceso interface=${cara} default-profile=clientes disabled=no`,
      "/ppp secret",
      `add name=${usuario} password="CAMBIA-ESTA-CLAVE" service=pppoe profile=clientes`,
    ].join("\n"),
  };
}

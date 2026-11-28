function ipDstnat(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function puertoDstnat(texto) {
  const numero = Number(String(texto).trim());
  if (!Number.isInteger(numero) || numero < 1 || numero > 65535) return 0;
  return numero;
}

function esqueletoDstnat(datos) {
  const protocolo = String(datos.protocolo || "").trim();
  if (protocolo !== "tcp" && protocolo !== "udp") {
    return { error: "El protocolo tiene que ser tcp o udp.", texto: "", aviso: "" };
  }
  const externo = puertoDstnat(datos.puerto);
  if (!externo) return { error: "El puerto público va de 1 a 65535.", texto: "", aviso: "" };
  const internoTxt = String(datos.puertoInterno || "").trim();
  const interno = internoTxt ? puertoDstnat(internoTxt) : externo;
  if (!interno) return { error: "El puerto interno va de 1 a 65535.", texto: "", aviso: "" };
  const destino = String(datos.destino || "").trim();
  if (!ipDstnat(destino)) return { error: "El equipo interno tiene que ser una IPv4.", texto: "", aviso: "" };
  const entrada = String(datos.entrada || "").trim();
  if (!/^[A-Za-z][\w.-]{0,30}$/.test(entrada)) return { error: "La entrada no sirve.", texto: "", aviso: "" };
  const porLista = datos.tipoEntrada !== "interfaz";
  const donde = porLista ? `in-interface-list=${entrada}` : `in-interface=${entrada}`;
  return {
    error: "",
    aviso: "El forward ve la dirección ya traducida. connection-nat-state=dstnat deja pasar solo lo que entró por esta regla. No incluye hairpin: desde la propia LAN, ese puerto público no vuelve hacia dentro. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
    texto: [
      "# RouterOS v7. No está aplicado.",
      "/ip firewall nat",
      `add chain=dstnat action=dst-nat protocol=${protocolo} dst-port=${externo} ${donde} to-addresses=${destino} to-ports=${interno}`,
      "/ip firewall filter",
      `add chain=forward action=accept connection-nat-state=dstnat protocol=${protocolo} dst-address=${destino} dst-port=${interno}`,
    ].join("\n"),
  };
}

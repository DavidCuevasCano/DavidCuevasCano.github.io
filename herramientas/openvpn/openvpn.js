function ipOpenvpn(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function nombreOpenvpn(texto, etiqueta) {
  const limpio = String(texto || "").trim();
  if (/^[A-Za-z][\w.-]{0,30}$/.test(limpio)) return limpio;
  return { error: `${etiqueta} no sirve.` };
}

function esqueletoOpenvpn(datos) {
  const usuario = nombreOpenvpn(datos.usuario, "El usuario");
  const servidor = String(datos.servidor || "").trim();
  if (usuario.error) return { error: usuario.error, servidor: "", cliente: "", aviso: "" };
  if (!ipOpenvpn(servidor)) return { error: "La IP del servidor tiene que ser una IPv4.", servidor: "", cliente: "", aviso: "" };
  const puerto = Number(String(datos.puerto || "1194").trim());
  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
    return { error: "El puerto va de 1 a 65535.", servidor: "", cliente: "", aviso: "" };
  }
  const local = String(datos.local || "").trim();
  const remoto = String(datos.remoto || "").trim();
  if (!ipOpenvpn(local) || !ipOpenvpn(remoto) || local === remoto) {
    return { error: "Las dos IP del túnel tienen que ser IPv4 distintas.", servidor: "", cliente: "", aviso: "" };
  }
  return {
    error: "",
    aviso: "El certificado del servidor tiene que existir ya en el router: aquí no se crea. La clave es un hueco. El cliente no se lleva la ruta por defecto. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
    servidor: [
      "# Servidor. No está aplicado.",
      "/interface ovpn-server server",
      `set enabled=yes port=${puerto} protocol=udp require-client-certificate=no certificate=servidor auth=sha256 cipher=aes256-gcm`,
      "/ppp secret",
      `add name=${usuario} password="CAMBIA-ESTA-CLAVE" service=ovpn local-address=${local} remote-address=${remoto}`,
      "/ip firewall filter",
      `add chain=input action=accept protocol=udp dst-port=${puerto} in-interface-list=WAN comment="openvpn"`,
    ].join("\n"),
    cliente: [
      "# Cliente. No está aplicado.",
      "/interface ovpn-client",
      `add name=ovpn-sede connect-to=${servidor} port=${puerto} protocol=udp user=${usuario} password="CAMBIA-ESTA-CLAVE" auth=sha256 cipher=aes256-gcm add-default-route=no`,
    ].join("\n"),
  };
}

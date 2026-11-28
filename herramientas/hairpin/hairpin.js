function ipHairpin(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function redHairpin(texto) {
  const hallazgo = String(texto).trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!hallazgo || !ipHairpin(hallazgo[1]) || Number(hallazgo[2]) > 32) return "";
  const bits = Number(hallazgo[2]);
  const ip = hallazgo[1].split(".").reduce((numero, parte) => ((numero << 8) + Number(parte)) >>> 0, 0);
  const mascara = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  const red = (ip & mascara) >>> 0;
  return [24, 16, 8, 0].map((salto) => (red >>> salto) & 255).join(".") + `/${bits}`;
}

function esqueletoHairpin(datos) {
  const protocolo = String(datos.protocolo || "");
  if (protocolo !== "tcp" && protocolo !== "udp") return { error: "El protocolo tiene que ser tcp o udp.", texto: "", aviso: "" };
  const puerto = Number(String(datos.puerto || "").trim());
  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) return { error: "El puerto va de 1 a 65535.", texto: "", aviso: "" };
  const publica = String(datos.publica || "").trim();
  const interna = String(datos.interna || "").trim();
  if (!ipHairpin(publica) || !ipHairpin(interna)) return { error: "La IP pública y la interna tienen que ser IPv4.", texto: "", aviso: "" };
  if (publica === interna) return { error: "La IP pública y la interna tienen que ser distintas.", texto: "", aviso: "" };
  const lan = redHairpin(datos.lan);
  if (!lan) return { error: "La LAN se escribe como 192.168.88.0/24.", texto: "", aviso: "" };
  return {
    error: "",
    aviso: "La segunda regla hace que, desde la propia LAN, la respuesta vuelva por el router. Sin ella el servidor contesta directo al cliente y la sesión no cuadra. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
    texto: [
      "# RouterOS v7. No está aplicado.",
      "/ip firewall nat",
      `add chain=dstnat action=dst-nat dst-address=${publica} protocol=${protocolo} dst-port=${puerto} to-addresses=${interna} to-ports=${puerto}`,
      `add chain=srcnat action=masquerade protocol=${protocolo} src-address=${lan} dst-address=${interna} dst-port=${puerto}`,
      "/ip firewall filter",
      `add chain=forward action=accept connection-nat-state=dstnat protocol=${protocolo} dst-address=${interna} dst-port=${puerto}`,
    ].join("\n"),
  };
}

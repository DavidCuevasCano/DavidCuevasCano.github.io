function ipPolicy(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function prefijoPolicy(texto) {
  const hallazgo = String(texto).trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!hallazgo || !ipPolicy(hallazgo[1]) || Number(hallazgo[2]) > 32) return "";
  const bits = Number(hallazgo[2]);
  const ip = hallazgo[1].split(".").reduce((numero, parte) => ((numero << 8) + Number(parte)) >>> 0, 0);
  const mascara = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  const red = (ip & mascara) >>> 0;
  const txt = [24, 16, 8, 0].map((salto) => (red >>> salto) & 255).join(".");
  return `${txt}/${bits}`;
}

function esqueletoPolicy(datos) {
  const origen = prefijoPolicy(datos.origen);
  if (!origen) return { error: "El origen tiene que ser un prefijo, por ejemplo 192.168.88.0/24.", texto: "", aviso: "" };
  const puerta = String(datos.puerta || "").trim();
  if (!ipPolicy(puerta)) return { error: "La puerta de salida tiene que ser una IPv4.", texto: "", aviso: "" };
  const tabla = String(datos.tabla || "").trim();
  if (!/^[A-Za-z][\w.-]{0,30}$/.test(tabla)) return { error: "El nombre de la tabla no sirve.", texto: "", aviso: "" };
  if (tabla === "main") return { error: "main es la tabla de siempre. Esta tiene que llamarse de otra forma.", texto: "", aviso: "" };
  return {
    error: "",
    aviso: "Esto no toca la ruta por defecto de main: solo desvía el origen marcado. Si hay fasttrack, estas conexiones tienen que quedar fuera, porque fasttrack se salta el mangle. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
    texto: [
      "# RouterOS v7. No está aplicado.",
      "/routing table",
      `add name=${tabla} fib=yes`,
      "/ip firewall mangle",
      `add chain=prerouting action=mark-connection connection-state=new src-address=${origen} new-connection-mark=${tabla} passthrough=yes`,
      `add chain=prerouting action=mark-routing connection-mark=${tabla} new-routing-mark=${tabla} passthrough=no`,
      "/ip route",
      `add dst-address=0.0.0.0/0 gateway=${puerta} routing-table=${tabla} check-gateway=ping`,
    ].join("\n"),
  };
}

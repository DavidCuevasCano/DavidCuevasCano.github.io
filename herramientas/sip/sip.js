function ipSip(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return "";
  if (!partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255)) return "";
  return partes.map((parte) => String(Number(parte))).join(".");
}

function hostSip(texto) {
  const limpio = String(texto || "").trim();
  if (!limpio) return { error: "Hace falta el host de la troncal." };
  const ip = ipSip(limpio);
  if (ip) return { ip, nombre: "" };
  if (/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$/.test(limpio)) {
    return { ip: "", nombre: limpio };
  }
  return { error: "El host no es una IPv4 ni un nombre." };
}

function puertoSip(texto, reserva) {
  const limpio = String(texto || "").trim();
  if (!limpio) return reserva;
  const numero = Number(limpio);
  if (!Number.isInteger(numero) || numero < 1 || numero > 65535) return 0;
  return numero;
}

const CODECS_SIP = ["alaw", "ulaw", "g722", "g729", "opus"];

function esqueletoSip(datos) {
  const host = hostSip(datos.host);
  if (host.error) return { error: host.error, texto: "", aviso: "" };
  const usuario = String(datos.usuario || "").trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9+._@-]{0,40}$/.test(usuario)) return { error: "El usuario no sirve.", texto: "", aviso: "" };
  const transporte = String(datos.transporte || "udp");
  if (transporte !== "udp" && transporte !== "tcp" && transporte !== "tls") {
    return { error: "El transporte tiene que ser udp, tcp o tls.", texto: "", aviso: "" };
  }
  const puerto = puertoSip(datos.puerto, transporte === "tls" ? 5061 : 5060);
  if (!puerto) return { error: "El puerto de señalización va de 1 a 65535.", texto: "", aviso: "" };
  const rtpDesde = puertoSip(datos.rtpDesde, 10000);
  const rtpHasta = puertoSip(datos.rtpHasta, 20000);
  if (!rtpDesde || !rtpHasta || rtpDesde >= rtpHasta) return { error: "El rango RTP tiene que ir de menor a mayor.", texto: "", aviso: "" };
  const pedidos = String(datos.codecs || "").split(/[,\s]+/).map((codec) => codec.trim().toLowerCase()).filter(Boolean);
  const codecs = [];
  for (const codec of pedidos) {
    if (!CODECS_SIP.includes(codec)) return { error: `El códec ${codec} no está en la lista: alaw, ulaw, g722, g729, opus.`, texto: "", aviso: "" };
    if (!codecs.includes(codec)) codecs.push(codec);
  }
  if (!codecs.length) return { error: "Elige al menos un códec.", texto: "", aviso: "" };
  const donde = String(datos.donde || "router");
  if (donde !== "router" && donde !== "detras") return { error: "El PBX está en el router o detrás.", texto: "", aviso: "" };
  const pbx = ipSip(datos.pbx || "");
  if (donde === "detras" && !pbx) return { error: "Si el PBX está detrás, hace falta su IPv4.", texto: "", aviso: "" };
  const lista = String(datos.lista || "WAN").trim();
  if (!/^[A-Za-z][\w.-]{0,30}$/.test(lista)) return { error: "La lista de entrada no sirve.", texto: "", aviso: "" };
  const protocolo = transporte === "udp" ? "udp" : "tcp";
  const origen = host.ip ? ` src-address=${host.ip}` : "";
  const senal = `protocol=${protocolo} dst-port=${puerto}`;
  const rtp = `protocol=udp dst-port=${rtpDesde}-${rtpHasta}`;
  const lineas = [
    "# Ficha de la troncal. La clave no va en este texto.",
    `# host=${host.ip || host.nombre}`,
    `# usuario=${usuario}`,
    `# transporte=${transporte}`,
    `# puerto=${puerto}`,
    `# codecs=${codecs.join(",")}`,
    `# rtp=${rtpDesde}-${rtpHasta}`,
    "# RouterOS v7. No está aplicado.",
    "/ip firewall service-port",
    "set sip disabled=yes",
  ];
  if (donde === "router") {
    lineas.push(
      "/ip firewall filter",
      `add chain=input action=accept ${senal} in-interface-list=${lista}${origen} comment="sip-senal"`,
      `add chain=input action=accept ${rtp} in-interface-list=${lista}${origen} comment="sip-rtp"`
    );
  } else {
    lineas.push(
      "/ip firewall nat",
      `add chain=dstnat action=dst-nat ${senal} in-interface-list=${lista}${origen} to-addresses=${pbx} to-ports=${puerto}`,
      `add chain=dstnat action=dst-nat ${rtp} in-interface-list=${lista}${origen} to-addresses=${pbx} to-ports=${rtpDesde}-${rtpHasta}`,
      "/ip firewall filter",
      `add chain=forward action=accept connection-nat-state=dstnat ${senal} dst-address=${pbx}`,
      `add chain=forward action=accept connection-nat-state=dstnat ${rtp} dst-address=${pbx}`
    );
  }
  const aviso = host.ip
    ? "El ayudante SIP de RouterOS se desactiva: reescribe el audio y rompe la troncal. Esqueleto de RouterOS v7, para revisar antes de pegarlo."
    : "El host es un nombre, así que las reglas no fijan el origen. Cuando tengas la IP, ponla para no dejar el puerto abierto a cualquiera. El ayudante SIP se desactiva. Esqueleto de RouterOS v7, para revisar antes de pegarlo.";
  return { error: "", aviso, texto: lineas.join("\n") };
}

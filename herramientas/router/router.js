function ipRouter(ip) {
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

function redRouter(texto) {
  const coincidencia = String(texto).trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!coincidencia) return "";
  const ip = ipRouter(coincidencia[1]);
  const prefijo = Number(coincidencia[2]);
  if (ip === null || prefijo > 32) return "";
  const mascara = prefijo === 0 ? 0 : prefijo === 32 ? 0xffffffff : (0xffffffff << (32 - prefijo)) >>> 0;
  const red = (ip & mascara) >>> 0;
  return [24, 16, 8, 0].map((salto) => (red >>> salto) & 255).join(".") + `/${prefijo}`;
}

function hostRouter(texto) {
  const limpio = String(texto || "").trim();
  if (ipRouter(limpio) !== null) return limpio;
  if (/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$/.test(limpio)) {
    return limpio;
  }
  return "";
}

function esqueletoRouterNuevo(datos) {
  const nombre = String(datos.nombre || "").trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9 ._-]{0,40}$/.test(nombre)) {
    return { error: "El nombre del router no sirve.", texto: "", aviso: "" };
  }
  const red = redRouter(datos.red);
  if (!red) return { error: "La red de administración se escribe como 192.168.88.0/24.", texto: "", aviso: "" };
  const dns = [datos.dns1, datos.dns2].map((valor) => String(valor || "").trim());
  if (dns.some((valor) => ipRouter(valor) === null)) return { error: "Los dos DNS tienen que ser IPv4.", texto: "", aviso: "" };
  const ntp = [datos.ntp1, datos.ntp2].map(hostRouter);
  if (ntp.some((valor) => !valor)) return { error: "Cada NTP tiene que ser un nombre o una IPv4.", texto: "", aviso: "" };
  const zona = String(datos.zona || "").trim();
  if (!/^[A-Za-z0-9_+\/-]{1,64}$/.test(zona)) return { error: "La zona horaria no sirve.", texto: "", aviso: "" };
  const api = datos.api === true || datos.api === "abierta";
  const servicioApi = api
    ? [`set api address=${red} disabled=no`, `set api-ssl address=${red} disabled=no`]
    : ["set api disabled=yes", "set api-ssl disabled=yes"];
  const texto = [
    "# RouterOS v7. No está aplicado.",
    "/system identity",
    `set name="${nombre}"`,
    "/system clock",
    `set time-zone-name=${zona}`,
    "/system ntp client",
    "set enabled=yes",
    "/system ntp client servers",
    `add address=${ntp[0]}`,
    `add address=${ntp[1]}`,
    "/ip dns",
    `set servers=${dns[0]},${dns[1]} allow-remote-requests=no`,
    "/ip service",
    "set telnet disabled=yes",
    "set ftp disabled=yes",
    "set www disabled=yes",
    "set www-ssl disabled=yes",
    `set ssh address=${red} disabled=no`,
    `set winbox address=${red} disabled=no`,
    ...servicioApi,
    "/tool bandwidth-server",
    "set enabled=no",
    "/tool mac-server",
    "set allowed-interface-list=none",
    "/tool mac-server mac-winbox",
    "set allowed-interface-list=none",
  ].join("\n");
  return {
    error: "",
    aviso: "Winbox y SSH quedan solo en la red de administración. Telnet, FTP y la web se cierran. El DNS del router no responde a la LAN. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
    texto,
  };
}

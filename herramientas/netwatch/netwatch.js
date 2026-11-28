function ipNetwatch(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return "";
  if (!partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255)) return "";
  return partes.map((parte) => String(Number(parte))).join(".");
}

function nombreNetwatch(texto, reserva) {
  const limpio = String(texto || "").trim();
  if (!limpio) return reserva;
  if (/^[A-Za-z][\w.-]{0,30}$/.test(limpio)) return limpio;
  return "";
}

function guionNetwatch(nombre, ip, desactivar, arriba) {
  const aviso = `:log ${arriba ? "info" : "warning"} "${nombre} ${arriba ? "arriba" : "caida"}"`;
  if (!desactivar) return aviso;
  const orden = arriba ? "enable" : "disable";
  return `${aviso}; /ip route ${orden} [find gateway=${ip}]`;
}

function esqueletoNetwatch(datos) {
  const a = ipNetwatch(datos.a);
  const b = ipNetwatch(datos.b);
  if (!a || !b) return { error: "Las dos puertas tienen que ser IPv4.", texto: "", aviso: "" };
  if (a === b) return { error: "Las dos puertas tienen que ser distintas.", texto: "", aviso: "" };
  const nombreA = nombreNetwatch(datos.nombreA, "wan1");
  const nombreB = nombreNetwatch(datos.nombreB, "wan2");
  if (!nombreA || !nombreB) return { error: "El nombre de la puerta no sirve.", texto: "", aviso: "" };
  const intervalos = ["10s", "30s", "1m"];
  const intervalo = intervalos.includes(datos.intervalo) ? datos.intervalo : "";
  if (!intervalo) return { error: "El intervalo tiene que ser 10s, 30s o 1m.", texto: "", aviso: "" };
  const desactivar = datos.desactivar === true || datos.desactivar === "ruta";
  const vigilar = (nombre, ip) => {
    const caida = guionNetwatch(nombre, ip, desactivar, false).split('"').join('\\"');
    const alta = guionNetwatch(nombre, ip, desactivar, true).split('"').join('\\"');
    return `add host=${ip} type=icmp interval=${intervalo} timeout=2s comment="${nombre}" down-script="${caida}" up-script="${alta}"`;
  };
  return {
    error: "",
    aviso: desactivar
      ? "Al caer, desactiva todas las rutas cuyo gateway sea esa IP, y las vuelve a activar al subir. Míralo: un gateway repetido tira más de una ruta. Esqueleto de RouterOS v7, para revisar antes de pegarlo."
      : "Solo escribe en el log. No cambia rutas. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
    texto: ["# RouterOS v7. No está aplicado.", "/tool netwatch", vigilar(nombreA, a), vigilar(nombreB, b)].join("\n"),
  };
}

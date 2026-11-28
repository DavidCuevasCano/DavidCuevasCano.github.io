function ritmoPcq(mbps) {
  const numero = Number(String(mbps).trim().replace(",", "."));
  if (!Number.isFinite(numero) || numero <= 0) return "";
  if (Number.isInteger(numero)) return `${numero}M`;
  return `${Math.round(numero * 1000)}k`;
}

function prefijoPcq(texto) {
  const hallazgo = String(texto).trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!hallazgo) return "";
  const partes = hallazgo[1].split(".");
  if (partes.length !== 4 || partes.some((parte) => !/^\d{1,3}$/.test(parte) || Number(parte) > 255)) return "";
  const bits = Number(hallazgo[2]);
  if (bits > 32) return "";
  const ip = partes.reduce((numero, parte) => ((numero << 8) + Number(parte)) >>> 0, 0);
  const mascara = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  const red = (ip & mascara) >>> 0;
  const txt = [24, 16, 8, 0].map((salto) => (red >>> salto) & 255).join(".");
  return `${txt}/${bits}`;
}

function esqueletoPcq(datos) {
  const red = prefijoPcq(datos.red);
  if (!red) return { error: "La LAN tiene que ser un prefijo, por ejemplo 192.168.88.0/24.", texto: "", aviso: "" };
  const bajada = ritmoPcq(datos.bajada);
  const subida = ritmoPcq(datos.subida);
  if (!bajada || !subida) return { error: "La bajada y la subida tienen que ser Mbps mayores que cero.", texto: "", aviso: "" };
  const topeBajadaTxt = String(datos.topeBajada || "").trim();
  const topeSubidaTxt = String(datos.topeSubida || "").trim();
  if ((topeBajadaTxt && !topeSubidaTxt) || (!topeBajadaTxt && topeSubidaTxt)) {
    return { error: "El tope por cliente va en los dos sentidos, o en ninguno.", texto: "", aviso: "" };
  }
  const topeBajada = topeBajadaTxt ? ritmoPcq(topeBajadaTxt) : "0";
  const topeSubida = topeSubidaTxt ? ritmoPcq(topeSubidaTxt) : "0";
  if (topeBajadaTxt && (!topeBajada || !topeSubida)) {
    return { error: "El tope por cliente tiene que ser Mbps mayor que cero.", texto: "", aviso: "" };
  }
  const nombre = /^[A-Za-z][\w.-]{0,24}$/.test(String(datos.nombre || "").trim())
    ? String(datos.nombre).trim()
    : "lan";
  const reparto = topeBajada === "0" ? "pcq-rate=0 reparte el total entre los clientes que haya." : "pcq-rate limita a cada IP y max-limit limita el total.";
  return {
    error: "",
    aviso: `max-limit va en orden subida/bajada de la LAN. ${reparto} Esqueleto de RouterOS v7, para revisar antes de pegarlo.`,
    texto: [
      "# RouterOS v7. No está aplicado.",
      "# max-limit es subida/bajada de la LAN.",
      "/queue type",
      `add name=${nombre}-subida kind=pcq pcq-classifier=src-address pcq-rate=${topeSubida}`,
      `add name=${nombre}-bajada kind=pcq pcq-classifier=dst-address pcq-rate=${topeBajada}`,
      "/queue simple",
      `add name=${nombre} target=${red} max-limit=${subida}/${bajada} queue=${nombre}-subida/${nombre}-bajada`,
    ].join("\n"),
  };
}

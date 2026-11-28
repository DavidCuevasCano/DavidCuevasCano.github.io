function costeOspf(mbps) {
  const velocidad = Number(String(mbps).trim().replace(",", "."));
  if (!Number.isFinite(velocidad) || velocidad <= 0) {
    return { error: "La velocidad tiene que ser un número de Mbps mayor que cero." };
  }
  const bps = velocidad * 1_000_000;
  const coste = Math.max(1, Math.round(100_000_000 / bps));
  return { error: "", mbps: velocidad, coste };
}

function esqueletoOspf(datos) {
  const coste = costeOspf(datos.mbps);
  if (coste.error) return { error: coste.error, texto: "", aviso: "" };
  const routerId = String(datos.routerId || "").trim();
  if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(routerId)) {
    return { error: "El router-id tiene que ser una IPv4, por ejemplo 10.255.0.1.", texto: "", aviso: "" };
  }
  const cara = String(datos.interfaz || "").trim();
  if (!/^[A-Za-z][\w.-]{0,30}$/.test(cara)) {
    return { error: "El nombre de interfaz no sirve.", texto: "", aviso: "" };
  }
  const nombre = /^[A-Za-z][\w.-]{0,30}$/.test(String(datos.nombre || "").trim())
    ? String(datos.nombre).trim()
    : "v2inst";
  return {
    error: "",
    aviso: `Coste ${coste.coste} para ${coste.mbps} Mbps, con la referencia de 100 Mb/s. Esqueleto de RouterOS 7, para revisar antes de pegarlo.`,
    texto: [
      "/routing ospf instance",
      `add name=${nombre} version=2 router-id=${routerId}`,
      "/routing ospf area",
      `add name=backbone area-id=0.0.0.0 instance=${nombre}`,
      "/routing ospf interface-template",
      `add interfaces=${cara} cost=${coste.coste} area=backbone`,
    ].join("\n"),
  };
}

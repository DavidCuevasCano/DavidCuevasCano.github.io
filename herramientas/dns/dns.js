function ipDns(ip) {
  const partes = String(ip).split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function esqueletoDns(texto) {
  const altas = [];
  const crudas = String(texto || "").split(/\r?\n/);
  for (let i = 0; i < crudas.length; i += 1) {
    const linea = crudas[i].trim();
    if (!linea || linea.startsWith("#")) continue;
    const partes = linea.split(/\s+/);
    if (partes.length !== 2) return { error: `La línea ${i + 1} se escribe como nombre IP.`, texto: "", aviso: "" };
    const nombre = partes[0];
    const ip = partes[1];
    if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$/.test(nombre)) {
      return { error: `El nombre de la línea ${i + 1} no sirve.`, texto: "", aviso: "" };
    }
    if (!ipDns(ip)) return { error: `La IP de la línea ${i + 1} no sirve.`, texto: "", aviso: "" };
    altas.push(`add name=${nombre} address=${ip}`);
  }
  if (!altas.length) return { error: "Escribe al menos un nombre y su IP.", texto: "", aviso: "" };
  return {
    error: "",
    aviso: "No está aplicado. Esto no enciende el DNS del router.",
    texto: ["# RouterOS v7. No está aplicado.", "/ip dns static", ...altas].join("\n"),
  };
}

const SERVICIOS = ["telnet", "ftp", "www", "www-ssl", "ssh", "winbox", "api", "api-ssl"];

function revisarServicios(texto) {
  const lineas = String(texto || "").split(/\r?\n/);
  let dentro = false;
  const vistos = {};
  for (const linea of lineas) {
    const limpia = linea.trim();
    if (limpia.startsWith("/")) {
      dentro = limpia === "/ip service";
      continue;
    }
    if (!dentro) continue;
    const nombre = limpia.match(/^set\s+([A-Za-z0-9-]+)/);
    if (!nombre || !SERVICIOS.includes(nombre[1])) continue;
    const address = limpia.match(/\baddress=("([^"]*)"|(\S+))/);
    const valor = address ? (address[2] !== undefined ? address[2] : address[3]) : "";
    const abierto = valor === "" || valor === "0.0.0.0/0";
    vistos[nombre[1]] = {
      disabled: /\bdisabled=yes\b/.test(limpia),
      abierto,
    };
  }
  if (!Object.keys(vistos).length) return { error: "No veo un bloque /ip service con líneas set.", texto: "", filas: [] };
  const filas = SERVICIOS.filter((nombre) => vistos[nombre]).map((nombre) => {
    const visto = vistos[nombre];
    if (visto.disabled) return { servicio: nombre, estado: "ok", texto: "cerrado" };
    if (nombre === "telnet" || nombre === "ftp") return { servicio: nombre, estado: "falta", texto: "sigue encendido" };
    if (visto.abierto) return { servicio: nombre, estado: "falta", texto: "abierto a cualquiera" };
    return { servicio: nombre, estado: "ok", texto: "limitado a una red" };
  });
  return {
    error: "",
    aviso: "Solo miro lo que viene en el export. Un servicio que no aparece aquí no se juzga.",
    texto: filas.map((fila) => `${fila.servicio}  ${fila.estado}  ${fila.texto}`).join("\n"),
    filas,
  };
}

const MESES = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

function base64ABytesCert(texto) {
  const limpio = String(texto).replace(/[^A-Za-z0-9+/=]/g, "");
  const tabla = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const bytes = [];
  for (let i = 0; i < limpio.length; i += 4) {
    const a = tabla.indexOf(limpio[i]);
    const b = tabla.indexOf(limpio[i + 1]);
    if (a < 0 || b < 0) return [];
    bytes.push((a << 2) | (b >> 4));
    let c = 0;
    if (limpio[i + 2] && limpio[i + 2] !== "=") {
      c = tabla.indexOf(limpio[i + 2]);
      if (c < 0) return [];
      bytes.push(((b & 15) << 4) | (c >> 2));
    }
    if (limpio[i + 3] && limpio[i + 3] !== "=") {
      const d = tabla.indexOf(limpio[i + 3]);
      if (d < 0) return [];
      bytes.push(((c & 3) << 6) | d);
    }
  }
  return bytes;
}

function fechaUtc(texto) {
  const match = String(texto).match(/^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})Z$/);
  if (!match) return null;
  const anio = Number(match[1]) >= 50 ? 1900 + Number(match[1]) : 2000 + Number(match[1]);
  return Date.UTC(anio, Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5]), Number(match[6]));
}

function fechaGeneral(texto) {
  const match = String(texto).match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})Z$/);
  if (!match) return null;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5]), Number(match[6]));
}

function fechaTexto(linea) {
  const match = linea.match(/([A-Z][a-z]{2})\s+(\d{1,2})\s+(\d{2}):(\d{2}):(\d{2})\s+(\d{4})\s+GMT/);
  if (!match || MESES[match[1]] === undefined) return null;
  return Date.UTC(Number(match[6]), MESES[match[1]], Number(match[2]), Number(match[3]), Number(match[4]), Number(match[5]));
}

function leerTiemposDer(bytes) {
  const tiempos = [];
  for (let i = 0; i < bytes.length - 2; i += 1) {
    const tag = bytes[i];
    const largo = bytes[i + 1];
    if ((tag !== 0x17 && tag !== 0x18) || largo < 13 || i + 2 + largo > bytes.length) continue;
    const texto = bytes.slice(i + 2, i + 2 + largo).map((byte) => String.fromCharCode(byte)).join("");
    const fecha = tag === 0x17 ? fechaUtc(texto) : fechaGeneral(texto);
    if (fecha !== null) tiempos.push(fecha);
  }
  return tiempos;
}

function leerNombreDer(bytes) {
  for (let i = 0; i < bytes.length - 5; i += 1) {
    if (bytes[i] !== 0x55 || bytes[i + 1] !== 0x04 || bytes[i + 2] !== 0x03) continue;
    const tag = bytes[i + 3];
    const largo = bytes[i + 4];
    if ((tag === 0x0c || tag === 0x13 || tag === 0x16) && largo > 0 && i + 5 + largo <= bytes.length) {
      return bytes.slice(i + 5, i + 5 + largo).map((byte) => String.fromCharCode(byte)).join("");
    }
  }
  return "";
}

function leerCertificado(texto, ahoraMs) {
  const crudo = String(texto || "");
  let nombre = "";
  let desde = null;
  let hasta = null;
  const antes = crudo.match(/Not Before:\s*(.+)/);
  const despues = crudo.match(/Not After\s*:\s*(.+)/);
  const cn = crudo.match(/CN\s*=\s*([^,\n/]+)/);
  if (antes && despues) {
    desde = fechaTexto(antes[1]);
    hasta = fechaTexto(despues[1]);
    nombre = cn ? cn[1].trim() : "";
  } else {
    const pem = crudo.match(/-----BEGIN CERTIFICATE-----([\s\S]+?)-----END CERTIFICATE-----/);
    if (!pem) return { error: "Pega un PEM o la salida de openssl con Not Before y Not After.", texto: "", aviso: "" };
    const bytes = base64ABytesCert(pem[1]);
    const tiempos = leerTiemposDer(bytes);
    desde = tiempos[0];
    hasta = tiempos[1];
    nombre = leerNombreDer(bytes);
  }
  if (desde === null || hasta === null) return { error: "No encuentro las dos fechas.", texto: "", aviso: "" };
  const ahora = Number(ahoraMs);
  const aviso = Number.isFinite(ahora) && ahora > hasta ? "Está caducado." : "Sigue en fecha.";
  const linea = (ms) => new Date(ms).toISOString();
  return {
    error: "",
    aviso,
    texto: [`nombre: ${nombre || "(sin CN)"}`, `desde: ${linea(desde)}`, `hasta: ${linea(hasta)}`].join("\n"),
    desde,
    hasta,
  };
}

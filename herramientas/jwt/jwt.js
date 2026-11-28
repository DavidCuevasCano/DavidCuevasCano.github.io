function base64UrlATexto(texto) {
  const limpio = String(texto).replace(/-/g, "+").replace(/_/g, "/");
  const tabla = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const relleno = limpio + "=".repeat((4 - (limpio.length % 4)) % 4);
  const bytes = [];
  for (let i = 0; i < relleno.length; i += 4) {
    const a = tabla.indexOf(relleno[i]);
    const b = tabla.indexOf(relleno[i + 1]);
    if (a < 0 || b < 0) return "";
    bytes.push((a << 2) | (b >> 4));
    if (relleno[i + 2] !== "=") {
      const c = tabla.indexOf(relleno[i + 2]);
      if (c < 0) return "";
      bytes.push(((b & 15) << 4) | (c >> 2));
      if (relleno[i + 3] !== "=") {
        const d = tabla.indexOf(relleno[i + 3]);
        if (d < 0) return "";
        bytes.push(((c & 3) << 6) | d);
      }
    }
  }
  return bytes.map((byte) => String.fromCharCode(byte)).join("");
}

function leerJwt(token, ahoraMs) {
  const partes = String(token || "").trim().split(".");
  if (partes.length !== 3 || partes.some((parte) => !parte)) {
    return { error: "Un JWT son tres trozos separados por puntos.", texto: "", aviso: "" };
  }
  let cabecera;
  let cuerpo;
  try {
    cabecera = JSON.parse(base64UrlATexto(partes[0]));
    cuerpo = JSON.parse(base64UrlATexto(partes[1]));
  } catch (error) {
    return { error: "La cabecera o el cuerpo no son JSON.", texto: "", aviso: "" };
  }
  const avisos = ["La firma no se comprueba: solo se lee lo que va en claro."];
  if (String(cabecera.alg || "").toLowerCase() === "none") avisos.push("alg es none: este token no lleva firma.");
  if (typeof cuerpo.exp === "number") {
    const ahora = Number(ahoraMs);
    if (Number.isFinite(ahora) && cuerpo.exp * 1000 < ahora) avisos.push("exp ya ha pasado.");
  } else {
    avisos.push("No trae exp.");
  }
  return {
    error: "",
    aviso: avisos.join(" "),
    texto: ["cabecera", JSON.stringify(cabecera, null, 2), "", "cuerpo", JSON.stringify(cuerpo, null, 2)].join("\n"),
  };
}

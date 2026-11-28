function bytesATexto(bytes) {
  return new TextDecoder().decode(Uint8Array.from(bytes));
}

function textoABase64(texto) {
  const bytes = new TextEncoder().encode(texto);
  let binario = "";
  for (const byte of bytes) binario += String.fromCharCode(byte);
  return btoa(binario);
}

function base64ATexto(texto) {
  const limpio = String(texto).replace(/\s+/g, "");
  if (!limpio || !/^[A-Za-z0-9+/]+={0,2}$/.test(limpio) || limpio.length % 4 === 1) return null;
  let binario;
  try {
    binario = atob(limpio);
  } catch (error) {
    return null;
  }
  const bytes = [];
  for (let i = 0; i < binario.length; i += 1) bytes.push(binario.charCodeAt(i));
  return bytesATexto(bytes);
}

function convertirBase64(texto, modo) {
  const crudo = String(texto || "");
  if (!crudo) return { error: "Escribe un texto.", texto: "", aviso: "" };
  if (crudo.length > 20000) return { error: "Pasa de 20000 caracteres.", texto: "", aviso: "" };
  if (modo === "decodificar") {
    const salida = base64ATexto(crudo);
    if (salida === null) return { error: "Eso no es base64.", texto: "", aviso: "" };
    return { error: "", aviso: "De base64 a texto.", texto: salida };
  }
  if (modo !== "codificar") return { error: "El modo es codificar o decodificar.", texto: "", aviso: "" };
  return { error: "", aviso: "De texto a base64.", texto: textoABase64(crudo) };
}

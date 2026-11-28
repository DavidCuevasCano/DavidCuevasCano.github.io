function normalizarHash(texto) {
  const limpio = String(texto || "").trim().toLowerCase();
  if (!/^[0-9a-f]+$/.test(limpio) || limpio.length < 8) return "";
  return limpio;
}

function familiaHash(largo) {
  if (largo === 32) return "el largo es el de un MD5";
  if (largo === 40) return "el largo es el de un SHA-1";
  if (largo === 64) return "el largo es el de un SHA-256";
  if (largo === 128) return "el largo es el de un SHA-512";
  return "el largo no es el de MD5, SHA-1, SHA-256 ni SHA-512";
}

function compararHashes(uno, otro) {
  const a = normalizarHash(uno);
  const b = normalizarHash(otro);
  if (!a || !b) return { error: "Los dos tienen que ser hexadecimales.", texto: "", aviso: "" };
  if (a.length !== b.length) {
    return { error: "", aviso: "No son el mismo: el largo no coincide.", texto: `${a.length} y ${b.length} caracteres. ${familiaHash(a.length)}. ${familiaHash(b.length)}.` };
  }
  let distintos = 0;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) distintos += 1;
  return {
    error: "",
    aviso: distintos === 0 ? "Son el mismo." : `No son el mismo. Cambian ${distintos} caracteres.`,
    texto: familiaHash(a.length) + ".",
  };
}

function leerSemver(texto) {
  const hallazgo = String(texto || "").trim().match(/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/);
  if (!hallazgo) return null;
  return {
    mayor: Number(hallazgo[1]),
    menor: Number(hallazgo[2]),
    parche: Number(hallazgo[3]),
    pre: hallazgo[4] ? hallazgo[4].split(".") : null,
    texto: String(texto).trim(),
  };
}

function compararIdentificadores(a, b) {
  const aNumero = /^\d+$/.test(a);
  const bNumero = /^\d+$/.test(b);
  if (aNumero && bNumero) return Number(a) - Number(b);
  if (aNumero) return -1;
  if (bNumero) return 1;
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function ordenSemver(a, b) {
  if (a.mayor !== b.mayor) return a.mayor - b.mayor;
  if (a.menor !== b.menor) return a.menor - b.menor;
  if (a.parche !== b.parche) return a.parche - b.parche;
  if (!a.pre && !b.pre) return 0;
  if (!a.pre) return 1;
  if (!b.pre) return -1;
  const largo = Math.max(a.pre.length, b.pre.length);
  for (let i = 0; i < largo; i += 1) {
    if (a.pre[i] === undefined) return -1;
    if (b.pre[i] === undefined) return 1;
    const orden = compararIdentificadores(a.pre[i], b.pre[i]);
    if (orden) return orden;
  }
  return 0;
}

function compararSemver(izquierda, derecha) {
  const a = leerSemver(izquierda);
  const b = leerSemver(derecha);
  if (!a || !b) return { error: "Cada versión se escribe como 1.2.3 o 1.2.3-alpha.", texto: "", aviso: "" };
  const orden = ordenSemver(a, b);
  let frase = "Son la misma.";
  if (orden < 0) frase = `${b.texto} es mayor.`;
  if (orden > 0) frase = `${a.texto} es mayor.`;
  return { error: "", aviso: "Comparación semver, con la prepublicación por debajo de la estable.", texto: frase, orden };
}

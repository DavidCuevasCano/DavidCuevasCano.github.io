function lineasDiff(texto) {
  return String(texto || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((linea) => linea.trim())
    .filter((linea) => linea.length > 0);
}

function diffLineas(a, b) {
  const n = a.length;
  const m = b.length;
  const tabla = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      tabla[i][j] = a[i] === b[j] ? tabla[i + 1][j + 1] + 1 : Math.max(tabla[i + 1][j], tabla[i][j + 1]);
    }
  }
  const ops = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push({ tipo: "igual", texto: a[i] });
      i += 1;
      j += 1;
    } else if (tabla[i + 1][j] >= tabla[i][j + 1]) {
      ops.push({ tipo: "sale", texto: a[i] });
      i += 1;
    } else {
      ops.push({ tipo: "entra", texto: b[j] });
      j += 1;
    }
  }
  while (i < n) ops.push({ tipo: "sale", texto: a[i++] });
  while (j < m) ops.push({ tipo: "entra", texto: b[j++] });
  return ops;
}

function diffExport(antes, despues) {
  const a = lineasDiff(antes);
  const b = lineasDiff(despues);
  if (a.length === 0 || b.length === 0) return { error: "Pega los dos exports.", filas: [], aviso: "" };
  if (a.length > 1500 || b.length > 1500) {
    return { error: "Cada export puede tener hasta 1500 líneas.", filas: [], aviso: "" };
  }
  const ops = diffLineas(a, b);
  const filas = [];
  let seccion = "";
  let seccionVista = "";
  let salen = 0;
  let entran = 0;
  for (const op of ops) {
    const esMenu = op.texto.startsWith("/");
    if (esMenu && op.tipo === "igual") {
      seccion = op.texto;
      continue;
    }
    if (op.tipo === "igual") continue;
    if (esMenu) {
      filas.push(op);
      seccion = "";
      seccionVista = "";
    } else {
      if (seccion && seccionVista !== seccion) {
        filas.push({ tipo: "seccion", texto: seccion });
        seccionVista = seccion;
      }
      filas.push(op);
    }
    if (op.tipo === "sale") salen += 1;
    if (op.tipo === "entra") entran += 1;
  }
  if (salen === 0 && entran === 0) return { error: "", filas: [], aviso: "No hay diferencias." };
  const avisoSale = salen === 1 ? "Sale 1 línea" : `Salen ${salen} líneas`;
  const avisoEntra = entran === 1 ? "entra 1" : `entran ${entran}`;
  return { error: "", filas, aviso: `${avisoSale} y ${avisoEntra}.` };
}

function filasCsv(texto) {
  const filas = [];
  let fila = [];
  let celda = "";
  let comillas = false;
  const crudo = String(texto || "").replace(/^\uFEFF/, "");
  for (let i = 0; i < crudo.length; i += 1) {
    const letra = crudo[i];
    if (comillas) {
      if (letra === '"') {
        if (crudo[i + 1] === '"') {
          celda += '"';
          i += 1;
        } else comillas = false;
      } else celda += letra;
      continue;
    }
    if (letra === '"') comillas = true;
    else if (letra === ",") {
      fila.push(celda);
      celda = "";
    } else if (letra === "\n" || letra === "\r") {
      if (letra === "\r" && crudo[i + 1] === "\n") i += 1;
      fila.push(celda);
      filas.push(fila);
      fila = [];
      celda = "";
    } else celda += letra;
  }
  if (celda.length || fila.length) {
    fila.push(celda);
    filas.push(fila);
  }
  return filas;
}

function csvAJson(texto) {
  const crudo = String(texto || "");
  if (!crudo.trim()) return { error: "Pega un CSV.", texto: "", aviso: "" };
  if (crudo.length > 20000) return { error: "El CSV pasa de 20000 caracteres.", texto: "", aviso: "" };
  const filas = filasCsv(crudo).filter((fila) => fila.some((celda) => celda.trim() !== ""));
  if (!filas.length) return { error: "No veo cabeceras.", texto: "", aviso: "" };
  const cabeceras = filas[0].map((celda) => celda.trim());
  if (cabeceras.some((celda) => !celda)) return { error: "Hay una cabecera vacía.", texto: "", aviso: "" };
  const objetos = filas.slice(1).map((fila) => {
    const objeto = {};
    cabeceras.forEach((cabecera, indice) => {
      objeto[cabecera] = fila[indice] === undefined ? "" : fila[indice];
    });
    return objeto;
  });
  return { error: "", aviso: `${objetos.length} filas.`, texto: JSON.stringify(objetos, null, 2) };
}

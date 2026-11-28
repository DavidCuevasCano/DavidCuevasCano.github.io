function unirContinuaciones(texto) {
  const lineas = String(texto).replace(/\r\n/g, "\n").split("\n");
  const unidas = [];
  let actual = "";
  for (const linea of lineas) {
    const trozo = linea.trim();
    if (!trozo) continue;
    if (actual) actual += " " + trozo.replace(/\\$/, "").trim();
    else actual = trozo.replace(/\\$/, "").trim();
    if (linea.trim().endsWith("\\")) continue;
    unidas.push(actual);
    actual = "";
  }
  if (actual) unidas.push(actual);
  return unidas;
}

function camposDe(linea) {
  const campos = {};
  const expresion = /([A-Za-z][\w-]*)=("(?:\\.|[^"])*"|[^\s]+)/g;
  let hallazgo;
  while ((hallazgo = expresion.exec(linea))) {
    let valor = hallazgo[2];
    if (valor.startsWith('"') && valor.endsWith('"')) valor = valor.slice(1, -1);
    campos[hallazgo[1]] = valor;
  }
  return campos;
}

function fraseDe(campos, seccion) {
  const accion = campos.action || "sin action";
  const cadena = campos.chain || seccion || "sin cadena";
  const destino = {
    input: "tráfico hacia el propio router",
    output: "tráfico que genera el router",
    forward: "tráfico que atraviesa el router",
    srcnat: "traducción del origen",
    dstnat: "traducción del destino",
  }[cadena] || cadena;
  const verbos = {
    accept: "deja pasar",
    drop: "descarta",
    reject: "rechaza",
    log: "anota",
    jump: "salta a otra cadena",
    return: "vuelve a la cadena anterior",
    masquerade: "enmascara el origen",
    "src-nat": "cambia el origen",
    "dst-nat": "cambia el destino",
    "fasttrack-connection": "marca para fasttrack",
    passthrough: "sigue evaluando",
  };
  const verbo = verbos[accion] || `aplica ${accion}`;
  const condiciones = [];
  const nombres = [
    ["connection-state", "el estado"],
    ["connection-nat-state", "el estado NAT"],
    ["protocol", "el protocolo"],
    ["src-address", "el origen"],
    ["dst-address", "el destino"],
    ["src-address-list", "la lista de origen"],
    ["dst-address-list", "la lista de destino"],
    ["src-port", "el puerto de origen"],
    ["dst-port", "el puerto de destino"],
    ["in-interface", "la interfaz de entrada"],
    ["out-interface", "la interfaz de salida"],
    ["in-interface-list", "la lista de entrada"],
    ["out-interface-list", "la lista de salida"],
    ["to-addresses", "la dirección traducida"],
    ["to-ports", "el puerto traducido"],
  ];
  for (const [clave, texto] of nombres) {
    if (campos[clave]) condiciones.push(`${texto} ${campos[clave]}`);
  }
  let frase = `En ${cadena} (${destino}), ${verbo}`;
  if (condiciones.length) frase += " si coincide " + condiciones.join(", ");
  frase += ".";
  if (campos.comment) frase += ` Comentario: ${campos.comment}.`;
  return frase;
}

function explicarFirewall(texto) {
  let seccion = "";
  const reglas = [];
  const conteo = { dejan: 0, cortan: 0, otras: 0 };
  for (const linea of unirContinuaciones(texto)) {
    const seccionNueva = linea.match(/^\/ip firewall (filter|nat|mangle|raw)\b/);
    if (seccionNueva) {
      seccion = seccionNueva[1];
      continue;
    }
    if (!linea.startsWith("add ") && linea !== "add") continue;
    const campos = camposDe(linea);
    const accion = campos.action || "";
    const corta = accion === "drop" || accion === "reject";
    const deja = accion === "accept" || accion === "fasttrack-connection";
    if (corta) conteo.cortan += 1;
    else if (deja) conteo.dejan += 1;
    else conteo.otras += 1;
    reglas.push({
      seccion: seccion || "sin sección",
      indice: reglas.filter((regla) => regla.seccion === (seccion || "sin sección")).length,
      frase: fraseDe(campos, seccion || "sin sección"),
      corta,
    });
  }
  if (!reglas.length) {
    return { error: "No veo reglas add de /ip firewall filter, nat, mangle o raw.", resumen: "", reglas: [] };
  }
  return {
    error: "",
    resumen: `${reglas.length} reglas: ${conteo.dejan} dejan pasar, ${conteo.cortan} cortan, ${conteo.otras} hacen otra cosa. En filter gana la primera que coincide.`,
    reglas,
  };
}

function gruposIpv6(parte) {
  if (parte === "") return [];
  const grupos = parte.split(":");
  if (grupos.some((grupo) => !/^[0-9a-fA-F]{1,4}$/.test(grupo))) return null;
  return grupos.map((grupo) => parseInt(grupo, 16));
}

function leerIpv6(texto) {
  const limpio = String(texto || "").trim();
  if (limpio.includes(".")) return { error: "Esta calculadora usa los ocho grupos, con :: si hace falta." };
  const coincidencia = limpio.match(/^([0-9a-fA-F:]+)(?:\/(\d{1,3}))?$/);
  if (!coincidencia || limpio.includes(":::")) return null;
  const prefijo = coincidencia[2] === undefined ? 128 : Number(coincidencia[2]);
  if (prefijo > 128) return null;
  const lados = coincidencia[1].split("::");
  if (lados.length > 2) return null;
  let grupos;
  if (lados.length === 1) {
    grupos = gruposIpv6(coincidencia[1]);
    if (!grupos || grupos.length !== 8) return null;
  } else {
    const izquierda = gruposIpv6(lados[0]);
    const derecha = gruposIpv6(lados[1]);
    if (!izquierda || !derecha || izquierda.length + derecha.length >= 8) return null;
    grupos = [...izquierda, ...Array(8 - izquierda.length - derecha.length).fill(0), ...derecha];
  }
  let numero = 0n;
  for (const grupo of grupos) numero = (numero << 16n) + BigInt(grupo);
  return { numero, prefijo };
}

function comprimirIpv6(numero) {
  const partes = [];
  for (let i = 0; i < 8; i += 1) partes.push(((numero >> BigInt(112 - 16 * i)) & 0xffffn).toString(16));
  let mejorInicio = -1;
  let mejorLargo = 0;
  let inicio = -1;
  for (let i = 0; i <= partes.length; i += 1) {
    if (i < partes.length && partes[i] === "0") {
      if (inicio < 0) inicio = i;
    } else if (inicio >= 0) {
      if (i - inicio > mejorLargo) {
        mejorLargo = i - inicio;
        mejorInicio = inicio;
      }
      inicio = -1;
    }
  }
  if (mejorLargo < 2) return partes.join(":");
  const izquierda = partes.slice(0, mejorInicio).join(":");
  const derecha = partes.slice(mejorInicio + mejorLargo).join(":");
  if (!izquierda && !derecha) return "::";
  if (!izquierda) return `::${derecha}`;
  if (!derecha) return `${izquierda}::`;
  return `${izquierda}::${derecha}`;
}

function describirIpv6(texto) {
  const leido = leerIpv6(texto);
  if (!leido) return { error: "Escribe una IPv6 como 2001:db8::1/64.", texto: "", aviso: "" };
  if (leido.error) return { error: leido.error, texto: "", aviso: "" };
  const unos = (1n << 128n) - 1n;
  const bajos = leido.prefijo === 128 ? 0n : (1n << BigInt(128 - leido.prefijo)) - 1n;
  const mascara = unos ^ bajos;
  const red = leido.numero & mascara;
  const ultima = red | bajos;
  return {
    error: "",
    aviso: `Prefijo /${leido.prefijo}.`,
    texto: [
      `dirección  ${comprimirIpv6(leido.numero)}`,
      `red  ${comprimirIpv6(red)}/${leido.prefijo}`,
      `primera  ${comprimirIpv6(red)}`,
      `última  ${comprimirIpv6(ultima)}`,
    ].join("\n"),
    red: `${comprimirIpv6(red)}/${leido.prefijo}`,
    ultima: comprimirIpv6(ultima),
  };
}

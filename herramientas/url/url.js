function adaptarPuny(delta, puntos, primera) {
  let valor = primera ? Math.floor(delta / 700) : delta >> 1;
  valor += Math.floor(valor / puntos);
  let k = 0;
  while (valor > 455) {
    valor = Math.floor(valor / 35);
    k += 36;
  }
  return k + Math.floor((36 * valor) / (valor + 38));
}

function decodificarPuny(entrada) {
  const salida = [];
  let i = 0;
  let n = 128;
  let bias = 72;
  const corte = entrada.lastIndexOf("-");
  let j = 0;
  if (corte > 0) {
    for (; j < corte; j += 1) {
      if (entrada.charCodeAt(j) >= 128) return entrada;
      salida.push(entrada[j]);
    }
    j = corte + 1;
  }
  while (j < entrada.length) {
    const viejo = i;
    let w = 1;
    for (let k = 36; ; k += 36) {
      if (j >= entrada.length) return entrada;
      const codigo = entrada.charCodeAt(j);
      j += 1;
      const digito = codigo >= 48 && codigo <= 57 ? codigo - 22 : codigo >= 97 && codigo <= 122 ? codigo - 97 : -1;
      if (digito < 0 || digito > Math.floor((0x7fffffff - i) / w)) return entrada;
      i += digito * w;
      const t = k <= bias ? 1 : k >= bias + 26 ? 26 : k - bias;
      if (digito < t) break;
      w *= 36 - t;
    }
    const cantidad = salida.length + 1;
    bias = adaptarPuny(i - viejo, cantidad, viejo === 0);
    n += Math.floor(i / cantidad);
    i %= cantidad;
    salida.splice(i, 0, String.fromCodePoint(n));
    i += 1;
  }
  return salida.join("");
}

function etiquetaUrl(etiqueta) {
  const baja = etiqueta.toLowerCase();
  if (!baja.startsWith("xn--")) return etiqueta;
  return decodificarPuny(baja.slice(4));
}

function leerUrl(texto) {
  const crudo = String(texto || "").trim();
  if (!crudo || crudo.length > 2000) return { error: "Pega una URL.", texto: "", aviso: "" };
  let url;
  try {
    url = new URL(crudo);
  } catch (error) {
    return { error: "Esa URL no se puede leer.", texto: "", aviso: "" };
  }
  const host = url.hostname;
  const unicode = host.split(".").map(etiquetaUrl).join(".");
  const puny = host.toLowerCase().includes("xn--");
  const lineas = [`esquema  ${url.protocol.replace(":", "")}`, `host  ${host}`];
  if (puny) lineas.push(`leído  ${unicode}`);
  lineas.push(`ruta  ${url.pathname || "/"}`);
  const parametros = [...url.searchParams.entries()];
  if (parametros.length) {
    lineas.push("parámetros");
    for (const [clave, valor] of parametros) lineas.push(`  ${clave} = ${valor}`);
  }
  const avisos = [];
  if (puny) avisos.push("El host va en punycode.");
  if (url.username || url.password) avisos.push("La URL lleva usuario o clave. No los repito.");
  if (url.protocol !== "https:" && url.protocol !== "http:") avisos.push("El esquema no es http ni https.");
  return { error: "", aviso: avisos.join(" ") || "URL leída.", texto: lineas.join("\n"), host, puny };
}

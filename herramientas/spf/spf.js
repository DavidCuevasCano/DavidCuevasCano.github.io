function revisarSpfDmarc(texto) {
  const crudo = String(texto || "").trim();
  if (!crudo) return { error: "Pega un TXT de SPF, de DMARC, o los dos.", texto: "", aviso: "", filas: [] };
  if (crudo.length > 4000) return { error: "El texto es demasiado largo.", texto: "", aviso: "", filas: [] };
  const filas = [];
  for (const linea of crudo.split(/\r?\n/)) {
    if (!linea.trim()) continue;
    const citado = linea.match(/"([^"]+)"/);
    const cuerpo = (citado ? citado[1] : linea).replace(/\s+/g, " ").trim();
    if (/^v=spf1\b/i.test(cuerpo)) {
      const all = cuerpo.match(/(?:^|\s)([+\-~?])?all(?:\s|$)/i);
      let politica = "sin all";
      let estado = "falta";
      if (all) {
        const signo = all[1] || "+";
        if (signo === "-") {
          politica = "-all rechaza el resto";
          estado = "ok";
        } else if (signo === "~") {
          politica = "~all marca el resto como softfail";
          estado = "ok";
        } else if (signo === "?") {
          politica = "?all no opina";
          estado = "revisar";
        } else {
          politica = "+all acepta a cualquiera";
          estado = "falta";
        }
      }
      const ip4 = [...cuerpo.matchAll(/\bip4:(\S+)/gi)].map((hallazgo) => hallazgo[1]);
      const includes = [...cuerpo.matchAll(/\binclude:(\S+)/gi)].map((hallazgo) => hallazgo[1]);
      const partes = [politica];
      if (ip4.length) partes.push(`ip4 ${ip4.join(", ")}`);
      if (includes.length) partes.push(`include ${includes.join(", ")}`);
      filas.push({ tipo: "SPF", estado, texto: partes.join(". ") });
    } else if (/^v=DMARC1\b/i.test(cuerpo)) {
      const politica = (cuerpo.match(/\bp=([a-z]+)/i) || [])[1];
      const valor = politica ? politica.toLowerCase() : "";
      let estado = "falta";
      let frase = "sin política p=";
      if (valor === "reject" || valor === "quarantine") {
        estado = "ok";
        frase = `p=${valor}`;
      } else if (valor === "none") {
        estado = "revisar";
        frase = "p=none solo observa";
      } else if (valor) frase = `p=${valor} no es none, quarantine ni reject`;
      const rua = cuerpo.match(/\brua=(\S+)/i);
      if (rua) frase += `. informes a ${rua[1]}`;
      filas.push({ tipo: "DMARC", estado, texto: frase });
    }
  }
  if (!filas.length) return { error: "No veo un SPF (v=spf1) ni un DMARC (v=DMARC1).", texto: "", aviso: "", filas: [] };
  return {
    error: "",
    aviso: "Solo leo el TXT que pegas. No consulto el DNS.",
    texto: filas.map((fila) => `${fila.tipo}  ${fila.estado}  ${fila.texto}`).join("\n"),
    filas,
  };
}

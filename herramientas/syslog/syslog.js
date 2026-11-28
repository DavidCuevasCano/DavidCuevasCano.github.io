const SEVERIDAD_SYSLOG = ["emerg", "alert", "crit", "err", "warning", "notice", "info", "debug"];

function leerSyslog(texto) {
  const filas = [];
  for (const cruda of String(texto || "").split(/\r?\n/)) {
    let resto = cruda.trim();
    if (!resto) continue;
    let severidad = "";
    const pri = resto.match(/^<(\d{1,3})>/);
    if (pri) {
      const numero = Number(pri[1]);
      if (numero <= 191) severidad = SEVERIDAD_SYSLOG[numero % 8];
      resto = resto.slice(pri[0].length).trim();
    }
    resto = resto.replace(/^\d\s+(?=\d{4}-\d{2}-\d{2}T)/, "");
    resto = resto.replace(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?\s+/, "");
    resto = resto.replace(/^[A-Z][a-z]{2}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2}\s+/, "");
    if (!resto) continue;
    const corte = resto.indexOf(" ");
    const equipo = corte < 0 ? resto : resto.slice(0, corte);
    const mensaje = corte < 0 ? "" : resto.slice(corte + 1);
    filas.push({ severidad, equipo, mensaje });
  }
  if (!filas.length) return { error: "No veo líneas de syslog.", texto: "", aviso: "", filas: [] };
  return {
    error: "",
    aviso: `${filas.length} ${filas.length === 1 ? "línea" : "líneas"}.`,
    texto: filas.map((fila) => [fila.severidad || "—", fila.equipo, fila.mensaje].filter(Boolean).join("  ")).join("\n"),
    filas,
  };
}

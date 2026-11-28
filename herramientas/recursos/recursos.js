function leerRecursos(texto) {
  const crudo = String(texto || "");
  function campo(nombres) {
    for (const nombre of nombres) {
      const hallazgo = crudo.match(new RegExp(`(?:^|\\n)\\s*${nombre}\\s*[:=]\\s*([^\\n]+)`, "i"));
      if (hallazgo) return hallazgo[1].trim();
    }
    return "";
  }
  const version = campo(["version"]);
  const uptime = campo(["uptime"]);
  const cpu = campo(["cpu-load", "cpu"]);
  if (!version && !uptime && !cpu) return { error: "No veo version, uptime ni cpu. Pega un /system resource print.", texto: "", aviso: "" };
  const lineas = [];
  if (version) lineas.push(`version  ${version}`);
  if (uptime) lineas.push(`uptime  ${uptime}`);
  if (cpu) lineas.push(`cpu  ${cpu}`);
  return { error: "", aviso: "Leído del texto pegado.", texto: lineas.join("\n"), version, uptime, cpu };
}

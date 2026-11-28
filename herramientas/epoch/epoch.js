function convertirEpoch(valor) {
  const crudo = String(valor || "").trim();
  if (!crudo) return { error: "Escribe un número o una fecha ISO.", texto: "", aviso: "", segundos: 0 };
  let ms;
  if (/^\d+$/.test(crudo)) {
    const numero = Number(crudo);
    ms = numero < 1e11 ? numero * 1000 : numero;
  } else {
    ms = Date.parse(crudo);
  }
  if (!Number.isFinite(ms)) return { error: "Eso no es una fecha.", texto: "", aviso: "", segundos: 0 };
  const fecha = new Date(ms);
  let madrid = "";
  try {
    madrid = new Intl.DateTimeFormat("es-ES", {
      timeZone: "Europe/Madrid",
      dateStyle: "full",
      timeStyle: "medium",
    }).format(fecha);
  } catch (error) {
    madrid = fecha.toISOString();
  }
  const segundos = Math.floor(ms / 1000);
  return {
    error: "",
    aviso: "La hora de Madrid.",
    texto: [`unix: ${segundos}`, `utc: ${fecha.toISOString()}`, `madrid: ${madrid}`].join("\n"),
    segundos,
  };
}

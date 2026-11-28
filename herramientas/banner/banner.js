function leerBanner(texto) {
  const hallazgo = String(texto || "").match(/SSH-(\d+\.\d+)-([^\r\n]+)/);
  if (!hallazgo) return { error: "No veo un banner SSH-2.0-…", texto: "", aviso: "" };
  const software = hallazgo[2].trim();
  return {
    error: "",
    aviso: "Solo leo el texto pegado. No abre ninguna conexión.",
    texto: `protocolo  ${hallazgo[1]}\nsoftware  ${software}`,
    protocolo: hallazgo[1],
    software,
  };
}

function esqueletoDockerfile(datos) {
  const imagen = String(datos.imagen || "").trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9_.:/-]{0,80}$/.test(imagen)) return { error: "La imagen no sirve.", texto: "", aviso: "" };
  const puerto = String(datos.puerto || "").trim();
  if (puerto && (!/^\d{1,5}$/.test(puerto) || Number(puerto) < 1 || Number(puerto) > 65535)) {
    return { error: "El puerto tiene que estar entre 1 y 65535.", texto: "", aviso: "" };
  }
  const orden = String(datos.orden || "").trim();
  if (orden.length > 120 || /[\n\r`$]/.test(orden)) return { error: "El comando va en una sola línea, sin sustituciones de shell.", texto: "", aviso: "" };
  const lineas = [`FROM ${imagen}`];
  if (puerto) lineas.push(`EXPOSE ${puerto}`);
  if (orden) lineas.push(`CMD ${JSON.stringify(orden.split(/\s+/))}`);
  return { error: "", aviso: "Un Dockerfile corto, para revisar. No construye la imagen.", texto: lineas.join("\n") };
}

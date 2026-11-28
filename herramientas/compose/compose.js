function esqueletoCompose(datos) {
  const servicio = String(datos.servicio || "").trim();
  if (!/^[a-z][a-z0-9-]{0,30}$/.test(servicio)) return { error: "El servicio se escribe en minúsculas, con letras, números o guion.", texto: "", aviso: "" };
  const imagen = String(datos.imagen || "").trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9_.:/-]{0,80}$/.test(imagen)) return { error: "La imagen no sirve.", texto: "", aviso: "" };
  const puertos = String(datos.puertos || "").split(/[\s,]+/).map((puerto) => puerto.trim()).filter(Boolean);
  if (puertos.some((puerto) => !/^\d{1,5}:\d{1,5}$/.test(puerto))) return { error: "Cada puerto se escribe como 8080:80.", texto: "", aviso: "" };
  const volumen = String(datos.volumen || "").trim();
  if (volumen && !/^[\w./-]+:[\w./-]+$/.test(volumen)) return { error: "El volumen se escribe como ./datos:/datos.", texto: "", aviso: "" };
  const lineas = ["services:", `  ${servicio}:`, `    image: ${imagen}`];
  if (puertos.length) {
    lineas.push("    ports:");
    for (const puerto of puertos) lineas.push(`      - "${puerto}"`);
  }
  if (volumen) lineas.push("    volumes:", `      - ${volumen}`);
  return { error: "", aviso: "Un compose corto, para revisar. No crea el contenedor.", texto: lineas.join("\n") };
}

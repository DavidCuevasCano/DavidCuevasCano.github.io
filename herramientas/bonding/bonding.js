function esqueletoBonding(datos) {
  const nombre = String(datos.nombre || "").trim();
  if (!/^[A-Za-z][\w.-]{0,30}$/.test(nombre)) return { error: "El nombre no sirve.", texto: "", aviso: "" };
  const caras = String(datos.caras || "").split(/[\s,]+/).map((cara) => cara.trim()).filter(Boolean);
  if (caras.length < 2) return { error: "Hacen falta dos interfaces.", texto: "", aviso: "" };
  if (caras.some((cara) => !/^[A-Za-z][\w.-]{0,30}$/.test(cara))) return { error: "Alguna interfaz no sirve.", texto: "", aviso: "" };
  if (new Set(caras).size !== caras.length) return { error: "Las interfaces tienen que ser distintas.", texto: "", aviso: "" };
  return {
    error: "",
    aviso: "Las bocas tienen que ir al mismo equipo y a la misma velocidad. No está aplicado.",
    texto: ["# RouterOS v7. No está aplicado.", "/interface bonding", `add name=${nombre} slaves=${caras.join(",")} mode=802.3ad transmit-hash-policy=layer-2-and-3`].join("\n"),
  };
}

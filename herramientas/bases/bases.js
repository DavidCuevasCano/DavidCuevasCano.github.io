function convertirBase(texto) {
  const limpio = String(texto || "").trim();
  if (!limpio) return { error: "Escribe un número.", texto: "", aviso: "" };
  let valor;
  let origen;
  if (/^0x[0-9a-fA-F]+$/i.test(limpio) || /^[0-9a-fA-F]*[a-fA-F][0-9a-fA-F]*$/.test(limpio)) {
    const hex = limpio.replace(/^0x/i, "");
    if (hex.length > 16 || !/^[0-9a-fA-F]+$/.test(hex)) return { error: "Como máximo 16 dígitos hexadecimales.", texto: "", aviso: "" };
    valor = BigInt(`0x${hex}`);
    origen = "hex";
  } else if (/^\d+$/.test(limpio)) {
    if (limpio.length > 20) return { error: "El decimal es demasiado largo.", texto: "", aviso: "" };
    valor = BigInt(limpio);
    if (valor > 0xffffffffffffffffn) return { error: "Pasa de 64 bits.", texto: "", aviso: "" };
    origen = "dec";
  } else return { error: "Eso no es hexadecimal ni decimal.", texto: "", aviso: "" };
  return {
    error: "",
    aviso: origen === "hex" ? "Leído como hexadecimal." : "Leído como decimal.",
    texto: `hex  ${valor.toString(16)}\ndec  ${valor.toString(10)}`,
    hex: valor.toString(16),
    dec: valor.toString(10),
  };
}

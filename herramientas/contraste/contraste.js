function canalContraste(valor) {
  const c = valor / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function lumaContraste(hex) {
  const limpio = String(hex || "").trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(limpio)) return null;
  const n = Number.parseInt(limpio.slice(1), 16);
  const r = canalContraste((n >> 16) & 255);
  const g = canalContraste((n >> 8) & 255);
  const b = canalContraste(n & 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrasteColor(fondo, tinta) {
  const a = lumaContraste(fondo);
  const b = lumaContraste(tinta);
  if (a === null || b === null) return { error: "Los dos colores tienen que ser #rrggbb.", texto: "", aviso: "" };
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const redondo = Math.round(ratio * 100) / 100;
  const aa = ratio >= 4.5;
  return {
    error: "",
    aviso: aa ? "Pasa AA para texto normal (4.5)." : "No llega a AA para texto normal (4.5).",
    texto: `contraste ${redondo}:1`,
    ratio: redondo,
  };
}

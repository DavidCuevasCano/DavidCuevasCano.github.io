function convertirUnidades(datos) {
  const cantidad = Number(String(datos.cantidad || "").trim().replace(",", "."));
  if (!Number.isFinite(cantidad) || cantidad < 0 || cantidad > 1e12) return { error: "La cantidad tiene que ser un número entre 0 y 1e12.", texto: "", aviso: "" };
  const desde = String(datos.desde || "");
  const redondo = (valor) => {
    const texto = String(Math.round(valor * 100) / 100);
    return texto;
  };
  if (desde === "mbps") {
    return { error: "", aviso: "1 MB/s son 8 Mbps.", texto: `${redondo(cantidad)} Mbps son ${redondo(cantidad / 8)} MB/s` };
  }
  if (desde === "mb") {
    return { error: "", aviso: "1 MB/s son 8 Mbps.", texto: `${redondo(cantidad)} MB/s son ${redondo(cantidad * 8)} Mbps` };
  }
  return { error: "Elige Mbps o MB/s.", texto: "", aviso: "" };
}

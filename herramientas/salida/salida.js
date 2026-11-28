function ipSalida(ip) {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(String(ip).trim()) &&
    String(ip).trim().split(".").every((parte) => Number(parte) <= 255);
}

function salidaDoble(datos) {
  const principal = String(datos.principal || "").trim();
  const reserva = String(datos.reserva || "").trim();
  if (!ipSalida(principal) || !ipSalida(reserva)) {
    return { error: "Las dos puertas de enlace tienen que ser IPv4.", texto: "", aviso: "" };
  }
  if (principal === reserva) return { error: "Las dos salidas no pueden ser la misma.", texto: "", aviso: "" };
  const d1 = Number(datos.distancia1);
  const d2 = Number(datos.distancia2);
  if (!Number.isInteger(d1) || !Number.isInteger(d2) || d1 < 1 || d2 < 1 || d1 > 255 || d2 > 255) {
    return { error: "La distancia va de 1 a 255.", texto: "", aviso: "" };
  }
  if (d1 === d2) {
    return { error: "Si las dos distancias son iguales, RouterOS reparte. Para una reserva, la segunda tiene que ser mayor.", texto: "", aviso: "" };
  }
  const primero = d1 < d2 ? [principal, d1, reserva, d2] : [reserva, d2, principal, d1];
  return {
    error: "",
    aviso: "check-gateway=ping retira la ruta si el salto deja de responder. Esqueleto para revisar, no está aplicado.",
    texto: [
      "/ip route",
      `add dst-address=0.0.0.0/0 gateway=${primero[0]} check-gateway=ping distance=${primero[1]} comment="salida principal"`,
      `add dst-address=0.0.0.0/0 gateway=${primero[2]} check-gateway=ping distance=${primero[3]} comment="salida de reserva"`,
    ].join("\n"),
  };
}

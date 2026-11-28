const PUERTOS = [
  [20, "FTP datos"],
  [21, "FTP"],
  [22, "SSH"],
  [23, "Telnet"],
  [25, "SMTP"],
  [53, "DNS"],
  [80, "HTTP"],
  [123, "NTP"],
  [161, "SNMP"],
  [443, "HTTPS"],
  [500, "IKE"],
  [587, "SMTP submission"],
  [993, "IMAPS"],
  [995, "POP3S"],
  [1194, "OpenVPN"],
  [1701, "L2TP"],
  [1723, "PPTP"],
  [1812, "RADIUS"],
  [3306, "MySQL"],
  [3389, "RDP"],
  [4500, "IPsec NAT-T"],
  [5060, "SIP"],
  [5061, "SIP TLS"],
  [5432, "PostgreSQL"],
  [6379, "Redis"],
  [8080, "HTTP alternativo"],
  [8291, "Winbox"],
  [8443, "HTTPS alternativo"],
  [8728, "API MikroTik"],
  [8729, "API MikroTik TLS"],
  [13231, "WireGuard MikroTik"],
  [27017, "MongoDB"],
  [51820, "WireGuard"],
];

function explicarPuerto(texto) {
  const limpio = String(texto || "").trim();
  if (!limpio) return { error: "Escribe un puerto o un nombre.", texto: "", aviso: "", filas: [] };
  const numero = /^\d+$/.test(limpio) ? Number(limpio) : null;
  const filas = numero !== null
    ? PUERTOS.filter((fila) => fila[0] === numero)
    : PUERTOS.filter((fila) => fila[1].toLowerCase().includes(limpio.toLowerCase()));
  if (!filas.length) return { error: "Ese puerto no está en la tabla.", texto: "", aviso: "", filas: [] };
  return {
    error: "",
    aviso: "Tabla local. No pregunta a la red.",
    texto: filas.map((fila) => `${fila[0]}  ${fila[1]}`).join("\n"),
    filas: filas.map((fila) => ({ puerto: fila[0], nombre: fila[1] })),
  };
}

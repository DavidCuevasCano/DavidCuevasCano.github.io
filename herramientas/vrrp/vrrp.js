function ipVrrp(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function nombreVrrp(texto) {
  const limpio = String(texto || "").trim();
  if (/^[A-Za-z][\w.-]{0,30}$/.test(limpio)) return limpio;
  return "";
}

function prioridadVrrp(texto) {
  const numero = Number(String(texto).trim());
  if (!Number.isInteger(numero) || numero < 1 || numero > 255) return 0;
  return numero;
}

function esqueletoVrrp(datos) {
  const cara = nombreVrrp(datos.interfaz);
  if (!cara) return { error: "La interfaz no sirve.", ladoA: "", ladoB: "", aviso: "" };
  const vrid = Number(String(datos.vrid || "").trim());
  if (!Number.isInteger(vrid) || vrid < 1 || vrid > 255) return { error: "El VRID va de 1 a 255.", ladoA: "", ladoB: "", aviso: "" };
  const virtual = String(datos.virtual || "").trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!virtual || !ipVrrp(virtual[1]) || Number(virtual[2]) > 32) {
    return { error: "La IP virtual se escribe como 192.168.88.1/24.", ladoA: "", ladoB: "", aviso: "" };
  }
  const a = String(datos.ipA || "").trim();
  const b = String(datos.ipB || "").trim();
  if (!ipVrrp(a) || !ipVrrp(b) || a === b || a === virtual[1] || b === virtual[1]) {
    return { error: "Cada router lleva su IP, distinta de la virtual y del otro.", ladoA: "", ladoB: "", aviso: "" };
  }
  const prefijo = virtual[2];
  const pa = prioridadVrrp(datos.prioridadA);
  const pb = prioridadVrrp(datos.prioridadB);
  if (!pa || !pb || pa === pb) return { error: "Las dos prioridades van de 1 a 255 y tienen que ser distintas.", ladoA: "", ladoB: "", aviso: "" };
  const lado = (ip, prioridad) => [
    "# RouterOS v7. No está aplicado.",
    "/interface vrrp",
    `add name=vrrp-lan interface=${cara} vrid=${vrid} priority=${prioridad} version=2`,
    "/ip address",
    `add address=${ip}/${prefijo} interface=${cara}`,
    `add address=${virtual[1]}/${prefijo} interface=vrrp-lan`,
  ].join("\n");
  return {
    error: "",
    aviso: "El VRID y la IP virtual tienen que ser los mismos en los dos routers. Manda el de mayor prioridad. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
    ladoA: lado(a, pa),
    ladoB: lado(b, pb),
  };
}

function ipLista(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return null;
  let numero = 0;
  for (const parte of partes) {
    if (!/^\d{1,3}$/.test(parte)) return null;
    const valor = Number(parte);
    if (valor > 255) return null;
    numero = ((numero << 8) + valor) >>> 0;
  }
  return numero;
}

function ipTextoLista(numero) {
  return [24, 16, 8, 0].map((salto) => (numero >>> salto) & 255).join(".");
}

function redLista(texto) {
  const coincidencia = String(texto).trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!coincidencia) return null;
  const ip = ipLista(coincidencia[1]);
  const prefijo = Number(coincidencia[2]);
  if (ip === null || prefijo > 32) return null;
  const mascara = prefijo === 0 ? 0 : prefijo === 32 ? 0xffffffff : (0xffffffff << (32 - prefijo)) >>> 0;
  return `${ipTextoLista((ip & mascara) >>> 0)}/${prefijo}`;
}

function listaDirecciones(datos) {
  const nombre = String(datos.nombre || "").trim();
  if (!/^[A-Za-z][\w.-]{0,30}$/.test(nombre)) return { error: "El nombre de la lista no sirve.", texto: "", aviso: "" };
  const espera = String(datos.timeout || "").trim();
  if (espera && !/^\d+[smhd]$/.test(espera)) return { error: "El tiempo se escribe como 30s, 10m, 1h o 1d.", texto: "", aviso: "" };
  const crudas = String(datos.texto || "").split(/\r?\n/);
  const entradas = [];
  const vistas = new Set();
  let repetidas = 0;
  for (let i = 0; i < crudas.length; i += 1) {
    const bruta = crudas[i].trim();
    if (!bruta || bruta.startsWith("#")) continue;
    const trozos = bruta.split("#");
    const cuerpo = trozos.shift().trim();
    const comentario = trozos.join("#").trim();
    if (comentario && !/^[\w .:-]{1,40}$/.test(comentario)) {
      return { error: `El comentario de la línea ${i + 1} no sirve.`, texto: "", aviso: "" };
    }
    let direcciones = [];
    if (cuerpo.includes("/")) {
      const red = redLista(cuerpo);
      if (!red) return { error: `La línea ${i + 1} no es una red.`, texto: "", aviso: "" };
      direcciones = [red];
    } else if (cuerpo.includes("-")) {
      const extremos = cuerpo.split("-");
      if (extremos.length !== 2) return { error: `La línea ${i + 1} no es un rango.`, texto: "", aviso: "" };
      const desde = ipLista(extremos[0]);
      const hasta = ipLista(extremos[1]);
      if (desde === null || hasta === null || hasta < desde) {
        return { error: `La línea ${i + 1} no es un rango.`, texto: "", aviso: "" };
      }
      const total = hasta - desde + 1;
      if (total > 256) return { error: `El rango de la línea ${i + 1} pasa de 256 direcciones. Mejor escríbelo como red.`, texto: "", aviso: "" };
      for (let n = desde; n <= hasta; n += 1) direcciones.push(ipTextoLista(n));
    } else {
      const ip = ipLista(cuerpo);
      if (ip === null) return { error: `La línea ${i + 1} no es una IPv4.`, texto: "", aviso: "" };
      direcciones = [ipTextoLista(ip)];
    }
    for (const direccion of direcciones) {
      const clave = `${direccion}\n${comentario}`;
      if (vistas.has(clave)) {
        repetidas += 1;
        continue;
      }
      vistas.add(clave);
      entradas.push({ direccion, comentario });
    }
  }
  if (!entradas.length) return { error: "No hay ninguna dirección.", texto: "", aviso: "" };
  const lineas = ["# RouterOS v7. No está aplicado.", "/ip firewall address-list"];
  for (const entrada of entradas) {
    const extras = [`list=${nombre}`, `address=${entrada.direccion}`];
    if (entrada.comentario) extras.push(`comment="${entrada.comentario}"`);
    if (espera) extras.push(`timeout=${espera}`);
    lineas.push(`add ${extras.join(" ")}`);
  }
  const aviso = [`${entradas.length} entradas en ${nombre}.`];
  if (repetidas) aviso.push(`${repetidas} repetidas se han quedado fuera.`);
  aviso.push("Esqueleto de RouterOS v7, para revisar antes de pegarlo.");
  return { error: "", aviso: aviso.join(" "), texto: lineas.join("\n") };
}

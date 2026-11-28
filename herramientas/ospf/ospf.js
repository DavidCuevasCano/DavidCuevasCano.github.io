function costeOspf(mbps, referencia) {
  const velocidad = Number(String(mbps).trim().replace(",", "."));
  const refRaw = referencia == null || referencia === "" ? 100 : referencia;
  const ref = Number(String(refRaw).trim().replace(",", "."));
  if (!Number.isFinite(velocidad) || velocidad <= 0) {
    return { error: "La velocidad tiene que ser un número de Mbps mayor que cero." };
  }
  if (!Number.isFinite(ref) || ref <= 0) {
    return { error: "La referencia tiene que ser un número de Mbps mayor que cero." };
  }
  return { error: "", mbps: velocidad, referencia: ref, coste: Math.max(1, Math.round(ref / velocidad)) };
}

function ipv4Ospf(ip) {
  const partes = String(ip).trim().split(".");
  if (partes.length !== 4) return false;
  return partes.every((parte) => /^\d{1,3}$/.test(parte) && Number(parte) <= 255);
}

function nombreOspf(texto, fallo) {
  const limpio = String(texto || "").trim();
  if (!/^[A-Za-z][\w.-]{0,30}$/.test(limpio)) return { error: fallo, valor: "" };
  return { error: "", valor: limpio };
}

function redOspf(texto) {
  const limpio = String(texto || "").trim();
  if (!limpio) return { error: "", valor: "" };
  const hallazgo = limpio.match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!hallazgo || !ipv4Ospf(hallazgo[1]) || Number(hallazgo[2]) > 32) {
    return { error: "La red de la interfaz tiene que ser un prefijo, por ejemplo 10.255.1.0/30.", valor: "" };
  }
  const ip = hallazgo[1].split(".").map((parte) => String(Number(parte))).join(".");
  return { error: "", valor: `${ip}/${Number(hallazgo[2])}` };
}

function esqueletoOspf(datos) {
  const referencia = datos.referencia == null || datos.referencia === "" ? 100 : datos.referencia;
  const routerId = String(datos.routerId || "").trim();
  if (!ipv4Ospf(routerId)) {
    return { error: "El router-id tiene que ser una IPv4, por ejemplo 10.255.0.1.", texto: "", aviso: "" };
  }
  const instancia = nombreOspf(datos.nombre || "v2inst", "El nombre de la instancia no sirve.");
  if (instancia.error) return { error: instancia.error, texto: "", aviso: "" };
  const areaId = String(datos.areaId || "0.0.0.0").trim();
  if (!ipv4Ospf(areaId)) return { error: "El area-id tiene que ser una IPv4, por ejemplo 0.0.0.0.", texto: "", aviso: "" };
  const area = nombreOspf(datos.area || "backbone", "El nombre del área no sirve.");
  if (area.error) return { error: area.error, texto: "", aviso: "" };
  const tipoArea = String(datos.tipoArea || "default").trim();
  if (!["default", "stub", "nssa"].includes(tipoArea)) {
    return { error: "El tipo de área tiene que ser default, stub o nssa.", texto: "", aviso: "" };
  }
  if (areaId === "0.0.0.0" && tipoArea !== "default") {
    return { error: "El backbone 0.0.0.0 no puede ser stub ni nssa.", texto: "", aviso: "" };
  }
  if (areaId !== "0.0.0.0" && area.valor === "backbone") {
    return { error: "Si el área no es 0.0.0.0, no la llames backbone: el esqueleto añade esa área aparte.", texto: "", aviso: "" };
  }
  const origen = String(datos.origenDefecto || "never").trim();
  if (!["never", "if-installed", "always"].includes(origen)) {
    return { error: "La ruta por defecto se anuncia como never, if-installed o always.", texto: "", aviso: "" };
  }
  const permitidas = ["connected", "static"];
  const redistribuir = (datos.redistribuir || []).map((item) => String(item).trim()).filter(Boolean);
  if (redistribuir.some((item) => !permitidas.includes(item))) {
    return { error: "Solo se redistribuye connected o static.", texto: "", aviso: "" };
  }
  let costeDefecto = "";
  if (datos.costeDefecto != null && String(datos.costeDefecto).trim() !== "") {
    const numero = Number(String(datos.costeDefecto).trim());
    if (!Number.isInteger(numero) || numero < 1 || numero > 65535) {
      return { error: "El coste por defecto del área va de 1 a 65535.", texto: "", aviso: "" };
    }
    if (tipoArea === "default") {
      return { error: "El coste por defecto solo aplica a un área stub o nssa.", texto: "", aviso: "" };
    }
    costeDefecto = String(numero);
  }

  const crudas = Array.isArray(datos.interfaces)
    ? datos.interfaces
    : [{ nombre: datos.interfaz, mbps: datos.mbps, tipo: datos.tipo || "ptp", pasiva: false, red: "" }];
  const interfaces = crudas.filter((fila) => String((fila && fila.nombre) || "").trim());
  if (interfaces.length === 0) return { error: "Hace falta al menos una interfaz.", texto: "", aviso: "" };

  const plantillas = [];
  const costes = [];
  const vistas = new Set();
  for (const fila of interfaces) {
    const cara = nombreOspf(fila.nombre, "El nombre de interfaz no sirve.");
    if (cara.error) return { error: cara.error, texto: "", aviso: "" };
    if (vistas.has(cara.valor)) return { error: `La interfaz ${cara.valor} está repetida.`, texto: "", aviso: "" };
    vistas.add(cara.valor);
    const coste = costeOspf(fila.mbps, referencia);
    if (coste.error) return { error: coste.error, texto: "", aviso: "" };
    const tipo = String(fila.tipo || "ptp").trim();
    if (!["broadcast", "ptp", "ptmp", "nbma"].includes(tipo)) {
      return { error: "El tipo de red OSPF tiene que ser broadcast, ptp, ptmp o nbma.", texto: "", aviso: "" };
    }
    const red = redOspf(fila.red);
    if (red.error) return { error: red.error, texto: "", aviso: "" };
    const partes = [`area=${area.valor}`, `interfaces=${cara.valor}`];
    if (red.valor) partes.push(`networks=${red.valor}`);
    partes.push(`type=${tipo}`, `cost=${coste.coste}`);
    if (fila.pasiva) partes.push("passive=yes");
    plantillas.push(`add ${partes.join(" ")}`);
    costes.push(`${cara.valor} ${coste.coste}`);
  }

  const refNumero = costeOspf(interfaces[0].mbps, referencia).referencia;
  let instanciaLinea = `add name=${instancia.valor} version=2 router-id=${routerId}`;
  if (redistribuir.length) instanciaLinea += ` redistribute=${redistribuir.join(",")}`;
  if (origen !== "never") instanciaLinea += ` originate-default=${origen}`;

  const areas = [];
  if (areaId !== "0.0.0.0") {
    areas.push(`add name=backbone area-id=0.0.0.0 instance=${instancia.valor} type=default`);
  }
  let areaLinea = `add name=${area.valor} area-id=${areaId} instance=${instancia.valor} type=${tipoArea}`;
  if (costeDefecto) areaLinea += ` default-cost=${costeDefecto}`;
  if ((tipoArea === "stub" || tipoArea === "nssa") && datos.sinSumarios) areaLinea += " no-summaries=yes";
  areas.push(areaLinea);

  const avisos = [
    `Costes con referencia ${refNumero} Mbps: ${costes.join(", ")}. RouterOS v7 no los saca de la velocidad; si dos enlaces caen a 1, sube la referencia.`,
  ];
  if (origen === "always") {
    avisos.push("originate-default=always anuncia la ruta por defecto aunque este router no tenga una.");
  }
  if (areaId !== "0.0.0.0") avisos.push("El backbone 0.0.0.0 va incluido porque el área elegida no lo es.");
  avisos.push("Esqueleto de RouterOS v7, para revisar antes de pegarlo.");

  return {
    error: "",
    aviso: avisos.join(" "),
    texto: [
      "# RouterOS v7. No está aplicado.",
      "/routing ospf instance",
      instanciaLinea,
      "/routing ospf area",
      ...areas,
      "/routing ospf interface-template",
      ...plantillas,
    ].join("\n"),
  };
}

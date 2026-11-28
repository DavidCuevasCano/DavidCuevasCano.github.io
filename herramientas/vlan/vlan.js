function nombreVlan(texto, fallo) {
  const limpio = String(texto || "").trim();
  if (!/^[A-Za-z][\w.-]{0,30}$/.test(limpio)) return { error: fallo, valor: "" };
  return { error: "", valor: limpio };
}

function esqueletoVlan(datos) {
  const bridge = nombreVlan(datos.bridge || "bridge", "El nombre del bridge no sirve.");
  if (bridge.error) return { error: bridge.error, texto: "", aviso: "" };
  const trunk = nombreVlan(datos.trunk, "El puerto trunk no sirve.");
  if (trunk.error) return { error: trunk.error, texto: "", aviso: "" };
  const accesos = [];
  const vistos = new Set([trunk.valor]);
  for (const fila of datos.accesos || []) {
    const cara = String((fila && fila.interfaz) || "").trim();
    if (!cara) continue;
    const interfaz = nombreVlan(cara, "Hay un puerto de acceso con un nombre que no sirve.");
    if (interfaz.error) return { error: interfaz.error, texto: "", aviso: "" };
    if (vistos.has(interfaz.valor)) return { error: `La interfaz ${interfaz.valor} está repetida.`, texto: "", aviso: "" };
    const vlan = Number(fila.vlan);
    if (!Number.isInteger(vlan) || vlan < 1 || vlan > 4094) {
      return { error: "El VLAN id va de 1 a 4094.", texto: "", aviso: "" };
    }
    vistos.add(interfaz.valor);
    accesos.push({ interfaz: interfaz.valor, vlan });
  }
  if (accesos.length === 0) return { error: "Hace falta al menos un puerto de acceso con su VLAN.", texto: "", aviso: "" };

  const porVlan = new Map();
  for (const acceso of accesos) {
    const lista = porVlan.get(acceso.vlan) || [];
    lista.push(acceso.interfaz);
    porVlan.set(acceso.vlan, lista);
  }
  const enRouter = datos.enRouter !== false;
  const puertos = [
    `add bridge=${bridge.valor} interface=${trunk.valor} frame-types=admit-only-vlan-tagged ingress-filtering=yes comment=trunk`,
  ];
  for (const acceso of accesos) {
    puertos.push(
      `add bridge=${bridge.valor} interface=${acceso.interfaz} pvid=${acceso.vlan} frame-types=admit-only-untagged-and-priority-tagged ingress-filtering=yes`
    );
  }
  const vlans = [];
  const interfaces = [];
  for (const [vlan, caras] of porVlan) {
    const tagged = enRouter ? `${bridge.valor},${trunk.valor}` : trunk.valor;
    vlans.push(`add bridge=${bridge.valor} tagged=${tagged} untagged=${caras.join(",")} vlan-ids=${vlan}`);
    if (enRouter) interfaces.push(`add interface=${bridge.valor} name=vlan${vlan} vlan-id=${vlan}`);
  }
  const lineas = [
    "# RouterOS v7. No está aplicado.",
    "/interface bridge",
    `add name=${bridge.valor} vlan-filtering=yes`,
    "/interface bridge port",
    ...puertos,
    "/interface bridge vlan",
    ...vlans,
  ];
  if (enRouter) {
    lineas.push("/interface vlan", ...interfaces);
  }
  const avisos = [
    "Si activas vlan-filtering en el bridge por el que estás entrando, te puedes quedar fuera.",
  ];
  if (enRouter) avisos.push("El bridge va como tagged para que la interfaz vlan del router reciba el tráfico.");
  avisos.push("Esqueleto para revisar antes de pegarlo.");
  return { error: "", aviso: avisos.join(" "), texto: lineas.join("\n") };
}

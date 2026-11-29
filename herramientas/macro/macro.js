function textoMacro(resultado) {
  if (!resultado || resultado.error) return "";
  if (resultado.texto) return resultado.texto;
  return [resultado.ladoA, resultado.ladoB, resultado.servidor, resultado.cliente].filter(Boolean).join("\n\n");
}

function sumarMacro(lista, frase) {
  if (frase && !lista.includes(frase)) lista.push(frase);
}

function nombreMacro(texto) {
  return /^[A-Za-z][\w.-]{0,30}$/.test(String(texto || "").trim());
}

const SERVICIOS_MACRO = [
  ["telnet", 23],
  ["ftp", 21],
  ["www", 80],
  ["www-ssl", 443],
  ["ssh", 22],
  ["winbox", 8291],
  ["api", 8728],
  ["api-ssl", 8729],
];

function bloqueServicios(pedido, red) {
  const lista = pedido.servicios;
  if (!lista) return null;
  const lineas = ["/ip service"];
  const fallos = [];
  const usados = {};
  let sinRed = false;
  for (const [nombre, defecto] of SERVICIOS_MACRO) {
    const dato = lista[nombre] || {};
    const activo = nombre === "winbox" ? true : !!dato.activo;
    if (!activo) {
      lineas.push(`set ${nombre} disabled=yes`);
      continue;
    }
    const puertoTxt = String(dato.puerto == null || String(dato.puerto).trim() === "" ? defecto : dato.puerto).trim();
    if (!/^\d+$/.test(puertoTxt) || Number(puertoTxt) < 1 || Number(puertoTxt) > 65535) {
      sumarMacro(fallos, `El puerto de ${nombre} tiene que estar entre 1 y 65535.`);
      continue;
    }
    if (usados[puertoTxt]) sumarMacro(fallos, `${nombre} y ${usados[puertoTxt]} usan el puerto ${puertoTxt}.`);
    usados[puertoTxt] = nombre;
    if (!red) {
      if (!sinRed) sumarMacro(fallos, "Los servicios activos necesitan la red de administración, como 192.168.88.0/24.");
      sinRed = true;
      continue;
    }
    lineas.push(`set ${nombre} address=${red} port=${puertoTxt} disabled=no`);
    if (nombre === "telnet" || nombre === "ftp") sumarMacro(fallos, `${nombre} sigue encendido. Conviene dejarlo cerrado.`);
  }
  return { texto: lineas.join("\n"), fallos };
}

function sustituirServicios(texto, bloque) {
  const lineas = texto.split("\n");
  const inicio = lineas.indexOf("/ip service");
  if (inicio < 0) return `${texto}\n\n${bloque}`;
  let fin = inicio + 1;
  while (fin < lineas.length && !lineas[fin].startsWith("/")) fin += 1;
  return [...lineas.slice(0, inicio), ...bloque.split("\n"), ...lineas.slice(fin)].join("\n");
}

function macroMikrotik(datos) {
  const pedido = datos || {};
  const fallos = [];
  const avisos = [];
  const trozos = [];
  const redes = [];

  function meter(titulo, resultado) {
    if (!resultado) return;
    if (resultado.error) {
      sumarMacro(fallos, `${titulo}: ${resultado.error}`);
      return;
    }
    const texto = textoMacro(resultado);
    if (texto) trozos.push(texto);
    if (resultado.aviso) sumarMacro(avisos, `${titulo}: ${resultado.aviso}`);
  }

  if (pedido.base !== false) {
    meter("Router nuevo", esqueletoRouterNuevo({
      nombre: pedido.nombre,
      red: pedido.red,
      dns1: pedido.dns1,
      dns2: pedido.dns2,
      ntp1: pedido.ntp1,
      ntp2: pedido.ntp2,
      zona: pedido.zona || "Europe/Madrid",
      api: pedido.servicios ? false : pedido.api,
    }));
  }
  const lan = typeof redRouter === "function" ? redRouter(pedido.red) : "";
  if (lan) redes.push(lan);
  const servicios = bloqueServicios(pedido, lan);
  if (servicios) {
    for (const fallo of servicios.fallos) sumarMacro(fallos, fallo);
    const previo = trozos.length ? trozos[trozos.length - 1] : "";
    if (previo.includes("/ip service")) trozos[trozos.length - 1] = sustituirServicios(previo, servicios.texto);
    else trozos.push(["# RouterOS v7. No está aplicado.", servicios.texto].join("\n"));
  }

  if (pedido.dhcp) meter("DHCP", poolDhcp(pedido.red, pedido.pool || "lan"));

  const salida = String(pedido.salida || "ninguna");
  const wan = String(pedido.wan || "").trim();
  if (salida === "estatica") {
    if (!nombreMacro(wan) || !ipPcc(pedido.puerta)) {
      sumarMacro(fallos, "Salida estática: hacen falta la interfaz WAN y una puerta IPv4.");
    } else {
      trozos.push(["# RouterOS v7. No está aplicado.", "/ip route", `add dst-address=0.0.0.0/0 gateway=${String(pedido.puerta).trim()} check-gateway=ping`].join("\n"));
    }
  } else if (salida === "pppoe") {
    meter("PPPoE", esqueletoPppoe({ modo: "cliente", usuario: pedido.usuarioPppoe, interfaz: pedido.wan }));
  } else if (salida === "pcc") {
    meter("PCC", esqueletoPcc({
      lan: pedido.lanLista || "LAN",
      cara1: pedido.cara1,
      puerta1: pedido.puerta1,
      cara2: pedido.cara2,
      puerta2: pedido.puerta2,
    }));
  } else if (salida !== "ninguna") {
    sumarMacro(fallos, "La salida tiene que ser ninguna, estática, PPPoE o PCC.");
  }

  if (pedido.fasttrack) {
    trozos.push(["# RouterOS v7. No está aplicado.", "/ip firewall filter", "add action=fasttrack-connection chain=forward connection-state=established,related comment=fasttrack"].join("\n"));
    if (salida === "pcc" || pedido.policy) {
      sumarMacro(fallos, "El fasttrack se salta el mangle: el PCC o la policy dejan de repartir.");
    } else {
      sumarMacro(avisos, "El fasttrack acelera el tráfico establecido y se salta cualquier mangle que añadas después.");
    }
  }

  if (pedido.policy) {
    meter("Policy", esqueletoPolicy({ origen: pedido.origenPolicy, puerta: pedido.puertaPolicy, tabla: pedido.tablaPolicy || "invitados" }));
    if (salida === "pcc") sumarMacro(fallos, "La policy y el PCC marcan las mismas conexiones. Una de las dos tiene que quedar fuera.");
  }

  const bocaSalida = salida === "pppoe" ? "pppoe-out1" : salida === "estatica" ? wan : "";
  if (pedido.masquerade) {
    if (!lan) sumarMacro(fallos, "El masquerade necesita la red de la LAN, como 192.168.88.0/24.");
    else if (salida === "pcc") {
      if (!nombreMacro(pedido.cara1) || !nombreMacro(pedido.cara2)) {
        sumarMacro(fallos, "El masquerade del PCC necesita las dos interfaces WAN.");
      } else {
        const origen = pedido.masqAbierto ? "" : ` src-address=${lan}`;
        trozos.push(["# RouterOS v7. No está aplicado.", "/ip firewall nat", `add chain=srcnat action=masquerade${origen} out-interface=${pedido.cara1}`, `add chain=srcnat action=masquerade${origen} out-interface=${pedido.cara2}`].join("\n"));
        if (pedido.masqAbierto) sumarMacro(fallos, "El masquerade no limita el origen: esconde cualquier dirección que salga por esas WAN.");
      }
    } else if (!nombreMacro(bocaSalida)) {
      sumarMacro(fallos, "El masquerade no tiene interfaz de salida. Elige una salida estática o PPPoE.");
    } else {
      const origen = pedido.masqAbierto ? "" : ` src-address=${lan}`;
      trozos.push(["# RouterOS v7. No está aplicado.", "/ip firewall nat", `add chain=srcnat action=masquerade${origen} out-interface=${bocaSalida}`].join("\n"));
      if (pedido.masqAbierto) sumarMacro(fallos, "El masquerade no limita el origen: esconde cualquier dirección que salga por esa WAN.");
    }
  }

  if (pedido.hairpin) {
    meter("Hairpin", esqueletoHairpin({
      protocolo: pedido.protocolo || "tcp",
      puerto: pedido.puerto,
      publica: pedido.publica,
      interna: pedido.interna,
      lan: pedido.red,
    }));
    if (pedido.dstnat) sumarMacro(avisos, "El hairpin ya publica el puerto. El dst-nat suelto no se añade otra vez.");
  } else if (pedido.dstnat) {
    meter("dst-nat", esqueletoDstnat({
      protocolo: pedido.protocolo || "tcp",
      puerto: pedido.puerto,
      puertoInterno: pedido.puertoInterno,
      destino: pedido.interna,
      entrada: pedido.entrada || bocaSalida || pedido.cara1 || "WAN",
      tipoEntrada: pedido.tipoEntrada || "interfaz",
    }));
  }

  if (pedido.vlan) {
    meter("VLAN", esqueletoVlan({
      bridge: pedido.bridge || "bridge",
      trunk: pedido.trunk,
      accesos: [{ interfaz: pedido.acceso, vlan: pedido.vlanId }],
    }));
  }
  if (pedido.bonding) meter("Bonding", esqueletoBonding({ nombre: pedido.bondNombre || "bond-lan", caras: pedido.bondCaras }));
  if (pedido.vrrp) {
    meter("VRRP", esqueletoVrrp({
      interfaz: pedido.vrrpInterfaz,
      vrid: pedido.vrid,
      virtual: pedido.virtual,
      ipA: pedido.ipA,
      ipB: pedido.ipB,
      prioridadA: pedido.prioridadA,
      prioridadB: pedido.prioridadB,
    }));
  }

  const vpn = String(pedido.vpn || "ninguna");
  if (vpn === "wireguard") {
    meter("WireGuard", esqueletoWireguard({
      nombreA: pedido.wgA || "sede-a",
      nombreB: pedido.wgB || "sede-b",
      tunA: pedido.tunA,
      tunB: pedido.tunB,
      lanA: pedido.lanA || lan,
      lanB: pedido.lanB,
      puerto: pedido.wgPuerto || "13231",
      modo: pedido.wgModo || "solo-a",
      publicaA: pedido.publicaA,
      publicaB: pedido.publicaB,
    }));
    if (pedido.lanB) redes.push(String(pedido.lanB).trim());
  } else if (vpn === "openvpn") {
    meter("OpenVPN", esqueletoOpenvpn({
      usuario: pedido.ovpnUsuario,
      servidor: pedido.ovpnServidor,
      puerto: pedido.ovpnPuerto || "1194",
      local: pedido.ovpnLocal,
      remoto: pedido.ovpnRemoto,
    }));
    sumarMacro(avisos, "OpenVPN: el certificado del servidor tiene que existir ya en el router.");
  } else if (vpn === "l2tp") {
    meter("IPsec", esqueletoIpsec({
      aExt: pedido.aExt,
      bExt: pedido.bExt,
      aInt: pedido.aInt,
      bInt: pedido.bInt,
      nombreA: pedido.ipsecA || "lado-a",
      nombreB: pedido.ipsecB || "lado-b",
      usuario: pedido.ipsecUsuario || "enlace",
    }));
  } else if (vpn !== "ninguna") {
    sumarMacro(fallos, "La VPN tiene que ser ninguna, WireGuard, OpenVPN o L2TP.");
  }

  if (pedido.ospf) {
    meter("OSPF", esqueletoOspf({ routerId: pedido.routerId, interfaz: pedido.ospfInterfaz, mbps: pedido.ospfMbps || "1000" }));
    if (salida === "pcc") sumarMacro(avisos, "OSPF puede aprender otra salida y el PCC deja de ser quien reparte.");
  }
  if (pedido.pcq) {
    meter("PCQ", esqueletoPcq({ red: pedido.pcqRed || lan, bajada: pedido.bajada, subida: pedido.subida, nombre: "lan" }));
  }
  if (pedido.netwatch) {
    meter("Netwatch", esqueletoNetwatch({
      a: pedido.vigilaA,
      b: pedido.vigilaB,
      intervalo: pedido.intervalo || "30s",
      desactivar: pedido.desactivar,
    }));
  }
  if (pedido.sip) {
    meter("SIP", esqueletoSip({
      host: pedido.host,
      usuario: pedido.usuarioSip,
      transporte: pedido.transporte || "udp",
      puerto: pedido.puertoSip,
      codecs: pedido.codecs || "alaw",
      donde: pedido.donde || "router",
      pbx: pedido.pbx,
      lista: pedido.listaSip || "WAN",
    }));
    const helper = pedido.helperActivo
      ? "/ip firewall service-port\nset sip disabled=no ports=5060,5061"
      : "/ip firewall service-port\nset sip disabled=yes ports=5060,5061";
    trozos.push(helper);
    const revisionHelper = revisarHelpers(helper);
    if (revisionHelper.filas.some((fila) => fila.estado === "falta")) sumarMacro(fallos, revisionHelper.aviso);
  }
  if (pedido.dns) meter("DNS", esqueletoDns(pedido.dnsTexto));
  if (pedido.listas) meter("Listas", listaDirecciones({ nombre: pedido.listaNombre || "clientes", texto: pedido.listasTexto, timeout: pedido.timeout || "" }));
  if (pedido.copia) meter("Copia", esqueletoCopia({ modo: pedido.copiaModo || "correo", hora: pedido.hora, destino: pedido.destinoCopia }));

  if (pedido.bonding && pedido.bondCaras) {
    const caras = String(pedido.bondCaras).split(/[\s,]+/).filter(Boolean);
    const usadas = [wan, pedido.cara1, pedido.cara2, pedido.trunk].filter(Boolean);
    if (caras.some((cara) => usadas.includes(cara))) {
      sumarMacro(fallos, "Una boca del bonding es la WAN o el trunk. Esa boca no puede hacer las dos cosas.");
    }
  }

  const distintas = [...new Set(redes.filter(Boolean))];
  if (distintas.length >= 2) {
    const solape = solaparRedes(distintas.join("\n"));
    if (solape.texto && solape.texto.includes("Se pisan")) sumarMacro(fallos, solape.texto);
  }

  const junto = trozos.join("\n\n");
  const fast = revisarFasttrack(junto);
  if (fast.filas && fast.filas.some((fila) => fila.estado === "falta")) sumarMacro(fallos, fast.aviso);
  const nat = revisarNat(junto);
  if (nat.filas) {
    for (const fila of nat.filas) {
      if (fila.estado === "falta" || fila.estado === "revisar") sumarMacro(fallos, `NAT: ${fila.tipo} ${fila.texto}`);
    }
  }
  if (junto.includes("CAMBIA-ESTA-CLAVE") || junto.includes("PEGAR-PRIVADA")) {
    sumarMacro(avisos, "Hay claves de ejemplo. Se cambian en el router y no se dejan así.");
  }
  const avisoSafe = "# Antes de pegarlo, activa Safe Mode.\n# En la terminal, Ctrl+X. En Winbox y en la aplicación, el botón Safe Mode.\n# Si algo falla, cierra la sesión sin quitar Safe Mode y los cambios se deshacen.";
  const conSafe = junto ? `${avisoSafe}\n\n${junto}` : "";

  return {
    error: "",
    fallos,
    avisos,
    texto: conSafe,
    aviso: fallos.join("\n"),
  };
}

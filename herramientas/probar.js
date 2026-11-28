const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

function cargar(relativo) {
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, relativo), "utf8"), { filename: relativo });
}

cargar("calculadora/red.js");
cargar("firewall/reglas.js");
cargar("cabeceras/revisar.js");
cargar("tunel/generar.js");
cargar("ospf/ospf.js");
cargar("dhcp/dhcp.js");
cargar("salida/salida.js");
cargar("input/revisar-input.js");
cargar("logs/logs.js");
cargar("landing/landing.js");
cargar("vlan/vlan.js");
cargar("policy/policy.js");
cargar("dstnat/dstnat.js");
cargar("ipsec/ipsec.js");
cargar("pcq/pcq.js");
cargar("diff/diff.js");
cargar("canary/canary.js");
cargar("wireguard/wireguard.js");
cargar("solapes/solapes.js");
cargar("listas/listas.js");
cargar("router/router.js");
cargar("netwatch/netwatch.js");
cargar("sip/sip.js");
cargar("limpiar/limpiar.js");

const red = describirRed("192.168.88.1/24");
assert.strictEqual(red.red, "192.168.88.0");
assert.strictEqual(red.mascara, "255.255.255.0");
assert.strictEqual(red.broadcast, "192.168.88.255");
assert.strictEqual(red.primer, "192.168.88.1");
assert.strictEqual(red.ultimo, "192.168.88.254");
assert.strictEqual(red.utilizables, 254);

const mascara = describirRed("10.1.2.3 255.255.255.252");
assert.strictEqual(mascara.prefijo, 30);
assert.strictEqual(mascara.red, "10.1.2.0");
assert.strictEqual(mascara.utilizables, 2);

const punto = describirRed("10.0.0.1/32");
assert.strictEqual(punto.utilizables, 1);
assert.strictEqual(punto.broadcast, "");

const enlace = enlacePuntoAPunto("10.255.1.1", "10.255.1.2", "ether1");
assert.ok(enlace.texto.includes("address=10.255.1.1/32 network=10.255.1.2"));
assert.ok(enlace.texto.includes("address=10.255.1.2/32 network=10.255.1.1"));

const fuego = explicarFirewall(`
/ip firewall filter
add action=accept chain=forward protocol=tcp dst-port=443
add action=drop chain=input in-interface-list=WAN comment="cierra la WAN"
/ip firewall nat
add action=masquerade chain=srcnat out-interface-list=WAN
`);
assert.strictEqual(fuego.reglas.length, 3);
assert.ok(fuego.reglas[0].frase.includes("deja pasar"));
assert.ok(fuego.reglas[0].frase.includes("443"));
assert.strictEqual(fuego.reglas[1].corta, true);
assert.ok(fuego.reglas[2].frase.includes("enmascara"));

const cabeceras = leerCabeceras("strict-transport-security: max-age=10\nx-content-type-options: sniff");
assert.ok(cabeceras.filas.some((fila) => fila.titulo === "Content-Security-Policy" && fila.estado === "falta"));
assert.ok(cabeceras.filas.some((fila) => fila.titulo === "X-Content-Type-Options" && fila.estado === "rara"));
assert.strictEqual(leerCabeceras("https://ejemplo.test").error.includes("no la dirección"), true);

const ipip = generarTunel({
  tipo: "ipip",
  nombreA: "sede-a",
  nombreB: "sede-b",
  aExt: "203.0.113.10",
  bExt: "203.0.113.20",
  aInt: "10.255.1.1",
  bInt: "10.255.1.2",
});
assert.ok(ipip.ladoA.includes("local-address=203.0.113.10"));
assert.ok(ipip.ladoB.includes("remote-address=203.0.113.10"));
assert.ok(ipip.aviso.includes("no cifra"));

const l2tp = generarTunel({
  tipo: "l2tp",
  aExt: "203.0.113.10",
  bExt: "203.0.113.20",
  aInt: "10.255.1.1",
  bInt: "10.255.1.2",
  usuario: "enlace",
});
assert.ok(l2tp.ladoA.includes('password="CAMBIA-ESTA-CLAVE"'));
assert.ok(l2tp.ladoB.includes("service=l2tp"));
assert.ok(l2tp.aviso.includes("IPsec"));

const ospf = esqueletoOspf({ mbps: "1000", routerId: "10.255.0.1", interfaz: "ether1", nombre: "v2inst" });
assert.strictEqual(costeOspf("100").coste, 1);
assert.strictEqual(costeOspf("10").coste, 10);
assert.strictEqual(costeOspf("1000", "10000").coste, 10);
assert.ok(ospf.texto.includes("cost=1"));
assert.ok(ospf.texto.includes("router-id=10.255.0.1"));
const rico = esqueletoOspf({
  referencia: "10000",
  routerId: "10.255.0.1",
  nombre: "v2inst",
  area: "sede",
  areaId: "0.0.0.10",
  tipoArea: "stub",
  sinSumarios: true,
  costeDefecto: "10",
  redistribuir: ["static"],
  origenDefecto: "if-installed",
  interfaces: [
    { nombre: "ether1", mbps: "1000", tipo: "ptp", red: "10.255.1.0/30" },
    { nombre: "bridge", mbps: "1000", tipo: "broadcast", pasiva: true, red: "192.168.88.0/24" },
  ],
});
assert.strictEqual(rico.error, "");
assert.ok(rico.texto.includes("area-id=0.0.0.0"));
assert.ok(rico.texto.includes("type=stub default-cost=10 no-summaries=yes"));
assert.ok(rico.texto.includes("networks=192.168.88.0/24"));
assert.ok(rico.texto.includes("passive=yes"));
assert.ok(rico.texto.includes("redistribute=static originate-default=if-installed"));
assert.ok(esqueletoOspf({ routerId: "10.0.0.1", interfaz: "ether1", mbps: "100", tipoArea: "stub" }).error);

const pool = poolDhcp("192.168.88.1/24", "lan");
assert.ok(pool.texto.includes("ranges=192.168.88.2-192.168.88.254"));
assert.ok(pool.texto.includes("gateway=192.168.88.1"));
assert.ok(poolDhcp("10.0.0.1/32", "lan").error);
const conSalida = lanConSalida("192.168.88.1/24", "lan", {
  activa: true,
  principal: "192.168.1.1",
  reserva: "192.168.2.1",
  distancia1: "1",
  distancia2: "2",
});
assert.ok(conSalida.texto.includes("ranges=192.168.88.2-192.168.88.254"));
assert.ok(conSalida.texto.includes("check-gateway=ping"));
assert.ok(!lanConSalida("192.168.88.1/24", "lan", { activa: false }).texto.includes("dst-address"));

const doble = salidaDoble({ principal: "192.168.1.1", reserva: "192.168.2.1", distancia1: "1", distancia2: "2" });
assert.ok(doble.texto.includes("distance=1"));
assert.ok(doble.texto.includes("check-gateway=ping"));
assert.ok(salidaDoble({ principal: "192.168.1.1", reserva: "192.168.2.1", distancia1: "2", distancia2: "2" }).error);

const revision = revisarInput(`
/ip firewall filter
add action=accept chain=input connection-state=established,related
add action=drop chain=input connection-state=invalid
add action=drop chain=input
`);
assert.ok(revision.filas.every((fila) => fila.estado === "ok"));
const coja = revisarInput("/ip firewall filter\nadd action=accept chain=input protocol=icmp\n");
assert.ok(coja.filas.some((fila) => fila.estado === "falta"));

const logs = leerLogs("firewall,info input: in:ether1 out:(unknown 0), proto TCP (SYN), 203.0.113.8:51514->192.168.88.1:22, len 60");
assert.strictEqual(logs.filas[0].texto, "TCP  203.0.113.8:51514 → 192.168.88.1:22  entrada ether1");
assert.strictEqual(leerLogs("hola").filas[0].ok, false);

const pagina = generarLanding({
  nombre: "Casa <script>",
  frase: "Redes",
  texto: "Cuidamos la red.",
  ciudad: "Madrid",
  email: "hola@ejemplo.test",
  boton: "Escribir",
  fondo: "#102033",
  tinta: "#F6F1E7",
  acento: "#e2a23b",
  servicios: [{ titulo: "Voz", linea: "Extensiones" }],
});
assert.strictEqual(pagina.error, "");
assert.ok(pagina.html.includes("Casa &lt;script&gt;"));
assert.ok(!pagina.html.includes("<script>"));
assert.ok(pagina.html.includes("mailto:hola%40ejemplo.test"));
assert.ok(pagina.html.includes("--acento: #e2a23b"));
assert.ok(pagina.html.includes('class="marea anim-deriva"'));
assert.ok(pagina.html.includes(">01<"));
assert.ok(pagina.html.includes("@keyframes orbita"));
assert.ok(!pagina.html.includes("fx-aurora"));
assert.ok(!pagina.html.includes("abrir-taller"));
const conBrillo = generarLanding({
  nombre: "Casa",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  animacion: "brillo",
});
assert.ok(conBrillo.html.includes('class="marea anim-brillo"'));
assert.ok(conBrillo.html.includes("@keyframes barrido"));
assert.ok(!conBrillo.html.includes("anim-deriva"));
const quieta = generarLanding({
  nombre: "Casa",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  animacion: "quieta",
});
assert.ok(quieta.html.includes("anim-quieta"));
assert.ok(!quieta.html.includes("@keyframes orbita"));
assert.strictEqual(generarLanding({
  nombre: "Casa",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  animacion: "fuegos",
}).animacion, "deriva");
const cartel = generarLanding({
  nombre: "Casa",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  diseno: "cartel",
  servicios: [{ titulo: "Voz", linea: "Extensiones" }],
});
assert.ok(cartel.html.includes('class="cartel anim-deriva"'));
assert.ok(!cartel.html.includes('class="marea'));
assert.ok(cartel.html.includes(">01<"));
const vitrina = generarLanding({
  nombre: "Casa",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  diseno: "vitrina",
  fuente: "geometrica",
  animacion: "flotar",
  oficio: "Telecomunicaciones",
  texto2: "Cada sede queda documentada.",
  direccion: "Calle de la Red 12",
  horario: "De 9 a 18",
  cifras: [{ numero: "12", etiqueta: "años" }, { numero: "24 h", etiqueta: "guardia" }],
  servicios: [{ titulo: "Voz", linea: "Extensiones" }, { titulo: "VPN", linea: "Túneles" }],
});
assert.ok(vitrina.html.includes('class="vitrina anim-flotar"'));
assert.ok(vitrina.html.includes("@keyframes flotar"));
assert.ok(vitrina.html.includes("family=syne:"));
assert.ok(vitrina.html.includes("--titulo: \"Syne\""));
assert.ok(vitrina.html.includes("Telecomunicaciones"));
assert.ok(vitrina.html.includes("Calle de la Red 12"));
assert.ok(vitrina.html.includes(">12<"));
assert.ok(vitrina.html.includes(">02<"));
assert.strictEqual(vitrina.fuente, "geometrica");
const fajas = generarLanding({
  nombre: "Casa <script>",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  diseno: "fajas",
  animacion: "marca",
  fuente: "comic",
});
assert.ok(fajas.html.includes('class="fajas anim-marca"'));
assert.ok(fajas.html.includes('class="cinta"'));
assert.ok(fajas.html.includes("Casa &lt;script&gt;"));
assert.ok(!fajas.html.includes("<script>"));
assert.strictEqual(fajas.fuente, "editorial");
assert.ok(generarLanding({
  nombre: "Casa",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  diseno: "estudio",
  animacion: "corte",
}).html.includes("@keyframes corte"));
assert.ok(generarLanding({
  nombre: "Casa",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  animacion: "velo",
}).html.includes('class="velo"'));
const poster = generarLanding({
  nombre: "Casa",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  diseno: "poster",
  animacion: "latido",
  servicios: [{ titulo: "Voz", linea: "Extensiones" }],
});
assert.ok(poster.html.includes('class="poster anim-latido"'));
assert.ok(poster.html.includes("@keyframes latido"));
assert.ok(poster.html.includes(">01<"));
assert.ok(generarLanding({
  nombre: "Casa",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  diseno: "riel",
  animacion: "giro",
}).html.includes('class="riel anim-giro"'));
assert.ok(generarLanding({
  nombre: "Casa",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  diseno: "pasos",
  animacion: "puntos",
}).html.includes('class="puntos"'));
assert.ok(generarLanding({
  nombre: "Casa",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  animacion: "subrayado",
}).html.includes("@keyframes subrayado"));
assert.ok(generarLanding({
  nombre: "Casa",
  fondo: "#102033",
  tinta: "#f6f1e7",
  acento: "#e2a23b",
  animacion: "estática",
}).html.includes("anim-quieta"));
assert.ok(generarLanding({ nombre: "Casa", fondo: "#102033", tinta: "#f6f1e7", acento: "#e2a23b", frase: "x".repeat(181) }).error);
assert.ok(generarLanding({ nombre: "", fondo: "#000000", tinta: "#ffffff", acento: "#ff0000" }).error);
assert.ok(generarLanding({ nombre: "A", fondo: "rojo", tinta: "#ffffff", acento: "#ff0000" }).error);

const vlan = esqueletoVlan({
  bridge: "bridge",
  trunk: "ether1",
  enRouter: true,
  accesos: [
    { interfaz: "ether2", vlan: "10" },
    { interfaz: "ether3", vlan: "10" },
  ],
});
assert.strictEqual(vlan.error, "");
assert.ok(vlan.texto.includes("frame-types=admit-only-vlan-tagged"));
assert.ok(vlan.texto.includes("untagged=ether2,ether3 vlan-ids=10"));
assert.ok(vlan.texto.includes("name=vlan10 vlan-id=10"));
assert.ok(!esqueletoVlan({ bridge: "bridge", trunk: "ether1", enRouter: false, accesos: [{ interfaz: "ether2", vlan: "10" }] }).texto.includes("/interface vlan"));
assert.ok(esqueletoVlan({ bridge: "bridge", trunk: "ether1", accesos: [{ interfaz: "ether1", vlan: "10" }] }).error);

const policy = esqueletoPolicy({ origen: "192.168.88.50/24", puerta: "192.168.1.1", tabla: "via-fibra" });
assert.ok(policy.texto.includes("src-address=192.168.88.0/24"));
assert.ok(policy.texto.includes("add name=via-fibra fib=yes"));
assert.ok(policy.texto.includes("routing-table=via-fibra"));
assert.ok(esqueletoPolicy({ origen: "192.168.88.0/24", puerta: "192.168.1.1", tabla: "main" }).error);

const nat = esqueletoDstnat({ protocolo: "tcp", puerto: "443", destino: "192.168.88.10", puertoInterno: "8443", entrada: "WAN" });
assert.ok(nat.texto.includes("dst-port=443"));
assert.ok(nat.texto.includes("to-ports=8443"));
assert.ok(nat.texto.includes("connection-nat-state=dstnat"));
assert.ok(nat.texto.includes("dst-port=8443"));
assert.ok(esqueletoDstnat({ protocolo: "tcp", puerto: "0", destino: "192.168.88.10", entrada: "WAN" }).error);

const ipsec = esqueletoIpsec({
  aExt: "203.0.113.10",
  bExt: "203.0.113.20",
  aInt: "10.255.1.1",
  bInt: "10.255.1.2",
  usuario: "enlace",
});
assert.ok(ipsec.ladoA.includes("use-ipsec=required"));
assert.ok(ipsec.ladoB.includes('ipsec-secret="CAMBIA-ESTA-CLAVE"'));
assert.ok(ipsec.ladoB.includes("dst-port=500,4500,1701"));
assert.ok(ipsec.ladoB.includes("protocol=ipsec-esp"));

const pcq = esqueletoPcq({ red: "192.168.88.20/24", bajada: "300", subida: "100", nombre: "lan" });
assert.ok(pcq.texto.includes("target=192.168.88.0/24"));
assert.ok(pcq.texto.includes("max-limit=100M/300M"));
assert.ok(pcq.texto.includes("pcq-classifier=src-address pcq-rate=0"));
const tope = esqueletoPcq({ red: "10.0.0.0/24", bajada: "100", subida: "20", topeBajada: "10", topeSubida: "2", nombre: "oficina" });
assert.ok(tope.texto.includes("pcq-rate=10M"));
assert.ok(esqueletoPcq({ red: "10.0.0.0/24", bajada: "100", subida: "20", topeBajada: "10", nombre: "oficina" }).error);

const diferencia = diffExport(
  "/ip firewall filter\nadd action=accept chain=input\nadd action=drop chain=input\n",
  "/ip firewall filter\r\nadd action=accept chain=input protocol=tcp\n\nadd action=drop chain=input\n"
);
assert.ok(diferencia.filas.some((fila) => fila.tipo === "seccion" && fila.texto === "/ip firewall filter"));
assert.ok(diferencia.filas.some((fila) => fila.tipo === "sale" && fila.texto === "add action=accept chain=input"));
assert.ok(diferencia.filas.some((fila) => fila.tipo === "entra" && fila.texto.includes("protocol=tcp")));
assert.strictEqual(diffExport("/ip address\nadd address=10.0.0.1/32\n", "/ip address\nadd address=10.0.0.1/32\n").aviso, "No hay diferencias.");

const canario = generarCanario({
  bytes: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
  aviso: "https://ejemplo.test/aviso",
  tipo: "enlace",
});
assert.strictEqual(canario.error, "");
assert.ok(canario.texto.startsWith("https://ejemplo.test/aviso?id="));
assert.strictEqual(canario.archivo, "instrucciones.txt");
assert.ok(canario.descarga.includes(canario.texto));
assert.ok(canario.descarga.includes("Qué hacer"));
assert.ok(canario.texto.includes("lugar="));
assert.ok(canario.peticion.startsWith("GET /aviso?id="));
assert.strictEqual(canario.pasos.length, 4);
assert.ok(canario.parametros.some((pieza) => pieza.nombre === "id"));
const doc = generarCanario({ token: "abc123def456gh78", aviso: "https://ejemplo.test/aviso", tipo: "documento", titulo: "Casa <script>", etiqueta: "wiki" });
assert.ok(doc.texto.includes("Casa &lt;script&gt;"));
assert.ok(!doc.texto.includes("<script>"));
assert.ok(doc.pasos[2].texto.includes("wiki"));
const fichero = generarCanario({ token: "abc123def456gh78", aviso: "https://ejemplo.test/aviso", tipo: "fichero" });
assert.ok(fichero.texto.includes("no llama a nadie"));
assert.ok(generarCanario({ token: "abc123def456gh78", aviso: "javascript:alert(1)", tipo: "enlace" }).error);
assert.ok(generarCanario({ token: "corto", aviso: "https://ejemplo.test", tipo: "enlace" }).error);
assert.ok(generarCanario({ token: "abc123def456gh78", aviso: "https://ejemplo.test", tipo: "enlace", parametro: "1id" }).error);

const wg = esqueletoWireguard({
  nombreA: "sede-a",
  nombreB: "sede-b",
  modo: "ambas",
  publicaA: "203.0.113.10",
  publicaB: "203.0.113.20",
  tunA: "10.255.0.1/30",
  tunB: "10.255.0.2/30",
  lanA: "192.168.10.5/24",
  lanB: "192.168.20.9/24",
  puerto: "13231",
});
assert.strictEqual(wg.error, "");
assert.ok(wg.ladoA.includes('private-key="PEGAR-PRIVADA-DE-A"'));
assert.ok(wg.ladoA.includes('public-key="PEGAR-PUBLICA-DE-B"'));
assert.ok(wg.ladoA.includes("allowed-address=10.255.0.2/32,192.168.20.0/24"));
assert.ok(wg.ladoA.includes("endpoint-address=203.0.113.20"));
assert.ok(wg.ladoA.includes("disabled=yes dst-address=192.168.20.0/24"));
assert.ok(wg.ladoB.includes('public-key="PEGAR-PUBLICA-DE-A"'));
assert.ok(wg.ladoA.includes('comment="wireguard"'));
const detras = esqueletoWireguard({
  nombreA: "sede-a",
  nombreB: "sede-b",
  modo: "solo-a",
  publicaA: "203.0.113.10",
  publicaB: "",
  tunA: "10.255.0.1/30",
  tunB: "10.255.0.2/30",
  lanA: "192.168.10.0/24",
  lanB: "192.168.20.0/24",
  puerto: "13231",
});
assert.ok(!detras.ladoA.includes("endpoint-address="));
assert.ok(detras.ladoB.includes("endpoint-address=203.0.113.10"));
assert.ok(detras.ladoB.includes("persistent-keepalive=25s"));
assert.ok(!detras.ladoB.includes('comment="wireguard"'));
assert.ok(esqueletoWireguard({
  nombreA: "sede-a",
  nombreB: "sede-b",
  modo: "ambas",
  publicaA: "203.0.113.10",
  publicaB: "203.0.113.20",
  tunA: "10.255.0.1/30",
  tunB: "10.255.0.2/30",
  lanA: "192.168.0.0/16",
  lanB: "192.168.20.0/24",
  puerto: "13231",
}).error);

const solapes = solaparRedes("192.168.0.0/16\n192.168.88.8/24\n10.0.0.0/24\n");
assert.ok(solapes.texto.includes("192.168.0.0/16 contiene a 192.168.88.0/24"));
assert.ok(solapes.texto.includes("No se tocan"));
assert.ok(solapes.texto.includes("10.0.0.0/24"));
assert.ok(solaparRedes("192.168.88.0/24\n192.168.88.5/24").texto.includes("está repetida"));
assert.ok(solaparRedes("10.0.0.0/24\nno-es-red").error);
assert.ok(solaparRedes("10.0.0.0/24").error);

const lista = listaDirecciones({
  nombre: "clientes",
  timeout: "1d",
  texto: "192.168.88.10 # oficina\n192.168.88.5/24\n10.0.0.1-10.0.0.3\n10.0.0.1\n",
});
assert.ok(lista.texto.includes('address=192.168.88.10 comment="oficina" timeout=1d'));
assert.ok(lista.texto.includes("address=192.168.88.0/24"));
assert.ok(lista.texto.includes("address=10.0.0.1"));
assert.ok(lista.texto.includes("address=10.0.0.3"));
assert.ok(lista.aviso.includes("repetidas"));
assert.ok(listaDirecciones({ nombre: "clientes", texto: "10.0.0.0-10.0.1.255" }).error);

const router = esqueletoRouterNuevo({
  nombre: "oficina",
  red: "192.168.88.20/24",
  dns1: "1.1.1.1",
  dns2: "9.9.9.9",
  ntp1: "hora.roa.es",
  ntp2: "192.168.88.1",
  zona: "Europe/Madrid",
  api: "cerrada",
});
assert.ok(router.texto.includes('set name="oficina"'));
assert.ok(router.texto.includes("set winbox address=192.168.88.0/24 disabled=no"));
assert.ok(router.texto.includes("set ssh address=192.168.88.0/24 disabled=no"));
assert.ok(router.texto.includes("set api disabled=yes"));
assert.ok(router.texto.includes("allow-remote-requests=no"));
assert.ok(router.texto.includes("add address=hora.roa.es"));
const conApi = esqueletoRouterNuevo({
  nombre: "oficina",
  red: "10.0.0.0/24",
  dns1: "1.1.1.1",
  dns2: "9.9.9.9",
  ntp1: "pool.ntp.org",
  ntp2: "pool.ntp.org",
  zona: "Europe/Madrid",
  api: "abierta",
});
assert.ok(conApi.texto.includes("set api address=10.0.0.0/24 disabled=no"));
assert.ok(esqueletoRouterNuevo({ nombre: "oficina", red: "lan", dns1: "1.1.1.1", dns2: "9.9.9.9", ntp1: "hora.roa.es", ntp2: "pool.ntp.org", zona: "Europe/Madrid" }).error);

const reloj = esqueletoNetwatch({ a: "203.0.113.1", b: "198.51.100.1", nombreA: "wan1", nombreB: "wan2", intervalo: "10s", desactivar: "aviso" });
assert.ok(reloj.texto.includes('down-script=":log warning \\"wan1 caida\\""'));
assert.ok(!reloj.texto.includes("/ip route"));
const conRuta = esqueletoNetwatch({ a: "203.0.113.1", b: "198.51.100.1", intervalo: "30s", desactivar: "ruta" });
assert.ok(conRuta.texto.includes("/ip route disable [find gateway=203.0.113.1]"));
assert.ok(conRuta.texto.includes("/ip route enable [find gateway=198.51.100.1]"));
assert.ok(esqueletoNetwatch({ a: "203.0.113.1", b: "203.0.113.1", intervalo: "10s" }).error);

const sip = esqueletoSip({
  host: "203.0.113.50",
  usuario: "34910000000",
  codecs: "alaw, g722, alaw",
  transporte: "udp",
  puerto: "5060",
  rtpDesde: "10000",
  rtpHasta: "20000",
  donde: "router",
  lista: "WAN",
});
assert.ok(sip.texto.includes("# codecs=alaw,g722"));
assert.ok(sip.texto.includes("src-address=203.0.113.50"));
assert.ok(sip.texto.includes("set sip disabled=yes"));
assert.ok(sip.texto.includes('comment="sip-rtp"'));
const porNombre = esqueletoSip({ host: "sip.operador.test", usuario: "ext", codecs: "ulaw", donde: "detras", pbx: "192.168.88.10" });
assert.ok(!porNombre.texto.includes("src-address="));
assert.ok(porNombre.texto.includes("to-addresses=192.168.88.10"));
assert.ok(porNombre.aviso.includes("nombre"));
assert.ok(esqueletoSip({ host: "203.0.113.50", usuario: "ext", codecs: "g711" }).error);

const limpio = limpiarExport('/user\r\nadd name=admin password=secreto group=full\n/interface wireguard\nadd private-key="abc 123" public-key="VISIBLE" ipsec-secret="clave larga"\n');
assert.strictEqual(limpio.quitados, 3);
assert.ok(limpio.texto.includes('password="QUITADO"'));
assert.ok(limpio.texto.includes('private-key="QUITADO"'));
assert.ok(limpio.texto.includes('public-key="VISIBLE"'));
assert.ok(limpio.texto.includes('ipsec-secret="QUITADO"'));
assert.strictEqual(limpiarExport("add name=ether1 comment=hola").quitados, 0);
assert.ok(limpiarExport("   ").error);

console.log("ok");

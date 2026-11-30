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
cargar("pcc/pcc.js");
cargar("hairpin/hairpin.js");
cargar("pppoe/pppoe.js");
cargar("vrrp/vrrp.js");
cargar("vecinos/vecinos.js");
cargar("openvpn/openvpn.js");
cargar("servicios/servicios.js");
cargar("copia/copia.js");
cargar("jwt/jwt.js");
cargar("certificado/certificado.js");
cargar("peticion/peticion.js");
cargar("hashes/hashes.js");
cargar("securitytxt/securitytxt.js");
cargar("compose/compose.js");
cargar("regex/regex.js");
cargar("json/json.js");
cargar("cron/cron.js");
cargar("epoch/epoch.js");
cargar("helper/helper.js");
cargar("rutas/rutas.js");
cargar("leases/leases.js");
cargar("usuarios/usuarios.js");
cargar("bonding/bonding.js");
cargar("dns/dns.js");
cargar("partir/partir.js");
cargar("cookie/cookie.js");
cargar("spf/spf.js");
cargar("url/url.js");
cargar("correo/correo.js");
cargar("chmod/chmod.js");
cargar("dockerfile/dockerfile.js");
cargar("nginx/nginx.js");
cargar("csv/csv.js");
cargar("bases/bases.js");
cargar("ipv6/ipv6.js");
cargar("env/env.js");
cargar("fasttrack/fasttrack.js");
cargar("interfaces/interfaces.js");
cargar("nat/nat.js");
cargar("recursos/recursos.js");
cargar("origen/origen.js");
cargar("alertas/alertas.js");
cargar("logins/logins.js");
cargar("guardia/guardia.js");
cargar("syslog/syslog.js");
cargar("cors/cors.js");
cargar("csp/csp.js");
cargar("sri/sri.js");
cargar("banner/banner.js");
cargar("puertos/puertos.js");
cargar("uuid/uuid.js");
cargar("base64/base64.js");
cargar("semver/semver.js");
cargar("unidades/unidades.js");
cargar("macro/macro.js");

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

const pcc = esqueletoPcc({ lan: "LAN", cara1: "ether1", puerta1: "203.0.113.1", cara2: "ether2", puerta2: "198.51.100.1" });
assert.ok(pcc.texto.includes("both-addresses-and-ports:2/0"));
assert.ok(pcc.texto.includes("gateway=198.51.100.1 routing-table=wan2"));
assert.ok(esqueletoPcc({ lan: "LAN", cara1: "ether1", puerta1: "203.0.113.1", cara2: "ether1", puerta2: "198.51.100.1" }).error);

const hairpin = esqueletoHairpin({ protocolo: "tcp", puerto: "443", publica: "203.0.113.10", interna: "192.168.88.10", lan: "192.168.88.8/24" });
assert.ok(hairpin.texto.includes("action=masquerade"));
assert.ok(hairpin.texto.includes("src-address=192.168.88.0/24"));
assert.ok(hairpin.texto.includes("to-addresses=192.168.88.10"));

assert.ok(esqueletoPppoe({ modo: "cliente", usuario: "sede", interfaz: "ether1" }).texto.includes("add-default-route=yes"));
assert.ok(esqueletoPppoe({ modo: "servidor", usuario: "sede", interfaz: "ether1", local: "10.20.0.1", desde: "10.20.0.2", hasta: "10.20.0.254" }).texto.includes("ranges=10.20.0.2-10.20.0.254"));

const vrrp = esqueletoVrrp({ interfaz: "bridge", vrid: "10", virtual: "192.168.88.1/24", ipA: "192.168.88.2", ipB: "192.168.88.3", prioridadA: "150", prioridadB: "100" });
assert.ok(vrrp.ladoA.includes("priority=150"));
assert.ok(vrrp.ladoB.includes("address=192.168.88.1/24 interface=vrrp-lan"));
assert.ok(esqueletoVrrp({ interfaz: "bridge", vrid: "10", virtual: "192.168.88.1/24", ipA: "192.168.88.1", ipB: "192.168.88.3", prioridadA: "150", prioridadB: "100" }).error);

const vecinos = leerVecinos('0 interface=ether1 address=192.168.88.1 mac-address=AA:BB:CC:DD:EE:FF identity="oficina" version="7.16.1"');
assert.strictEqual(vecinos.filas[0].identidad, "oficina");
assert.strictEqual(vecinos.filas[0].direccion, "192.168.88.1");
assert.ok(leerVecinos("hola").error);

const ovpn = esqueletoOpenvpn({ servidor: "203.0.113.10", puerto: "1194", usuario: "sede", local: "10.30.0.1", remoto: "10.30.0.2" });
assert.ok(ovpn.servidor.includes("cipher=aes256-gcm"));
assert.ok(ovpn.cliente.includes("add-default-route=no"));
assert.ok(ovpn.servidor.includes('password="CAMBIA-ESTA-CLAVE"'));

const servicios = revisarServicios("/ip service\nset telnet disabled=yes\nset winbox port=8291\nset ssh address=192.168.88.0/24\n");
assert.ok(servicios.filas.some((fila) => fila.servicio === "telnet" && fila.estado === "ok"));
assert.ok(servicios.filas.some((fila) => fila.servicio === "winbox" && fila.estado === "falta"));
assert.ok(servicios.filas.some((fila) => fila.servicio === "ssh" && fila.estado === "ok"));
assert.ok(revisarServicios("/ip address\n").error);

assert.ok(esqueletoCopia({ modo: "correo", hora: "03:00", destino: "copias@ejemplo.test" }).texto.includes("copias@ejemplo.test"));
assert.ok(esqueletoCopia({ modo: "ftp", hora: "03:00", destino: "ftp.ejemplo.test" }).texto.includes("mode=ftp"));
assert.ok(esqueletoCopia({ modo: "correo", hora: "3am", destino: "copias@ejemplo.test" }).error);

const jwt = leerJwt("eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJhIiwiZXhwIjoxfQ.firma", 5_000);
assert.ok(jwt.aviso.includes("none"));
assert.ok(jwt.aviso.includes("exp ya ha pasado"));
assert.ok(jwt.texto.includes('"sub": "a"'));
assert.ok(leerJwt("no-es-jwt", 0).error);

const pemTiempos = Buffer.from([
  0x55, 0x04, 0x03, 0x0c, 12, ...Buffer.from("ejemplo.test"),
  0x17, 13, ...Buffer.from("261128000000Z"),
  0x18, 15, ...Buffer.from("20271128000000Z"),
]);
const pem = `-----BEGIN CERTIFICATE-----\n${pemTiempos.toString("base64")}\n-----END CERTIFICATE-----`;
const cert = leerCertificado(pem, Date.UTC(2026, 10, 28, 12));
assert.ok(cert.texto.includes("ejemplo.test"));
assert.strictEqual(cert.aviso, "Sigue en fecha.");
const caducado = leerCertificado("Subject: CN = viejo.test\nNot Before: Nov 28 00:00:00 2020 GMT\nNot After : Nov 28 00:00:00 2021 GMT\n", Date.UTC(2026, 10, 28));
assert.strictEqual(caducado.aviso, "Está caducado.");

const peticion = leerPeticion("GET /admin HTTP/1.1\nHost: ejemplo.test\nX-Original-URL: /privado\nAuthorization: Bearer secreto\n");
assert.ok(peticion.aviso.includes("X-Original-URL"));
assert.ok(peticion.texto.includes("Authorization: (oculto)"));
assert.ok(!peticion.texto.includes("secreto"));
assert.ok(leerPeticion("GET / HTTP/1.1\nX-Forwarded-For: 1.1.1.1\n").aviso.includes("Falta Host"));

assert.strictEqual(compararHashes("aa".repeat(32), "AA".repeat(32)).aviso, "Son el mismo.");
assert.ok(compararHashes("aa".repeat(32), "ab".repeat(32)).aviso.includes("No son el mismo"));
assert.ok(compararHashes("zz", "aa").error);

const security = revisarSecurityTxt("Contact: mailto:a@b.c\nExpires: 2020-01-01T00:00:00.000Z\n", Date.UTC(2026, 0, 1));
assert.ok(security.filas.some((fila) => fila.campo === "Expires" && fila.texto === "ya caducó"));
assert.ok(revisarSecurityTxt("Contact: seguridad@ejemplo.test\nExpires: 2027-01-01T00:00:00.000Z\n", Date.UTC(2026, 0, 1)).filas.some((fila) => fila.estado === "falta"));

assert.ok(esqueletoCompose({ servicio: "web", imagen: "nginx:alpine", puertos: "8080:80", volumen: "./datos:/datos" }).texto.includes('      - "8080:80"'));
assert.ok(esqueletoCompose({ servicio: "Web", imagen: "nginx", puertos: "" }).error);

const regex = probarRegex("a+", "baac");
assert.ok(regex.texto.includes("1: aa"));
assert.ok(probarRegex("(a+)+", "aaaa").error);

const json = formatearJson('{"b":1,"a":2}');
assert.ok(json.texto.includes('\n  "a": 2'));
assert.ok(formatearJson("{").error);

assert.ok(explicarCron("30 8 * * 1-5").texto.includes("08:30"));
assert.ok(explicarCron("30 8 * * 1-5").texto.includes("lunes"));
assert.ok(explicarCron("0 3 * * *").texto.startsWith("A las 03:00"));
assert.ok(explicarCron("* * *").error);

const epoch = convertirEpoch("0");
assert.strictEqual(epoch.segundos, 0);
assert.ok(epoch.texto.includes("1970"));
assert.ok(epoch.texto.includes("1:00"));
assert.strictEqual(convertirEpoch("2026-11-28T23:00:00Z").segundos, Math.floor(Date.parse("2026-11-28T23:00:00Z") / 1000));

const helperActivo = revisarHelpers("/ip firewall service-port\nset sip disabled=no ports=5060\n");
assert.strictEqual(helperActivo.filas[0].estado, "falta");
assert.ok(helperActivo.aviso.includes("reescribe"));
assert.strictEqual(revisarHelpers("1 X sip 5060").filas[0].estado, "ok");
assert.ok(revisarHelpers("set ftp disabled=yes").error);

const rutas = leerRutas("add dst-address=0.0.0.0/0 gateway=192.168.1.1 distance=1\nadd dst-address=0.0.0.0/0 gateway=192.168.2.1 distance=2 check-gateway=ping\n");
assert.strictEqual(rutas.filas[0].estado, "falta");
assert.strictEqual(rutas.filas[1].check, "ping");
assert.ok(rutas.aviso.includes("2 rutas"));
assert.ok(leerRutas("add dst-address=192.168.88.0/24 gateway=bridge").error);

const leases = leerLeases('address=192.168.88.10 mac-address=AA:BB:CC:DD:EE:FF host-name="central" status=bound');
assert.strictEqual(leases.filas[0].nombre, "central");
assert.strictEqual(leases.filas[0].estado, "bound");
assert.ok(leerLeases("hola").error);

const usuarios = revisarUsuarios("add name=admin group=full password=secreto\nadd name=api group=read\nadd name=noc group=read\n");
assert.ok(usuarios.filas.some((fila) => fila.nombre === "admin" && fila.texto.includes("grupo full")));
assert.ok(usuarios.filas.some((fila) => fila.nombre === "api" && fila.texto.includes("API")));
assert.ok(usuarios.filas.some((fila) => fila.nombre === "noc" && fila.estado === "ok"));
assert.ok(!usuarios.texto.includes("secreto"));

const bonding = esqueletoBonding({ nombre: "bond-lan", caras: "ether1, ether2" });
assert.ok(bonding.texto.includes("mode=802.3ad"));
assert.ok(bonding.texto.includes("slaves=ether1,ether2"));
assert.ok(esqueletoBonding({ nombre: "bond-lan", caras: "ether1" }).error);

assert.ok(esqueletoDns("pbx.lan 192.168.88.10").texto.includes("add name=pbx.lan address=192.168.88.10"));
assert.ok(esqueletoDns("mal").error);

const trozos = partirRed({ red: "192.168.1.8/24", destino: "26" });
assert.strictEqual(trozos.filas.length, 4);
assert.strictEqual(trozos.filas[0].red, "192.168.1.0/26");
assert.strictEqual(trozos.filas[0].broadcast, "192.168.1.63");
assert.strictEqual(trozos.filas[3].red, "192.168.1.192/26");
assert.ok(partirRed({ red: "192.168.1.0/24", destino: "24" }).error);

const cookie = revisarCookies("Set-Cookie: sesion=secreto; Secure\nSet-Cookie: tema=claro; Secure; HttpOnly; SameSite=Lax\n");
assert.ok(cookie.filas[0].texto.includes("HttpOnly"));
assert.strictEqual(cookie.filas[1].estado, "ok");
assert.ok(!cookie.texto.includes("secreto"));
assert.ok(revisarCookies("Set-Cookie: sesion=x; SameSite=None").texto.includes("Secure"));

const spf = revisarSpfDmarc("v=spf1 ip4:203.0.113.0/24 include:_spf.ejemplo.test -all\nv=DMARC1; p=none; rua=mailto:informes@ejemplo.test\n");
assert.ok(spf.filas.some((fila) => fila.tipo === "SPF" && fila.estado === "ok" && fila.texto.includes("203.0.113.0/24")));
assert.ok(spf.filas.some((fila) => fila.tipo === "DMARC" && fila.texto.includes("p=none")));
assert.ok(revisarSpfDmarc("v=spf1 +all").filas[0].texto.includes("+all"));
assert.ok(revisarSpfDmarc("hola").error);

const { domainToUnicode } = require("url");
const urlPuny = leerUrl("https://xn--n3h.net/ruta?q=1");
assert.ok(urlPuny.aviso.includes("punycode"));
assert.ok(urlPuny.texto.includes(domainToUnicode("xn--n3h")));
assert.ok(urlPuny.texto.includes("q = 1"));
const urlClave = leerUrl("https://user:secreto@ejemplo.test/a?b=1");
assert.ok(urlClave.aviso.includes("clave"));
assert.ok(!urlClave.texto.includes("secreto"));
assert.ok(!urlClave.texto.includes("user"));

const correo = leerCorreo("Authentication-Results: ejemplo.test;\n spf=fail smtp.mailfrom=aviso@ejemplo.test;\n dkim=pass header.d=ejemplo.test\n");
assert.ok(correo.filas.some((fila) => fila.nombre === "spf" && fila.estado === "falta"));
assert.ok(correo.filas.some((fila) => fila.nombre === "dkim" && fila.texto === "pass"));
assert.ok(leerCorreo("From: a@b.c").error);

assert.strictEqual(explicarChmod("750").texto, "rwxr-x---");
assert.strictEqual(explicarChmod("rwxr-x---").texto, "750");
assert.strictEqual(explicarChmod("4750").texto, "rwsr-x---");
assert.ok(explicarChmod("abc").error);

const dockerfile = esqueletoDockerfile({ imagen: "nginx:alpine", puerto: "80", orden: "nginx -g daemon off;" });
assert.ok(dockerfile.texto.startsWith("FROM nginx:alpine"));
assert.ok(dockerfile.texto.includes("EXPOSE 80"));
assert.ok(esqueletoDockerfile({ imagen: "mala imagen", puerto: "80", orden: "" }).error);

assert.ok(esqueletoNginx({ servidor: "ejemplo.test", raiz: "/var/www/ejemplo", puerto: "80" }).texto.includes("server_name ejemplo.test;"));
assert.ok(esqueletoNginx({ servidor: "ejemplo.test", raiz: "var/www", puerto: "80" }).error);

const csv = csvAJson('nombre,equipo\ncentral,192.168.88.1\n"sala, norte",192.168.88.2\n');
assert.ok(csv.texto.includes('"sala, norte"'));
assert.ok(csv.texto.includes("192.168.88.1"));
assert.ok(csvAJson("").error);

assert.strictEqual(convertirBase("ff").dec, "255");
assert.strictEqual(convertirBase("255").hex, "ff");
assert.strictEqual(convertirBase("0x10").dec, "16");
assert.ok(convertirBase("zz").error);

const ipv6 = describirIpv6("2001:db8::1/64");
assert.strictEqual(ipv6.red, "2001:db8::/64");
assert.strictEqual(ipv6.ultima, "2001:db8::ffff:ffff:ffff:ffff");
assert.ok(describirIpv6("2001:db8::192.168.0.1").error);
assert.ok(describirIpv6("::1").texto.includes("::1"));

const env = ocultarEnv("# local\nTOKEN=cambia-esto\nNOMBRE=web\nVACIA=\n");
assert.strictEqual(env.ocultos, 2);
assert.ok(env.texto.includes("TOKEN=OCULTO"));
assert.ok(env.texto.includes("# local"));
assert.ok(!env.texto.includes("cambia-esto"));

const fasttrack = revisarFasttrack("/ip firewall filter\nadd action=fasttrack-connection chain=forward\n/ip firewall mangle\nadd per-connection-classifier=both-addresses-and-ports:2/0\n");
assert.strictEqual(fasttrack.filas[0].estado, "falta");
assert.ok(revisarFasttrack("add action=fasttrack-connection disabled=yes\nadd per-connection-classifier=both-addresses-and-ports:2/0").filas[0].estado === "ok");
assert.ok(revisarFasttrack("add comment=hola").error);

const interfaces = leerInterfaces("0 R name=ether1 type=ether\n1   name=ether2 type=ether\n");
assert.strictEqual(interfaces.filas[0].estado, "ok");
assert.strictEqual(interfaces.filas[1].texto, "no está running");
assert.ok(leerInterfaces("name=ether1 running=no").filas[0].estado === "falta");

const natRevisado = revisarNat("add action=masquerade chain=srcnat out-interface=ether1\nadd action=dst-nat chain=dstnat protocol=tcp dst-port=443 to-addresses=192.168.88.10\n");
assert.ok(natRevisado.filas.some((fila) => fila.tipo === "masquerade" && fila.estado === "revisar"));
assert.ok(natRevisado.filas.some((fila) => fila.tipo === "dst-nat" && fila.estado === "falta"));
const natCerrado = revisarNat("add action=masquerade chain=srcnat src-address=192.168.88.0/24\nadd action=dst-nat chain=dstnat dst-port=443\nadd chain=forward action=accept connection-nat-state=dstnat\n");
assert.ok(natCerrado.filas.every((fila) => fila.estado === "ok"));

const recursos = leerRecursos("uptime: 3d2h10m\nversion: 7.16.1 (stable)\ncpu-load: 12%\n");
assert.strictEqual(recursos.version, "7.16.1 (stable)");
assert.ok(recursos.texto.includes("12%"));
assert.ok(leerRecursos("hola").error);

const origen = revisarOrigen("/ip firewall filter\nadd chain=input action=accept connection-state=established,related\nadd chain=input action=accept protocol=tcp dst-port=8291\n");
assert.strictEqual(origen.filas[0].estado, "ok");
assert.strictEqual(origen.filas[1].estado, "falta");
assert.ok(revisarOrigen("/ip firewall filter\nadd chain=input action=accept src-address=192.168.88.0/24").filas[0].estado === "ok");

const alertas = agruparAlertas("2026-11-28 23:00:00 enlace caído\n2026-11-28 23:10:00 enlace caído\n2026-11-28 23:40:00 disco lleno\n");
assert.strictEqual(alertas.filas[0].cuenta, 2);
assert.strictEqual(alertas.filas[0].primera, "2026-11-28 23:00:00");
assert.strictEqual(alertas.filas[0].ultima, "2026-11-28 23:10:00");
assert.ok(agruparAlertas("   ").error);

const logins = leerLogins("login failure for user admin from 203.0.113.5 via winbox\nlogin failure for user admin from 203.0.113.5 via ssh\nlogin failure for user api from 198.51.100.8 via api\n");
assert.strictEqual(logins.filas[0].usuario, "admin");
assert.strictEqual(logins.filas[0].cuenta, 2);
assert.ok(leerLogins("login ok").error);

const guardia = huecoGuardia({ texto: "2026-11-28 10:00:00 a\n2026-11-28 10:05:00 b\n2026-11-28 11:00:00 c\n", minutos: "15" });
assert.strictEqual(guardia.filas.length, 1);
assert.strictEqual(guardia.filas[0].minutos, 55);
const noche = huecoGuardia({ texto: "23:50 a\n00:10 b\n", minutos: "15" });
assert.strictEqual(noche.filas.length, 1);
assert.strictEqual(noche.filas[0].minutos, 20);
assert.ok(huecoGuardia({ texto: "sin hora", minutos: "15" }).error);

const syslog = leerSyslog("<134>Nov 28 23:10:00 router sshd: Failed password\n");
assert.strictEqual(syslog.filas[0].severidad, "info");
assert.strictEqual(syslog.filas[0].equipo, "router");
assert.ok(syslog.filas[0].mensaje.includes("Failed password"));
assert.ok(leerSyslog("   ").error);

assert.strictEqual(revisarCors("Access-Control-Allow-Origin: *\nAccess-Control-Allow-Credentials: true\n").estado, "falta");
assert.strictEqual(revisarCors("Access-Control-Allow-Origin: https://ejemplo.test\nAccess-Control-Allow-Credentials: true\n").estado, "ok");
assert.ok(revisarCors("Server: nginx").error);

const csp = revisarCsp("Content-Security-Policy: script-src 'self' 'unsafe-inline' 'unsafe-eval'");
assert.ok(csp.filas.some((fila) => fila.texto.includes("unsafe-inline")));
assert.ok(csp.filas.some((fila) => fila.texto.includes("sin default-src")));
assert.ok(revisarCsp("default-src 'self'").filas[0].estado === "ok");

const sri = revisarSri('<script src="https://ejemplo.test/app.js"></script>\n<script src="app.js" integrity="sha384-abc"></script>\n<script>console.log(1)</script>');
assert.strictEqual(sri.filas[0].estado, "falta");
assert.strictEqual(sri.filas[1].estado, "ok");
assert.ok(sri.aviso.includes("en línea"));
assert.ok(!sri.texto.includes("console.log"));

const banner = leerBanner("SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13");
assert.strictEqual(banner.protocolo, "2.0");
assert.ok(banner.software.startsWith("OpenSSH_9.6p1"));
assert.ok(leerBanner("hola").error);

assert.ok(explicarPuerto("8291").texto.includes("Winbox"));
assert.ok(explicarPuerto("sip").texto.includes("5060"));
assert.ok(explicarPuerto("99999").error);

assert.ok(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(generarUuid().texto));

const codificado = convertirBase64("cañón", "codificar");
assert.strictEqual(convertirBase64(codificado.texto, "decodificar").texto, "cañón");
assert.ok(convertirBase64("@@@", "decodificar").error);

assert.ok(compararSemver("1.2.3", "1.2.4").texto.includes("1.2.4 es mayor"));
assert.strictEqual(compararSemver("1.0.0-alpha", "1.0.0").orden, -1);
assert.ok(compararSemver("1.0", "1.0.0").error);

assert.strictEqual(convertirUnidades({ cantidad: "100", desde: "mbps" }).texto, "100 Mbps son 12.5 MB/s");
assert.strictEqual(convertirUnidades({ cantidad: "12.5", desde: "mb" }).texto, "12.5 MB/s son 100 Mbps");
assert.ok(convertirUnidades({ cantidad: "-1", desde: "mbps" }).error);

const macroRoto = macroMikrotik({
  base: true,
  nombre: "Oficina",
  red: "192.168.88.0/24",
  dns1: "1.1.1.1",
  dns2: "9.9.9.9",
  ntp1: "pool.ntp.org",
  ntp2: "time.cloudflare.com",
  zona: "Europe/Madrid",
  salida: "pcc",
  lanLista: "LAN",
  cara1: "ether1",
  puerta1: "203.0.113.1",
  cara2: "ether2",
  puerta2: "198.51.100.1",
  fasttrack: true,
  masquerade: true,
  sip: true,
  helperActivo: true,
  host: "203.0.113.50",
  usuarioSip: "ext",
  codecs: "alaw",
  bonding: true,
  bondCaras: "ether1, ether2",
});
assert.ok(macroRoto.fallos.some((fallo) => /fasttrack/i.test(fallo)));
assert.ok(macroRoto.fallos.some((fallo) => /helper|reescribe/i.test(fallo)));
assert.ok(macroRoto.fallos.some((fallo) => /bonding/i.test(fallo)));
assert.ok(macroRoto.texto.includes("per-connection-classifier"));

const macroSano = macroMikrotik({
  base: true,
  nombre: "Oficina",
  red: "192.168.88.0/24",
  dns1: "1.1.1.1",
  dns2: "9.9.9.9",
  ntp1: "pool.ntp.org",
  ntp2: "time.cloudflare.com",
  zona: "Europe/Madrid",
  dhcp: true,
  salida: "estatica",
  wan: "ether1",
  puerta: "203.0.113.1",
  masquerade: true,
});
assert.deepStrictEqual(macroSano.fallos, []);
assert.ok(macroSano.texto.includes('set name="Oficina"'));
assert.ok(macroSano.texto.includes("src-address=192.168.88.0/24"));
assert.ok(macroMikrotik({
  base: true,
  nombre: "Oficina",
  red: "192.168.88.0/24",
  dns1: "1.1.1.1",
  dns2: "9.9.9.9",
  ntp1: "pool.ntp.org",
  ntp2: "time.cloudflare.com",
  salida: "estatica",
  wan: "ether1",
  puerta: "203.0.113.1",
  masquerade: true,
  masqAbierto: true,
}).fallos.some((fallo) => /masquerade/i.test(fallo)));
assert.ok(macroSano.texto.startsWith("# Antes de pegarlo, activa Safe Mode."));
assert.ok(macroSano.texto.indexOf("Ctrl+X") < macroSano.texto.indexOf("/system identity"));

const serviciosMacro = {
  telnet: { activo: false, puerto: "23" },
  ftp: { activo: false, puerto: "21" },
  www: { activo: false, puerto: "80" },
  "www-ssl": { activo: false, puerto: "443" },
  ssh: { activo: true, puerto: "22" },
  winbox: { activo: false, puerto: "8291" },
  api: { activo: false, puerto: "8728" },
  "api-ssl": { activo: false, puerto: "8729" },
};
const macroServicios = macroMikrotik({
  base: true,
  nombre: "Oficina",
  red: "192.168.88.0/24",
  dns1: "1.1.1.1",
  dns2: "9.9.9.9",
  ntp1: "pool.ntp.org",
  ntp2: "time.cloudflare.com",
  zona: "Europe/Madrid",
  salida: "ninguna",
  servicios: serviciosMacro,
});
assert.deepStrictEqual(macroServicios.fallos, []);
assert.ok(macroServicios.texto.includes("set winbox address=192.168.88.0/24 port=8291 disabled=no"));
assert.ok(macroServicios.texto.includes("set ssh address=192.168.88.0/24 port=22 disabled=no"));
assert.ok(macroServicios.texto.includes("set telnet disabled=yes"));
assert.ok(macroServicios.texto.includes("set api disabled=yes"));
const telnetAbierto = macroMikrotik({
  base: true,
  nombre: "Oficina",
  red: "192.168.88.0/24",
  dns1: "1.1.1.1",
  dns2: "9.9.9.9",
  ntp1: "pool.ntp.org",
  ntp2: "time.cloudflare.com",
  salida: "ninguna",
  servicios: { ...serviciosMacro, telnet: { activo: true, puerto: "23" }, ssh: { activo: true, puerto: "23" } },
});
assert.ok(telnetAbierto.fallos.some((fallo) => /telnet sigue encendido/i.test(fallo)));
assert.ok(telnetAbierto.fallos.some((fallo) => /puerto 23/i.test(fallo)));
assert.ok(macroMikrotik({
  base: true,
  nombre: "Oficina",
  red: "192.168.88.0/24",
  dns1: "1.1.1.1",
  dns2: "9.9.9.9",
  ntp1: "pool.ntp.org",
  ntp2: "time.cloudflare.com",
  salida: "ninguna",
  servicios: { ...serviciosMacro, ssh: { activo: true, puerto: "99999" } },
}).fallos.some((fallo) => /puerto de ssh/i.test(fallo)));

const portada = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
assert.ok(portada.includes('href="herramientas/"'));
assert.ok(portada.includes('href="herramientas/guia/"'));
assert.ok(!portada.includes("tarjetaHerramienta"));
const indice = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
assert.ok(indice.includes("catalogo.json"));
assert.ok(indice.includes("Esqueletos y lecturas de RouterOS v7"));
assert.ok(indice.includes("No se conecta a ningún equipo."));
assert.ok(indice.includes('id="busca"'));
assert.ok(indice.includes('href="guia/"'));
assert.ok(indice.includes("/^[a-z0-9-]+\\/$/"));
const vistaLanding = fs.readFileSync(path.join(__dirname, "landing", "index.html"), "utf8");
assert.ok(vistaLanding.includes("<iframe") && vistaLanding.includes("sandbox"));
assert.ok(vistaLanding.includes("&lt;"));
const guia = fs.readFileSync(path.join(__dirname, "guia", "index.html"), "utf8");
assert.ok(guia.includes("No está aplicado"));
for (const seccion of JSON.parse(fs.readFileSync(path.join(__dirname, "catalogo.json"), "utf8")).secciones) {
  for (const herramienta of seccion.herramientas) {
    const carpeta = herramienta.href.replace(/^herramientas\//, "").replace(/\/$/, "");
    if (carpeta === "guia") continue;
    assert.ok(guia.includes(`href="../${carpeta}/"`), carpeta);
  }
}

const catalogo = JSON.parse(fs.readFileSync(path.join(__dirname, "catalogo.json"), "utf8"));
assert.deepStrictEqual(catalogo.secciones.map((seccion) => seccion.nombre), ["MikroTik", "Alertas", "Revisión", "Desarrollo"]);
for (const seccion of catalogo.secciones) {
  for (const herramienta of seccion.herramientas) {
    assert.ok(herramienta.nombre && herramienta.resumen && herramienta.href);
    assert.ok(fs.existsSync(path.join(__dirname, "..", herramienta.href, "index.html")));
  }
}
for (const herramienta of catalogo.secciones[0].herramientas) {
  const carpeta = herramienta.href.replace(/^herramientas\//, "").replace(/\/$/, "");
  if (carpeta === "guia" || carpeta === "macro") continue;
  const html = fs.readFileSync(path.join(__dirname, carpeta, "index.html"), "utf8");
  assert.ok(html.includes('href="../guia/"'), carpeta);
}

console.log("ok");

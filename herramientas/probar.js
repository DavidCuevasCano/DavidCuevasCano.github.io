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
assert.ok(pagina.html.includes('class="sello"'));
assert.ok(pagina.html.includes(">01<"));
assert.ok(generarLanding({ nombre: "", fondo: "#000000", tinta: "#ffffff", acento: "#ff0000" }).error);
assert.ok(generarLanding({ nombre: "A", fondo: "rojo", tinta: "#ffffff", acento: "#ff0000" }).error);

console.log("ok");

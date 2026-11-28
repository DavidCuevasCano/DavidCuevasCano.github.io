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

console.log("ok");

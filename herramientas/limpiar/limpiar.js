function atributoSensible(nombre) {
  const limpio = String(nombre || "").toLowerCase();
  return limpio === "psk"
    || limpio.endsWith("password")
    || limpio.endsWith("passphrase")
    || limpio.endsWith("secret")
    || limpio.endsWith("secret-key")
    || limpio.endsWith("private-key")
    || limpio.endsWith("pre-shared-key")
    || limpio.endsWith("authentication-key");
}

function limpiarExport(texto) {
  const crudo = String(texto || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!crudo.trim()) return { error: "Pega un export.", texto: "", aviso: "", quitados: 0 };
  let quitados = 0;
  const limpio = crudo.replace(/([A-Za-z0-9-]+)=("(?:[^"\\]|\\.)*"|[^\s]+)/g, (todo, nombre) => {
    if (!atributoSensible(nombre)) return todo;
    quitados += 1;
    return `${nombre}="QUITADO"`;
  });
  const aviso = quitados
    ? `He quitado ${quitados} campo${quitados === 1 ? "" : "s"}. Míralo antes de enviarlo: una clave con otro nombre seguiría dentro.`
    : "No he visto contraseñas ni claves privadas. Míralo igual: pueden ir con otro nombre.";
  return { error: "", aviso, texto: limpio, quitados };
}

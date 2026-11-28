function esqueletoCopia(datos) {
  const modo = String(datos.modo || "");
  if (modo !== "correo" && modo !== "ftp") return { error: "Elige correo o FTP.", texto: "", aviso: "" };
  const hora = String(datos.hora || "").trim();
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) return { error: "La hora se escribe como 03:00.", texto: "", aviso: "" };
  let envio = "";
  if (modo === "correo") {
    const correo = String(datos.destino || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return { error: "El destino tiene que ser un correo.", texto: "", aviso: "" };
    envio = [
      "/tool e-mail",
      "set server=smtp.ejemplo.test port=587 tls=starttls from=router@ejemplo.test user=router password=\"CAMBIA-ESTA-CLAVE\"",
      "/system script",
      `add name=copia owner=admin policy=ftp,read,write,policy,test source=":local f (\\"copia-\\" . [/system identity get name]); /system backup save name=\\$f; /tool e-mail send to=\\"${correo}\\" subject=\\"copia\\" file=(\\$f . \\".backup\\")"`,
    ];
  } else {
    const host = String(datos.destino || "").trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9.-]{0,80}$/.test(host)) return { error: "El FTP tiene que ser un nombre o una IPv4.", texto: "", aviso: "" };
    envio = [
      "/system script",
      `add name=copia owner=admin policy=ftp,read,write,policy,test source=":local f (\\"copia-\\" . [/system identity get name]); /system backup save name=\\$f; /tool fetch address=${host} src-path=(\\$f . \\".backup\\") user=backup password=\\"CAMBIA-ESTA-CLAVE\\" upload=yes mode=ftp dst-path=(\\$f . \\".backup\\")"`,
    ];
  }
  return {
    error: "",
    aviso: "La clave es un hueco. El backup sale cifrado con la clave de usuario del router si no pones dont-encrypt. Esqueleto de RouterOS v7, para revisar antes de pegarlo.",
    texto: [
      "# RouterOS v7. No está aplicado.",
      ...envio,
      "/system scheduler",
      `add name=copia interval=1d start-time=${hora}:00 on-event=copia`,
    ].join("\n"),
  };
}

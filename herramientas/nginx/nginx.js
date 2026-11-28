function esqueletoNginx(datos) {
  const servidor = String(datos.servidor || "").trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9.-]{0,80}$/.test(servidor)) return { error: "El servidor no sirve.", texto: "", aviso: "" };
  const raiz = String(datos.raiz || "").trim();
  if (!/^\/[A-Za-z0-9_./-]{0,80}$/.test(raiz)) return { error: "La raíz se escribe como /var/www/ejemplo.", texto: "", aviso: "" };
  const puerto = String(datos.puerto || "80").trim();
  if (!/^\d{1,5}$/.test(puerto) || Number(puerto) < 1 || Number(puerto) > 65535) return { error: "El puerto no sirve.", texto: "", aviso: "" };
  return {
    error: "",
    aviso: "Un sitio estático, para revisar. No recarga nginx.",
    texto: [
      "server {",
      `    listen ${puerto};`,
      `    server_name ${servidor};`,
      `    root ${raiz};`,
      "    index index.html;",
      "    location / {",
      "        try_files $uri $uri/ =404;",
      "    }",
      "}",
    ].join("\n"),
  };
}

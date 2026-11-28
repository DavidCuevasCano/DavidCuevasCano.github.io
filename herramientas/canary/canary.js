function tokenCanario(bytes) {
  const alfabeto = "abcdefghijkmnpqrstuvwxyz23456789";
  if (!bytes || typeof bytes.length !== "number" || bytes.length < 16) return "";
  let salida = "";
  for (let i = 0; i < bytes.length && salida.length < 64; i++) {
    const numero = Number(bytes[i]);
    if (!Number.isInteger(numero) || numero < 0 || numero > 255) return "";
    salida += alfabeto[numero % alfabeto.length];
  }
  return salida;
}

function escaparCanario(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function generarCanario(datos) {
  const token = tokenCanario(datos.bytes) || String(datos.token || "").trim();
  if (!/^[a-z0-9]{16,64}$/.test(token)) {
    return { error: "Hace falta un token de 16 a 64 letras o números.", texto: "", aviso: "" };
  }
  let destino;
  try {
    destino = new URL(String(datos.aviso || "").trim());
  } catch (fallo) {
    return { error: "Pon la dirección http o https donde quieres recibir el aviso.", texto: "", aviso: "" };
  }
  if (destino.protocol !== "http:" && destino.protocol !== "https:") {
    return { error: "La dirección del aviso tiene que ser http o https.", texto: "", aviso: "" };
  }
  destino.searchParams.set("id", token);
  const url = destino.href;
  const tipo = String(datos.tipo || "enlace");
  const titulo = String(datos.titulo || "").trim() || "Notas internas";
  const aviso = "El aviso solo sale si tú escuchas en esa dirección. Abrir el enlace, la imagen o el documento hace una petición con el id. No llama a ningún otro sitio.";
  if (tipo === "enlace") return { error: "", aviso, texto: url };
  if (tipo === "pixel") {
    return {
      error: "",
      aviso,
      texto: `<img src="${escaparCanario(url)}" alt="" width="1" height="1">`,
    };
  }
  if (tipo === "fichero") {
    return {
      error: "",
      aviso,
      texto: `# token canario ${token}\n# si este fichero aparece fuera de su sitio, quien lo dejó quiere saberlo\nendpoint=${url}\n`,
    };
  }
  if (tipo === "documento") {
    return {
      error: "",
      aviso,
      texto: `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>${escaparCanario(titulo)}</title>
</head>
<body>
  <h1>${escaparCanario(titulo)}</h1>
  <p>Documento interno.</p>
  <img src="${escaparCanario(url)}" alt="" width="1" height="1">
</body>
</html>
`,
    };
  }
  return { error: "El tipo tiene que ser enlace, pixel, fichero o documento.", texto: "", aviso: "" };
}

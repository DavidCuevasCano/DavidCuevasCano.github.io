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

function vacioCanario(error) {
  return { error, texto: "", aviso: "", peticion: "", servidor: "", parametros: [], pasos: [], archivo: "", descarga: "" };
}

function hojaCanario(url, token, lugar, peticion, pasos) {
  return [
    "Tu trampa",
    url,
    "",
    "Código que tienes que buscar en el log: " + token,
    "Dónde lo dejas: " + lugar,
    "",
    "Qué hacer",
    ...pasos.map((paso, indice) => `${indice + 1}. ${paso.titulo}. ${paso.texto}`),
    "",
    "Así llega la visita a tu servidor",
    peticion,
    "",
  ].join("\n");
}

function etiquetaCanario(texto) {
  const limpia = String(texto || "").replace(/[\r\n]/g, " ").trim();
  return (limpia || "carpeta interna").slice(0, 80);
}

function generarCanario(datos) {
  const token = tokenCanario(datos.bytes) || String(datos.token || "").trim();
  if (!/^[a-z0-9]{16,64}$/.test(token)) {
    return vacioCanario("Hace falta un token de 16 a 64 letras o números.");
  }
  let destino;
  try {
    destino = new URL(String(datos.aviso || "").trim());
  } catch (fallo) {
    return vacioCanario("Pon la dirección http o https donde quieres recibir el aviso.");
  }
  if (destino.protocol !== "http:" && destino.protocol !== "https:") {
    return vacioCanario("La dirección del aviso tiene que ser http o https.");
  }
  const parametro = String(datos.parametro || "id").trim() || "id";
  if (!/^[A-Za-z][A-Za-z0-9_-]{0,20}$/.test(parametro)) {
    return vacioCanario("El nombre del parámetro tiene que empezar por una letra y usar solo letras, números, guion o _.");
  }
  const lugar = etiquetaCanario(datos.etiqueta);
  const tipo = String(datos.tipo || "enlace");
  const titulo = String(datos.titulo || "").trim() || "Notas internas";
  destino.searchParams.set(parametro, token);
  destino.searchParams.set("lugar", lugar);
  const url = destino.href;
  const peticion = [
    `GET ${destino.pathname}${destino.search} HTTP/1.1`,
    `Host: ${destino.host}`,
  ].join("\n");
  const aviso = "El aviso es una línea en el log de tu servidor. Esta página no recibe la visita ni la reenvía.";
  const parametros = [
    { nombre: "aviso", valor: `${destino.origin}${destino.pathname}`, para: "Tu servidor. Tiene que aceptar esa ruta y guardar la visita." },
    { nombre: parametro, valor: token, para: "El id de este señuelo. Búscalo en el log para saber cuál saltó." },
    { nombre: "lugar", valor: lugar, para: "Dónde lo dejaste. Sirve para distinguir varios señuelos en el mismo log." },
    { nombre: "tipo", valor: tipo, para: "Qué tiene que ocurrir para que salga la petición." },
  ];
  const prueba = `Ábrelo tú una vez, con el log a la vista. Tiene que aparecer el id ${token}. Si no aparece, esa dirección no está escuchando o estás mirando otro log.`;
  const lectura = "Cuando salte de verdad, quédate con la hora y con la IP que tu servidor ya anota en esa línea. lugar dice qué copia fue.";

  let pieza = null;
  if (tipo === "enlace") {
    pieza = {
      error: "",
      aviso,
      texto: url,
      peticion,
      servidor: "Responde 204 o una página en blanco. Con el access log basta. No hace falta guardar nada más.",
      parametros,
      archivo: "instrucciones.txt",
      pasos: [
        { titulo: "Mira el registro", texto: `En ${destino.origin}${destino.pathname} tu servidor tiene que anotar cada visita. Busca ${token}.` },
        { titulo: "Prueba el aviso", texto: prueba },
        { titulo: "Coloca el enlace", texto: "Déjalo solo donde no debería entrar nadie: un documento interno, una carpeta compartida o un correo de señuelo. No lo publiques." },
        { titulo: "Lee el salto", texto: lectura },
      ],
    };
  }
  if (tipo === "pixel") {
    pieza = {
      error: "",
      aviso,
      texto: `<img src="${escaparCanario(url)}" alt="" width="1" height="1">`,
      peticion,
      servidor: "Responde 204 o un gif de un píxel. Si respondes con un error, quien abra la página verá una imagen rota.",
      parametros,
      archivo: "prueba-pixel.html",
      pasos: [
        { titulo: "Prepara la respuesta", texto: "La petición sale sola cuando un navegador pinta la imagen. No hace falta un clic. Tu servidor debe contestar sin cuerpo visible." },
        { titulo: "Prueba el aviso", texto: `Pega la etiqueta en un HTML local, ábrelo y busca ${token} en el log.` },
        { titulo: "Coloca la imagen", texto: `Mete la etiqueta en una página o un HTML que controles, el que corresponde a «${lugar}».` },
        { titulo: "Lee el salto", texto: lectura },
      ],
    };
  }
  if (tipo === "fichero") {
    pieza = {
      error: "",
      aviso,
      texto: [
        `# token canario ${token}`,
        `# lugar: ${lugar}`,
        "# este fichero no llama a nadie al abrirlo en un editor",
        "# el aviso sale cuando alguien abre la dirección de abajo",
        `endpoint=${url}`,
        "",
      ].join("\n"),
      peticion,
      servidor: "El fichero quieto no avisa. El aviso es la visita a endpoint. Ese GET se trata igual que el del enlace: 204 y el access log.",
      parametros,
      archivo: "canary.txt",
      pasos: [
        { titulo: "Entiende el disparo", texto: "Abrir el txt en un editor no hace la petición. Salta cuando alguien copia la dirección endpoint y la abre." },
        { titulo: "Prueba el aviso", texto: prueba },
        { titulo: "Deja el fichero", texto: `Guárdalo como canary.txt en «${lugar}», con un nombre que parezca una nota de acceso y no un cartel.` },
        { titulo: "Lee el salto", texto: lectura },
      ],
    };
  }
  if (tipo === "documento") {
    pieza = {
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
  <p>Documento interno. ${escaparCanario(lugar)}.</p>
  <img src="${escaparCanario(url)}" alt="" width="1" height="1">
</body>
</html>
`,
      peticion,
      servidor: "Al abrir el HTML, el navegador pide la imagen. Responde 204 o un gif de un píxel para que no se vea nada roto.",
      parametros,
      archivo: "notas-internas.html",
      pasos: [
        { titulo: "Prepara la imagen", texto: "El documento pide solo esa URL, en cuanto alguien lo abre en un navegador. El título no viaja en la petición: viajan el id y lugar." },
        { titulo: "Prueba el aviso", texto: `Descarga el HTML, ábrelo y confirma ${token} en el log antes de moverlo a su sitio.` },
        { titulo: "Coloca el documento", texto: `Déjalo en «${lugar}» con el título «${titulo}». Quien lo abra con un navegador dispara el aviso.` },
        { titulo: "Lee el salto", texto: lectura },
      ],
    };
  }
  if (!pieza) return vacioCanario("El tipo tiene que ser enlace, pixel, fichero o documento.");
  return cerrarCanario(pieza, token, lugar);
}

function cerrarCanario(pieza, token, lugar) {
  if (pieza.error) return pieza;
  if (pieza.archivo === "prueba-pixel.html") {
    pieza.descarga = `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Prueba</title></head>
<body>
  <p>Si al abrir esto tu log muestra el código, la trampa funciona.</p>
  ${pieza.texto}
</body>
</html>
`;
  } else if (pieza.archivo === "instrucciones.txt") {
    pieza.descarga = hojaCanario(pieza.texto, token, lugar, pieza.peticion, pieza.pasos);
  } else {
    pieza.descarga = pieza.texto;
  }
  return pieza;
}

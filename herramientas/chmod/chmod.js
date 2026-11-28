const LETRAS_CHMOD = ["---", "--x", "-w-", "-wx", "r--", "r-x", "rw-", "rwx"];

function explicarChmod(texto) {
  const limpio = String(texto || "").trim();
  if (/^[0-7]{3,4}$/.test(limpio)) {
    const especial = limpio.length === 4 ? Number(limpio[0]) : 0;
    const restos = limpio.slice(-3).split("").map(Number);
    const grupos = restos.map((numero) => LETRAS_CHMOD[numero]);
    if (especial & 4) grupos[0] = `${grupos[0].slice(0, 2)}${restos[0] & 1 ? "s" : "S"}`;
    if (especial & 2) grupos[1] = `${grupos[1].slice(0, 2)}${restos[1] & 1 ? "s" : "S"}`;
    if (especial & 1) grupos[2] = `${grupos[2].slice(0, 2)}${restos[2] & 1 ? "t" : "T"}`;
    const simbolico = grupos.join("");
    return { error: "", aviso: "De octal a letras.", texto: simbolico, octal: limpio, simbolico };
  }
  const letras = limpio.match(/^([r-][w-][xsS-])([r-][w-][xsS-])([r-][w-][xtT-])$/);
  if (!letras) return { error: "Escribe 750 o rwxr-x---.", texto: "", aviso: "" };
  function trio(grupo) {
    let numero = 0;
    if (grupo[0] === "r") numero += 4;
    if (grupo[1] === "w") numero += 2;
    if (grupo[2] === "x" || grupo[2] === "s" || grupo[2] === "t") numero += 1;
    return numero;
  }
  let extra = 0;
  if (letras[1][2] === "s" || letras[1][2] === "S") extra += 4;
  if (letras[2][2] === "s" || letras[2][2] === "S") extra += 2;
  if (letras[3][2] === "t" || letras[3][2] === "T") extra += 1;
  const octal = `${extra ? String(extra) : ""}${trio(letras[1])}${trio(letras[2])}${trio(letras[3])}`;
  return { error: "", aviso: "De letras a octal.", texto: octal, octal, simbolico: limpio };
}

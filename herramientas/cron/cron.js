const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

function campoCron(texto, minimo, maximo) {
  if (texto === "*") return { tipo: "todo" };
  const cada = texto.match(/^\*\/(\d+)$/);
  if (cada) {
    const n = Number(cada[1]);
    if (n < 1 || n > maximo) return null;
    return { tipo: "cada", n };
  }
  const rango = texto.match(/^(\d+)-(\d+)$/);
  if (rango) {
    const a = Number(rango[1]);
    const b = Number(rango[2]);
    if (a < minimo || b > maximo || a > b) return null;
    return { tipo: "rango", a, b };
  }
  const lista = texto.split(",");
  if (lista.every((parte) => /^\d+$/.test(parte))) {
    const numeros = lista.map(Number);
    if (numeros.some((n) => n < minimo || n > maximo)) return null;
    return { tipo: "lista", numeros };
  }
  return null;
}

function explicarCron(expresion) {
  const partes = String(expresion || "").trim().split(/\s+/);
  if (partes.length !== 5) return { error: "Son 5 campos: minuto hora día mes día-de-la-semana.", texto: "", aviso: "" };
  const minuto = campoCron(partes[0], 0, 59);
  const hora = campoCron(partes[1], 0, 23);
  const dia = campoCron(partes[2], 1, 31);
  const mes = campoCron(partes[3], 1, 12);
  const semana = campoCron(partes[4], 0, 7);
  if (!minuto || !hora || !dia || !mes || !semana) return { error: "Hay un campo que no se lee.", texto: "", aviso: "" };
  const dos = (n) => String(n).padStart(2, "0");
  let cuando = "";
  if (minuto.tipo === "todo" && hora.tipo === "todo") cuando = "Cada minuto";
  else if (minuto.tipo === "cada" && hora.tipo === "todo") cuando = `Cada ${minuto.n} minutos`;
  else if (hora.tipo === "todo" && minuto.tipo === "lista" && minuto.numeros.length === 1) cuando = `Cada hora, en el minuto ${minuto.numeros[0]}`;
  else if (minuto.tipo === "lista" && hora.tipo === "todo") cuando = "En unos minutos de cada hora";
  else if (hora.tipo === "rango" && minuto.tipo === "cada") cuando = `Cada ${minuto.n} minutos, de ${hora.a}:00 a ${hora.b}:59`;
  else if ((hora.tipo === "lista" || hora.tipo === "rango") && minuto.tipo !== "lista") {
    const h = hora.tipo === "lista" ? hora.numeros[0] : hora.a;
    const m = minuto.tipo === "todo" ? 0 : minuto.tipo === "cada" ? 0 : minuto.a !== undefined ? minuto.a : minuto.numeros ? minuto.numeros[0] : 0;
    cuando = hora.tipo === "rango" ? `De ${hora.a}:${dos(m)} a ${hora.b}:${dos(m)}` : `A las ${dos(h)}:${dos(m)}`;
  } else if (minuto.tipo === "lista" && minuto.numeros.length === 1 && (hora.tipo === "lista" && hora.numeros.length === 1)) {
    cuando = `A las ${dos(hora.numeros[0])}:${dos(minuto.numeros[0])}`;
  } else if (minuto.numeros && hora.numeros && minuto.numeros.length === 1 && hora.numeros.length === 1) {
    cuando = `A las ${dos(hora.numeros[0])}:${dos(minuto.numeros[0])}`;
  } else cuando = "En el minuto y la hora indicados";
  let dias = "todos los días";
  if (semana.tipo === "rango") dias = `de ${DIAS[semana.a]} a ${DIAS[semana.b]}`;
  else if (semana.tipo === "lista" && semana.numeros.length === 1) dias = `los ${DIAS[semana.numeros[0]]}`;
  else if (semana.tipo !== "todo") dias = "unos días de la semana";
  let delMes = "";
  if (dia.tipo === "lista" && dia.numeros.length === 1) delMes = `, el día ${dia.numeros[0]} del mes`;
  else if (dia.tipo !== "todo") delMes = ", unos días del mes";
  if (mes.tipo !== "todo") delMes += ", en unos meses";
  return { error: "", aviso: "", texto: `${cuando}, ${dias}${delMes}.` };
}

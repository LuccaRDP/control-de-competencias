// Convierte lo que dictás en un número de dorsal.
// Ejemplos: "32" -> 32, "00 32" -> 32, "treinta y dos" -> 32,
//           "ciento cinco" -> 105, "cero cero treinta y dos" -> 32

const UNIDADES = {
  cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
  diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17,
  dieciocho: 18, diecinueve: 19, veinte: 20, veintiun: 21, veintiuno: 21, veintidos: 22, veintitres: 23,
  veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29,
};
const DECENAS = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
const CENTENAS = {
  cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500,
  seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900,
};

export function textoANumero(texto) {
  // minúsculas y sin acentos ("dieciséis" -> "dieciseis")
  const limpio = texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  // 1) Si el navegador ya lo escribió con números
  const digitos = limpio.match(/\d+/g);
  if (digitos) return parseInt(digitos.join(''), 10);

  // 2) Si lo escribió en palabras, sumamos cada parte
  let total = 0;
  let actual = 0;
  let encontro = false;
  for (const palabra of limpio.split(/\s+/)) {
    if (palabra in UNIDADES) { actual += UNIDADES[palabra]; encontro = true; }
    else if (palabra in DECENAS) { actual += DECENAS[palabra]; encontro = true; }
    else if (palabra in CENTENAS) { actual += CENTENAS[palabra]; encontro = true; }
    else if (palabra === 'mil') { total += (actual || 1) * 1000; actual = 0; encontro = true; }
  }
  return encontro ? total + actual : null;
}

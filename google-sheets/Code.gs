/**
 * Registro de asistencia de la invitación de XV años.
 *
 * Este archivo no hace falta subirlo a GitHub: se pega en la hoja de Google,
 * en Extensiones > Apps Script. Los pasos completos están en LEEME.md.
 *
 * 1. Ejecuta "configurar" una vez para crear las pestañas y dar permisos.
 * 2. Implementa como aplicación web: ejecutar como "Yo", acceso "Cualquier usuario".
 * 3. Copia la URL que termina en /exec y pégala en "urlHoja" de script.js.
 */

const HOJA = 'Confirmaciones';
const RESUMEN = 'Resumen';
const COLUMNAS = ['Fecha', 'Nombre', 'Asiste', 'Adultos', 'Menores', 'Total', 'Teléfono', 'Nota', 'ID'];
const COL_NOMBRE = 2;
const COL_ID = 9;
const MAX_PERSONAS = 10; // usa el mismo número que "maxPersonas" en script.js

/** Crea las pestañas. Se puede ejecutar otra vez sin perder respuestas. */
function configurar() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();

  const hoja = libro.getSheetByName(HOJA) || libro.insertSheet(HOJA);
  hoja.getRange(1, 1, 1, COLUMNAS.length).setValues([COLUMNAS])
    .setFontWeight('bold').setBackground('#64202f').setFontColor('#fff8f5');
  hoja.setFrozenRows(1);
  hoja.getRange('A2:A').setNumberFormat('dd/mm/yyyy hh:mm');
  hoja.setColumnWidth(1, 130).setColumnWidth(2, 240).setColumnWidth(7, 130).setColumnWidth(8, 260);
  hoja.hideColumns(COL_ID);

  const resumen = libro.getSheetByName(RESUMEN) || libro.insertSheet(RESUMEN, 0);
  resumen.getRange('A1:B6').setValues([
    ['Personas confirmadas', "=SUM(Confirmaciones!F2:F)"],
    ['Adultos', "=SUM(Confirmaciones!D2:D)"],
    ['Menores', "=SUM(Confirmaciones!E2:E)"],
    ['Respuestas que sí asisten', '=COUNTIF(Confirmaciones!C2:C,"Sí")'],
    ['Respuestas que no asisten', '=COUNTIF(Confirmaciones!C2:C,"No")'],
    ['Nombres repetidos por revisar', '=COUNTIF(Confirmaciones!H2:H,"Nombre repetido*")'],
  ]);
  resumen.getRange('A1:B1').setFontSize(16).setFontWeight('bold').setBackground('#f9e8e3');
  resumen.setColumnWidth(1, 320).setColumnWidth(2, 100);
}

/** Recibe cada respuesta de la invitación. */
function doPost(e) {
  const candado = LockService.getScriptLock();
  try {
    candado.waitLock(20000); // si llegan varias respuestas a la vez, se guardan una por una
    const datos = validar(JSON.parse(e.postData.contents));
    if (datos) guardar(datos); // null = campo trampa lleno, es un bot
    return responder({ ok: true });
  } catch (error) {
    console.error(error);
    return responder({ ok: false, error: String(error.message || error) });
  } finally {
    candado.releaseLock();
  }
}

/** Abre la URL /exec en el navegador para comprobar que la conexión funciona. */
function doGet() {
  const lista = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA) !== null;
  return responder({ ok: lista, mensaje: lista ? 'Conexión lista' : 'Falta ejecutar la función configurar' });
}

function validar(datos) {
  if (datos.sitio) return null;
  const nombre = textoSeguro(datos.nombre, 80);
  if (nombre.length < 2) throw new Error('Falta el nombre');
  const id = String(datos.id || '').replace(/[^\w-]/g, '').slice(0, 60);
  if (!id) throw new Error('Falta el identificador');

  const asiste = datos.asiste === 'si';
  const adultos = asiste ? entero(datos.adultos) : 0;
  const menores = asiste ? entero(datos.menores) : 0;
  const total = adultos + menores;
  if (asiste && (total < 1 || total > MAX_PERSONAS)) throw new Error('Número de personas no válido');

  // El apóstrofo inicial hace que Sheets guarde el teléfono como texto
  const telefono = String(datos.telefono || '').replace(/[^\d+ ]/g, '').trim().slice(0, 20);
  return { id: id, nombre: nombre, asiste: asiste, adultos: adultos, menores: menores, total: total, telefono: telefono ? "'" + telefono : '' };
}

function guardar(d) {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA);
  if (!hoja) throw new Error('Falta ejecutar la función configurar');

  const ultima = hoja.getLastRow();
  const filas = ultima > 1 ? hoja.getRange(2, 1, ultima - 1, COLUMNAS.length).getValues() : [];
  const posicion = filas.findIndex(function (f) { return f[COL_ID - 1] === d.id; });
  const repetido = filas.some(function (f, i) { return i !== posicion && normalizar(f[COL_NOMBRE - 1]) === normalizar(d.nombre); });

  const notas = [];
  if (repetido) notas.push('Nombre repetido: revisar');
  if (posicion >= 0) notas.push('Respuesta corregida');

  const fila = [new Date(), d.nombre, d.asiste ? 'Sí' : 'No', d.adultos, d.menores, d.total, d.telefono, notas.join('. '), d.id];
  hoja.getRange(posicion >= 0 ? posicion + 2 : ultima + 1, 1, 1, fila.length).setValues([fila]);
  SpreadsheetApp.flush();
}

/** Quita los símbolos iniciales que Sheets interpretaría como fórmula. */
function textoSeguro(valor, maximo) {
  return String(valor || '').replace(/\s+/g, ' ').trim().replace(/^[=+\-@'\s]+/, '').slice(0, maximo);
}

function entero(valor) {
  const n = Number(valor);
  if (!Number.isInteger(n) || n < 0) throw new Error('Número de personas no válido');
  return n;
}

function normalizar(texto) {
  return String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

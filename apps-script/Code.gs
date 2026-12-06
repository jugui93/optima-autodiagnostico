/**
 * HidroBombeo - Autodiagnostico: recibe los leads y los guarda en esta hoja de Google Sheets.
 * Se despliega como "Aplicacion web" (ver README, seccion Google Sheets).
 * La hoja debe quedar PRIVADA. Este script solo escribe filas y nunca devuelve datos de la hoja.
 */
var SPREADSHEET_ID = ""; // OPCIONAL. Dejelo vacio si abrio el script desde la hoja (Extensiones > Apps Script). Si creo el script suelto en script.google.com, pegue aqui el ID de la hoja (lo que va entre /d/ y /edit en su URL).
var HOJA = "Leads"; // nombre de la pestana (se crea sola si no existe). Los leads NO van a "Hoja 1": busque la pestana "Leads" abajo.
var COLUMNAS = [
  "recibido", "id", "consentimiento_aceptado", "consentimiento_fecha", "consentimiento_version",
  "nombre", "whatsapp", "correo", "copropiedad", "sector",
  "apartamentos", "bombas", "potencia", "variador", "energia_cop", "agua_cop", "riego", "reparaciones",
  "quejas", "fallas", "cortes", "reserva", "respaldo", "prioridad", "prioridad_otro",
  "nivel_riesgo", "ahorro_min_mes", "ahorro_max_mes", "precision", "no_se"
];
var MAX = 300; // largo maximo de cada campo

function limpiar(v) {
  if (v === null || v === undefined) return "";
  var t = String(v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, MAX);
  // evita que la hoja interprete el texto como formula
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function abrirHoja() {
  var ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("script_sin_hoja");
  return ss;
}

function doGet() {
  // Para probar la URL en el navegador. No devuelve datos de la hoja.
  var vinculada = false;
  try { vinculada = !!abrirHoja(); } catch (e) {}
  return responder({ ok: true, servicio: "autodiagnostico-leads", hoja_vinculada: vinculada });
}

// Ejecute esta funcion UNA VEZ desde el editor (menu superior: seleccione probarEscritura > Ejecutar).
// Pide los permisos y agrega una fila de prueba en la pestana "Leads". Si falla aqui, el error sale en "Registro de ejecución".
function probarEscritura() {
  var r = doPost({ postData: { contents: JSON.stringify({ id: "PRUEBA-" + new Date().getTime(), consentimiento_aceptado: true, nombre: "Prueba editor", whatsapp: "3000000000", correo: "prueba@ejemplo.com" }) } });
  Logger.log(r.getContent());
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    if (!e || !e.postData || !e.postData.contents) return responder({ ok: false, error: "sin_datos" });
    var d = JSON.parse(e.postData.contents);
    if (!d || d.consentimiento_aceptado !== true || !d.id || !d.nombre || !d.whatsapp) {
      return responder({ ok: false, error: "datos incompletos" });
    }
    var ss = abrirHoja();
    var hoja = ss.getSheetByName(HOJA) || ss.insertSheet(HOJA);
    if (hoja.getLastRow() === 0) {
      hoja.appendRow(COLUMNAS);
      hoja.setFrozenRows(1);
    }
    // evita duplicados si la pagina reintenta: mismo id = ya guardado
    var colId = COLUMNAS.indexOf("id") + 1;
    var n = hoja.getLastRow() - 1;
    if (n > 0) {
      var ids = hoja.getRange(2, colId, n, 1).getValues();
      for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(d.id)) return responder({ ok: true, duplicado: true });
    }
    var fila = COLUMNAS.map(function (c) { return c === "recibido" ? new Date() : limpiar(d[c]); });
    hoja.appendRow(fila);
    return responder({ ok: true });
  } catch (err) {
    console.error(err && err.message ? err.message : err); // visible en Ejecuciones del proyecto Apps Script
    return responder({ ok: false, error: String(err && err.message ? err.message : "error").slice(0, 60) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

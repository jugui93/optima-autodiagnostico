# Autodiagnóstico gratuito de bombeo y agua (HidroBombeo Ingeniería)

App web estática, versión pública corta de O.P.T.I.M.A. Hídrico. Sin login, sin backend, sin claves de IA, sin proceso de build.
12 preguntas en 4 pantallas, resultado en pantalla, formulario de datos con consentimiento (Ley 1581) y PDF de 1 página.

## Cambios v4 (4-dic-2026)
- Bombas por rangos: 1 a 2, 3 a 4, 5 o más, No sé. Nueva pregunta de potencia aproximada por bomba: menos de 5 HP, 5 a 15 HP, más de 15 HP, No sé. Variador: Sí, No, No sé. Las horas de operación no se preguntan (se miden en la visita).
- "No sé" usa un valor promedio en el cálculo y baja el índice de precisión. El número de bombas y la potencia ya NO cambian el % de ahorro (se quitaron los porcentajes inventados): solo cuentan para el riesgo y la precisión.
- Energía (pregunta 5) ahora es opcional y habla de la factura de zonas comunes que paga la administración. Agua (pregunta 6) pide la factura de zonas comunes (contador propio de la copropiedad) y se suma una pregunta Sí/No/No sé sobre riego o lavado con agua del acueducto para estimar aprovechamiento de agua lluvia (`AHORRO_AGUA_LLUVIA`, 3% a 10% si Sí, 0 a 5% si No sé; supuesto A VALIDAR). Son 14 preguntas.
- El hallazgo "Una sola bomba" pasó a "Pocas bombas: poco respaldo" (rango 1 a 2).
- Opción `SOLO_TEASER_EN_PANTALLA` en `CONFIG` (apagada por defecto). Encendida (true), la pantalla muestra solo nivel de riesgo y ahorro; hallazgos y cálculo quedan para el PDF. El PDF actual sigue siendo de 1 página: el informe ampliado no está construido.

- Pregunta 12 tiene opción "Otro" con texto libre opcional (máx. 200 caracteres). No cambia el cálculo. Se guarda en el lead como `respuestas.prioridadOtro` (texto sin sanear: al mostrarlo en una hoja o correo, tratarlo como texto, no como HTML ni fórmula).

- **Flujo v4 (aprobado por Juan 4-dic):** preguntas, luego formulario de contacto (nombre, WhatsApp, correo, nombre de la instalación, consentimiento Ley 1581 con fecha y hora), se guarda el lead y SOLO ENTONCES se muestra el resultado (riesgo, ahorro, precisión, cómo se calculó, 3 hallazgos) con la descarga del PDF. Antes del formulario solo aparece "Su estimado preliminar está listo", sin cifras. La bandera `SOLO_TEASER_EN_PANTALLA` se eliminó por redundante. El cálculo se hace en el navegador al terminar las preguntas, pero no se pinta hasta guardar el lead. Si el guardado falla, no se muestra el resultado.

## Sectores (v2)
La primera pantalla pregunta el tipo de instalación: copropiedades, hoteles, centros comerciales, industria o agro. El tercer hallazgo es siempre el propio del sector (excepto copropiedades). Cada sector cambia el texto de las preguntas, los rangos de reparaciones, los hallazgos y el PDF. Los supuestos por sector están en `SECTORES` dentro de `js/config.js`. Los marcados "A VALIDAR" (parte de la factura que es bombeo, factura estimada por unidad, rangos de reparaciones) no vienen de datos medidos. Copropiedades conserva los valores de v1. Para industria y agro no se estima la factura de energía si el usuario no la sabe.

## Versión de un solo archivo
Esta entrega viene como un solo `index.html` (estilos y código incluidos) más `privacidad.html` y `terminos.html`, porque Gmail bloquea los archivos `.js` aunque vayan dentro de un zip. Se puede probar haciendo doble clic en `index.html`. Todo lo configurable está en el bloque `config.js` al inicio del `<script>` dentro de `index.html` (busque `SECTORES`, `AHORRO_ENERGIA_BASE`, `CONFIG`). El guardado de leads está en el bloque `leads.js` (función `saveLead`).

## Correr en local
Los módulos ES no funcionan abriendo `index.html` con doble clic. Sirva la carpeta:
```
python -m http.server 8000
```
y abra http://localhost:8000 (en Windows, si `python` no existe, pruebe `py -m http.server 8000`).

## Estructura (versión modular, referencia)
La lógica está organizada en estos módulos; en la versión de un solo archivo aparecen en este orden dentro del script.
- `index.html`, `css/styles.css`
- `js/config.js`: **todo lo configurable**: WhatsApp, textos, porcentajes de ahorro, puntos de riesgo, precisión.
- `js/questions.js`: las 12 preguntas.
- `js/calc.js`: cálculo determinista (riesgo, ahorro en COP, 3 hallazgos, precisión).
- `js/leads.js`: **único lugar donde se guardan los leads** (hoy localStorage, placeholder).
- `js/pdf.js`: genera el PDF sin librerías.
- `privacidad.html`, `terminos.html`: **placeholders**, deben ser revisados por un abogado.

## Supuestos y fuentes (todo es "estimado preliminar", v4)
Ahorro de energía de bombeo = factura de energía de zonas comunes x parte que es bombeo x % de ahorro.
1. **Desgaste / sobredimensionamiento** (bomba sin variador): 10% a 25% de la energía de la bomba. Fuente: US DOE, Pumping Systems Tip Sheet #4: la eficiencia de una bomba puede degradarse "hasta" 10% a 25% antes de reemplazarla (estudio DOE en plantas industriales). https://www.energy.gov/sites/prod/files/2014/05/f16/test_pumping_system__pumping_systemts4.pdf  Límite: es industrial y habla de pérdida máxima, no de un promedio; en un edificio residencial puede ser menor.
2. **Variador de frecuencia** (sin variador hoy): 25% a 45% de la energía de la bomba. Fuentes: CEMEP (2023), promedio ~49%, rango 28% a 64% en sistemas de presión de edificios https://cemep.eu/wp-content/uploads/2025/12/Energy-saving-study_final_report.pdf ; US DOE, Variable Speed Pumping: 30% a 50% en muchas instalaciones https://www1.eere.energy.gov/manufacturing/tech%5Fassistance/pdfs/variable%5Fspeed%5Fpumping.pdf ; Nova Grid, hidroneumático vs variador 30% a 45% https://novagrid.co/blog/sistema-presion-constante-variador-vs-sin-variador/ . Se eligió 25% a 45% (bajo el promedio de CEMEP) para no prometer de más. Los casos Grundfos (-73% a -92%, bombas muy sobredimensionadas) no se usan.
3. **Solape:** desgaste y variador no se suman completos. Se combinan como 1 - (1 - desgaste) x (1 - variador) y el total tiene tope de 50% (`AHORRO_ENERGIA_TOPE`). Con variador ya instalado no se estima ahorro de energía.
4. **"No sé" en variador:** se usa la mitad de los valores de "No" (promedio, supuesto A VALIDAR) y baja la precisión.
5. **Consumo de bombeo de abajo hacia arriba (v4, reemplaza el % fijo de la factura):** kWh/mes = HP (punto medio del rango) x 0,746 kW/HP / eficiencia del motor (0,85 a 0,90) x bombas funcionando a la vez x horas equivalentes por día x 30. Costo = kWh x `TARIFA_KWH`. Si hay factura de zonas comunes, el costo de bombeo se limita al 50% de la factura (`PARTE_MAX_FACTURA`, aprobado por Juan, A VALIDAR) y se muestra qué % de la factura representa. Las constantes están juntas en `index.html` (busque `CONSUMO DE BOMBEO`).
   - Si el usuario marca "No sé" en número de bombas o en potencia, la energía de bombeo no se estima: se muestra "se define en la visita" y no se suma al total.
   - Punto medio de HP: menos de 5 HP = 3, 5 a 15 HP = 10, más de 15 HP = 20; "No sé" = rango 3 a 20. Supuesto A VALIDAR.
   - Bombas funcionando a la vez: 1 a 2 bombas = 1, 3 a 4 = 1 a 2, 5 o más = 2 a 3, "No sé" = 1 a 3. SUPUESTO MÍO, A VALIDAR en la visita (en equipos de presión suele haber bombas de reserva).
   - Horas equivalentes por día: copropiedades hasta 30 apartamentos 3 a 4 h, 31 a 100 apartamentos 4 a 6 h, más de 100 apartamentos 5 a 7 h; otros sectores 3 a 6 h. SUPUESTO MÍO, A VALIDAR con medición en la visita.
   - Eficiencia del motor 0,85 a 0,90: supuesto de ingeniería, A VALIDAR.
   - **Tarifa (`TARIFA_KWH`, un solo valor): $1.063/kWh, A VALIDAR, dato de noviembre de 2026.** Es la tarifa de EPM (Medellín/Antioquia) para zonas comunes sin contribución, nivel de tensión 1 (igual al costo unitario del estrato 4: $1.062,80 en noviembre, +7,21% frente a octubre). Fuente oficial de octubre 2026 ($991,29 áreas comunes; $1.189,54 industrial y comercial): https://www.epm.com.co/content/dam/epm/clientes-y-usuarios/energia/tarifas-energia/Tarifas%202026/10.PublicacionTarifasOctubre162026_ANT_OM.pdf . El valor de noviembre sale de un medio de prensa, no del PDF de EPM: https://mascolombia.com/epm-tarifa-energia-noviembre/ . La tarifa cambia cada mes y es otra fuera de EPM; hoteles, centros comerciales e industria pagan la tarifa comercial/industrial, más alta (~20%).
   - Ya no se usa la parte fija de la factura que era bombeo (`PARTE_BOMBEO`, `parteBombeo`). La energía estimada por unidad tampoco: la factura ahora es opcional y solo sirve para comparar y limitar.
6. **Agua lluvia** (`AHORRO_AGUA_LLUVIA`, 3% a 10% de la factura de agua de zonas comunes si riegan o lavan con agua del acueducto, 0 a 5% si No sé): SUPUESTO A VALIDAR, sin fuente.
7. **Reparaciones evitables, % de agua por presión/fugas, rangos de reparaciones por sector:** supuestos A VALIDAR con datos propios.
No hay estudios colombianos: las fuentes son internacionales (EE. UU. y Europa), algunas de fabricantes.

## Pendientes antes de publicar
1. **Guardar leads de verdad.** Listo el código para Google Sheets (`apps-script/Code.gs` y `SHEETS_WEBAPP_URL`); falta que Juan cree la hoja, despliegue el script y pegue la URL. Sin eso los leads quedan solo en el navegador. Ver sección "Guardar los leads en Google Sheets".
2. **Validar los supuestos de ahorro** y los puntos de riesgo en `js/config.js` (el ahorro se calcula con fórmulas a partir de las respuestas, pero los porcentajes base son supuestos, no datos medidos).
3. Textos legales reales (privacidad y términos) y datos del responsable del tratamiento.
4. Logo: ya incluido (4-dic-2026). Va incrustado como JPEG en `index.html` (etiqueta `<img id="logo">`, ~18 KB) y el PDF lo toma de ahí. Se recortó de la imagen enviada sin la marca de la esquina; el encabezado usa el mismo azul del fondo del logo (#223e82). Para cambiarlo, reemplace el `src` de esa imagen (data URI base64) y ajuste `LOGO_PDF` (proporción) en el bloque `pdf.js`.
5. Notificación por correo al recibir un lead (no incluida).

## Conectar Supabase (recomendado)
1. Cree un proyecto en supabase.com y una tabla `leads` con columnas: `id text`, `nombre text`, `whatsapp text`, `correo text`, `copropiedad text`, `consentimiento jsonb`, `respuestas jsonb`, `resultado jsonb`, `created_at timestamptz default now()`.
2. Active Row Level Security y cree una política que permita solo `INSERT` al rol `anon` (nadie puede leer desde el navegador).
3. En `js/leads.js`, dentro de `saveLead`, reemplace la parte localStorage por:
```js
await fetch("https://TU-PROYECTO.supabase.co/rest/v1/leads", {
  method: "POST",
  headers: { apikey: "TU_CLAVE_ANON", Authorization: "Bearer TU_CLAVE_ANON", "Content-Type": "application/json", Prefer: "return=minimal" },
  body: JSON.stringify(lead),
});
```
La clave `anon` es pública por diseño; lo que la protege es la política de solo INSERT. Nunca ponga la clave `service_role` en este código.

## Guardar los leads en Google Sheets (paso a paso, Windows)
Sin servidor: una hoja de Google recibe cada lead mediante un script de Google (Apps Script). El código está en `apps-script/Code.gs`.
1. Entre a https://sheets.google.com con la cuenta de Google de HidroBombeo y cree una hoja en blanco. Póngale de nombre "Leads HidroBombeo". Déjela PRIVADA (no la comparta con nadie ni con "cualquier persona con el enlace").
2. En esa hoja: menú Extensiones > Apps Script. Se abre un editor con un archivo `Código.gs` con una función vacía.
3. Borre todo lo que hay, abra `apps-script/Code.gs` de este paquete con el Bloc de notas, copie todo y péguelo. Guarde (icono del disquete o Ctrl+S). La pestaña "Leads" y los encabezados de columnas se crean solos con el primer lead: los leads NO van a "Hoja 1", busque la pestaña "Leads" abajo.
3b. Autorice y pruebe desde el editor: en la barra superior elija la función `probarEscritura` y pulse "Ejecutar". Acepte los permisos (Configuración avanzada > Ir a (proyecto) > Permitir). Debe aparecer una fila "Prueba editor" en la pestaña "Leads". Si no aparece, el error sale en "Registro de ejecución" abajo. Si el script se creó suelto en script.google.com (no desde la hoja), escriba en `SPREADSHEET_ID` el ID de la hoja (lo que va entre /d/ y /edit en su URL).
4. Botón azul "Implementar" > "Nueva implementación". Al lado de "Seleccionar tipo" (engranaje) elija "Aplicación web".
5. Descripción: "Leads v1". "Ejecutar como": Yo (su correo). "Quién tiene acceso": Cualquier persona. (Es necesario para que la página pueda enviar datos. Cualquiera que conozca la URL puede enviar un lead, pero nadie puede leer la hoja con ella.)
6. Clic en "Implementar". Google pide "Autorizar acceso": elija su cuenta. Si aparece "Google no ha verificado esta aplicación", clic en "Configuración avanzada" > "Ir a (nombre del proyecto) (no seguro)" > "Permitir". Es su propio script.
7. Copie la "URL de la aplicación web" (termina en `/exec`).
8. Abra `index.html` con el Bloc de notas, busque `SHEETS_WEBAPP_URL: ""` al inicio, pegue la URL entre las comillas y guarde. Ejemplo: `SHEETS_WEBAPP_URL: "https://script.google.com/macros/s/XXXX/exec",`
9. Prueba: abra la URL en el navegador; debe mostrar `{"ok":true,"servicio":"autodiagnostico-leads"}`. Luego abra `index.html`, llene el autodiagnóstico con un lead falso (nombre "Prueba", su propio WhatsApp) y verifique que aparece una fila en la pestaña "Leads". Borre la fila de prueba.
10. Si cambia `Code.gs`: Implementar > "Administrar implementaciones" > lápiz > Versión: "Nueva versión" > Implementar. La URL no cambia. Si crea una "Nueva implementación" la URL sí cambia y hay que actualizar `index.html`.
11. Después suba `index.html` de nuevo a GitHub.
Si no guarda, revise en este orden:
a. ¿Está mirando la pestaña "Leads" (no "Hoja 1")?
b. Abra la URL /exec en el navegador: debe decir `"ok":true` y `"hoja_vinculada":true`. Si dice `false`, el script no está ligado a la hoja: ábralo desde Extensiones > Apps Script de la hoja, o ponga `SPREADSHEET_ID`.
c. La URL debe terminar en `/exec` (no `/dev`) y haber sido copiada de "Implementar", no de la barra del navegador del editor.
d. En la implementación: "Ejecutar como: Yo" y "Quién tiene acceso: Cualquier persona" (no "Cualquier usuario con cuenta de Google").
e. Tras cualquier cambio en `Code.gs`: Implementar > Administrar implementaciones > lápiz > Versión nueva. Guardar el código no actualiza la URL publicada.
f. Ejecute `probarEscritura` una vez desde el editor para autorizar permisos.
g. Pruebe desde la página y mire el mensaje de error: ahora muestra un código (`url_invalida`, `bloqueada`, `ilegible`, `script_...`). En el navegador, F12 > Consola muestra el detalle. En Apps Script, menú "Ejecuciones" muestra errores del script.
h. Si probó la página publicada en GitHub Pages, confirme que subió el `index.html` con la URL pegada.

Notas:
- `SHEETS_ESTRICTO: true` (por defecto): si Google no confirma el guardado, la página no muestra el resultado y da el código del problema. Con `false` vuelve al modo permisivo, que puede ocultar fallas.
- Si `SHEETS_WEBAPP_URL` está vacío, los leads quedan solo en el navegador de quien llena el formulario (modo prueba).
- Con la URL puesta, si el guardado falla (sin red, error del script) la página NO muestra el resultado y pide reintentar. Reintenta una vez automáticamente. Un mismo diagnóstico no se duplica en la hoja (se compara el ID).
- Limitación: algunos navegadores no dejan leer la respuesta de Google; en ese caso la página reintenta en un modo que solo confirma que la red respondió. Si el script falla justo ahí, el lead se pierde sin aviso. Revise la hoja con sus primeros leads reales.
- Privacidad (Ley 1581): la hoja contiene datos personales (nombre, WhatsApp, correo). Manténgala privada, use una cuenta con verificación en dos pasos, y comparta acceso solo con quien deba atender los leads. Cada fila guarda la fecha y versión del consentimiento. Defina cuánto tiempo conserva los datos y cómo atiende solicitudes de borrado (ver política de privacidad real).
- Los textos libres (campo "Otro") se guardan como texto; el script antepone una comilla si empiezan con `=`, `+`, `-` o `@` para que no se ejecuten como fórmula.
- Columnas guardadas: recibido, id, consentimiento (aceptado, fecha, versión), nombre, whatsapp, correo, copropiedad, sector, respuestas clave (apartamentos, bombas, potencia, variador, energía, agua, riego, reparaciones, quejas, fallas, cortes, reserva, respaldo, prioridad, prioridad_otro) y resultado (nivel, ahorro mínimo y máximo por mes, precisión, número de "No sé").

## Desplegar
Vercel o Netlify: importar el repositorio de GitHub, sin comando de build, directorio de salida `/` (raíz).

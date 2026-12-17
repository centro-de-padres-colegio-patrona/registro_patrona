# Campos a completar – documentos de matrícula 2027 (La Florida)

## Convenciones

- Unidades: **puntos PDF** (1 pt = 1/72 pulgada). Origen en la **esquina superior izquierda** de la página; `x` crece hacia la derecha e `y` hacia abajo.
- `x`, `y`: esquina superior izquierda del espacio libre. `Ancho máx.` y `Alto máx.`: tamaño del rectángulo que se puede ocupar **sin tocar textos, líneas ni otros campos**.
- El borde inferior de cada campo de texto coincide con la línea impresa (guiones `___`, puntos `……` o regla dibujada): escribir con la **línea base** en `y + alto` o apenas sobre ella.
- `Línea` es el largo de la línea impresa. Cuando `Ancho máx.` es mayor, el espacio libre sigue a la derecha de la línea hasta el siguiente texto o el margen derecho.
- El alto se limita a 18 pt en los campos de texto aunque haya más espacio libre encima (60 pt en firmas). En celdas de tabla se usa el interior de la celda con 1 pt de margen.
- Para pasar a coordenadas PDF con origen inferior (pdf-lib, PDFKit, ReportLab): `y_pdf = alto_página − (y + alto)`.
- Tipos: `texto` (línea a escribir), `celda` (celda de tabla), `marca` (escribir "X" sobre los puntos o en la columna), `casilla` (casilla ☐), `firma`/`huella` (manuscrito, no se autocompleta).
- Cada documento tiene: `<doc>_bbox.pdf` (sólo los rectángulos), `<doc>_bbox_sobre_original.pdf` (rectángulos sobre el original, para revisar) y `<doc>_campos.csv`. Todos los datos están también en `campos.json`.

## Resumen

| Documento | Páginas (pt) | Campos |
|---|---|---:|
| Comprobante de matrícula (`COMPROBANTE-DE-MATRICULA-2027-La-Florida.pdf`) | 1 × 612×1008 | 10 |
| Comprobante de recibo de cheques (`COMPROBANTE-CHEQUES-2027-La-Florida.pdf`) | 1 × 612×1008 | 57 |
| Contrato de matrícula (`CONTRATO-MATRICULA-2027-La-Florida.pdf`) | 4 × 612×792 | 27 |
| Ficha de matrícula (`FICHA-DE-MATRICULA-2027-La-Florida.pdf`) | 3 × 612×792 | 79 |
| Ficha de salud (`Ficha-de-Salud-2027-La-Florida.pdf`) | 2 × 612×1008 | 64 |

## Comprobante de matrícula

Archivo `COMPROBANTE-DE-MATRICULA-2027-La-Florida.pdf`. Rectángulos: `COMPROBANTE-DE-MATRICULA-2027-La-Florida_bbox.pdf`.

| ID | Pág. | x | y | Ancho máx. | Alto máx. | Línea | Tipo | Observación |
|---|---:|---:|---:|---:|---:|---:|---|---|
| `cm_alumno_1` | 1 | 65.1 | 214.3 | 494.3 | 18.0 | 345.4 | texto | Alumno matriculado N°1: nombre, apellidos y curso en una sola línea. |
| `cm_alumno_2` | 1 | 65.1 | 236.8 | 494.3 | 18.0 | 345.4 | texto | Alumno matriculado N°2: nombre, apellidos y curso en una sola línea. |
| `cm_alumno_3` | 1 | 65.1 | 259.3 | 494.3 | 18.0 | 345.4 | texto | Alumno matriculado N°3: nombre, apellidos y curso en una sola línea. |
| `cm_alumno_4` | 1 | 65.1 | 281.8 | 494.3 | 18.0 | 345.4 | texto | Alumno matriculado N°4: nombre, apellidos y curso en una sola línea. |
| `cm_alumno_5` | 1 | 65.1 | 304.2 | 494.3 | 18.0 | 345.4 | texto | Alumno matriculado N°5: nombre, apellidos y curso en una sola línea. |
| `cm_firma_colegio` | 1 | 301.8 | 374.4 | 137.0 | 60.0 | 137.0 | firma | Timbre y firma del colegio (manuscrito; no autocompletar). |
| `cm_nombre_apoderado` | 1 | 148.2 | 660.6 | 243.8 | 18.0 | 243.3 | texto | Nombre completo del apoderado que recibe el comprobante (sección desprendible). |
| `cm_fecha` | 1 | 425.4 | 660.6 | 134.0 | 18.0 | 86.4 | texto | Fecha de recepción (dd-mm-aaaa). |
| `cm_firma_apoderado` | 1 | 85.0 | 687.4 | 306.8 | 18.0 | 306.8 | firma | Firma del apoderado (manuscrita). |
| `cm_folio` | 1 | 436.9 | 687.4 | 122.5 | 18.0 | 76.0 | texto | Número de folio de la matrícula. |

## Comprobante de recibo de cheques

Archivo `COMPROBANTE-CHEQUES-2027-La-Florida.pdf`. Rectángulos: `COMPROBANTE-CHEQUES-2027-La-Florida_bbox.pdf`.

| ID | Pág. | x | y | Ancho máx. | Alto máx. | Línea | Tipo | Observación |
|---|---:|---:|---:|---:|---:|---:|---|---|
| `cc_alumnos` | 1 | 131.4 | 226.9 | 198.8 | 18.0 | 198.1 | texto | Nombre(s) del/los alumno(s) por quienes se entregan los cheques. |
| `cc_cursos` | 1 | 375.8 | 226.9 | 194.2 | 18.0 | 66.2 | texto | Curso(s) del/los alumno(s) en 2027. |
| `cc_cantidad_cheques` | 1 | 145.7 | 252.2 | 22.1 | 18.0 | 22.1 | texto | Cantidad de cheques entregados (número, ej. 11). |
| `cc_monto_total` | 1 | 296.6 | 252.2 | 118.4 | 18.0 | 118.4 | texto | Monto total en pesos (sólo cifra; el "$" y "pesos" ya están impresos). |
| `cc_banco` | 1 | 264.8 | 302.9 | 305.2 | 18.0 | 187.1 | texto | Banco emisor de los cheques. |
| `cc_cuenta_corriente` | 1 | 137.2 | 328.1 | 432.8 | 18.0 | 308.1 | texto | Número de cuenta corriente. |
| `cc_titular_nombre` | 1 | 234.0 | 353.4 | 336.0 | 18.0 | 209.1 | texto | Nombre del titular de la cuenta corriente. |
| `cc_titular_rut` | 1 | 71.5 | 378.7 | 138.2 | 18.0 | 137.5 | texto | RUT del titular de la cuenta. |
| `cc_titular_telefono` | 1 | 257.3 | 378.7 | 312.7 | 18.0 | 181.6 | texto | Teléfono de contacto del titular. |
| `cc_titular_correo` | 1 | 86.2 | 403.3 | 483.8 | 18.0 | 352.2 | texto | Correo electrónico del titular. |
| `cc_mar_monto` | 1 | 122.6 | 489.4 | 82.0 | 11.2 |  | celda | Monto del cheque – mensualidad de marzo. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_mar_fecha` | 1 | 206.7 | 489.4 | 75.8 | 11.2 |  | celda | Fecha del cheque (días permitidos 01, 05, 10, 20, 25, 30) – mensualidad de marzo. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_mar_ncheque` | 1 | 284.6 | 489.4 | 104.2 | 11.2 |  | celda | Número de serie del cheque – mensualidad de marzo. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_mar_obs` | 1 | 390.9 | 489.4 | 168.1 | 11.2 |  | celda | Observaciones – mensualidad de marzo. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_abr_monto` | 1 | 122.6 | 502.6 | 82.0 | 12.2 |  | celda | Monto del cheque – mensualidad de abril. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_abr_fecha` | 1 | 206.7 | 502.6 | 75.8 | 12.2 |  | celda | Fecha del cheque (días permitidos 01, 05, 10, 20, 25, 30) – mensualidad de abril. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_abr_ncheque` | 1 | 284.6 | 502.6 | 104.2 | 12.2 |  | celda | Número de serie del cheque – mensualidad de abril. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_abr_obs` | 1 | 390.9 | 502.6 | 168.1 | 12.2 |  | celda | Observaciones – mensualidad de abril. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_may_monto` | 1 | 122.6 | 516.9 | 82.0 | 11.0 |  | celda | Monto del cheque – mensualidad de mayo. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_may_fecha` | 1 | 206.7 | 516.9 | 75.8 | 11.0 |  | celda | Fecha del cheque (días permitidos 01, 05, 10, 20, 25, 30) – mensualidad de mayo. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_may_ncheque` | 1 | 284.6 | 516.9 | 104.2 | 11.0 |  | celda | Número de serie del cheque – mensualidad de mayo. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_may_obs` | 1 | 390.9 | 516.9 | 168.1 | 11.0 |  | celda | Observaciones – mensualidad de mayo. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_jun_monto` | 1 | 122.6 | 530.0 | 82.0 | 11.1 |  | celda | Monto del cheque – mensualidad de junio. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_jun_fecha` | 1 | 206.7 | 530.0 | 75.8 | 11.1 |  | celda | Fecha del cheque (días permitidos 01, 05, 10, 20, 25, 30) – mensualidad de junio. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_jun_ncheque` | 1 | 284.6 | 530.0 | 104.2 | 11.1 |  | celda | Número de serie del cheque – mensualidad de junio. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_jun_obs` | 1 | 390.9 | 530.0 | 168.1 | 11.1 |  | celda | Observaciones – mensualidad de junio. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_jul_monto` | 1 | 122.6 | 543.2 | 82.0 | 11.0 |  | celda | Monto del cheque – mensualidad de julio. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_jul_fecha` | 1 | 206.7 | 543.2 | 75.8 | 11.0 |  | celda | Fecha del cheque (días permitidos 01, 05, 10, 20, 25, 30) – mensualidad de julio. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_jul_ncheque` | 1 | 284.6 | 543.2 | 104.2 | 11.0 |  | celda | Número de serie del cheque – mensualidad de julio. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_jul_obs` | 1 | 390.9 | 543.2 | 168.1 | 11.0 |  | celda | Observaciones – mensualidad de julio. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_ago_monto` | 1 | 122.6 | 556.3 | 82.0 | 11.1 |  | celda | Monto del cheque – mensualidad de agosto. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_ago_fecha` | 1 | 206.7 | 556.3 | 75.8 | 11.1 |  | celda | Fecha del cheque (días permitidos 01, 05, 10, 20, 25, 30) – mensualidad de agosto. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_ago_ncheque` | 1 | 284.6 | 556.3 | 104.2 | 11.1 |  | celda | Número de serie del cheque – mensualidad de agosto. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_ago_obs` | 1 | 390.9 | 556.3 | 168.1 | 11.1 |  | celda | Observaciones – mensualidad de agosto. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_sep_monto` | 1 | 122.6 | 569.5 | 82.0 | 11.1 |  | celda | Monto del cheque – mensualidad de septiembre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_sep_fecha` | 1 | 206.7 | 569.5 | 75.8 | 11.1 |  | celda | Fecha del cheque (días permitidos 01, 05, 10, 20, 25, 30) – mensualidad de septiembre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_sep_ncheque` | 1 | 284.6 | 569.5 | 104.2 | 11.1 |  | celda | Número de serie del cheque – mensualidad de septiembre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_sep_obs` | 1 | 390.9 | 569.5 | 168.1 | 11.1 |  | celda | Observaciones – mensualidad de septiembre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_oct_monto` | 1 | 122.6 | 582.7 | 82.0 | 11.0 |  | celda | Monto del cheque – mensualidad de octubre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_oct_fecha` | 1 | 206.7 | 582.7 | 75.8 | 11.0 |  | celda | Fecha del cheque (días permitidos 01, 05, 10, 20, 25, 30) – mensualidad de octubre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_oct_ncheque` | 1 | 284.6 | 582.7 | 104.2 | 11.0 |  | celda | Número de serie del cheque – mensualidad de octubre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_oct_obs` | 1 | 390.9 | 582.7 | 168.1 | 11.0 |  | celda | Observaciones – mensualidad de octubre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_nov_monto` | 1 | 122.6 | 595.8 | 82.0 | 11.1 |  | celda | Monto del cheque – mensualidad de noviembre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_nov_fecha` | 1 | 206.7 | 595.8 | 75.8 | 11.1 |  | celda | Fecha del cheque (días permitidos 01, 05, 10, 20, 25, 30) – mensualidad de noviembre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_nov_ncheque` | 1 | 284.6 | 595.8 | 104.2 | 11.1 |  | celda | Número de serie del cheque – mensualidad de noviembre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_nov_obs` | 1 | 390.9 | 595.8 | 168.1 | 11.1 |  | celda | Observaciones – mensualidad de noviembre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_dic_monto` | 1 | 122.6 | 609.0 | 82.0 | 11.0 |  | celda | Monto del cheque – mensualidad de diciembre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_dic_fecha` | 1 | 206.7 | 609.0 | 75.8 | 11.0 |  | celda | Fecha del cheque (días permitidos 01, 05, 10, 20, 25, 30) – mensualidad de diciembre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_dic_ncheque` | 1 | 284.6 | 609.0 | 104.2 | 11.0 |  | celda | Número de serie del cheque – mensualidad de diciembre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_dic_obs` | 1 | 390.9 | 609.0 | 168.1 | 11.0 |  | celda | Observaciones – mensualidad de diciembre. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_ene_monto` | 1 | 122.6 | 622.0 | 82.0 | 11.2 |  | celda | Monto del cheque – mensualidad de enero. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_ene_fecha` | 1 | 206.7 | 622.0 | 75.8 | 11.2 |  | celda | Fecha del cheque (días permitidos 01, 05, 10, 20, 25, 30) – mensualidad de enero. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_ene_ncheque` | 1 | 284.6 | 622.0 | 104.2 | 11.2 |  | celda | Número de serie del cheque – mensualidad de enero. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_ene_obs` | 1 | 390.9 | 622.0 | 168.1 | 11.2 |  | celda | Observaciones – mensualidad de enero. Celda de tabla (la guía "____" impresa queda dentro). |
| `cc_firma_apoderado` | 1 | 118.6 | 750.7 | 165.2 | 60.0 | 165.2 | firma | Nombre y firma de madre, padre o tutor legal (manuscrito). |
| `cc_firma_colegio` | 1 | 327.7 | 750.7 | 170.6 | 60.0 | 170.6 | firma | Recibido colegio: firma y timbre (manuscrito; no autocompletar). |
| `cc_fecha` | 1 | 76.1 | 906.6 | 493.9 | 18.0 | 115.4 | texto | Fecha de entrega del comprobante. |

## Contrato de matrícula

Archivo `CONTRATO-MATRICULA-2027-La-Florida.pdf`. Rectángulos: `CONTRATO-MATRICULA-2027-La-Florida_bbox.pdf`.

| ID | Pág. | x | y | Ancho máx. | Alto máx. | Línea | Tipo | Observación |
|---|---:|---:|---:|---:|---:|---:|---|---|
| `ct_fecha_contrato` | 1 | 120.0 | 147.8 | 122.4 | 18.0 | 122.4 | texto | Fecha de firma del contrato ("En Santiago a ..."), ej. "15 de diciembre de 2026". |
| `ct_resp_nombre` | 1 | 99.2 | 205.3 | 122.4 | 18.0 | 122.4 | texto | Nombre completo de la madre, padre o tutor legal que firma. |
| `ct_resp_calidad` | 1 | 361.7 | 205.3 | 84.7 | 18.0 | 84.7 | texto | Calidad del firmante: Madre / Padre / Tutor legal. |
| `ct_resp_profesion` | 1 | 48.2 | 228.4 | 122.4 | 18.0 | 122.4 | texto | Profesión u oficio del firmante. |
| `ct_resp_rut` | 1 | 202.1 | 228.4 | 122.5 | 18.0 | 122.5 | texto | RUT del firmante. |
| `ct_resp_calle` | 1 | 444.2 | 228.4 | 122.7 | 18.0 | 122.7 | texto | Domicilio: calle. |
| `ct_resp_numero` | 1 | 62.2 | 251.4 | 36.1 | 18.0 | 36.1 | texto | Domicilio: número. |
| `ct_resp_casa` | 1 | 127.2 | 251.4 | 19.4 | 18.0 | 19.4 | texto | Domicilio: casa (si aplica). |
| `ct_resp_depto` | 1 | 178.9 | 251.4 | 19.4 | 18.0 | 19.4 | texto | Domicilio: departamento (si aplica). |
| `ct_resp_comuna` | 1 | 244.4 | 251.4 | 325.0 | 18.0 | 39.2 | texto | Domicilio: comuna. |
| `ct_alumno_1_nombre` | 1 | 132.0 | 357.8 | 239.1 | 18.0 | 239.1 | texto | Nombre completo del alumno N°1 matriculado. |
| `ct_alumno_1_curso` | 1 | 417.4 | 357.8 | 152.0 | 18.0 | 55.7 | texto | Curso 2027 del alumno N°1. |
| `ct_alumno_2_nombre` | 1 | 132.0 | 381.8 | 239.1 | 18.0 | 239.1 | texto | Nombre completo del alumno N°2 matriculado. |
| `ct_alumno_2_curso` | 1 | 417.4 | 381.8 | 152.0 | 18.0 | 55.7 | texto | Curso 2027 del alumno N°2. |
| `ct_alumno_3_nombre` | 1 | 132.0 | 405.8 | 239.1 | 18.0 | 239.1 | texto | Nombre completo del alumno N°3 matriculado. |
| `ct_alumno_3_curso` | 1 | 417.4 | 405.8 | 152.0 | 18.0 | 55.7 | texto | Curso 2027 del alumno N°3. |
| `ct_alumno_4_nombre` | 1 | 132.0 | 429.8 | 239.1 | 18.0 | 239.1 | texto | Nombre completo del alumno N°4 matriculado. |
| `ct_alumno_4_curso` | 1 | 417.4 | 429.8 | 152.0 | 18.0 | 55.7 | texto | Curso 2027 del alumno N°4. |
| `ct_firma_apoderado` | 4 | 132.7 | 384.0 | 138.8 | 60.0 | 138.8 | firma | Firma de madre, padre o tutor legal (manuscrita). |
| `ct_huella` | 4 | 52.8 | 391.4 | 52.8 | 85.0 |  | huella | Recuadro para la huella digital del firmante (manual). |
| `ct_firma_representante` | 4 | 384.6 | 384.0 | 133.4 | 60.0 | 133.4 | firma | Firma del representante legal del colegio (Alex Pérez Villalba; manual). |
| `ct_firma_nombre` | 4 | 161.3 | 510.0 | 408.1 | 18.0 | 161.1 | texto | Nombre del firmante (madre, padre o tutor legal). |
| `ct_firma_ci` | 4 | 156.2 | 530.1 | 413.2 | 9.9 | 105.6 | texto | Cédula de identidad (RUT) del firmante. |
| `ct_firma_correo` | 4 | 208.5 | 546.0 | 360.9 | 18.0 | 105.6 | texto | Correo electrónico del firmante. |
| `ct_fecha_dia` | 4 | 98.1 | 582.0 | 28.6 | 18.0 | 27.9 | texto | Fecha de firma: día (2 dígitos). |
| `ct_fecha_mes` | 4 | 142.5 | 582.0 | 75.7 | 18.0 | 77.8 | texto | Fecha de firma: mes en palabras. |
| `ct_fecha_anio` | 4 | 245.3 | 582.0 | 20.2 | 18.0 | 22.2 | texto | Fecha de firma: dos últimos dígitos del año ("20__"). |

## Ficha de matrícula

Archivo `FICHA-DE-MATRICULA-2027-La-Florida.pdf`. Rectángulos: `FICHA-DE-MATRICULA-2027-La-Florida_bbox.pdf`.

| ID | Pág. | x | y | Ancho máx. | Alto máx. | Línea | Tipo | Observación |
|---|---:|---:|---:|---:|---:|---:|---|---|
| `fm_est_nombre` | 1 | 78.0 | 161.4 | 481.4 | 15.7 | 385.0 | texto | I. Estudiante: nombre completo (nombres y apellidos). |
| `fm_est_fecha_nac` | 1 | 181.9 | 178.1 | 58.1 | 16.3 | 50.2 | texto | I. Fecha de nacimiento (dd-mm-aaaa). |
| `fm_est_rut` | 1 | 272.0 | 178.1 | 67.9 | 16.3 | 65.0 | texto | I. RUT del estudiante. |
| `fm_est_edad` | 1 | 438.8 | 178.1 | 120.6 | 16.3 | 18.2 | texto | I. Edad cumplida al 31/03/2027 (años). |
| `fm_est_direccion` | 1 | 137.6 | 196.0 | 160.7 | 15.7 | 150.2 | texto | I. Dirección: calle. |
| `fm_est_numero` | 1 | 314.0 | 196.0 | 245.4 | 15.7 | 55.0 | texto | I. Dirección: número. |
| `fm_est_casa` | 1 | 107.0 | 213.2 | 38.3 | 15.6 | 35.3 | texto | I. Casa (si aplica). |
| `fm_est_depto` | 1 | 182.0 | 212.7 | 90.5 | 16.2 | 90.0 | texto | I. Departamento (si aplica). |
| `fm_est_comuna` | 1 | 324.1 | 212.7 | 235.3 | 16.2 | 90.1 | texto | I. Comuna. |
| `fm_est_curso` | 1 | 235.4 | 230.4 | 88.2 | 15.7 | 90.2 | texto | I. Curso al cual se matricula en 2027. |
| `fm_est_telefono` | 1 | 387.7 | 229.8 | 171.7 | 16.3 | 90.2 | texto | I. Teléfono de contacto. |
| `fm_est_procedencia` | 1 | 316.8 | 247.7 | 242.6 | 15.7 | 149.9 | texto | I. Jardín o colegio de procedencia (año 2026). |
| `fm_est_diagnostico` | 1 | 78.0 | 321.4 | 481.4 | 17.3 | 150.5 | texto | I. Diagnóstico fisiológico/médico relevante. Hay ~20 pt libres adicionales bajo la línea. |
| `fm_vive_1_nombre` | 1 | 79.5 | 404.9 | 238.2 | 17.1 |  | celda | Persona con quien vive N°1: nombre. |
| `fm_vive_1_relacion` | 1 | 320.2 | 404.9 | 237.7 | 17.1 |  | celda | Persona con quien vive N°1: relación con el alumno. |
| `fm_vive_2_nombre` | 1 | 79.5 | 424.5 | 238.2 | 16.9 |  | celda | Persona con quien vive N°2: nombre. |
| `fm_vive_2_relacion` | 1 | 320.2 | 424.5 | 237.7 | 16.9 |  | celda | Persona con quien vive N°2: relación con el alumno. |
| `fm_vive_3_nombre` | 1 | 79.5 | 443.9 | 238.2 | 17.0 |  | celda | Persona con quien vive N°3: nombre. |
| `fm_vive_3_relacion` | 1 | 320.2 | 443.9 | 237.7 | 17.0 |  | celda | Persona con quien vive N°3: relación con el alumno. |
| `fm_vive_4_nombre` | 1 | 79.5 | 463.4 | 238.2 | 16.9 |  | celda | Persona con quien vive N°4: nombre. |
| `fm_vive_4_relacion` | 1 | 320.2 | 463.4 | 237.7 | 16.9 |  | celda | Persona con quien vive N°4: relación con el alumno. |
| `fm_vive_5_nombre` | 1 | 79.5 | 482.8 | 238.2 | 17.1 |  | celda | Persona con quien vive N°5: nombre. |
| `fm_vive_5_relacion` | 1 | 320.2 | 482.8 | 237.7 | 17.1 |  | celda | Persona con quien vive N°5: relación con el alumno. |
| `fm_vive_6_nombre` | 1 | 79.5 | 502.4 | 238.2 | 16.9 |  | celda | Persona con quien vive N°6: nombre. |
| `fm_vive_6_relacion` | 1 | 320.2 | 502.4 | 237.7 | 16.9 |  | celda | Persona con quien vive N°6: relación con el alumno. |
| `fm_emerg_1_nombre` | 1 | 129.9 | 598.6 | 124.6 | 17.0 |  | celda | II. Contacto de emergencia prioridad 1: nombre. |
| `fm_emerg_1_relacion` | 1 | 257.0 | 598.6 | 102.6 | 17.0 |  | celda | II. Contacto de emergencia prioridad 1: relación con el alumno. |
| `fm_emerg_1_telefono` | 1 | 362.1 | 598.6 | 96.7 | 17.0 |  | celda | II. Contacto de emergencia prioridad 1: teléfono. |
| `fm_emerg_1_celular` | 1 | 461.3 | 598.6 | 96.6 | 17.0 |  | celda | II. Contacto de emergencia prioridad 1: celular. |
| `fm_emerg_2_nombre` | 1 | 129.9 | 618.0 | 124.6 | 17.0 |  | celda | II. Contacto de emergencia prioridad 2: nombre. |
| `fm_emerg_2_relacion` | 1 | 257.0 | 618.0 | 102.6 | 17.0 |  | celda | II. Contacto de emergencia prioridad 2: relación con el alumno. |
| `fm_emerg_2_telefono` | 1 | 362.1 | 618.0 | 96.7 | 17.0 |  | celda | II. Contacto de emergencia prioridad 2: teléfono. |
| `fm_emerg_2_celular` | 1 | 461.3 | 618.0 | 96.6 | 17.0 |  | celda | II. Contacto de emergencia prioridad 2: celular. |
| `fm_emerg_3_nombre` | 1 | 129.9 | 637.5 | 124.6 | 16.9 |  | celda | II. Contacto de emergencia prioridad 3: nombre. |
| `fm_emerg_3_relacion` | 1 | 257.0 | 637.5 | 102.6 | 16.9 |  | celda | II. Contacto de emergencia prioridad 3: relación con el alumno. |
| `fm_emerg_3_telefono` | 1 | 362.1 | 637.5 | 96.7 | 16.9 |  | celda | II. Contacto de emergencia prioridad 3: teléfono. |
| `fm_emerg_3_celular` | 1 | 461.3 | 637.5 | 96.6 | 16.9 |  | celda | II. Contacto de emergencia prioridad 3: celular. |
| `fm_emerg_4_nombre` | 1 | 129.9 | 656.9 | 124.6 | 17.0 |  | celda | II. Contacto de emergencia prioridad 4: nombre. |
| `fm_emerg_4_relacion` | 1 | 257.0 | 656.9 | 102.6 | 17.0 |  | celda | II. Contacto de emergencia prioridad 4: relación con el alumno. |
| `fm_emerg_4_telefono` | 1 | 362.1 | 656.9 | 96.7 | 17.0 |  | celda | II. Contacto de emergencia prioridad 4: teléfono. |
| `fm_emerg_4_celular` | 1 | 461.3 | 656.9 | 96.6 | 17.0 |  | celda | II. Contacto de emergencia prioridad 4: celular. |
| `fm_resp_nombre` | 2 | 182.5 | 217.8 | 376.9 | 18.0 | 85.0 | texto | III. Persona responsable: nombre completo (debe ser quien firma el contrato). |
| `fm_resp_rut` | 2 | 110.6 | 237.4 | 448.8 | 15.6 | 85.0 | texto | III. RUT de la persona responsable. |
| `fm_resp_rel_madre` | 2 | 351.1 | 260.2 | 11.9 | 10.5 |  | marca | III. Relación: marcar "X" si es Madre. |
| `fm_resp_rel_padre` | 2 | 391.3 | 260.2 | 14.4 | 10.5 |  | marca | III. Relación: marcar "X" si es Padre. |
| `fm_resp_rel_tutor` | 2 | 461.0 | 260.2 | 14.4 | 10.5 |  | marca | III. Relación: marcar "X" si es Tutor legal. |
| `fm_resp_correo` | 2 | 78.0 | 303.4 | 481.4 | 18.0 | 449.7 | texto | III. Correo electrónico oficial (en mayúsculas claras si es manuscrito). |
| `fm_resp_celular` | 2 | 143.0 | 338.5 | 416.4 | 18.0 | 85.2 | texto | III. N° celular. |
| `fm_resp_profesion` | 2 | 255.2 | 355.8 | 304.2 | 18.0 | 85.1 | texto | III. Profesión o actividad laboral. |
| `fm_resp_lugar_trabajo` | 2 | 181.0 | 375.4 | 378.4 | 15.6 | 85.2 | texto | III. Lugar de trabajo. |
| `fm_resp_tel_trabajo` | 2 | 204.4 | 391.9 | 355.0 | 16.3 | 85.0 | texto | III. Teléfono del trabajo. |
| `fm_resp_direccion` | 2 | 318.1 | 407.5 | 241.3 | 18.0 | 85.0 | texto | III. Dirección, sólo si es distinta a la del alumno. |
| `fm_prog2_nombre` | 2 | 182.5 | 471.2 | 376.9 | 18.0 | 85.0 | texto | IV. Segundo progenitor: nombre completo. |
| `fm_prog2_rut` | 2 | 110.6 | 490.8 | 85.0 | 15.7 | 85.0 | texto | IV. RUT del segundo progenitor. |
| `fm_prog2_rel_madre` | 2 | 386.9 | 496.4 | 14.4 | 10.5 |  | marca | IV. Relación: marcar "X" si es Madre. |
| `fm_prog2_rel_padre` | 2 | 424.7 | 496.4 | 14.4 | 10.5 |  | marca | IV. Relación: marcar "X" si es Padre. |
| `fm_prog2_profesion` | 2 | 255.2 | 508.1 | 304.2 | 15.6 | 85.1 | texto | IV. Profesión o actividad laboral. |
| `fm_prog2_lugar_trabajo` | 2 | 181.0 | 525.2 | 378.4 | 15.7 | 85.2 | texto | IV. Lugar de trabajo. |
| `fm_prog2_tel_trabajo` | 2 | 204.4 | 541.9 | 355.0 | 16.3 | 85.0 | texto | IV. Teléfono del trabajo. |
| `fm_prog2_celular` | 2 | 129.2 | 559.8 | 85.8 | 15.7 | 85.3 | texto | IV. Celular. |
| `fm_prog2_correo` | 2 | 334.7 | 557.5 | 224.7 | 18.0 | 85.1 | texto | IV. Correo electrónico. |
| `fm_prog2_direccion` | 2 | 318.1 | 577.1 | 241.3 | 15.6 | 85.0 | texto | IV. Dirección, sólo si es distinta a la del alumno. |
| `fm_apod_nombre` | 3 | 182.5 | 160.8 | 376.9 | 18.0 | 120.0 | texto | V. Apoderado (sólo si es distinto a madre/padre/tutor): nombre completo. |
| `fm_apod_rut` | 3 | 110.6 | 180.4 | 448.8 | 15.7 | 120.0 | texto | V. RUT del apoderado. |
| `fm_apod_relacion` | 3 | 259.1 | 195.4 | 300.3 | 18.0 | 120.1 | texto | V. Tipo de relación con el alumno. |
| `fm_apod_celular` | 3 | 129.2 | 214.9 | 85.8 | 15.6 | 85.3 | texto | V. Celular. |
| `fm_apod_correo` | 3 | 334.7 | 214.3 | 224.7 | 16.2 | 120.0 | texto | V. Correo electrónico. |
| `fm_apod_profesion` | 3 | 255.2 | 232.1 | 304.2 | 15.7 | 120.0 | texto | V. Profesión o actividad laboral. |
| `fm_apod_lugar_trabajo` | 3 | 181.0 | 249.4 | 120.6 | 15.7 | 120.2 | texto | V. Lugar de trabajo. |
| `fm_apod_tel_trabajo` | 3 | 430.0 | 247.1 | 129.4 | 18.0 | 90.0 | texto | V. Teléfono del trabajo. |
| `fm_apod_direccion` | 3 | 134.9 | 266.6 | 118.1 | 15.7 | 120.1 | texto | V. Dirección (calle y número). |
| `fm_apod_comuna` | 3 | 309.8 | 266.6 | 249.6 | 15.7 | 120.1 | texto | V. Comuna. |
| `fm_apod_firma` | 3 | 114.8 | 283.9 | 120.1 | 32.9 | 120.1 | firma | V. Firma del apoderado (manuscrita). |
| `fm_apod_fecha` | 3 | 328.3 | 298.8 | 231.1 | 18.0 | 120.1 | texto | V. Fecha. |
| `fm_decl_nombre` | 3 | 99.0 | 616.0 | 192.3 | 60.0 | 192.3 | texto | VI. Declaración: nombre completo de quien firma (madre, padre o tutor). |
| `fm_decl_firma_rut` | 3 | 346.0 | 616.0 | 192.3 | 60.0 | 192.3 | firma | VI. Firma y RUT del firmante (firma manuscrita). |
| `fm_decl_rel_padre` | 3 | 126.8 | 704.4 | 13.0 | 10.5 |  | marca | VI. Marcar "X" si firma el Padre. |
| `fm_decl_rel_madre` | 3 | 169.3 | 704.4 | 13.0 | 10.5 |  | marca | VI. Marcar "X" si firma la Madre. |
| `fm_decl_rel_tutor` | 3 | 235.2 | 704.4 | 13.0 | 10.5 |  | marca | VI. Marcar "X" si firma el Tutor legal. |

## Ficha de salud

Archivo `Ficha-de-Salud-2027-La-Florida.pdf`. Rectángulos: `Ficha-de-Salud-2027-La-Florida_bbox.pdf`.

| ID | Pág. | x | y | Ancho máx. | Alto máx. | Línea | Tipo | Observación |
|---|---:|---:|---:|---:|---:|---:|---|---|
| `fs_est_nombre` | 1 | 209.5 | 142.2 | 339.4 | 18.0 | 252.2 | texto | 1. Estudiante: nombre completo. |
| `fs_est_rut` | 1 | 145.1 | 164.7 | 403.8 | 18.0 | 252.0 | texto | 1. RUT del estudiante. |
| `fs_est_fnac_dia` | 1 | 220.7 | 187.2 | 22.3 | 18.0 | 22.0 | texto | 1. Fecha de nacimiento: día (dd). |
| `fs_est_fnac_mes` | 1 | 252.3 | 187.2 | 22.4 | 18.0 | 21.9 | texto | 1. Fecha de nacimiento: mes (mm). |
| `fs_est_fnac_anio` | 1 | 284.0 | 187.2 | 264.9 | 18.0 | 32.8 | texto | 1. Fecha de nacimiento: año (aaaa). |
| `fs_est_curso` | 1 | 185.5 | 209.7 | 363.4 | 18.0 | 252.2 | texto | 1. Curso / nivel 2027. |
| `fs_est_domicilio` | 1 | 169.8 | 232.2 | 379.1 | 18.0 | 252.1 | texto | 1. Domicilio. |
| `fs_est_telefono` | 1 | 352.0 | 254.7 | 196.9 | 18.0 | 120.6 | texto | 1. Teléfono de contacto del estudiante (si corresponde). |
| `fs_apod_nombre` | 1 | 209.5 | 299.7 | 339.4 | 18.0 | 252.2 | texto | 2. Apoderado/a: nombre completo. |
| `fs_apod_relacion` | 1 | 246.1 | 322.1 | 302.8 | 18.0 | 208.4 | texto | 2. Relación con el estudiante. |
| `fs_apod_telefono` | 1 | 222.0 | 344.7 | 326.9 | 18.0 | 126.0 | texto | 2. Teléfono de contacto del apoderado. |
| `fs_apod_correo` | 1 | 211.0 | 367.1 | 337.9 | 18.0 | 252.1 | texto | 2. Correo electrónico del apoderado. |
| `fs_procesos_inflamatorios_si` | 1 | 489.8 | 468.1 | 25.8 | 20.4 |  | marca | 3. Procesos inflamatorios o infecciones: marcar "X" en SÍ. |
| `fs_procesos_inflamatorios_no` | 1 | 518.1 | 468.1 | 29.8 | 20.4 |  | marca | 3. Procesos inflamatorios o infecciones: marcar "X" en NO. |
| `fs_alergia_si` | 1 | 489.8 | 491.0 | 25.8 | 20.5 |  | marca | 3. Alergia: marcar "X" en SÍ. |
| `fs_alergia_no` | 1 | 518.1 | 491.0 | 29.8 | 20.5 |  | marca | 3. Alergia: marcar "X" en NO. |
| `fs_alergia_detalle` | 1 | 254.5 | 491.0 | 232.8 | 20.5 |  | texto | 3. Alergia: especificar en el espacio libre a la derecha del texto de la fila. |
| `fs_agudeza_visual_si` | 1 | 489.8 | 514.0 | 25.8 | 20.6 |  | marca | 3. Disminución de la agudeza visual: marcar "X" en SÍ. |
| `fs_agudeza_visual_no` | 1 | 518.1 | 514.0 | 29.8 | 20.6 |  | marca | 3. Disminución de la agudeza visual: marcar "X" en NO. |
| `fs_hipoacusia_si` | 1 | 489.8 | 537.1 | 25.8 | 20.4 |  | marca | 3. Hipoacusia: marcar "X" en SÍ. |
| `fs_hipoacusia_no` | 1 | 518.1 | 537.1 | 29.8 | 20.4 |  | marca | 3. Hipoacusia: marcar "X" en NO. |
| `fs_convulsiones_si` | 1 | 489.8 | 560.0 | 25.8 | 20.5 |  | marca | 3. Convulsiones: marcar "X" en SÍ. |
| `fs_convulsiones_no` | 1 | 518.1 | 560.0 | 29.8 | 20.5 |  | marca | 3. Convulsiones: marcar "X" en NO. |
| `fs_osteoarticulares_si` | 1 | 489.8 | 583.0 | 25.8 | 20.4 |  | marca | 3. Dificultades osteoarticulares: marcar "X" en SÍ. |
| `fs_osteoarticulares_no` | 1 | 518.1 | 583.0 | 29.8 | 20.4 |  | marca | 3. Dificultades osteoarticulares: marcar "X" en NO. |
| `fs_osteoarticulares_detalle` | 1 | 247.0 | 583.0 | 240.3 | 20.4 |  | texto | 3. Dificultades osteoarticulares: especificar en el espacio libre a la derecha del texto de la fila. |
| `fs_neuromusculares_si` | 1 | 489.8 | 605.9 | 25.8 | 20.6 |  | marca | 3. Dificultades neuromusculares: marcar "X" en SÍ. |
| `fs_neuromusculares_no` | 1 | 518.1 | 605.9 | 29.8 | 20.6 |  | marca | 3. Dificultades neuromusculares: marcar "X" en NO. |
| `fs_neuromusculares_detalle` | 1 | 250.0 | 605.9 | 237.3 | 20.6 |  | texto | 3. Dificultades neuromusculares: especificar en el espacio libre a la derecha del texto de la fila. |
| `fs_diabetes_si` | 1 | 489.8 | 651.9 | 25.8 | 20.5 |  | marca | 3. Diabetes: marcar "X" en SÍ. |
| `fs_diabetes_no` | 1 | 518.1 | 651.9 | 29.8 | 20.5 |  | marca | 3. Diabetes: marcar "X" en NO. |
| `fs_cardiopatias_si` | 1 | 489.8 | 674.9 | 25.8 | 20.6 |  | marca | 3. Cardiopatías: marcar "X" en SÍ. |
| `fs_cardiopatias_no` | 1 | 518.1 | 674.9 | 29.8 | 20.6 |  | marca | 3. Cardiopatías: marcar "X" en NO. |
| `fs_asma_si` | 1 | 489.8 | 698.0 | 25.8 | 20.4 |  | marca | 3. Asma: marcar "X" en SÍ. |
| `fs_asma_no` | 1 | 518.1 | 698.0 | 29.8 | 20.4 |  | marca | 3. Asma: marcar "X" en NO. |
| `fs_otras_enfermedades_si` | 1 | 489.8 | 720.9 | 25.8 | 20.5 |  | marca | 3. Otras enfermedades: marcar "X" en SÍ. |
| `fs_otras_enfermedades_no` | 1 | 518.1 | 720.9 | 29.8 | 20.5 |  | marca | 3. Otras enfermedades: marcar "X" en NO. |
| `fs_otras_enfermedades_detalle` | 1 | 183.0 | 720.9 | 304.3 | 20.5 |  | texto | 3. Otras enfermedades: especificar en el espacio libre a la derecha del texto de la fila. |
| `fs_fracturas_si` | 1 | 489.8 | 766.9 | 25.8 | 20.5 |  | marca | 3. Fracturas: marcar "X" en SÍ. |
| `fs_fracturas_no` | 1 | 518.1 | 766.9 | 29.8 | 20.5 |  | marca | 3. Fracturas: marcar "X" en NO. |
| `fs_esguinces_si` | 1 | 489.8 | 789.9 | 25.8 | 20.5 |  | marca | 3. Esguinces o luxaciones: marcar "X" en SÍ. |
| `fs_esguinces_no` | 1 | 518.1 | 789.9 | 29.8 | 20.5 |  | marca | 3. Esguinces o luxaciones: marcar "X" en NO. |
| `fs_otras_lesiones_si` | 1 | 489.8 | 812.9 | 25.8 | 43.0 |  | marca | 3. Otras lesiones recientes: marcar "X" en SÍ. |
| `fs_otras_lesiones_no` | 1 | 518.1 | 812.9 | 29.8 | 43.0 |  | marca | 3. Otras lesiones recientes: marcar "X" en NO. |
| `fs_otras_lesiones_detalle` | 1 | 64.1 | 827.4 | 423.2 | 28.5 |  | texto | 3. Otras lesiones recientes: especificar (área bajo el título de la fila, admite 2 líneas). |
| `fs_intervenciones_si` | 1 | 489.8 | 858.4 | 25.8 | 43.0 |  | marca | 3. Intervenciones quirúrgicas: marcar "X" en SÍ. |
| `fs_intervenciones_no` | 1 | 518.1 | 858.4 | 29.8 | 43.0 |  | marca | 3. Intervenciones quirúrgicas: marcar "X" en NO. |
| `fs_intervenciones_detalle` | 1 | 64.1 | 872.9 | 423.2 | 28.5 |  | texto | 3. Intervenciones quirúrgicas: especificar (área bajo el título de la fila, admite 2 líneas). |
| `fs_otra_situacion_si` | 1 | 489.8 | 903.9 | 25.8 | 20.4 |  | marca | 3. Otra situación particular determinada por el médico: marcar "X" en SÍ. |
| `fs_otra_situacion_no` | 1 | 518.1 | 903.9 | 29.8 | 20.4 |  | marca | 3. Otra situación particular determinada por el médico: marcar "X" en NO. |
| `fs_otra_situacion_detalle` | 1 | 354.5 | 903.9 | 132.8 | 20.4 |  | texto | 3. Otra situación particular determinada por el médico: especificar en el espacio libre a la derecha del texto de la fila. |
| `fs_seguro_si` | 2 | 121.1 | 143.1 | 9.5 | 11.0 |  | casilla | 4. ¿Seguro de salud privado? Marcar Sí. (casilla ☐). |
| `fs_seguro_no` | 2 | 143.4 | 143.1 | 9.5 | 11.0 |  | casilla | 4. ¿Seguro de salud privado? Marcar No. (casilla ☐). |
| `fs_isapre` | 2 | 85.1 | 308.6 | 9.5 | 11.0 |  | casilla | 5. Cobertura de salud: marcar Isapre. (casilla ☐). |
| `fs_fonasa` | 2 | 187.2 | 308.6 | 9.5 | 11.0 |  | casilla | 5. Cobertura de salud: marcar Fonasa. (casilla ☐). |
| `fs_centro_convenio` | 2 | 85.1 | 179.6 | 441.7 | 16.9 |  | texto | 4. Nombre del centro donde posee convenio (sólo si tiene seguro). |
| `fs_centro_emergencia` | 2 | 85.1 | 239.2 | 441.7 | 16.9 |  | texto | 4. Centro asistencial al que debe ser trasladado en caso de emergencia. |
| `fs_cert_hijo` | 2 | 314.3 | 346.1 | 195.5 | 18.0 | 195.5 | texto | 6. Nombre del hijo(a) en la autorización de Educación Física. |
| `fs_cert_curso` | 2 | 538.1 | 346.1 | 57.6 | 18.0 | 57.6 | texto | 6. Curso del hijo(a). Las líneas de puntos llegan casi al borde de la hoja. |
| `fs_firma` | 2 | 152.7 | 572.2 | 137.1 | 18.0 | 137.1 | firma | 7. Firma del apoderado (manuscrita). |
| `fs_firma_rut` | 2 | 140.0 | 594.6 | 408.9 | 18.0 | 148.1 | texto | 7. RUT del apoderado. |
| `fs_fecha_dia` | 2 | 153.0 | 617.2 | 22.4 | 18.0 | 22.1 | texto | 7. Fecha: día. |
| `fs_fecha_mes` | 2 | 184.6 | 617.2 | 22.4 | 18.0 | 22.1 | texto | 7. Fecha: mes. |
| `fs_fecha_anio` | 2 | 216.2 | 617.2 | 332.7 | 18.0 | 32.9 | texto | 7. Fecha: año. |

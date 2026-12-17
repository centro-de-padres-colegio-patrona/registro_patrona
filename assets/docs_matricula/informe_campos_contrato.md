# Informe de campos: Contrato de matrícula

Plantilla: [CONTRATO-MATRICULA-2027-La-Florida.pdf](CONTRATO-MATRICULA-2027-La-Florida.pdf). Fuente: [informe_campos_pdf.md](informe_campos_pdf.md).

## Alcance y criterio de medición

Se revisan las cinco plantillas PDF de esta carpeta y se comparan con el esquema en `backend/db_support.js` y con el generador en `backend/generar_documentos_matricula.js`. El informe describe las plantillas originales, no certifica el aspecto del PDF generado.

Las coordenadas se expresan en **puntos PDF** (1 punto = 1/72 de pulgada), con origen en la **esquina superior izquierda** de cada página. Cada rectángulo se indica como `(x, y, ancho, alto)`. Los números están redondeados a una décima de punto.

La inspección de las 11 páginas con PyMuPDF no encontró campos interactivos PDF. Donde hay líneas de guiones bajos, se informa el rectángulo tipográfico extraído de los guiones como **referencia conservadora de ancho y altura**, no como una caja física de entrada ni una medición exacta del máximo utilizable. Donde hay celdas, se indican sus límites interiores aproximados. Las posiciones y alturas deben validarse visualmente antes de corregir la compaginación. Las firmas se identifican, pero no se propone automatizarlas.

En las fuentes de datos se utilizan estas abreviaturas:

- `E`: persona estudiante, obtenida mediante `matriculas.id_estudiante`.
- `M`: documento de `matriculas` correspondiente al estudiante.
- `R`: persona responsable legal (`M.id_responsable_legal`, o el apoderado del comprobante como alternativa).
- `P2`: persona referida por `M.id_segundo_progenitor`.
- `AS`: persona referida por `M.id_apoderado_suplente`.
- `F`: documento de `fichas_salud` correspondiente a `M`.
- `S`: persona firmante de salud (`F.id_apoderado_firmante`, o `R` como alternativa).
- `C`: documento de `comprobantes_cheques`.

La función `address` concatena los componentes disponibles de `domicilio`: calle, número, casa, departamento y comuna. Las fechas se formatean con `es-CL` y zona UTC. El generador usa `top` para situar texto y lo convierte a coordenadas PDF inferiores mediante `y = altura_página - top - tamaño_fuente`; por tanto, un rectángulo de esta tabla no equivale automáticamente a los parámetros de `draw`.

## Contrato de matrícula

Archivo: `CONTRATO-MATRICULA-2027-La-Florida.pdf`. Cuatro páginas de **612 × 792 pt**, sin rotación. Las cajas de guiones indican sus límites tipográficos y no definen por sí mismas el espacio máximo seguro para escribir.

### Página 1: partes y estudiantes

| Espacio | Rectángulo `(x, y, ancho, alto)` | Origen |
|---|---:|---|
| Fecha del contrato | (120.0, 155.8, 122.4, 11.1) | `M.contrato.fecha_firma`; el generador usa la fecha actual si falta. |
| Nombre del responsable | (99.2, 213.2, 122.2, 11.1) | `R.nombre_completo` |
| Calidad, primer tramo | (361.7, 213.2, 50.0, 11.1) | `R.tipo_persona` es una fuente candidata; confirmar la forma de completarlo. |
| Calidad, segundo tramo | (423.8, 213.2, 22.2, 11.1) | La interpretación exacta de este tramo no está determinada. |
| Profesión u oficio | (48.2, 236.3, 122.2, 11.1) | `R.profesion_actividad` |
| RUT | (202.1, 236.3, 122.2, 11.1) | `R.rut` |
| Calle | (444.2, 236.3, 122.3, 11.1) | `R.domicilio.calle` |
| Número | (64.9, 259.3, 33.3, 11.1) | `R.domicilio.numero` |
| Casa | (129.9, 259.3, 16.7, 11.1) | `R.domicilio.casa` |
| Departamento | (181.6, 259.3, 16.7, 11.1) | `R.domicilio.departamento` |
| Comuna | (244.4, 259.3, 38.9, 11.1) | `R.domicilio.comuna` |

Cada fila toma los datos de un estudiante y su matrícula. El lote de generación admite un máximo de cuatro estudiantes.

| Fila | Nombre `(x, y, ancho, alto)` | Curso `(x, y, ancho, alto)` | Origen |
|---|---:|---:|---|
| 1 | (132.0, 365.8, 238.9, 11.1) | (417.4, 365.8, 55.5, 11.1) | `E.nombre_completo` y `M.curso` |
| 2 | (132.0, 389.8, 238.9, 11.1) | (417.4, 389.8, 55.5, 11.1) | Estudiante y matrícula 2 |
| 3 | (132.0, 413.8, 238.9, 11.1) | (417.4, 413.8, 55.5, 11.1) | Estudiante y matrícula 3 |
| 4 | (132.0, 437.8, 238.9, 11.1) | (417.4, 437.8, 55.5, 11.1) | Estudiante y matrícula 4 |

Las páginas 2 y 3 contienen texto y valores preimpresos; no se identificaron espacios vacíos explícitos para completar.

### Página 4: firmas y datos del firmante

| Espacio | Rectángulo `(x, y, ancho, alto)` | Origen |
|---|---:|---|
| Firma madre, padre o tutor | (132.7, 434.5, 138.8, 11.1) | Firma manuscrita; no se genera. |
| Firma representante legal del colegio | (384.6, 434.5, 133.4, 11.1) | Firma manuscrita; no se genera. |
| Huella, borde exterior del recuadro | (51.5, 389.6, 55.4, 88.4) | Huella manual; no se genera. Es un borde vectorial, no un guion. |
| Nombre | (161.3, 518.5, 161.1, 11.1) | Candidato: `R.nombre_completo`; actualmente no se imprime. |
| Cédula de identidad | (156.2, 530.5, 105.6, 11.1) | Candidato: `R.rut`; actualmente no se imprime. |
| Correo electrónico | (208.5, 554.5, 105.6, 11.1) | Candidato: `R.email`; actualmente no se imprime. |
| Fecha: día | (98.1, 590.5, 27.9, 11.1) | Candidato: día de `M.contrato.fecha_firma`; actualmente no se imprime. |
| Fecha: mes | (142.5, 590.5, 77.8, 11.1) | Candidato: mes de `M.contrato.fecha_firma`; actualmente no se imprime. |
| Fecha: año, después de «20» | (245.3, 590.5, 22.2, 11.1) | Candidato: últimos dos dígitos del año de `M.contrato.fecha_firma`; actualmente no se imprime. |

### Diferencias observadas en la implementación

El generador solo escribe en la primera página. Las posiciones actuales de profesión, calle, número, casa, departamento y comuna no corresponden a los guiones medidos para esos datos. Los espacios de calidad, firma y datos de la página 4 requieren una decisión sobre cómo completarlos; las firmas y la huella no deben asumirse como datos automáticamente disponibles.

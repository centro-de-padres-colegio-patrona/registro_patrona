# Informe de campos: Comprobante de matrícula

Plantilla: [COMPROBANTE-DE-MATRICULA-2027-La-Florida.pdf](COMPROBANTE-DE-MATRICULA-2027-La-Florida.pdf). Fuente: [informe_campos_pdf.md](informe_campos_pdf.md).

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

## Comprobante de matrícula

Archivo: `COMPROBANTE-DE-MATRICULA-2027-La-Florida.pdf`. Una página de **612 × 1008 pt**, sin rotación. Los rectángulos son cajas tipográficas de los guiones, no límites exactos para la escritura.

| Espacio | Rectángulo `(x, y, ancho, alto)` | Origen |
|---|---:|---|
| Estudiante 1 | (65.1, 221.3, 345.4, 13.5) | Composición del nombre `E.nombre_completo` y curso `M.curso`. |
| Estudiante 2 | (65.1, 243.8, 345.4, 13.5) | Nombre y curso del estudiante 2. |
| Estudiante 3 | (65.1, 266.3, 345.4, 13.5) | Nombre y curso del estudiante 3. |
| Estudiante 4 | (65.1, 288.8, 345.4, 13.5) | Nombre y curso del estudiante 4. |
| Estudiante 5 | (65.1, 311.2, 345.4, 13.5) | Nombre y curso del estudiante 5; la API limita el lote a cuatro, de modo que esta fila no se utiliza actualmente. |
| Timbre y firma del colegio | (301.8, 423.4, 137.0, 13.5) | Firma y timbre manuales. |
| Nombre del apoderado | (148.2, 667.6, 243.3, 13.5) | Persona de `M.comprobante_matricula.id_apoderado`; si falta, `R.nombre_completo`. |
| Fecha de entrega | (425.4, 667.6, 86.4, 13.5) | `M.comprobante_matricula.fecha_entrega` |
| Firma del apoderado | (85.0, 694.4, 306.8, 13.5) | Firma manuscrita; no se genera. |
| Número de folio | (436.9, 694.4, 76.0, 13.5) | `M.comprobante_matricula.folio` |

El generador dibuja las filas de estudiantes cada 30 pt, mientras que los guiones de la plantilla están separados aproximadamente 22.5 pt. También vuelve a imprimir su numeración, por lo que ambos aspectos requieren revisión visual.

# Informe de campos: Ficha de salud

Plantilla: [Ficha-de-Salud-2027-La-Florida.pdf](Ficha-de-Salud-2027-La-Florida.pdf). Fuente: [informe_campos_pdf.md](informe_campos_pdf.md).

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

## Ficha de salud

Archivo: `Ficha-de-Salud-2027-La-Florida.pdf`. Dos páginas de **612 × 1008 pt**, sin rotación.

### Página 1: datos personales

Los siguientes rectángulos describen los guiones o puntos impresos, no límites exactos para la escritura.

| Espacio | Rectángulo `(x, y, ancho, alto)` | Origen |
|---|---:|---|
| Nombre estudiante | (209.5, 149.2, 252.2, 13.5) | `E.nombre_completo` |
| RUT estudiante | (145.1, 171.6, 252.0, 13.5) | `E.rut` |
| Nacimiento: día | (220.7, 194.2, 22.0, 13.5) | Día de `E.fecha_nacimiento` |
| Nacimiento: mes | (252.3, 194.2, 22.0, 13.5) | Mes de `E.fecha_nacimiento` |
| Nacimiento: año | (284.0, 194.2, 32.8, 13.5) | Año de `E.fecha_nacimiento` |
| Curso o nivel | (185.5, 216.6, 252.1, 13.5) | `M.curso` |
| Domicilio | (169.8, 239.2, 252.1, 13.5) | Composición `address(E)` |
| Teléfono del estudiante | (352.0, 261.6, 120.6, 13.5) | `E.telefono` |
| Nombre del apoderado | (209.5, 306.6, 252.2, 13.5) | `S.nombre_completo` |
| Relación con el estudiante | (246.1, 329.1, 208.4, 13.5) | El generador no la resuelve. `personas.relaciones[].tipo_relacion` es una fuente potencial, pero requiere identificar la relación correcta. |
| Teléfono del apoderado | (222.0, 351.6, 126.0, 13.5) | `S.telefono` |
| Correo del apoderado | (211.0, 374.1, 252.1, 13.5) | `S.email` |

### Página 1: antecedentes médicos

Las columnas interiores para respuestas son **Sí** `x=488.8..516.6` (27.8 pt) y **No** `x=517.1..548.9` (31.8 pt). Las filas siguientes muestran sus bordes verticales; para calcular el área interior se debe descontar aproximadamente 0.5 pt de cada borde. Los campos se encuentran en `F.condiciones_medicas`.

| Pregunta | Y superior–inferior, pt | Altura con bordes, pt | Campo |
|---|---:|---:|---|
| Procesos inflamatorios o infecciones | 466.6–489.5 | 22.9 | `procesos_inflamatorios_o_infecciones` |
| Alergias | 489.5–512.5 | 23.0 | `alergias.presenta`, `.detalle`, `.manifestacion` |
| Disminución de agudeza visual | 512.5–535.6 | 23.1 | `disminucion_agudeza_visual` |
| Hipoacusia | 535.6–558.5 | 22.9 | `hipoacusia` |
| Convulsiones | 558.5–581.5 | 23.0 | `convulsiones` |
| Dificultades osteoarticulares | 581.5–604.4 | 22.9 | `dificultades_osteo_articulares.presenta`, `.detalle` |
| Dificultades neuromusculares | 604.4–627.5 | 23.1 | `dificultades_neuromusculares.presenta`, `.detalle` |
| Diabetes | 650.4–673.4 | 23.0 | `diabetes` |
| Cardiopatías | 673.4–696.5 | 23.1 | `cardiopatias` |
| Asma | 696.5–719.4 | 22.9 | `asma` |
| Otras enfermedades | 719.4–742.4 | 23.0 | `otras_enfermedades` |
| Fracturas recientes | 765.4–788.4 | 23.0 | `fracturas_recientes` |
| Esguinces o luxaciones recientes | 788.4–811.4 | 23.0 | `esguinces_o_luxaciones_recientes` |
| Otras lesiones recientes | 811.4–856.9 | 45.5 | `otras_lesiones_recientes` |
| Intervenciones quirúrgicas | 856.9–902.4 | 45.5 | `intervenciones_quirurgicas` |
| Otra situación determinada por médico | 902.4–925.8 | 23.4 | `otra_situacion_medica` |

Los detalles de texto de las filas médicas no tienen un rectángulo propio separado de la pregunta: sus dimensiones máximas deben definirse visualmente, sin invadir el texto o las casillas. Varias filas de texto tienen casillas Sí/No en la plantilla, pero el esquema almacena texto y no booleanos específicos para todas ellas.

### Página 2: seguro, declaración y firma

| Espacio | Rectángulo `(x, y, ancho, alto)` | Origen |
|---|---:|---|
| Seguro privado: Sí | (121.1, 141.2, 9.5, 14.7) | `F.seguro_salud_privado`; caja del símbolo impreso. |
| Seguro privado: No | (143.4, 141.2, 9.5, 14.7) | Mismo campo; caja del símbolo impreso. |
| Centro de convenio | (85.1, 197.0, 441.9, 1.6) | `F.centro_convenio`; línea vectorial, no altura de texto. |
| Centro de traslado de emergencia | (85.1, 256.6, 441.9, 1.5) | `F.centro_traslado_emergencia`; línea vectorial, no altura de texto. |
| Cobertura Isapre | (85.1, 306.7, 9.5, 14.7) | `F.cobertura_salud`; caja del símbolo impreso. |
| Cobertura Fonasa | (187.2, 306.7, 9.5, 14.7) | Mismo campo; caja del símbolo impreso. |
| Nombre del estudiante en declaración | (314.3, 353.1, 195.5, 13.5) | `E.nombre_completo`; puntos impresos. |
| Curso en declaración | (512.2, 353.1, 83.5, 13.5) | `M.curso`; caja que incluye la etiqueta «Curso», no solo el espacio. Delimitar visualmente antes de usarla. |
| Firma del apoderado | (152.7, 579.2, 137.1, 13.4) | Firma manuscrita. |
| RUT del firmante | (140.0, 601.6, 148.2, 13.5) | `S.rut` |
| Fecha: día | (153.0, 624.2, 22.0, 13.4) | Día de `F.fecha_firma` |
| Fecha: mes | (184.6, 624.2, 22.1, 13.4) | Mes de `F.fecha_firma` |
| Fecha: año | (216.2, 624.2, 33.0, 13.4) | Año de `F.fecha_firma` |

La declaración de veracidad, el uso en emergencia y la autorización deportiva figuran como texto preimpreso, sin casillas independientes. En la base existen los booleanos `F.declaracion_veracidad`, `F.autoriza_uso_en_emergencia`, `F.certifica_aptitud_educacion_fisica` y `F.autoriza_actividades_deportivas`, pero el generador no los utiliza al dibujar la plantilla.

### Diferencias observadas en la implementación

- En la primera página, el generador usa las mismas coordenadas `x=275` para varios datos que tienen guiones con inicios diferentes. Además, imprime la fecha completa en lugar de tratar por separado día, mes y año.
- En las preguntas médicas, algunos detalles se dibujan en filas distintas de las medidas: por ejemplo, osteoarticular en `top=535` frente a la fila `581.5–604.4`, y neuromuscular en `top=557` frente a `604.4–627.5`.
- En la segunda página, se dibuja el seguro en `(230, 155)`, lejos de las opciones impresas. El nombre de la declaración se dibuja en `x=121`, frente al espacio medido desde `x=314.3`.
- En las respuestas médicas, el generador usa `Boolean(valor)` y representa un valor ausente como «No»; el seguro ausente también se representa como «No». Se debe definir explícitamente el tratamiento de datos no informados antes de corregirlo.

# Informe de campos de las plantillas de matrícula 2027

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

### Dimensiones de las plantillas

| Plantilla | Páginas | Dimensiones de cada página |
|---|---:|---:|
| Contrato de matrícula | 4 | 612 × 792 pt |
| Comprobante de matrícula | 1 | 612 × 1008 pt |
| Comprobante de cheques | 1 | 612 × 1008 pt |
| Ficha de matrícula | 3 | 612 × 792 pt |
| Ficha de salud | 2 | 612 × 1008 pt |

Todas las páginas tienen rotación 0°. Las medidas de las plantillas se obtuvieron de su geometría PDF; las posiciones de los guiones se extrajeron del texto y las de las tablas se contrastaron con las líneas vectoriales.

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

## Ficha de matrícula

Archivo: `FICHA-DE-MATRICULA-2027-La-Florida.pdf`. Tres páginas, cada una de **612 × 792 pt**, sin rotación.

### Página 1: estudiante

Las siguientes cajas corresponden a los guiones impresos. La altura es la del rectángulo tipográfico de la línea, no una altura máxima visualmente certificada.

| Espacio | Rectángulo `(x, y, ancho, alto)` | Origen de la información |
|---|---:|---|
| Nombre completo | (78.0, 167.2, 384.7, 11.0) | `E.nombre_completo` |
| Fecha de nacimiento | (181.9, 184.5, 50.1, 11.0) | `E.fecha_nacimiento`, formateada |
| RUT | (272.0, 184.5, 65.1, 11.0) | `E.rut` |
| Edad al 31/03/2027 | (438.8, 184.2, 18.2, 11.2) | `M.edad_al_31_03` |
| Dirección: calle | (137.6, 201.7, 150.2, 11.0) | `E.domicilio.calle` |
| Número | (314.0, 201.7, 55.0, 11.0) | `E.domicilio.numero` |
| Casa | (107.0, 218.9, 35.2, 11.0) | `E.domicilio.casa` |
| Departamento | (182.0, 218.9, 89.9, 11.0) | `E.domicilio.departamento` |
| Comuna | (324.1, 218.9, 90.1, 11.0) | `E.domicilio.comuna` |
| Curso | (235.4, 236.2, 90.2, 11.0) | `M.curso` |
| Teléfono | (387.7, 236.2, 90.2, 11.0) | `E.telefono` |
| Jardín o colegio de procedencia | (316.8, 253.5, 149.8, 11.0) | `M.colegio_procedencia` |
| Diagnóstico relevante | (78.0, 327.3, 150.4, 12.5) | `M.diagnostico_relevante` |

**Personas con quien vive:** tabla con dos columnas interiores aproximadas: nombre `x=78.5..318.7` (ancho 240.2 pt) y relación `x=319.2..559.4` (ancho 240.2 pt). Las filas interiores empiezan en `y=403.9, 423.5, 442.9, 462.4, 481.8, 501.4` y terminan respectivamente en `423.0, 442.4, 461.9, 481.3, 500.9, 520.3`; alturas aproximadas 18.9–19.5 pt. Las primeras cuatro muestran guiones impresos. Datos: `M.personas_con_quien_vive[i].nombre_completo` y `.tipo_relacion`. El generador solo usa los primeros cuatro elementos.

**Contactos de emergencia:** tabla con cuatro filas interiores, `y=597.6..616.6`, `617.0..636.0`, `636.5..655.4` y `655.9..674.9` (alturas de 19.0, 19.0, 18.9 y 19.0 pt). Columnas aproximadas: prioridad `x=78.5..128.4` (49.9 pt), nombre `128.9..255.5` (126.6 pt), relación `256.0..360.6` (104.6 pt), teléfono `361.1..459.8` (98.7 pt) y celular `460.3..559.4` (99.1 pt). Las prioridades 1–4 ya están impresas en la plantilla; los datos provienen de `M.contactos_emergencia[i]` (`prioridad`, `nombre_completo`, `relacion`, `telefono`, `celular`). El generador vuelve a dibujar la prioridad y limita el arreglo a cuatro filas.

### Página 2: responsable y segundo progenitor

| Espacio | Rectángulo `(x, y, ancho, alto)` | Origen |
|---|---:|---|
| Responsable: nombre | (182.5, 225.9, 85.0, 11.0) | `R.nombre_completo` |
| Responsable: RUT | (110.6, 243.0, 84.9, 11.0) | `R.rut` |
| Responsable: madre / padre / tutor legal | Marcas impresas junto a las opciones en `y=260.3..271.3`: madre `x=352.1..362.0`, padre cerca de `x=394..405`, tutor cerca de `x=464..474` | `R.tipo_persona` podría indicar la opción; el generador no dibuja estas marcas. Validar las dos últimas posiciones visualmente. |
| Responsable: correo electrónico | (78.0, 312.0, 449.7, 11.0) | `R.email` |
| Responsable: celular | (143.0, 346.6, 85.1, 11.0) | `R.telefono` |
| Responsable: profesión | (255.2, 363.9, 85.1, 11.0) | `R.profesion_actividad` |
| Responsable: lugar de trabajo | (181.0, 381.0, 85.1, 11.0) | `R.lugar_trabajo` |
| Responsable: teléfono de trabajo | (204.4, 398.3, 85.0, 11.0) | `R.telefono_trabajo` |
| Responsable: dirección | (318.1, 415.6, 85.0, 11.0) | Composición `address(R)`; la plantilla la solicita si difiere de la del estudiante. |
| Segundo progenitor: nombre | (182.5, 479.3, 85.0, 11.0) | `P2.nombre_completo` |
| Segundo progenitor: RUT | (110.6, 496.6, 84.9, 11.0) | `P2.rut` |
| Segundo progenitor: madre / padre | Opciones impresas junto a `x=361.7..400.3` y `x=402.8..438.1`, `y=496.6..507.6` | `P2.tipo_persona` podría indicar la opción; no se dibuja actualmente. Posición de marca por validar. |
| Segundo progenitor: profesión | (255.2, 513.7, 85.1, 11.0) | `P2.profesion_actividad` |
| Segundo progenitor: lugar de trabajo | (181.0, 531.0, 85.1, 11.0) | `P2.lugar_trabajo` |
| Segundo progenitor: teléfono de trabajo | (204.4, 548.3, 85.0, 11.0) | `P2.telefono_trabajo` |
| Segundo progenitor: celular | (129.2, 565.6, 85.2, 11.0) | `P2.telefono` |
| Segundo progenitor: correo | (334.7, 565.6, 85.1, 11.0) | `P2.email` |
| Segundo progenitor: dirección | (318.1, 582.7, 85.0, 11.0) | Composición `address(P2)`; la plantilla la solicita si difiere de la del estudiante. |

### Página 3: apoderado y declaración

| Espacio | Rectángulo `(x, y, ancho, alto)` | Origen |
|---|---:|---|
| Apoderado: nombre | (182.5, 168.9, 120.0, 11.0) | `AS.nombre_completo` |
| Apoderado: RUT | (110.6, 186.1, 119.9, 11.0) | `AS.rut` |
| Apoderado: relación con el alumno | (259.1, 203.4, 120.1, 11.0) | El generador usa `AS.tipo_persona`; este campo describe el tipo de persona, no necesariamente el parentesco. La relación requiere revisión. |
| Apoderado: celular | (129.2, 220.6, 85.2, 11.0) | `AS.telefono` |
| Apoderado: correo | (334.7, 220.6, 120.0, 11.0) | `AS.email` |
| Apoderado: profesión | (255.2, 237.9, 120.0, 11.0) | `AS.profesion_actividad` |
| Apoderado: lugar de trabajo | (181.0, 255.1, 120.0, 11.0) | `AS.lugar_trabajo` |
| Apoderado: teléfono de trabajo | (430.0, 255.1, 89.9, 11.0) | `AS.telefono_trabajo` |
| Apoderado: dirección | (134.9, 272.4, 120.0, 11.0) | Componentes de `AS.domicilio`, excluyendo comuna; actualmente se usa `address(AS)` en una sola ubicación. |
| Apoderado: comuna | (309.8, 272.4, 120.1, 11.0) | `AS.domicilio.comuna`; no se dibuja separadamente. |
| Firma del apoderado | (114.8, 306.9, 120.1, 11.0) | Firma manuscrita; no generada. |
| Fecha junto a firma del apoderado | (328.3, 306.9, 120.1, 11.0) | No hay un campo específico asociado por el generador; definir la fecha antes de automatizar. |
| Declaración: nombre | (99.0, 665.7, 192.3, 12.2) | Podría corresponder a `R.nombre_completo`; no se completa actualmente. |
| Declaración: firma y RUT | (346.0, 665.7, 192.3, 12.2) | Firma manuscrita; `R.rut` podría imprimirse si se decide. No se completa actualmente. |
| Declaración: padre / madre / tutor legal | Opciones impresas aproximadamente en `x=100..247`, `y=703.3..715.8` | `R.tipo_persona` podría indicar la opción; no se marca actualmente. |

### Diferencias observadas en la implementación

- En la página 1, el diagnóstico se dibuja con `top=307`, mientras que la línea disponible se encuentra en torno a `y=327.3`; puede superponerse al texto de la pregunta.
- La tabla de convivientes tiene un paso vertical cercano a 19.5 pt, pero el código usa 23 pt y empieza en `top=399`. La tabla de contactos tiene un paso cercano a 19.4 pt, mientras que el código usa 22 pt y vuelve a imprimir los números de prioridad ya impresos.
- En las páginas 2 y 3, varias coordenadas del código difieren de los guiones medidos; por ejemplo, el RUT del responsable se dibuja en `x=180, top=250`, pero su línea empieza en `x=110.6, y=243.0`. Estas diferencias requieren cotejo visual y una prueba con datos de distintas longitudes.

## Comprobante de cheques

Archivo: `COMPROBANTE-CHEQUES-2027-La-Florida.pdf`. Una página de **612 × 1008 pt**, sin rotación.

### Datos y firmas

Las cajas son las de los guiones impresos; sus alturas no son límites de entrada definidos en el PDF.

| Espacio | Rectángulo `(x, y, ancho, alto)` | Origen |
|---|---:|---|
| Alumno(s) | (131.5, 233.9, 198.0, 12.2) | `C.alumnos[].nombre_completo` |
| Curso(s) | (376.0, 233.9, 66.1, 12.2) | `C.alumnos[].curso` |
| Cantidad de cheques | (145.7, 259.2, 22.1, 12.2) | `C.total_cheques`; el generador usa la cantidad de elementos si el campo es nulo. |
| Monto total | (299.5, 259.2, 115.5, 12.2) | `C.monto_total`, formateado como número chileno. |
| Banco | (264.9, 309.8, 187.1, 12.3) | `C.banco` |
| Cuenta corriente | (137.2, 335.0, 308.1, 12.3) | `C.cuenta_corriente` |
| Nombre del titular | (234.0, 360.4, 209.1, 12.2) | `C.nombre_titular_cuenta` |
| RUT del titular | (71.5, 385.7, 137.6, 12.2) | `C.rut_titular_cuenta` |
| Teléfono del titular | (257.4, 385.7, 181.5, 12.2) | `C.telefono_titular_cuenta` |
| Correo del titular | (86.2, 411.0, 352.1, 12.2) | `C.email_titular_cuenta` |
| Nombre y firma madre, padre o tutor | (118.6, 800.4, 165.1, 12.2) | Firma manuscrita; existe `C.id_persona_firmante`, pero no se imprime. |
| Firma y timbre del colegio | (327.7, 800.4, 170.6, 12.2) | Firma y timbre manuales. |
| Fecha | (76.1, 914.3, 115.5, 12.2) | Existe `C.fecha_firma` histórica, pero no se imprime. |

El generador actual concatena cada nombre y curso en una sola cadena, aunque la plantilla dispone de espacios separados.

### Detalle de cheques

Los límites interiores medidos de las columnas son: monto `x=121.8..205.4` (83.6 pt), fecha `205.9..283.3` (77.4 pt), número `283.8..389.6` (105.8 pt) y observaciones `390.1..559.8` (169.7 pt). Las alturas siguientes incluyen los bordes de la tabla; excluir aproximadamente 0.5 pt de cada borde para el interior. En cada fila se usan `C.cheques[i].monto`, `.fecha`, `.numero_cheque` y `.observaciones`.

| Fila preimpresa | Y superior–inferior, pt | Altura con bordes, pt |
|---|---:|---:|
| Marzo | 488.2–501.4 | 13.2 |
| Abril | 501.4–515.6 | 14.2 |
| Mayo | 515.6–528.7 | 13.1 |
| Junio | 528.7–541.9 | 13.2 |
| Julio | 541.9–555.0 | 13.1 |
| Agosto | 555.0–568.2 | 13.2 |
| Septiembre | 568.2–581.4 | 13.2 |
| Octubre | 581.4–594.5 | 13.1 |
| Noviembre | 594.5–607.7 | 13.2 |
| Diciembre | 607.7–620.8 | 13.1 |
| Enero | 620.8–634.4 | 13.6 |

El mes ya está impreso; aunque `C.cheques[].mes` existe, el generador ubica los cheques por índice, no por mes. Usa `top=470 + índice × 19`, distinto de las filas medidas, por lo que corresponde revisar la alineación progresiva. También coloca la cantidad de cheques en `x=195`, fuera del guion medido.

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

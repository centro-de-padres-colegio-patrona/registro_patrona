# Informe de campos: Ficha de matrícula

Plantilla: [FICHA-DE-MATRICULA-2027-La-Florida.pdf](FICHA-DE-MATRICULA-2027-La-Florida.pdf). Fuente: [informe_campos_pdf.md](informe_campos_pdf.md).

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
| Segundo progenitor: madre | (386.9, 496.4, 14.4, 10.5) | Opcional: marcar con X solo una opción si se completan más datos de la sección. `P2.tipo_persona` podría indicar la opción; no se dibuja actualmente. |
| Segundo progenitor: padre | (424.7, 496.4, 14.4, 10.5) | Opcional: marcar con X solo una opción si se completan más datos de la sección. `P2.tipo_persona` podría indicar la opción; no se dibuja actualmente. |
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
| Fecha junto a firma del apoderado | (328.3, 306.9, 120.1, 11.0) | No hay un campo específico asociado por el generador; definir la fecha antes de automatizar. |
| Declaración: nombre | (99.0, 665.7, 192.3, 12.2) | Podría corresponder a `R.nombre_completo`; no se completa actualmente. |
| Declaración: firma y RUT | (346.0, 665.7, 192.3, 12.2) | Firma manuscrita; `R.rut` podría imprimirse si se decide. No se completa actualmente. |
| Declaración: padre | (126.8, 704.4, 13.0, 10.5) | Marcar con X si firma el padre; no se marca actualmente. |
| Declaración: madre | (169.3, 704.4, 13.0, 10.5) | Marcar con X si firma la madre; no se marca actualmente. |
| Declaración: tutor legal | (235.2, 704.4, 13.0, 10.5) | Marcar con X si firma el tutor legal; no se marca actualmente. |

### Diferencias observadas en la implementación

- En la página 1, el diagnóstico se dibuja con `top=307`, mientras que la línea disponible se encuentra en torno a `y=327.3`; puede superponerse al texto de la pregunta.
- La tabla de convivientes tiene un paso vertical cercano a 19.5 pt, pero el código usa 23 pt y empieza en `top=399`. La tabla de contactos tiene un paso cercano a 19.4 pt, mientras que el código usa 22 pt y vuelve a imprimir los números de prioridad ya impresos.
- En las páginas 2 y 3, varias coordenadas del código difieren de los guiones medidos; por ejemplo, el RUT del responsable se dibuja en `x=180, top=250`, pero su línea empieza en `x=110.6, y=243.0`. Estas diferencias requieren cotejo visual y una prueba con datos de distintas longitudes.

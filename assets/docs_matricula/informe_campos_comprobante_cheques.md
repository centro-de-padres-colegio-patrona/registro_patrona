# Informe de campos: Comprobante de cheques

Plantilla: [COMPROBANTE-CHEQUES-2027-La-Florida.pdf](COMPROBANTE-CHEQUES-2027-La-Florida.pdf). Fuente: [informe_campos_pdf.md](informe_campos_pdf.md).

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

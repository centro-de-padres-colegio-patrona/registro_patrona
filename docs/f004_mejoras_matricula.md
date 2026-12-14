# F004: Mejoras y mapeo de documentos de matrícula

## Cambios del formulario

- Las fechas de firma del contrato, ficha de salud y comprobante de cheques se asignan con la fecha local de emisión y quedan de solo lectura. Al editar un registro se conserva la fecha guardada.
- La autorización de educación física y actividades deportivas se pregunta una sola vez por estudiante. Para mantener compatibilidad con los registros existentes, la respuesta se persiste en los campos `certifica_aptitud_educacion_fisica` y `autoriza_actividades_deportivas` de matrícula y ficha de salud. En registros anteriores, la casilla combinada se marca solo si ambas respuestas eran afirmativas.
- El RUT de la firma de la ficha de salud se toma de la persona seleccionada como `salud_firmante`; no se solicita ni se guarda un RUT independiente.

## Mapeo de datos observados en los PDF

Los identificadores de etiqueta de esta tabla son nombres estables para relacionar cada dato del formulario con el campo de base de datos. Los PDF incluidos son plantillas estáticas; este mapeo documenta los datos fuente y no agrega un generador ni modifica los archivos PDF.

### Contrato de prestación de servicios educacionales

Archivo: `assets/docs_matricula/CONTRATO-MATRICULA-2027-La-Florida.pdf`

| Etiqueta | Dato del documento | Fuente |
| --- | --- | --- |
| `contrato.fecha_firma` | Fecha del encabezado y firma del contrato | `matriculas.contrato.fecha_firma` |
| `apoderado.nombre` | Nombre de la madre, padre o tutor legal | `personas.nombre_completo`, rol `id_responsable_legal` |
| `apoderado.profesion` | Profesión u oficio | `personas.profesion_actividad` |
| `apoderado.rut` | RUT del apoderado | `personas.rut`, rol `id_responsable_legal` |
| `apoderado.domicilio` | Calle, número, casa/departamento y comuna | `personas.domicilio.{calle,numero,casa,departamento,comuna}` |
| `estudiantes.nombre_curso` | Nombre y curso de cada estudiante matriculado | `personas.nombre_completo` y `matriculas.curso`, asociado a `comprobante_cheques.alumnos` |
| `contrato.vigencia` | Inicio y término de vigencia | `matriculas.contrato.{fecha_inicio_vigencia,fecha_termino_vigencia}` |
| `contrato.declaraciones` | Aceptaciones y autorizaciones del contrato | `matriculas.declaraciones` |

### Comprobante de matrícula

Archivo: `assets/docs_matricula/COMPROBANTE-DE-MATRICULA-2027-La-Florida.pdf`

| Etiqueta | Dato del documento | Fuente |
| --- | --- | --- |
| `comprobante_matricula.estudiantes` | Nombre y curso de cada alumno | `comprobantes_cheques.alumnos[]` |
| `comprobante_matricula.anio_escolar` | Año escolar indicado | `matriculas.anio_escolar` |
| `comprobante_matricula.apoderado` | Nombre del apoderado que recibe el comprobante | `personas.nombre_completo`, rol `comprobante_matricula.id_apoderado` |
| `comprobante_matricula.fecha_entrega` | Fecha de entrega | `matriculas.comprobante_matricula.fecha_entrega` |
| `comprobante_matricula.folio` | Número de folio | `matriculas.comprobante_matricula.folio` |

### Comprobante de recibo de cheques

Archivo: `assets/docs_matricula/COMPROBANTE-CHEQUES-2027-La-Florida.pdf`

| Etiqueta | Dato del documento | Fuente |
| --- | --- | --- |
| `cheques.alumnos_cursos` | Alumnos y cursos asociados | `comprobantes_cheques.alumnos[]` |
| `cheques.total_cheques` | Cantidad de cheques | `comprobantes_cheques.total_cheques` |
| `cheques.monto_total` | Monto total en pesos | `comprobantes_cheques.monto_total` |
| `cheques.banco` | Banco emisor | `comprobantes_cheques.banco` |
| `cheques.cuenta_corriente` | Número de cuenta corriente | `comprobantes_cheques.cuenta_corriente` |
| `cheques.titular` | Nombre, RUT, teléfono y correo del titular | `comprobantes_cheques.{nombre_titular_cuenta,rut_titular_cuenta,telefono_titular_cuenta,email_titular_cuenta}` |
| `cheques.detalle[]` | Mes, monto, fecha, número y observaciones de cada cheque | `comprobantes_cheques.cheques[]` |
| `cheques.fecha_firma` | Fecha de firma del comprobante | `comprobantes_cheques.fecha_firma` |

### Ficha de matrícula

Archivo: `assets/docs_matricula/FICHA-DE-MATRICULA-2027-La-Florida.pdf`

| Etiqueta | Dato del documento | Fuente |
| --- | --- | --- |
| `estudiante.datos_personales` | Nombre, fecha de nacimiento, RUT, edad, dirección y teléfono | `personas.{nombre_completo,fecha_nacimiento,rut,domicilio,telefono}` y `matriculas.edad_al_31_03` |
| `estudiante.curso_procedencia` | Curso de matrícula y colegio de procedencia | `matriculas.{curso,colegio_procedencia}` |
| `estudiante.diagnostico` | Diagnóstico relevante para el desarrollo escolar | `matriculas.diagnostico_relevante` |
| `estudiante.convivientes[]` | Nombre y relación de quienes viven con el estudiante | `matriculas.personas_con_quien_vive[]` |
| `estudiante.contactos_emergencia[]` | Prioridad, nombre, relación, teléfono y celular | `matriculas.contactos_emergencia[]` |

### Ficha de salud e información del estudiante

Archivo: `assets/docs_matricula/Ficha-de-Salud-2027-La-Florida.pdf`

| Etiqueta | Dato del documento | Fuente |
| --- | --- | --- |
| `salud.estudiante` | Nombre, RUT, nacimiento, curso, domicilio y teléfono | `personas.{nombre_completo,rut,fecha_nacimiento,domicilio,telefono}` asociada a `fichas_salud.id_estudiante`, más `matriculas.curso` |
| `salud.apoderado` | Nombre, relación, teléfono y correo del apoderado | `personas` asociada a `fichas_salud.id_apoderado_firmante` |
| `salud.antecedentes` | Procesos inflamatorios, alergias, visión, audición, convulsiones, dificultades osteoarticulares/neuromusculares | `fichas_salud.condiciones_medicas` |
| `salud.enfermedades` | Diabetes, cardiopatías, asma y otras enfermedades | `fichas_salud.condiciones_medicas.{diabetes,cardiopatias,asma,otras_enfermedades}` |
| `salud.otras_condiciones` | Fracturas, esguinces, lesiones, intervenciones y otras situaciones | `fichas_salud.condiciones_medicas` |
| `salud.cobertura` | Seguro, cobertura, centro de convenio y traslado de emergencia | `fichas_salud.{seguro_salud_privado,cobertura_salud,centro_convenio,centro_traslado_emergencia}` |
| `salud.firmante` | RUT y fecha de firma del apoderado | `personas.rut` del `id_apoderado_firmante` y `fichas_salud.fecha_firma` |
| `salud.autorizaciones` | Veracidad, emergencia y autorización conjunta de educación física/deportes | `fichas_salud.{declaracion_veracidad,autoriza_uso_en_emergencia,certifica_aptitud_educacion_fisica,autoriza_actividades_deportivas}` |

## Checklist

Implementation Status: Implemented (branch F004-some-improvements)
Manual Test Status: Pending

# F012: Generar documentos PDF de matrícula

El botón **Generar documentos PDF** se habilita cuando los datos de las matrículas están guardados y no hay cambios pendientes. La generación no guarda datos; muestra su estado y bloquea solicitudes simultáneas. La API solo acepta matrículas existentes de la organización indicada y usa las plantillas originales de `assets/docs_matricula`.

El PDF incluye una copia del contrato, el comprobante de matrícula y el comprobante de cheques, seguida por una ficha de matrícula y una ficha de salud para cada estudiante seleccionado. Los datos se imprimen sobre los espacios en blanco de las plantillas; los campos que requieren firma manuscrita permanecen disponibles para impresión.
La plantilla de contrato tiene cuatro espacios para estudiantes, por lo que la generación permite seleccionar hasta cuatro matrículas a la vez.
Los documentos y sus capas intermedias se generan en memoria, sin crear archivos temporales.
Las fechas completadas en el contrato corresponden a la fecha de generación en UTC, independientemente de la fecha de firma guardada.

| Plantilla | Datos incluidos |
| --- | --- |
| `CONTRATO-MATRICULA-2027-La-Florida.pdf` | Fecha del contrato, responsable legal, RUT, profesión, domicilio y hasta cuatro estudiantes con su curso. |
| `COMPROBANTE-DE-MATRICULA-2027-La-Florida.pdf` | Estudiantes y cursos, responsable que recibe el comprobante, fecha de entrega y folio. |
| `COMPROBANTE-CHEQUES-2027-La-Florida.pdf` | Estudiantes, cantidad y monto total, banco, cuenta, titular y detalle de cheques. |
| `FICHA-DE-MATRICULA-2027-La-Florida.pdf` | Datos personales y domicilio del estudiante, matrícula, convivientes, contactos de emergencia y responsable legal. |
| `Ficha-de-Salud-2027-La-Florida.pdf` | Datos del estudiante, curso, contacto del apoderado, antecedentes médicos, cobertura y datos del firmante. |

La fecha de firma del comprobante de cheques se eliminó del formulario y no se envía en nuevos guardados. La fecha histórica existente en la base de datos no se modifica.

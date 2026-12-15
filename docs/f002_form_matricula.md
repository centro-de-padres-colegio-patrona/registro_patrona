# F002: Diseño del formulario de matrícula

## Objetivo

`views/form_matricula.html` permite crear y actualizar desde una sola pantalla la información definida por F001: personas, matrícula, ficha de salud y comprobante de cheques. La presentación utiliza secciones en tarjetas, filas adaptables y controles responsivos, siguiendo el estilo de `views/mis_datos.html`.

## Acceso y organización

El servidor sirve `views/` como contenido estático, por lo que el formulario está disponible en `/form_matricula.html`. Acepta `id_organizacion` como parámetro de URL; si no se proporciona, utiliza `cpa_patrona`. La selección de matrícula existente puede preseleccionarse con `id_matricula`.

El formulario obtiene la clave de API desde `/api/config` y la envía en la cabecera `x-api-key` para las operaciones sobre F001. Los mensajes de carga, éxito y error se muestran en la página.

Los cambios del formulario se guardan automáticamente como borrador en `matricula_borradores`, asociados al identificador autenticado del usuario y a la organización. Al volver a abrir el formulario se recupera el último borrador; para iniciar otro registro se puede limpiar el formulario. El borrador se conserva después de guardar y se actualiza con el identificador de la matrícula definitiva.

## Datos y operaciones

| Sección | Colección | Operación |
| --- | --- | --- |
| Personas y sus relaciones | `personas` | Crea nuevas personas o actualiza personas seleccionadas, incluyendo domicilio, contacto, actividad y relaciones. Los roles asignados conectan las personas con la matrícula y sus documentos. |
| Matrícula | `matriculas` | Crea o actualiza los datos del estudiante, año y curso, convivencia, contactos de emergencia, contrato, declaraciones y comprobante. |
| Salud | `fichas_salud` | Crea o actualiza antecedentes médicos, cobertura, autorizaciones y firma. |
| Cheques | `comprobantes_cheques` | Crea o actualiza titular, cuenta, cheques y firma; conserva los otros estudiantes asociados al comprobante seleccionado. |

Las rutas consumidas son `GET/POST/PUT /api/personas`, `GET/POST/PUT /api/info_matricula/matriculas`, `GET/POST/PUT /api/info_matricula/fichas_salud` y `GET/POST/PUT /api/info_matricula/comprobantes_cheques`. Las consultas y escrituras se limitan a `id_organizacion`.

El borrador usa `GET/PUT /api/matricula/borrador` y solo permite acceso a una sesión autenticada. El servidor obtiene el identificador del usuario desde la sesión; no acepta un ID de usuario proporcionado por el cliente.

Sin sesión, el formulario limpia el almacenamiento del navegador y redirige la ventana principal a `/logout`, incluso cuando se abre dentro del panel o con `id_matricula`.

El curso y la sección se seleccionan por separado y se guardan juntos en el campo existente `curso` (por ejemplo, `2MB`). Los cursos anteriores que no correspondan a la lista se conservan al editarlos. Las relaciones de adultos, convivientes y contactos usan las mismas opciones; «Otro» permite especificar un texto. Se mantienen los valores libres y relaciones anteriores al cargar registros o borradores.

## Edición

El selector lista las matrículas de la organización. Al cargar una existente, se consultan su ficha de salud y comprobante asociado, y se precargan los datos en cada sección. El botón «Guardar datos» está desactivado hasta que se modifica el formulario y se desactiva inmediatamente al iniciar el guardado. Al finalizar correctamente, crea o actualiza las cuatro colecciones usando los identificadores devueltos por F001; un error permite volver a intentar.

## Validaciones

Se requiere una sola persona marcada como estudiante, nombre completo para cada persona, y año escolar. Los roles de responsable, segundo progenitor, apoderado suplente y firmantes aceptan como máximo una persona. Los errores HTTP y de validación se notifican en el formulario y en la consola.

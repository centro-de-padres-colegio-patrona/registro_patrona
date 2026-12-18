# F001: Crear el esquema de datos para completar los documentos de matricula

## Requirement:
Este requerimiento se implementa en el branch tenant, por lo tanto los cambios se agregan en un branch a partir de 'tenant' el pull request es hacia 'tenant'
En la carpeta assets/docs_matricula se encuentran cinco documentos docx. Se deen analizar y obtener todos los campos que se deben completar. Luego se debe determinar que campos piden la misma informacion y crear las colecciones en la base de datos. 
Crear la coleccion 'personas'. En esta coleccion debe tener los campos:
- id_organizacion
- nombre_completo
- tipo_persona (enum apoderado, estudiante, familiar)
- email (opcional)
- fecha_creacion
- fecha_actializacion
- relaciones: Arreglo de
    nombre_completo
    tipo_relacion: enum padre, madre, familiar, apoderado, hijo
    es_apoderado: boolean

Agregar ademas los campos que se deriben del analisis de los documentos.
Ademas, a partir del analisis puede haber informacion que no corresponde agregarla en la coleccion persona, por lo tanto, se debe crear las colecciones que sean necesarias, y agregar los campos que permitan relacionar con personas. Siempre incluir id_organizacion en cualquier nueva coleccion

Todos los esquemas se deben agregar en backend/db_support.js

Se debe crear un archivo nuevo en backend llamado api_personas.js, para implementar los endpoints crear, actualizar y eliminar personas, y los que sean necesarios

Se debe crear el archivo backend/api_info_matricula.js para implementar los endpoint necesarios para crear, actualizar y eliminar registros en las colecciones creadas

Se debe agregar smoke tests en backend/test_api.js

Se debe integrar las nuevas api_***.js en src/server.js, siguiendo el patron de las lineas 380 a 410.



## Checklist:
Implementation Status: Merged
Manual Test Status: Pending


# F002: Crear formulario de matricula

Implementar en un nuevo archivo: views/form_matricula.html, el cual permite crear y actualizar todos los datos correspondiente a F001. 
El formulario de matricula debe tener el aspecto que usa views/mis_datos.html

Ademas, crear en docs/ los documentos de especificaciones de diseno de cada implementacion.

Finalmente, actualizar la seccion ## Checklist de F002

## Checklist:
Implementation Status: Implemented (branch f002-formulario-matricula)
Manual Test Status: Pending


# F003: Reestructuracion del Formulario de Matricula

Este requerimiento se implementa en el branch tenant, por lo tanto los cambios se agregan en un branch a partir de 'tenant' el pull request es hacia 'tenant'

Una vez implementado, generar el pull request.

Se debe reestructurar views/form_matricula.html.

Primero se debe presentar la seccion de Estudiante, donde se presentan todos los casilleros de informacion del estudiante. Lo que corresponde a Datos de Matricula y Ficha de Salud, se debe mover a esta seccion, y al final un boton de agregar estudiante. Ademá, el año escolar corresponde es el proximo, es decir, 2027

Segunda seccion: Madre, Padre o Tutor Legal. Ademas agregar un checkbox para definir el si es apoderado de o de los estudiantes

La seccion de cheques esta correcta.

## Checklist:
Implementation Status: Implemented (branch f003-reestructuracion-formulario)
Manual Test Status: Pending


# B003: Error en Formulario matricula

## Descripcion: 
Al hacer click en la opcion Formulario de Matricula en el panel lateral izquierdo, aparece el siguiente mensaje: Formulario de matrícula
Complete los datos del estudiante, sus apoderados y los antecedentes requeridos para la matrícula.

No fue posible cargar el formulario: Cannot read properties of null (reading 'content')
Cannot read properties of null (reading 'content')

Los mensajes de log de consola del formulario:
authenticated:295 cargarContenido: url= mis_datos.html?id_evento=fiesta_chilena_2026&id_organizacion=cpa_patrona emailUsuario= l.herreramena@gmail.com
 Inicializando página mis_datos.html...
 DOM fully loaded and parsed. Setting up form change detection.
authenticated:295 cargarContenido: url= form_matricula.html?id_organizacion=cpa_patrona emailUsuario= l.herreramena@gmail.com
form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:1394 [form_matricula] Error de inicialización: TypeError: Cannot read properties of null (reading 'content')
    at addRepeatRow (form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:946:38)
    at form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:443:11
    at Array.forEach (<anonymous>)
    at initializeStudentCard (form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:440:49)
    at initialize (form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:1383:9)
initialize @ form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:1394

Buscar solucion al problema. Agregar mensajes de logs a console.

## Solución
Las listas de convivientes y contactos reciben IDs únicos al inicializar cada estudiante. `addRepeatRow` ahora resuelve el ID base de la lista para seleccionar la plantilla correcta y registra detalles en consola para la lista y la plantilla usadas. También informa claramente si no encuentra la lista o su plantilla.

## Checklist
Implementation Status: Implemented (branch B003-error-form-matricula)
Manual Test Status: Pending


# B003-002:

## Descripcion:
Al hacer click en la opcion Formulario de Matricula en el panel lateral izquierdo, aparece el siguiente mensaje: 
Complete los datos del estudiante, sus apoderados y los antecedentes requeridos para la matrícula.

No fue posible cargar el formulario: Cannot set properties of null (setting 'value')
Cannot set properties of null (setting 'value')

Los mensajes de log de consola del formulario:
authenticated:295 cargarContenido: url= form_matricula.html?id_organizacion=cpa_patrona emailUsuario= l.herreramena@gmail.com
form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:1402 [form_matricula] Inicializando formulario: {organization: 'cpa_patrona'}
form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:1414 [form_matricula] Datos iniciales cargados: {personas: 0, matriculas: 0}
form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:1429 [form_matricula] Error de inicialización: TypeError: Cannot set properties of null (setting 'value')
    at set (form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:1129:65)
    at populateHealth (form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:1130:7)
    at initializeStudentCard (form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:450:9)
    at initialize (form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:1418:9)
initialize @ form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:1429
await in initialize
(anonymous) @ form_matricula.html?id_organizacion=cpa_patrona&user_email=l.herreramena%40gmail.com:1474

Buscar solucion al problema. Agregar mensajes de logs a console.

## Solución
Se corrigió el anidamiento HTML para que la ficha de salud pertenezca a cada estudiante. Sus campos se inicializan, duplican, restauran y guardan de forma independiente. La consola identifica el estudiante y el campo cuando falta un campo obligatorio.

También se corrigió una falla similar en los borradores: las declaraciones de cada estudiante ahora se conservan al restaurarlos. Los borradores anteriores siguen siendo compatibles.

La prueba de regresión se ejecuta con `node --test tests/form_matricula.test.js` y requiere Chrome (`google-chrome` o la ruta indicada en `CHROME_BIN`).

## Checklist
Implementation Status: Implemented (branch B003-002-error-form-matricula)
Manual Test Status: Pending


# F004: Some improvements

## Description: 
En formulario form_matriculas.html:
- las fechas de firma de contrato corresponde al día de emisión de los formularios.
- Se repiten preguntas similares respecto de actividades deportivas y educación física. Consolidar en una sola.
- Rut del firmante corresponde al apoderado. Obtener el dato del apoderado
Analizar documentos de matricula pdf:
- El objetivo es completar los documentos con la informacion 
- analizar los documentos en pdf en assets/docs_matricula
    - hay 5 documentos:
        - CONTRATO-MATRICULA-2027-La-Florida.pdf, COMPROBANTE-DE-MATRICULA-2027-La-Florida, COMPROBANTE-CHEQUES-2027-La-Florida:
            - Determinar los datos por llenar, 
            - crear una etiqueta para cada dato,
            - relacionar etiqueta con informacion en la base de datos
        - FICHA-DE-MATRICULA-2027-La-Florida, Ficha-de-Salud-2027-La-Florida
            - Cada uno de estos documentos se llena con la informacion de un estudiante.
            - Determinar los datos por llenar, 
            - crear una etiqueta para cada dato,
            - relacionar etiqueta con informacion en la base de datos

## Checklist

Implementation Status: Implemented (branch F004-some-improvements)
Manual Test Status: Pending


# F005:

## Description: 

Datos Personales del Estudiante: Detectar si el nombre completo coincide con la lista de personas con quien vive, y auto completar los datos coincidentes, como direccion particular (calle, numero, etc), personas con quien vive, y cualquier otro que corresponda a informacion familiar

## Checklist

Implementation Status: Implemented (branch F005)
Manual Test Status: Pending



# F006:

## Description:

- En views/form_matricula: Cuando se ingrese sin iniciar sesion, en vez de mostrar el mensaje "Debe iniciar sesión para acceder a su borrador de matrícula.", volver a la pagina de inicio.
- Eliminar los campos persona vinculada. Existen otras fuentes para determinar las relaciones entre personas, como 'personas con quien vive' y los datos de 'Madre, Padre o Tutor Legal'
- En 'Madre, Padre o Tutor Legal', tipo de persona las opciones deben ser: 'Madre', 'Padre', 'Tutor Legal' y 'Apoderado'
  - En vez de 'Persona', debe aparecer 'PERSONA RESPONSABLE DEL ESTUDIANTE ANTE EL COLEGIO', luego debe haber una segunda persona que diga 'SEGUNDO PROGENITOR' y un tercero que diga 'APODERADO'. No es necesario que esten en mayusculas, puede ser tipo oracion.

## Checklist

Implementation Status: Implemented (branch F006)
Manual Test Status: Pending

# F007:

## Description: 

- En views/form_matricula: 
    - Cuando se ingrese sin iniciar sesion, se retorna a la pagina de inicio en forma incorrecta, ya que el panel izquierdo permanece y la pagina es abierta de manera erronea. Seguir ejemplo de function logout() en views/panel_usuario.html 
    - Eliminar Estudiante existente.
    - En 'Tipo de relación', tener las opciones 'Madre', 'Padre', 'Hermana/o', 'Tutor Legal', 'Abuela/o', 'Otro'. En caso de seleccionar 'Otro', agregar una text box para especificar el tipo de relacion.
    - En 'Contactos de emergencia: Relacion', cambiar a 'Tipo de Relacion'. Todos los 'Tipo de Relacion' tienen las mismas opciones.
    - En curso, dar la opcion de escoger una lista de "PreKinder', 'Kinder', '1ro Basico', '2do Basico', ..., '8vo Basico', '1ro Medio', '2do Medio', '3ro Medio' y '4to Medio', y opcion de secciones 'A' y 'B'

## Checklist

Implementation Status: Implemented (branch F007)
Manual Test Status: Pending

# F008:

## Description: 

- En views/form_matricula: 
    - Seccion 'Personas con quien vive':
        - Cuando existe mas de un estudiante, verificar si los estudiantes aparecen en el listado de 'Personas con quien vive' del primer estudiante. Si es asi, repetir para todos los estudiantes las 'personas con quien vive' del primer estudiante. Tambien repetir los contactos de emergencia.
    - Eliminar en el form 'FECHA DE ENTREGA' y 'Fecha de firma del contrato' de la seccione 'Contrato y declaraciones', 'FECHA DE FIRMA' de la seccion 'FICHA DE SALUD'.

    - Eliminar todos los 'Persona existente' en la seccion 'Madre, Padre o Tutor Legal'

## Solución

Al coincidir el nombre de otro estudiante con un conviviente del primero, se copian sus listas de convivientes y contactos de emergencia; los cambios posteriores en las listas del primero vuelven a copiarlas para los estudiantes coincidentes. Los estudiantes sin coincidencia mantienen sus propios datos.

Las fechas retiradas de la pantalla se conservan al editar registros y borradores anteriores; las fechas de firma nuevas siguen usando la fecha local. Los adultos cargados mantienen su identidad para actualizar sus registros, sin mostrar un selector de persona existente.

## Checklist

Implementation Status: Implemented (branch F008)
Manual Test Status: Pending
    

# B008-01

# Descripcion:

- En views/form_matricula: La reutilizacion de 'Personas con quien vive' no se esta realizando en el segundo estudiante. Corregir. Utilizar de prueba el estudiante de 'Nombre Completo' 'Cristóbal Nicolás Herrera Messina' y la segunda estudiante de 'Nombre Completo' 'Florencia Isidora Herrera Messina'

## Solución

Al restaurar un borrador, se vuelven a sincronizar las listas de convivientes y contactos del primer estudiante con los estudiantes cuyo nombre aparece entre sus convivientes. Así, el segundo estudiante conserva la información familiar compartida incluso cuando se restaura desde un borrador.

## Checklist

Implementation Status: Implemented (branch B008-01)
Manual Test Status: Pending

# B008-02:

# Descripcion:

- En views/form_matricula: La reutilizacion de 'Personas con quien vive' se esta realizando en el segundo estudiante. Sin embargo, se copia toda la informacion del primer estudiante, sin considerar que debiera reemplazarse la aparicion del segundo estudiante en esta lista, por la del primer estudiante, y lo mismo para un tercer estudiante, un cuarto, etc.

## Solución

Al copiar las listas del primer estudiante a los estudiantes coincidentes, se reemplaza en la lista de convivientes cada estudiante destinatario por el nombre del primer estudiante. La sustitución también se aplica al restaurar borradores y funciona para todos los estudiantes coincidentes.

## Checklist

Implementation Status: Implemented (branch B008-02)
Manual Test Status: Pending



# F009

## Descripcion:

En views/form_matricula: Como Agregacion, establecer la lista de 'personas que viven juntas', a partir de 'Personas con quien vive' del primer estudiante, y autocompletar el resto de estudiantes, extrayendo el Nombre Completo de ese estudiante. Todos aquellos que estan en la lista de 'personas que viven juntas', comparten la informacion del domicilio, es decir: Calle, Numero, Casa, Departamente, y Comuna si los estudiantes, y debe autocompletarse a partir de la informacion del primer estudiante

## Solucion

Los estudiantes cuyo nombre aparece en la lista de convivientes del primero completan su domicilio con Calle, Numero, Casa, Departamento y Comuna del primer estudiante. La sincronizacion ocurre al reconocer al estudiante, al cambiar el domicilio compartido y al restaurar borradores; los estudiantes no coincidentes conservan su propio domicilio.

## Checklist

Implementation Status: Implemented (branch F009-)
Manual Test Status: Pending



# F010:

## Description: 

- En views/form_matricula:
    - En la seccion 'Madre, Padre o Tutor Legal':
        - se debe cambiar el orden de dos campos. Primero debe estar 'Tipo de persona' y a continuacion 'Nombre completo'. Cuando el usuario seleccione un tipo de persona, se debe buscar el tipo de persona en la lista de 'personas que viven juntas'. Si hay coincidencia, se debe autocompletar 'Nombre completo', y los campos Calle, Numero, Casa, Departamente, y Comuna deben estar ocultos (por ser informacion redundante)
        - Campos Calle, Numero, Casa deben estar en una linea diferente que 'Lugar de trabajo' y 'Teléfono del trabajo', ya que corresponde a informacion del domicilio personal.



# F011:

## Desription:

- En views/form_matricula:
    - Seccion Comprobante de cheques: Si la opcion de 'Firmante de comprobante de cheques' de la seccion 'Madre, Padre o Tutor Legal', entonces los datos de esa persona deben ser autocompletados en la seccion 'Comprobante de cheques'

Al seleccionar al firmante se completan el nombre, RUT, teléfono y correo del titular;
los cambios posteriores en esos datos también se reflejan en el comprobante. Los campos
siguen siendo editables, y los datos bancarios y los comprobantes históricos se conservan.
Al quitar o eliminar al firmante se limpian sus datos copiados, sin borrar los valores
que se hayan editado manualmente.


# F012:

## Desription:

- En views/form_matricula:
    - Seccion 'Comprobante de cheques'
        - Eliminar 'Fecha de firma'

    - Agregar boton para generar documentos en PDF

- generacion de Documentos en PDF:
    - Tomar los documentos en pdf desde assets/docs_matricula/* , completar con la informacion. Tener en cuenta que 'FICHA-DE-MATRICULA-2027-La-Florida.pdf' y 'Ficha-de-Salud-2027-La-Florida.pdf' son documentos por cada estudiante

## Solución

Se eliminó la fecha de firma del comprobante de cheques y se agregó un botón para guardar los datos y descargar los documentos completados en un PDF consolidado. El contrato y los comprobantes se generan una vez; la ficha de matrícula y la ficha de salud se generan para cada estudiante. Ver `docs/f012_generacion_documentos_pdf.md`.

## Checklist

Implementation Status: Implemented (branch F012)
Manual Test Status: Pending



# F013:

## Desription:

- En views/form_matricula:
    - Seccion 'Comprobante de cheques':
        - Debe haber 11 cheques, para los meses de Marzo a Enero. 
        - los campos de Monto Fecha, numero de queque y observaciones estan correctos

## Solución

El comprobante muestra once filas fijas, desde marzo hasta enero. Se mantienen los campos de monto, fecha, número de cheque y observaciones; los meses y la cantidad de filas no se pueden modificar. Los datos se conservan al guardar, restaurar borradores y cargar comprobantes existentes.

## Checklist

Implementation Status: Implemented (already present in branch tenant)
Manual Test Status: Pending



# F014a:

## Desription:

- En views/form_matricula:
    - Seccion 'Comprobante de cheques':
        - Agregar opcion en el primer monto para que todos los cheques tengan el mismo monto

## Solución

El botón junto al primer monto lo aplica a los once cheques. Requiere un monto válido, admite cero y no modifica fechas, números ni observaciones. Los montos siguen siendo editables individualmente y se conservan en el borrador y al guardar.

## Checklist

Implementation Status: Implemented (branch F014a)
Manual Test Status: Pending


# F015:

## Description:
- En views/form_matricula:
    - Seccion 'Comprobante de cheques':
        - Cambiar boton de 'Aplicar este monto a todos los cheques' a un check box. Cambiar texto a 'repetir monto' y ubicar check box sobre 'monto'
        - Agregar checkbox sobre 'Fecha' con el texto 'repetir dia'. Al marcar el checkbox, se debe repetir el dia en todos los cheques, y variar el mes al consecutivo.
        - Sobre cada 'Numero de Cheque' agregar el checkbox 'Consecutivo'. Al marcar este checkbox, el numero de cheque toma el numero anterior, y coloca es numero mas uno.

## Solución

Se reemplazó el botón por el checkbox «Repetir monto» y se agregó «Repetir día» para avanzar la fecha mes a mes, ajustando al último día disponible cuando sea necesario. Cada número de cheque, salvo el primero, permite activar «Consecutivo»; al hacerlo, se calcula desde el número anterior y se actualiza al cambiar la secuencia.

## Checklist

Implementation Status: Implemented (branch F015)
Manual Test Status: Pending



# F015-b
## Description:
- En views/form_matricula:
    - Seccion 'Comprobante de cheques':
        - Seccion 'Comprobante de cheques':
            - Checkbox 'Consecutivo'
                Eliminar este checkbox solo para el primer cheque, ya que no aplica

## Solución

Se eliminó el checkbox «Consecutivo» únicamente de la primera fila de cheques. Las filas siguientes mantienen el checkbox y su comportamiento de numeración consecutiva.

## Checklist

Implementation Status: Implemented (branch F015-b)
Manual Test Status: Pending


# F015c
## Description:
- En views/form_matricula:
    - Seccion 'Comprobante de cheques':
            - Alineacion   
                - Mes, Monto, Fecha, numero de cheque, Observaciones, y sus respectivos text boxs, deben estar a la misma altura. 
            - La altura del frame de la informacion de cada cheque debe reducirse.
            - El formato del monto debe ser en pesos, sin decimales. Ejemplo $260.000

## Solución

Las filas de cheques son más compactas y alinean sus campos cuando comparten una línea. Los montos de cada cheque y el monto total se muestran en pesos chilenos sin decimales; al editarlos se muestran sin separadores. Los borradores y comprobantes conservan los montos sin formato.

## Checklist

Implementation Status: Implemented (branch F015c)
Manual Test Status: Pending


# F016
## Description:
- En views/form_matricula:
    - Boton Guardar datos:
        - Cada vez que el formulario es desplegado, se debe verificar si los datos recuperados coinciden con los datos en base de datos. Si no hay coincidencia, el boton debe quedar habilitado. Si no, queda desahibilitado
        - Si se realiza un cambio en cualquier informacion, el boton debe activarse
        - Si el boton esta ativado, y se hace click sobre el, inmediatamente el boton queda deshabilitado, y un texto arriba del boton debe indicar al usuario que los datos se estan guardando, y cuando los datos se encuentren guardados en la base de datos, el texto debe indicar el estado actual.
        - Si el boton se habilita, debe desaparecer el texto de estado de la base de datos.
    - Limpiar para nueva matricula.
        Al hacer click, debe aparcerer un aviso y pedir confirmacion.
    - Guardar y Generar documentos PDF.
        Solo se debe generar documentos. Para guardar informacion existe otro boton.
- Generacion de Documentos:
    - no incluir el mes de los cheques, ya que esa informacion ya esta en el documento.
    - Los documentos se deben generar por separado, se debe mostrar una lista de los documentos generados, un boton para descargar cada uno, un boton para descargarlos todos, y un checkbox para consolidar todos en un solo documento (que se lleva a efecto al descargar)
    - En el proceso de generacion de los pdfs, se debe generar una copia de cada documento sin llenar, una documento solo con la informacion y luego hacer un merge entre documentos. Este ultimo es el que debe quedar disponible para descargar. Los otros documentos deben quedar en una carpeta temporal del proyecto

## Implementation

El botón **Guardar datos** solo se habilita cuando el formulario difiere de los datos cargados; al guardar, informa el estado de persistencia. **Generar documentos PDF** no escribe en la base de datos y requiere que primero se guarden los cambios. La generación ofrece cada documento por separado y permite descargarlos en un único PDF consolidado.

Las plantillas, capas de datos y documentos compaginados se generan en memoria, sin guardar archivos temporales desde F020. Los comprobantes de cheques omiten el texto del mes.

Implementation Status: Implemented (branch F016)
Manual Test Status: Pending



# F017: informe_campos

## Description: 

- Se agregan los informes de campos, que parametrizan los campos a completar en cada documento


# F018: pequenas correcciones al informe de campos

## Descripcion:
Se necesita corregir algunos campos de los informes de campo ubicados en assets/docs_matricula/informe_campos_*.md

- informe_campos_comprobante_cheques.md:
    - Eliminar 'Firma y timbre del colegio'

- informe_campos_comprobante_matricula.md:
    - Eliminar 'Timbre y firma del colegio'
    - Eliminar 'Firma del apoderado'
    - Eliminar 'Número de folio'

- informe_campos_contrato.md:
    - los campos 'Calidad, primer tramo' y 'Calidad, segundo tramo', deben mergearse en uno solo que ocupe el espacio de ambos.
    - Eliminar 'Firma madre, padre o tutor', 'Firma representante legal del colegio', 'Huella, borde exterior del recuadro'

- informe_campos_ficha_matricula.md:
    - En 'Segundo progenitor: madre / padre', separar en 'Segundo progenitor: madre', y 'Segundo progenitor: padre', y el campo es opcional, es decir, se marca con X por uno solo, en el caso que se completen mas datos de la seccion.
    - Eliminar 'Firma del apoderado'.
    - Separar 'Declaración: padre / madre / tutor legal' en tres: 
        'Declaración: padre'
        'Declaración: madre'
        'Declaración: tutor legal'
        y son opciones que se marcan con 'X'

- informe_campos_ficha_salud.md:
    - Eliminar 'Firma del apoderado'
    - En 'Curso en declaración', el texto 'Curso' debe quedar fuera, por lo tanto la coordenada x debe desplazarse hacia la derecha para dejar fuera el texto.

## Solución

Se corrigieron los informes individuales y el informe consolidado: se retiraron los campos indicados, se unificó «Calidad» y se separaron las opciones de parentesco con sus rectángulos de marca. El segundo progenitor es opcional; si se completa su sección, se marca solo una opción. El rectángulo de curso comienza después de la etiqueta impresa. Estas correcciones no modifican el generador de documentos.

Implementation Status: Implemented (branch F018)
Manual Test Status: Pending


# F019:

- Modificar la generacion de documentos de matricula, para que utilicen los informe_campo_*.md ubicados en assets/docs_matricula

## Solución

El generador carga las coordenadas de los cinco informes `informe_campos_*.md` al crear los documentos. Se eliminaron las posiciones fijas y se incorporaron los campos y ajustes descritos en los informes: firmas del contrato, separación de nombres y cursos, tablas de cheques, convivientes y contactos, marcas y fechas divididas de las fichas.

## Checklist

Implementation Status: Implemented (branch F019)
Manual Test Status: Pending


# F020:

## Description:

- En views/form_matricula:
    - Seccion 'Comprobante de cheques':
            - Campo 'Monto Total':
                Sumar los once cheques y llenar ese resultado en este campo
    - Generacion de documentos PDF.
        - Una vez generado los documentos, borrar los temporales generados

## Solución

El monto total es de solo lectura y se recalcula al editar o restaurar los once cheques. La generación de documentos se realiza en memoria, sin crear archivos temporales nuevos.

Implementation Status: Implemented (branch F020)
Manual Test Status: Pending


# F021:

- En views/form_matricula:
    - Seccion comprobante de cheques:
        - Los numeros de cheques no se estan grabando en la base de datos. Al reiniciar session, los numeros no apracen. BUscar si el problema es la grabacion o la recuparacion, o ambos.
    - Generar documentos:
        - Colocar texto sobre el boton Generar documentos PDF, indicando en que proceso se encuentra o que no se pueden generar porque no se han guardado los datos.
        - Cuando el boton este desactivado, debe estar en un tono mas claro para indicar visualmente que el boton esta deshabilitado
        - Cuando se haga click en el boton, inmediatamente debe quedar desahbilitado, hasta que el proceso de generacion halla terminado, o esten guardado los datos en base de datos.
        - Las siguientes fechas de los documentos deben corresponder a la fecha de generacion de los documentos:
            - informe_campos_contrato.md:
                - todas las fechas del documento
            - informe_campos_ficha_matricula.md:
                - La seccion de 'caso de emergengia comunicarse con':
                    - El documento generado no contiene la informacion, y si se encuentra disponible en la BD.
                - La seccion segundo progenitor esta incompleta, siendo que los datos existen en BD
            - Datos mal compaginados:
                El numero celular del padre y madre aparecen en la primera hoja del contrato superpuesto sobre el texto 'I DATOS DEL ESTUDIANTE' y 'JARDÍN O COLEGIO DE PROCEDENCIA', respectivamente y especificamente sobre 'I DATOS' y 'JARDIN'. Corregir

## Solución
Se corrige la geometría de los contactos de emergencia en la ficha de matrícula y se guarda el segundo progenitor aunque sea distinto del apoderado. Las fechas del contrato usan la fecha de generación en UTC.

El botón de generación informa su estado y permanece deshabilitado durante el guardado, la generación o mientras existan cambios pendientes. Al abrir directamente una matrícula se conserva su selección en el borrador; los borradores antiguos sin lista de cheques recuperan la lista guardada.

La serialización y restauración de números de cheque se verifican con una prueba de navegador; la persistencia contra la base de datos de producción requiere validación manual.

Implementation Status: Implemented (branch F021)
Manual Test Status: Pending


# F021b:

## Descripcion:

- documento-ficha-matricula:
    - En la seccion 'PERSONA RESPONSABLE DEL ESTUDIANTE ANTE EL COLEGIO'
        - Falta incluir la informacion de 'N° CELULAR' del responsable ante el colegio
    - En la seccion 'SEGUNDO PROGENITOR'
        - Falta incluir la informacion de 'N° CELULAR' del segundo progenitor
- documento-ficha-salud:
    - En la seccion 'Firma del Apoderado':
        - En 'Fecha', debe ser la fecha de impresion del documentos.

## Solución
La ficha de matrícula ya imprime los teléfonos registrados del responsable y del segundo progenitor en sus respectivos campos de celular. La ficha de salud usa la misma fecha de generación en UTC que el contrato, en lugar de la fecha de firma guardada.

Implementation Status: Implemented (branch F021b)
Manual Test Status: Pending
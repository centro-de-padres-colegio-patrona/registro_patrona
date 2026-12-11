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

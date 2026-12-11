# F003: Reestructuración del formulario de matrícula

## Objetivo

Organizar el formulario por estudiante para permitir completar varias matrículas desde una misma pantalla, asociar a cada estudiante con su apoderado y conservar los cheques como una sección compartida.

## Estructura y operaciones

La sección **Estudiante** agrupa los datos personales, los datos de matrícula y la ficha de salud. «Agregar estudiante» crea otro bloque independiente con su propio borrador, matrícula y ficha de salud. El año escolar queda fijado en 2027.

La sección **Madre, Padre o Tutor Legal** contiene los datos de los adultos responsables. En cada adulto, las casillas «Apoderado de» indican a cuáles estudiantes representa; esa asociación se guarda en `id_responsable_legal` de la matrícula correspondiente. Un adulto puede quedar asociado a varios estudiantes y cada estudiante admite un solo apoderado principal.

La sección de cheques permanece compartida. Al guardar, crea o actualiza las matrículas y fichas de salud de todos los estudiantes, y el comprobante conserva los estudiantes previamente asociados que no forman parte del formulario actual.

## Borradores y edición

Los borradores incluyen una lista de estudiantes con sus datos de matrícula, salud y referencias a personas. La carga de una matrícula existente restaura su estudiante, adultos responsables y comprobante asociado; al guardar una matrícula seleccionada se actualiza en lugar de duplicarla.

## Checklist

Implementation Status: Implemented (branch f003-reestructuracion-formulario)
Manual Test Status: Pending

# Herramientas PDF

Las herramientas usan la dependencia `pdf-lib` del proyecto. Las rutas pueden ser absolutas o relativas al directorio desde el que se ejecuta el comando; en Windows, usar comillas si contienen espacios.

## Rectángulos de un informe

```powershell
node backend\tools\generar_bounding_boxes.js assets\docs_matricula\informe_campos_contrato.md salida.pdf
```

El segundo argumento es opcional: si se omite, el archivo se guarda junto al informe con el sufijo `_bbox.pdf`. El informe debe incluir el enlace local `Plantilla: [archivo.pdf](archivo.pdf)`, tablas de rectángulos `(x, y, ancho, alto)` y, si tiene varias páginas, encabezados como `### Página 1:`. El origen de las coordenadas es la esquina superior izquierda y las unidades son puntos PDF.

También se interpretan los rangos de tablas, convivientes, contactos y marcas presentes en los informes individuales de matrícula. El resultado contiene solo rectángulos, con las mismas páginas y dimensiones de la plantilla. Los campos para los que el informe no define coordenadas no se dibujan; las medidas aproximadas o pendientes deben validarse visualmente. Las plantillas rotadas, con origen de página distinto de cero o con un área de recorte diferente del tamaño de la página no están soportadas.

## Superponer dos PDF

```powershell
node backend\tools\merge_pdfs.js plantilla.pdf capa.pdf resultado.pdf
```

La capa se dibuja sobre la página correspondiente del primer PDF, sin escalar; una página vacía no modifica la base. Si se omite el tercer argumento, el resultado se guarda junto al primer archivo con el sufijo `_merge.pdf`. Los dos archivos deben tener igual cantidad de páginas; de lo contrario se informa un error y no se genera el resultado. Cuando difieren las dimensiones, los orígenes, los recortes o las rotaciones, la herramienta advierte que la superposición puede no coincidir. Las anotaciones y campos interactivos de la capa no se pueden superponer: deben aplanarse antes de ejecutar la herramienta.

Ninguna herramienta sobrescribe un archivo existente.

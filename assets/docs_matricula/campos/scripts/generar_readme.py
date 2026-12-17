import json,sys,os
OUT=sys.argv[1]; data=json.load(open(os.path.join(OUT,'campos.json'),encoding='utf-8'))
TIT={'COMPROBANTE-CHEQUES-2027-La-Florida':'Comprobante de recibo de cheques','COMPROBANTE-DE-MATRICULA-2027-La-Florida':'Comprobante de matrícula',
'CONTRATO-MATRICULA-2027-La-Florida':'Contrato de matrícula','FICHA-DE-MATRICULA-2027-La-Florida':'Ficha de matrícula','Ficha-de-Salud-2027-La-Florida':'Ficha de salud'}
L=['# Campos a completar – documentos de matrícula 2027 (La Florida)','',
'## Convenciones','',
'- Unidades: **puntos PDF** (1 pt = 1/72 pulgada). Origen en la **esquina superior izquierda** de la página; `x` crece hacia la derecha e `y` hacia abajo.',
'- `x`, `y`: esquina superior izquierda del espacio libre. `Ancho máx.` y `Alto máx.`: tamaño del rectángulo que se puede ocupar **sin tocar textos, líneas ni otros campos**.',
'- El borde inferior de cada campo de texto coincide con la línea impresa (guiones `___`, puntos `……` o regla dibujada): escribir con la **línea base** en `y + alto` o apenas sobre ella.',
'- `Línea` es el largo de la línea impresa. Cuando `Ancho máx.` es mayor, el espacio libre sigue a la derecha de la línea hasta el siguiente texto o el margen derecho.',
'- El alto se limita a 18 pt en los campos de texto aunque haya más espacio libre encima (60 pt en firmas). En celdas de tabla se usa el interior de la celda con 1 pt de margen.',
'- Para pasar a coordenadas PDF con origen inferior (pdf-lib, PDFKit, ReportLab): `y_pdf = alto_página − (y + alto)`.',
'- Tipos: `texto` (línea a escribir), `celda` (celda de tabla), `marca` (escribir "X" sobre los puntos o en la columna), `casilla` (casilla ☐), `firma`/`huella` (manuscrito, no se autocompleta).',
'- Cada documento tiene: `<doc>_bbox.pdf` (sólo los rectángulos), `<doc>_bbox_sobre_original.pdf` (rectángulos sobre el original, para revisar) y `<doc>_campos.csv`. Todos los datos están también en `campos.json`.','']
L+=['## Resumen','','| Documento | Páginas (pt) | Campos |','|---|---|---:|']
for doc,d in data.items():
    pages=', '.join(f'{int(w)}×{int(h)}' for w,h in d['pages'])
    L.append(f"| {TIT[doc]} (`{doc}.pdf`) | {len(d['pages'])} × {pages.split(', ')[0]} | {len(d['fields'])} |")
L.append('')
for doc,d in data.items():
    L+=[f'## {TIT[doc]}','',f'Archivo `{doc}.pdf`. Rectángulos: `{doc}_bbox.pdf`.','',
        '| ID | Pág. | x | y | Ancho máx. | Alto máx. | Línea | Tipo | Observación |','|---|---:|---:|---:|---:|---:|---:|---|---|']
    for f in d['fields']:
        lw = '' if f['ancho_linea'] is None else f"{f['ancho_linea']:.1f}"
        L.append(f"| `{f['id']}` | {f['pagina']} | {f['x']:.1f} | {f['y']:.1f} | {f['ancho_max']:.1f} | {f['alto_max']:.1f} | {lw} | {f['tipo']} | {f['observacion']} |")
    L.append('')
open(os.path.join(OUT,'README.md'),'w',encoding='utf-8').write('\n'.join(L))

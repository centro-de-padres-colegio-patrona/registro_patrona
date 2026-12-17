const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { PDFDocument, PDFArray, PDFRawStream, decodePDFRawStream, rgb } = require('pdf-lib');
const { generateBoundingBoxes, parseReport } = require('../backend/tools/generar_bounding_boxes');
const { mergePdfs } = require('../backend/tools/merge_pdfs');

async function temporaryDirectory(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'registro-pdf-tools-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  return dir;
}

function contentStreams(page) {
  const contents = page.node.Contents();
  if (!contents) return '';
  const streams = contents instanceof PDFArray
    ? Array.from({ length: contents.size() }, (_, index) => contents.lookup(index, PDFRawStream))
    : [contents];
  return streams.map((stream) => Buffer.from(decodePDFRawStream(stream).decode()).toString()).join('\n');
}

test('genera rectángulos en las páginas y coordenadas superiores del informe', async (t) => {
  const dir = await temporaryDirectory(t);
  const template = await PDFDocument.create();
  template.addPage([300, 200]);
  template.addPage([500, 600]);
  await fs.writeFile(path.join(dir, 'plantilla.pdf'), await template.save());
  const report = [
    'Plantilla: [plantilla.pdf](plantilla.pdf).',
    '## Campos',
    '### Página 1: datos',
    '| Espacio | Rectángulo `(x, y, ancho, alto)` |',
    '|---|---|',
    '| Nombre | (10, 20, 30, 40) |',
    '### Página 2: datos',
    '| Fila | Nombre `(x, y, ancho, alto)` | Curso `(x, y, ancho, alto)` |',
    '|---|---|---|',
    '| 1 | (11, 12, 13, 14) | (25, 30, 35, 40) |',
  ].join('\n');
  const reportPath = path.join(dir, 'informe.md');
  const outputPath = path.join(dir, 'cajas.pdf');
  await fs.writeFile(reportPath, report);
  assert.equal(await generateBoundingBoxes(reportPath, outputPath), 3);

  const result = await PDFDocument.load(await fs.readFile(outputPath));
  assert.deepEqual(result.getPages().map((page) => page.getSize()), [
    { width: 300, height: 200 },
    { width: 500, height: 600 },
  ]);
  assert.match(contentStreams(result.getPage(0)), /1 0 0 1 10 140 cm/);
  assert.match(contentStreams(result.getPage(1)), /1 0 0 1 11 574 cm/);
  assert.match(contentStreams(result.getPage(1)), /1 0 0 1 25 530 cm/);
  await assert.rejects(generateBoundingBoxes(reportPath, outputPath), { code: 'EEXIST' });
});

test('interpreta tablas de rangos y marca errores en coordenadas incompletas', () => {
  const report = [
    '## Comprobante',
    '### Detalle de cheques',
    'Los límites interiores medidos de las columnas son: monto `x=10..20`, fecha `25..40`, número `45..55` y observaciones `60..70`. Las alturas incluyen los bordes; excluir aproximadamente 0.5 pt de cada borde.',
    '| Fila | Y superior–inferior, pt |',
    '|---|---|',
    '| Marzo | 50–60 |',
    '### Página 1: otra',
    '| Espacio | Rectángulo `(x, y, ancho, alto)` |',
    '|---|---|',
    '| Marca | Opciones en `x=80..90` y `x=100..110`, `y=20..30` |',
  ].join('\n');
  assert.deepEqual(parseReport(report, 1), [
    { page: 1, x: 10, y: 50.5, width: 10, height: 9 },
    { page: 1, x: 25, y: 50.5, width: 15, height: 9 },
    { page: 1, x: 45, y: 50.5, width: 10, height: 9 },
    { page: 1, x: 60, y: 50.5, width: 10, height: 9 },
    { page: 1, x: 80, y: 20, width: 10, height: 10 },
    { page: 1, x: 100, y: 20, width: 10, height: 10 },
  ]);
  assert.throws(() => parseReport(report.replace('`y=20..30`', '`y=pendiente`'), 1), /Coordenadas incompletas/);
  assert.throws(() => parseReport(report.replace('`x=80..90`', '`x=pendiente`').replace('`x=100..110`', '`x=pendiente`'), 1), /Coordenadas incompletas/);
  assert.throws(() => parseReport(report.replace('50–60', 'pendiente'), 1), /Límites de fila no reconocidos/);
});

test('rechaza rectángulos inválidos o fuera de la página sin crear un PDF', async (t) => {
  const dir = await temporaryDirectory(t);
  const template = await PDFDocument.create();
  template.addPage([100, 100]);
  await fs.writeFile(path.join(dir, 'plantilla.pdf'), await template.save());
  const reportPath = path.join(dir, 'informe.md');
  const outputPath = path.join(dir, 'cajas.pdf');
  const report = 'Plantilla: [plantilla.pdf](plantilla.pdf).\n## Campos\n| Espacio | Rectángulo `(x, y, ancho, alto)` |\n|---|---|\n| Nombre | (90, 10, 20, 10) |\n';
  await fs.writeFile(reportPath, report);
  await assert.rejects(generateBoundingBoxes(reportPath, outputPath), /fuera de la página/);
  await assert.rejects(fs.access(outputPath), { code: 'ENOENT' });
  assert.throws(() => parseReport(report.replace('(90, 10, 20, 10)', '(mal escrito)'), 1), /Rectángulo no reconocido/);
});

test('rechaza plantillas recortadas en vez de desplazar los rectángulos', async (t) => {
  const dir = await temporaryDirectory(t);
  const template = await PDFDocument.create();
  template.addPage([100, 100]).setCropBox(10, 10, 80, 80);
  await fs.writeFile(path.join(dir, 'plantilla.pdf'), await template.save());
  const reportPath = path.join(dir, 'informe.md');
  const outputPath = path.join(dir, 'cajas.pdf');
  await fs.writeFile(reportPath, 'Plantilla: [plantilla.pdf](plantilla.pdf).\n## Campos\n| Espacio | Rectángulo `(x, y, ancho, alto)` |\n|---|---|\n| Nombre | (10, 10, 20, 10) |\n');
  await assert.rejects(generateBoundingBoxes(reportPath, outputPath), /área de recorte/);
  await assert.rejects(fs.access(outputPath), { code: 'ENOENT' });
});

test('superpone las páginas correspondientes y admite una capa vacía', async (t) => {
  const dir = await temporaryDirectory(t);
  const base = await PDFDocument.create();
  base.addPage([300, 200]).drawRectangle({ x: 10, y: 20, width: 30, height: 40 });
  base.addPage([300, 200]).drawRectangle({ x: 15, y: 25, width: 30, height: 40 });
  const overlay = await PDFDocument.create();
  overlay.addPage([300, 200]).drawRectangle({ x: 50, y: 60, width: 20, height: 30, borderColor: rgb(1, 0, 0) });
  overlay.addPage([300, 200]);
  const basePath = path.join(dir, 'base.pdf');
  const overlayPath = path.join(dir, 'capa.pdf');
  const outputPath = path.join(dir, 'union.pdf');
  await fs.writeFile(basePath, await base.save());
  await fs.writeFile(overlayPath, await overlay.save());

  assert.deepEqual(await mergePdfs(basePath, overlayPath, outputPath), []);
  const result = await PDFDocument.load(await fs.readFile(outputPath));
  assert.equal(result.getPageCount(), 2);
  assert.match(contentStreams(result.getPage(0)), /\bDo\b/);
  assert.doesNotMatch(contentStreams(result.getPage(1)), /\bDo\b/);
  assert.match(contentStreams(result.getPage(1)), /1 0 0 1 15 25 cm/);
  await assert.rejects(mergePdfs(basePath, overlayPath, outputPath), { code: 'EEXIST' });
});

test('informa el error de páginas diferentes en la CLI sin escribir salida', async (t) => {
  const dir = await temporaryDirectory(t);
  const first = await PDFDocument.create();
  first.addPage();
  const second = await PDFDocument.create();
  second.addPage();
  second.addPage();
  const base = path.join(dir, 'base.pdf');
  const overlay = path.join(dir, 'capa.pdf');
  const output = path.join(dir, 'union.pdf');
  await fs.writeFile(base, await first.save());
  await fs.writeFile(overlay, await second.save());
  const result = spawnSync(process.execPath, [
    path.join(__dirname, '..', 'backend', 'tools', 'merge_pdfs.js'), base, overlay, output,
  ], { encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /distinta cantidad de páginas: 1 y 2/);
  await assert.rejects(fs.access(output), { code: 'ENOENT' });
});

test('advierte si las páginas tienen tamaños distintos', async (t) => {
  const dir = await temporaryDirectory(t);
  const base = await PDFDocument.create();
  base.addPage([200, 200]);
  const overlay = await PDFDocument.create();
  overlay.addPage([100, 100]).drawRectangle({ x: 1, y: 1, width: 10, height: 10 });
  const basePath = path.join(dir, 'base.pdf');
  const overlayPath = path.join(dir, 'capa.pdf');
  const outputPath = path.join(dir, 'union.pdf');
  await fs.writeFile(basePath, await base.save());
  await fs.writeFile(overlayPath, await overlay.save());
  assert.match((await mergePdfs(basePath, overlayPath, outputPath))[0], /tamaños.*diferentes/);
  assert.equal((await PDFDocument.load(await fs.readFile(outputPath))).getPageCount(), 1);
});

test('rechaza anotaciones de la capa para evitar perderlas silenciosamente', async (t) => {
  const dir = await temporaryDirectory(t);
  const base = await PDFDocument.create();
  base.addPage([200, 200]);
  const overlay = await PDFDocument.create();
  const page = overlay.addPage([200, 200]);
  const annotation = overlay.context.obj({ Type: 'Annot', Subtype: 'Text', Rect: [10, 10, 20, 20] });
  page.node.addAnnot(overlay.context.register(annotation));
  const basePath = path.join(dir, 'base.pdf');
  const overlayPath = path.join(dir, 'capa.pdf');
  const outputPath = path.join(dir, 'union.pdf');
  await fs.writeFile(basePath, await base.save());
  await fs.writeFile(overlayPath, await overlay.save());
  await assert.rejects(mergePdfs(basePath, overlayPath, outputPath), /contiene anotaciones/);
  await assert.rejects(fs.access(outputPath), { code: 'ENOENT' });
});

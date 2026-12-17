const fs = require('fs/promises');
const path = require('path');
const { PDFDocument, rgb } = require('pdf-lib');

const number = String.raw`\d+(?:\.\d+)?`;
const range = String.raw`(${number})\.\.(${number})`;
const rectangle = new RegExp(String.raw`\(\s*(${number})\s*,\s*(${number})\s*,\s*(${number})\s*,\s*(${number})\s*\)`, 'g');

function ranges(text, expression) {
  return [...text.matchAll(expression)].map((match) => [Number(match[1]), Number(match[2])]);
}

function parseReport(text, pageCount) {
  const boxes = [];
  let page = pageCount === 1 ? 1 : null;
  let inDocument = false;
  let columns = null;
  let margin = 0;
  let tupleColumns = [];

  function add(x, y, width, height, line) {
    if (!page || page > pageCount || page < 1) {
      throw new Error(`Página no válida para los campos: ${line}`);
    }
    if (![x, y, width, height].every(Number.isFinite) || x < 0 || y < 0 || width <= 0 || height <= 0) {
      throw new Error(`Rectángulo inválido en la página ${page}: ${line}`);
    }
    boxes.push({ page, x, y, width, height });
  }

  function addGrid(xs, ys, line, inset = 0) {
    if (!xs.length || !ys.length) throw new Error(`Tabla sin límites válidos: ${line}`);
    for (const [top, bottom] of ys) {
      for (const [left, right] of xs) {
        add(left, top + inset, right - left, bottom - top - inset * 2, line);
      }
    }
  }

  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith('## ')) {
      if (line === '## Alcance y criterio de medición') continue;
      if (inDocument) throw new Error('El informe debe describir una sola plantilla PDF.');
      inDocument = true;
      continue;
    }
    if (!inDocument) continue;

    if (line.startsWith('### ')) {
      const heading = line.match(/^### Página (\d+):/);
      if (heading) page = Number(heading[1]);
      columns = null;
      tupleColumns = [];
      continue;
    }

    if (line.startsWith('**Personas con quien vive:**')) {
      const xs = ranges(line, new RegExp(String.raw`x=${range}`, 'g'));
      const starts = line.match(/empiezan en `y=([^`]+)`/);
      const ends = line.match(/terminan respectivamente en `([^`]+)`/);
      if (!starts || !ends) throw new Error('No se pudieron leer las filas de convivientes.');
      const parseList = (value) => value.split(',').map((item) => {
        const trimmed = item.trim();
        if (!new RegExp(`^${number}$`).test(trimmed)) throw new Error(`Coordenada inválida: ${trimmed}`);
        return Number(trimmed);
      });
      const tops = parseList(starts[1]);
      const bottoms = parseList(ends[1]);
      if (tops.length !== bottoms.length || xs.length !== 2) {
        throw new Error('Las filas o columnas de convivientes son inconsistentes.');
      }
      addGrid(xs, tops.map((top, index) => [top, bottoms[index]]), line);
      continue;
    }

    if (line.startsWith('**Contactos de emergencia:**')) {
      const parts = line.split('Columnas aproximadas:');
      if (parts.length !== 2) throw new Error('No se pudieron leer las columnas de contactos.');
      const rowRanges = [...parts[0].matchAll(/`([^`]+)`/g)];
      const rowPattern = new RegExp(String.raw`^(?:y=)?${range}$`);
      const ys = rowRanges.map((match) => {
        const row = match[1].match(rowPattern);
        if (!row) throw new Error(`Límites de fila inválidos: ${match[1]}`);
        return [Number(row[1]), Number(row[2])];
      });
      const columnPattern = new RegExp(String.raw`(prioridad|nombre|relación|teléfono|celular)\s+\x60(?:x=)?${range}\x60`, 'gi');
      const matches = [...parts[1].matchAll(columnPattern)];
      const xs = matches.filter((match) => match[1].toLowerCase() !== 'prioridad')
        .map((match) => [Number(match[2]), Number(match[3])]);
      if (matches.length !== 5) throw new Error('Las columnas de contactos son inconsistentes.');
      addGrid(xs, ys, line);
      continue;
    }

    if (line.startsWith('Los límites interiores medidos de las columnas son:') ||
        line.startsWith('Las columnas interiores para respuestas son')) {
      columns = ranges(line, new RegExp(String.raw`\x60(?:x=)?${range}\x60`, 'g'));
      const inset = line.match(/(?:excluir|descontar) aproximadamente (\d+(?:\.\d+)?) pt/);
      const expected = line.startsWith('Los límites interiores') ? 4 : 2;
      if (columns.length !== expected || !inset) throw new Error('No se pudieron leer los límites de la tabla.');
      margin = Number(inset[1]);
      continue;
    }

    if (!line.startsWith('|')) {
      tupleColumns = [];
      continue;
    }
    const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
    const headers = cells.flatMap((cell, index) => cell.includes('x, y, ancho, alto') ? [index] : []);
    if (headers.length) {
      tupleColumns = headers;
      continue;
    }
    if (cells.every((cell) => /^:?-+:?$/.test(cell))) continue;
    const coordinateCells = tupleColumns.length ? tupleColumns.map((index) => cells[index] || '') : [];
    const tuples = coordinateCells.flatMap((cell) => [...cell.matchAll(rectangle)]);
    for (const match of tuples) add(...match.slice(1).map(Number), line);
    if (tuples.length) {
      if (coordinateCells.some((cell) => ![...cell.matchAll(rectangle)].length)) {
        throw new Error(`Falta un rectángulo en la fila: ${line}`);
      }
      continue;
    }

    const row = line.match(new RegExp(String.raw`^\|\s*[^|]+\|\s*(${number})[–-](${number})\s*\|`));
    if (row) {
      if (!columns) throw new Error(`Faltan las columnas para la fila: ${line}`);
      addGrid(columns, [[Number(row[1]), Number(row[2])]], line, margin);
      continue;
    }
    if (columns && !cells.some((cell) => cell.startsWith('Y superior'))) {
      throw new Error(`Límites de fila no reconocidos: ${line}`);
    }
    if (line.includes('x=') || line.includes('y=')) {
      const xs = ranges(line, new RegExp(String.raw`x=${range}`, 'g'));
      const ys = ranges(line, new RegExp(String.raw`y=${range}`, 'g'));
      if (!xs.length || ys.length !== 1) throw new Error(`Coordenadas incompletas: ${line}`);
      addGrid(xs, ys, line);
      continue;
    }
    if (tupleColumns.length) throw new Error(`Rectángulo no reconocido: ${line}`);
  }
  if (!boxes.length) throw new Error('El informe no contiene rectángulos reconocibles.');
  return boxes;
}

async function generateBoundingBoxes(reportPath, outputPath) {
  const report = await fs.readFile(reportPath, 'utf8');
  const link = report.match(/^Plantilla:\s*\[[^\]]+\]\(([^)]+\.pdf)\)/im);
  if (!link) throw new Error('El informe debe incluir un enlace local a una única plantilla PDF.');
  const templatePath = path.resolve(path.dirname(reportPath), decodeURIComponent(link[1]));
  const template = await PDFDocument.load(await fs.readFile(templatePath));
  const boxes = parseReport(report, template.getPageCount());
  const output = await PDFDocument.create();
  for (const source of template.getPages()) {
    const { width, height } = source.getSize();
    const media = source.getMediaBox();
    const crop = source.getCropBox();
    if (source.getRotation().angle % 360 !== 0 || media.x !== 0 || media.y !== 0) {
      throw new Error('La plantilla tiene páginas rotadas o un origen de página distinto de cero.');
    }
    if (crop.x !== media.x || crop.y !== media.y ||
        crop.width !== media.width || crop.height !== media.height) {
      throw new Error('La plantilla tiene un área de recorte distinta del tamaño de la página.');
    }
    output.addPage([width, height]);
  }
  for (const box of boxes) {
    const target = output.getPage(box.page - 1);
    const { width, height } = target.getSize();
    if (box.x + box.width > width || box.y + box.height > height) {
      throw new Error(`Rectángulo fuera de la página ${box.page}: ${JSON.stringify(box)}`);
    }
    target.drawRectangle({
      x: box.x,
      y: height - box.y - box.height,
      width: box.width,
      height: box.height,
      borderColor: rgb(1, 0, 0),
      borderWidth: 0.6,
    });
  }
  await fs.writeFile(outputPath, await output.save(), { flag: 'wx' });
  return boxes.length;
}

async function main(args) {
  if (args.length < 1 || args.length > 2) {
    throw new Error('Uso: node backend/tools/generar_bounding_boxes.js <informe.md> [salida.pdf]');
  }
  const reportPath = path.resolve(args[0]);
  const outputPath = args[1] ? path.resolve(args[1]) :
    path.join(path.dirname(reportPath), `${path.parse(reportPath).name}_bbox.pdf`);
  const count = await generateBoundingBoxes(reportPath, outputPath);
  console.log(`PDF generado: ${outputPath} (${count} rectángulos).`);
  console.warn('Se dibujaron solo los campos con coordenadas; revise las medidas aproximadas o pendientes del informe.');
}

if (require.main === module) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { generateBoundingBoxes, parseReport };

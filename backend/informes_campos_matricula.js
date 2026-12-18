const fs = require('fs/promises');
const path = require('path');

const reportsPath = path.join(__dirname, '../assets/docs_matricula');
const reportNames = {
  contrato: 'informe_campos_contrato.md',
  comprobanteMatricula: 'informe_campos_comprobante_matricula.md',
  comprobanteCheques: 'informe_campos_comprobante_cheques.md',
  fichaMatricula: 'informe_campos_ficha_matricula.md',
  fichaSalud: 'informe_campos_ficha_salud.md',
};

function normalizeLabel(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function rectangle(x, y, width, height) {
  return { x: Number(x), y: Number(y), width: Number(width), height: Number(height) };
}

function fieldKey(page, label) {
  return `${page}:${normalizeLabel(label)}`;
}

function addField(fields, page, label, box) {
  if (Object.values(box).some((value) => !Number.isFinite(value))) return;
  fields.set(fieldKey(page, label), { page, label, ...box });
}

function parseTuple(line) {
  const match = line.match(/\(([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)\)/);
  return match ? rectangle(...match.slice(1)) : null;
}

function parseRanges(line) {
  return [...line.matchAll(/([\d.]+)\.\.([\d.]+)/g)].map((match) => ({
    start: Number(match[1]),
    end: Number(match[2]),
  }));
}

function parseStandardTableRow(fields, page, line) {
  if (!line.startsWith('|') || line.includes('|---')) return;
  const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
  if (cells.length < 2) return;
  const boxes = cells.slice(1).map(parseTuple).filter(Boolean);
  if (boxes.length === 2 && /^\d+$/.test(cells[0])) {
    addField(fields, page, `Estudiante ${cells[0]} nombre`, boxes[0]);
    addField(fields, page, `Estudiante ${cells[0]} curso`, boxes[1]);
    return;
  }
  const box = parseTuple(cells[1] || '');
  if (box) {
    addField(fields, page, cells[0], box);
  }
}

function parseRangeTables(fields, reportKey, source) {
  if (reportKey === 'comprobanteCheques') {
    const columns = parseRanges(source.match(/Los límites interiores medidos[^\n]+/)?.[0] || '');
    if (columns.length !== 4) return;
    const monthPattern = /\|\s*([A-Za-záéíóúñ]+)\s*\|\s*([\d.]+)–([\d.]+)\s*\|/gi;
    for (const match of source.matchAll(monthPattern)) {
      const top = Number(match[2]);
      const bottom = Number(match[3]);
      ['monto', 'fecha', 'ncheque', 'observaciones'].forEach((suffix, index) => {
        addField(fields, 1, `Cheque ${match[1]} ${suffix}`, rectangle(
          columns[index].start,
          top,
          columns[index].end - columns[index].start,
          bottom - top,
        ));
      });
    }
  }

  if (reportKey === 'fichaMatricula') {
    const household = source.match(/\*\*Personas con quien vive:\*\*(.*?)(?:\n\n)/s)?.[1] || '';
    const householdColumns = parseRanges(household.match(/nombre `x=.*?relación `x=.*?`/s)?.[0] || '');
    const householdStarts = (household.match(/y=([\d., ]+)/)?.[1] || '')
      .split(',').map(Number).filter(Number.isFinite);
    const householdEnds = (household.match(/terminan respectivamente en `y=([\d., ]+)/)?.[1] || '')
      .split(',').map(Number).filter(Number.isFinite);
    householdStarts.forEach((top, index) => {
      const bottom = householdEnds[index] || top + 19;
      addField(fields, 1, `Conviviente ${index + 1} nombre`, rectangle(
        householdColumns[0].start, top, householdColumns[0].end - householdColumns[0].start, bottom - top,
      ));
      addField(fields, 1, `Conviviente ${index + 1} relacion`, rectangle(
        householdColumns[1].start, top, householdColumns[1].end - householdColumns[1].start, bottom - top,
      ));
    });

    const emergency = source.match(/\*\*Contactos de emergencia:\*\*(.*?)(?:\n\n)/s)?.[1] || '';
    const emergencyRanges = parseRanges(emergency);
    const emergencyRows = emergencyRanges.slice(0, 4);
    const emergencyColumns = emergencyRanges.slice(4, 9);
    emergencyRows.forEach((row, index) => {
      ['nombre', 'relacion', 'telefono', 'celular'].forEach((suffix, column) => {
        const range = emergencyColumns[column + 1];
        addField(fields, 1, `Emergencia ${index + 1} ${suffix}`, rectangle(
          range.start, row.start, range.end - range.start, row.end - row.start,
        ));
      });
    });

    const responsibleMarks = source.match(/\| Responsable: madre \/ padre \/ tutor legal \|(.*?)\|/);
    if (responsibleMarks) {
      const marks = responsibleMarks[1];
      const y = marks.match(/y=([\d.]+)\.\.([\d.]+)/);
      ['madre', 'padre', 'tutor'].forEach((name) => {
        const x = marks.match(new RegExp(`${name}.*?\`?x=([\\d.]+)\\.\\.([\\d.]+)`));
        if (x && y) {
          addField(fields, 2, `Responsable ${name}`, rectangle(
            x[1], y[1], Number(x[2]) - Number(x[1]), Number(y[2]) - Number(y[1]),
          ));
        }
      });
    }
  }

  if (reportKey === 'fichaSalud') {
    const answerColumns = parseRanges(source.match(/columnas interiores para respuestas son.*?(\n\n)/s)?.[0] || '');
    if (answerColumns.length >= 2) {
      const medicalRows = [...source.matchAll(
        /\|\s*([^|]+?)\s*\|\s*([\d.]+)–([\d.]+)\s*\|\s*[\d.]+\s*\|\s*([^|]+?)\s*\|/g,
      )];
      medicalRows.forEach((match) => {
        const box = rectangle(answerColumns[0].start, match[2],
          answerColumns[0].end - answerColumns[0].start, Number(match[3]) - Number(match[2]));
        addField(fields, 1, `${match[1]} si`, box);
        addField(fields, 1, `${match[1]} no`, rectangle(
          answerColumns[1].start, match[2],
          answerColumns[1].end - answerColumns[1].start, Number(match[3]) - Number(match[2]),
        ));
        addField(fields, 1, `${match[1]} detalle`, rectangle(
          280, match[2], 205, Number(match[3]) - Number(match[2]),
        ));
      });
    }
  }
}

function parseReport(reportKey, source) {
  const fields = new Map();
  let page = 1;
  for (const line of source.split(/\r?\n/)) {
    const pageMatch = line.match(/^### Página\s+(\d+)/);
    if (pageMatch) page = Number(pageMatch[1]);
    parseStandardTableRow(fields, page, line);
  }
  parseRangeTables(fields, reportKey, source);

  if (!fields.size) throw new Error(`El informe ${reportNames[reportKey]} no contiene campos utilizables.`);
  return {
    get(pageNumber, label) {
      const field = fields.get(fieldKey(pageNumber, label));
      if (!field) {
        throw new Error(`No se encontró "${label}" en la página ${pageNumber} de ${reportNames[reportKey]}.`);
      }
      return field;
    },
    has(pageNumber, label) {
      return fields.has(fieldKey(pageNumber, label));
    },
  };
}

let reportsPromise;

async function loadEnrollmentFieldReports() {
  if (!reportsPromise) {
    reportsPromise = Promise.all(Object.entries(reportNames).map(async ([key, filename]) => {
      const source = await fs.readFile(path.join(reportsPath, filename), 'utf8');
      return [key, parseReport(key, source)];
    })).then((entries) => Object.fromEntries(entries));
  }
  return reportsPromise;
}

module.exports = { loadEnrollmentFieldReports, parseReport };

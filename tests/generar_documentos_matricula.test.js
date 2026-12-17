const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { PDFDocument } = require('pdf-lib');
const { generateEnrollmentDocuments, generateEnrollmentPdf } = require('../backend/generar_documentos_matricula');

test('genera un PDF con las plantillas comunes y una ficha individual por estudiante', async () => {
  const outputDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'matricula-pdf-test-'));
  const record = (id, name) => ({
    student: {
      _id: id,
      nombre_completo: name,
      rut: '12.345.678-9',
      domicilio: { calle: 'Los Álamos', numero: '123', comuna: 'La Florida' },
    },
    guardian: { nombre_completo: 'Apoderada de prueba', rut: '9.876.543-2' },
    signer: { nombre_completo: 'Apoderada de prueba', rut: '9.876.543-2' },
    matricula: { curso: '1A', personas_con_quien_vive: [], contactos_emergencia: [] },
    ficha: { condiciones_medicas: {} },
  });
  const records = [record('student-1', 'Estudiante Uno'), record('student-2', 'Estudiante Dos')];
  try {
    const result = await generateEnrollmentDocuments({
      records,
      cheque: { alumnos: [], cheques: [] },
      outputDirectory,
    });
    const consolidated = await PDFDocument.load(result.consolidated);

    assert.equal(result.documents.length, 7);
    assert.deepEqual(result.documents.map(({ name }) => name), [
      'Contrato',
      'Comprobante de matrícula',
      'Comprobante de cheques',
      'Ficha de matrícula - Estudiante Uno',
      'Ficha de salud - Estudiante Uno',
      'Ficha de matrícula - Estudiante Dos',
      'Ficha de salud - Estudiante Dos',
    ]);
    assert.equal(consolidated.getPageCount(), 16);
    for (const document of result.documents) {
      const merged = await PDFDocument.load(document.buffer);
      const expectedPages = document.name === 'Contrato' ? 4 :
        document.name.startsWith('Ficha de matrícula') ? 3 :
          document.name.startsWith('Ficha de salud') ? 2 : 1;
      assert.equal(merged.getPageCount(), expectedPages);
      assert.equal(await fs.readFile(path.join(outputDirectory, document.filename)).then((file) => file.length), document.buffer.length);
    }
    assert(await fs.stat(path.join(outputDirectory, 'plantilla-ficha-salud-01.pdf')));
    assert(await fs.stat(path.join(outputDirectory, 'datos-ficha-salud-01.pdf')));
    assert(await fs.stat(path.join(outputDirectory, 'documentos-consolidados.pdf')));

    const legacyPdf = await generateEnrollmentPdf({ records, cheque: { alumnos: [], cheques: [] } });
    assert.equal((await PDFDocument.load(legacyPdf)).getPageCount(), 16);
  } finally {
    await fs.rm(outputDirectory, { recursive: true, force: true });
  }
});

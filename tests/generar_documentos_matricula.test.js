const { test } = require('node:test');
const assert = require('node:assert/strict');
const { PDFDocument } = require('pdf-lib');
const { generateEnrollmentPdf } = require('../backend/generar_documentos_matricula');

test('genera un PDF con las plantillas comunes y una ficha individual por estudiante', async () => {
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
  const pdf = await generateEnrollmentPdf({
    records: [record('student-1', 'Estudiante Uno'), record('student-2', 'Estudiante Dos')],
    cheque: { alumnos: [], cheques: [] },
  });
  const document = await PDFDocument.load(pdf);

  assert.equal(document.getPageCount(), 16);
});

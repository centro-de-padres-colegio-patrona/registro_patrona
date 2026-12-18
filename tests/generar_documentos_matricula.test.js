const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { PDFDocument } = require('pdf-lib');
const { generateEnrollmentDocuments, generateEnrollmentPdf } = require('../backend/generar_documentos_matricula');
const { loadEnrollmentFieldReports } = require('../backend/informes_campos_matricula');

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

test('carga la geometría de los informes Markdown para campos y tablas especiales', async () => {
  const fields = await loadEnrollmentFieldReports();

  assert.deepEqual(
    {
      x: fields.contrato.get(4, 'Cédula de identidad').x,
      page: fields.contrato.get(4, 'Cédula de identidad').page,
    },
    { x: 156.2, page: 4 },
  );
  assert.equal(fields.comprobanteCheques.get(1, 'Cheque enero observaciones').page, 1);
  assert.equal(fields.fichaMatricula.get(1, 'Conviviente 6 nombre').page, 1);
  assert.equal(fields.fichaMatricula.get(2, 'Responsable padre').page, 2);
  assert.equal(fields.fichaMatricula.get(2, 'Responsable tutor').page, 2);
  assert.equal(fields.fichaMatricula.get(3, 'Declaración: tutor legal').page, 3);
  assert.equal(fields.fichaSalud.get(1, 'Alergias si').page, 1);
});

test('completa campos adicionales descritos en los informes sin coordenadas fijas en el generador', async () => {
  const outputDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'matricula-campos-test-'));
  const guardian = {
    nombre_completo: 'María Apoderada',
    rut: '11.111.111-1',
    tipo_persona: 'Madre',
    email: 'maria@example.com',
    telefono: '+56911111111',
    profesion_actividad: 'Ingeniera',
    lugar_trabajo: 'Empresa',
    telefono_trabajo: '+5621111111',
    domicilio: { calle: 'Calle Principal', numero: '123', comuna: 'Santiago' },
  };
  const student = {
    _id: 'student-rich',
    nombre_completo: 'Estudiante Completo',
    rut: '22.222.222-2',
    fecha_nacimiento: '2015-05-10T00:00:00.000Z',
    telefono: '+56922222222',
    domicilio: { calle: 'Los Aromos', numero: '456', comuna: 'La Florida' },
    relaciones: [{ nombre_completo: guardian.nombre_completo, tipo_relacion: 'madre', es_apoderado: true }],
  };
  const record = {
    student,
    guardian,
    signer: guardian,
    secondGuardian: { ...guardian, nombre_completo: 'Padre Segundo', rut: '33.333.333-3', tipo_persona: 'Padre' },
    alternateGuardian: { ...guardian, nombre_completo: 'Tutor Suplente', rut: '44.444.444-4', tipo_persona: 'Tutor legal' },
    matricula: {
      curso: '2B',
      edad_al_31_03: 10,
      colegio_procedencia: 'Colegio Anterior',
      diagnostico_relevante: 'Sin antecedentes',
      contrato: { fecha_firma: '2026-12-18T00:00:00.000Z' },
      comprobante_matricula: { fecha_entrega: '2026-12-19T00:00:00.000Z' },
      personas_con_quien_vive: Array.from({ length: 6 }, (_, index) => ({
        nombre_completo: `Conviviente ${index + 1}`,
        tipo_relacion: index ? 'familiar' : 'madre',
      })),
      contactos_emergencia: Array.from({ length: 4 }, (_, index) => ({
        nombre_completo: `Contacto ${index + 1}`,
        relacion: 'familiar',
        telefono: `22222${index}`,
        celular: `922222${index}`,
      })),
    },
    ficha: {
      fecha_firma: '2026-12-18T00:00:00.000Z',
      seguro_salud_privado: true,
      centro_convenio: 'Centro de convenio',
      centro_traslado_emergencia: 'Hospital',
      cobertura_salud: 'Fonasa',
      condiciones_medicas: {
        procesos_inflamatorios_o_infecciones: false,
        alergias: { presenta: true, detalle: 'Polen', manifestacion: 'Estornudos' },
        diabetes: true,
        dificultades_osteo_articulares: { presenta: false, detalle: 'Ninguna' },
        dificultades_neuromusculares: { presenta: true, detalle: 'Controlada' },
        otras_enfermedades: 'Ninguna',
        otras_lesiones_recientes: 'Ninguna',
        intervenciones_quirurgicas: 'Ninguna',
        otra_situacion_medica: 'Ninguna',
      },
    },
  };
  const cheque = {
    alumnos: [{ nombre_completo: student.nombre_completo, curso: '2B' }],
    total_cheques: 11,
    monto_total: 1100000,
    banco: 'Banco',
    cuenta_corriente: '123456',
    nombre_titular_cuenta: guardian.nombre_completo,
    rut_titular_cuenta: guardian.rut,
    telefono_titular_cuenta: guardian.telefono,
    email_titular_cuenta: guardian.email,
    fecha_firma: '2026-12-18T00:00:00.000Z',
    cheques: ['marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre',
      'octubre', 'noviembre', 'diciembre', 'enero'].map((mes, index) => ({
      mes,
      monto: 100000,
      fecha: `2027-${String(index < 10 ? index + 3 : index - 9).padStart(2, '0')}-05T00:00:00.000Z`,
      numero_cheque: String(index + 1),
      observaciones: mes,
    })),
  };

  try {
    const result = await generateEnrollmentDocuments({ records: [record], cheque, outputDirectory });
    assert.equal(result.documents.length, 5);
    assert.equal((await PDFDocument.load(result.consolidated)).getPageCount(), 11);
  } finally {
    await fs.rm(outputDirectory, { recursive: true, force: true });
  }
});

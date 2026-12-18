const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { PDFDocument, PDFPage } = require('pdf-lib');
const { generateEnrollmentDocuments, generateEnrollmentPdf } = require('../backend/generar_documentos_matricula');
const { loadEnrollmentFieldReports } = require('../backend/informes_campos_matricula');

test('genera los PDF en memoria sin escribir archivos temporales', async (t) => {
  t.mock.method(fs, 'writeFile', () => { throw new Error('No se deben escribir archivos temporales'); });
  t.mock.method(fs, 'mkdir', () => { throw new Error('No se deben crear directorios temporales'); });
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
  const result = await generateEnrollmentDocuments({
    records,
    cheque: { alumnos: [], cheques: [] },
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
  }

  const legacyPdf = await generateEnrollmentPdf({ records, cheque: { alumnos: [], cheques: [] } });
  assert.equal((await PDFDocument.load(legacyPdf)).getPageCount(), 16);
  await assert.rejects(generateEnrollmentDocuments({ records: [], cheque: { alumnos: [], cheques: [] } }));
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
  const emergency = fields.fichaMatricula.get(1, 'Emergencia 1 nombre');
  assert.deepEqual([emergency.x, emergency.y, emergency.width, emergency.height].map((n) => Math.round(n * 10) / 10),
    [128.9, 597.6, 126.6, 19]);
  const lastCell = fields.fichaMatricula.get(1, 'Emergencia 4 celular');
  assert.deepEqual([lastCell.x, lastCell.y, lastCell.width, lastCell.height].map((n) => Math.round(n * 10) / 10),
    [460.3, 655.9, 99.1, 19]);
  assert.equal(fields.fichaMatricula.get(2, 'Responsable padre').page, 2);
  assert.equal(fields.fichaMatricula.get(2, 'Responsable tutor').page, 2);
  assert.equal(fields.fichaMatricula.get(3, 'Declaración: tutor legal').page, 3);
  assert.equal(fields.fichaSalud.get(1, 'Alergias si').page, 1);
});

test('imprime la fecha de generación y los contactos y progenitor en sus campos', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-03-05T12:00:00Z') });
  const drawn = [];
  const originalDrawText = PDFPage.prototype.drawText;
  t.mock.method(PDFPage.prototype, 'drawText', function (value, options) {
    drawn.push({ value, ...options, height: this.getHeight() });
    return originalDrawText.call(this, value, options);
  });
  const now = new Date();
  const day = String(now.getUTCDate()).padStart(2, '0');
  const month = new Intl.DateTimeFormat('es-CL', { month: 'long', timeZone: 'UTC' }).format(now);
  const year = String(now.getUTCFullYear());
  const student = { nombre_completo: 'Estudiante prueba', domicilio: {} };
  await generateEnrollmentDocuments({
    records: [{
      student,
      guardian: { nombre_completo: 'Responsable prueba', tipo_persona: 'madre', telefono: '911111111' },
      secondGuardian: {
        nombre_completo: 'Progenitor prueba', tipo_persona: 'padre', telefono: '922222222',
        profesion_actividad: 'Arquitecto prueba',
      },
      matricula: {
        contrato: { fecha_firma: '2001-01-01T00:00:00Z' },
        contactos_emergencia: [{
          nombre_completo: 'Contacto prueba', relacion: 'abuelo', telefono: '12345', celular: '67890',
        }],
      },
      ficha: { fecha_firma: '2001-01-01T00:00:00Z' },
    }],
    cheque: { alumnos: [], cheques: [] },
  });
  const at = (value, x, top) => drawn.some((item) =>
    item.value === value && item.x === x && Math.abs(item.height - item.y - item.size - top) < 0.01);
  assert(at(`${Number(day)} de ${month} de ${year}`, 120, 155.8));
  assert(at(day, 98.1, 590.5));
  assert(at(month, 142.5, 590.5));
  assert(at(year.slice(-2), 245.3, 590.5));
  assert(at('Contacto prueba', 128.9, 597.6));
  assert(at('12345', 361.1, 597.6));
  assert(at('67890', 460.3, 597.6));
  assert(at('Progenitor prueba', 182.5, 479.3));
  assert(at('Arquitecto prueba', 255.2, 513.7));
  assert(at('911111111', 143, 346.6));
  assert(at('922222222', 129.2, 565.6));
  assert(at(day, 153, 624.2));
  assert(at('03', 184.6, 624.2));
  assert(at(year, 216.2, 624.2));
});

test('completa campos adicionales descritos en los informes sin coordenadas fijas en el generador', async () => {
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

  const result = await generateEnrollmentDocuments({ records: [record], cheque });
  assert.equal(result.documents.length, 5);
  assert.equal((await PDFDocument.load(result.consolidated)).getPageCount(), 11);
});

const fs = require('fs/promises');
const path = require('path');
const os = require('os');
const { PDFDocument, StandardFonts } = require('pdf-lib');
const { loadEnrollmentFieldReports } = require('./informes_campos_matricula');

const templatesPath = path.join(__dirname, '../assets/docs_matricula');
const templateNames = {
  contrato: 'CONTRATO-MATRICULA-2027-La-Florida.pdf',
  comprobanteMatricula: 'COMPROBANTE-DE-MATRICULA-2027-La-Florida.pdf',
  comprobanteCheques: 'COMPROBANTE-CHEQUES-2027-La-Florida.pdf',
  fichaMatricula: 'FICHA-DE-MATRICULA-2027-La-Florida.pdf',
  fichaSalud: 'Ficha-de-Salud-2027-La-Florida.pdf',
};

function text(value) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').trim();
}

function draw(page, font, value, x, top, maxWidth = 250, size = 9) {
  const content = text(value);
  if (!content) return;
  let fontSize = size;
  while (fontSize > 5 && font.widthOfTextAtSize(content, fontSize) > maxWidth) fontSize -= 0.5;
  page.drawText(content, {
    x,
    y: page.getHeight() - top - fontSize,
    size: fontSize,
    font,
  });
}

function drawField(pdf, font, fields, pageNumber, label, value, size = 9) {
  const field = fields.get(pageNumber, label);
  draw(pdf.getPages()[pageNumber - 1], font, value, field.x, field.y, field.width, size);
}

function drawMark(pdf, font, fields, pageNumber, label) {
  const field = fields.get(pageNumber, label);
  draw(pdf.getPages()[pageNumber - 1], font, 'X', field.x + 1, field.y + 1, Math.max(6, field.width - 2), 8);
}

function markBoolean(pdf, font, fields, pageNumber, yesLabel, noLabel, value) {
  if (value === true) drawMark(pdf, font, fields, pageNumber, yesLabel);
  if (value === false) drawMark(pdf, font, fields, pageNumber, noLabel);
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return text(value);
  return new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC' }).format(date);
}

function dateParts(value) {
  if (!value) return {};
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return {};
  return {
    day: String(date.getUTCDate()).padStart(2, '0'),
    month: String(date.getUTCMonth() + 1).padStart(2, '0'),
    monthName: new Intl.DateTimeFormat('es-CL', { month: 'long', timeZone: 'UTC' }).format(date),
    year: String(date.getUTCFullYear()),
  };
}

function formatLongDate(value) {
  const parts = dateParts(value);
  if (!parts.day) return text(value);
  return `${Number(parts.day)} de ${parts.monthName} de ${parts.year}`;
}

function address(person) {
  const parts = person?.domicilio || {};
  return [parts.calle, parts.numero && `N° ${parts.numero}`, parts.casa && `Casa ${parts.casa}`,
    parts.departamento && `Depto. ${parts.departamento}`, parts.comuna].filter(Boolean).join(', ');
}

function relationshipTo(student, person) {
  if (!student || !person) return '';
  const relation = (student.relaciones || []).find((item) =>
    normalizeRelation(item.nombre_completo) === normalizeRelation(person.nombre_completo));
  return relation?.tipo_relacion_otro || relation?.tipo_relacion || person.tipo_persona || '';
}

function normalizeRelation(value) {
  return text(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function personRole(person) {
  const role = normalizeRelation(person?.tipo_persona).replace(/[\s_]+/g, '');
  if (role.includes('madre')) return 'madre';
  if (role.includes('padre')) return 'padre';
  if (role.includes('tutor')) return 'tutor';
  return '';
}

function applyContract(pdf, font, records, fields) {
  const first = records[0];
  const guardian = first.guardian || {};
  const addressFields = guardian.domicilio || {};
  const signatureDate = first.matricula.contrato?.fecha_firma || new Date();
  const date = dateParts(signatureDate);
  drawField(pdf, font, fields, 1, 'Fecha del contrato', formatLongDate(signatureDate));
  drawField(pdf, font, fields, 1, 'Nombre del responsable', guardian.nombre_completo);
  drawField(pdf, font, fields, 1, 'Calidad', guardian.tipo_persona);
  drawField(pdf, font, fields, 1, 'Profesión u oficio', guardian.profesion_actividad);
  drawField(pdf, font, fields, 1, 'RUT', guardian.rut);
  drawField(pdf, font, fields, 1, 'Calle', addressFields.calle);
  drawField(pdf, font, fields, 1, 'Número', addressFields.numero);
  drawField(pdf, font, fields, 1, 'Casa', addressFields.casa);
  drawField(pdf, font, fields, 1, 'Departamento', addressFields.departamento);
  drawField(pdf, font, fields, 1, 'Comuna', addressFields.comuna);
  records.slice(0, 4).forEach(({ student, matricula }, index) => {
    drawField(pdf, font, fields, 1, `Estudiante ${index + 1} nombre`, student.nombre_completo);
    drawField(pdf, font, fields, 1, `Estudiante ${index + 1} curso`, matricula.curso);
  });
  drawField(pdf, font, fields, 4, 'Nombre', guardian.nombre_completo);
  drawField(pdf, font, fields, 4, 'Cédula de identidad', guardian.rut);
  drawField(pdf, font, fields, 4, 'Correo electrónico', guardian.email);
  drawField(pdf, font, fields, 4, 'Fecha: día', date.day);
  drawField(pdf, font, fields, 4, 'Fecha: mes', date.monthName);
  drawField(pdf, font, fields, 4, 'Fecha: año, después de «20»', date.year?.slice(-2));
}

function applyComprobanteMatricula(pdf, font, records, fields) {
  records.slice(0, 5).forEach(({ student, matricula }, index) => {
    drawField(
      pdf, font, fields, 1, `Estudiante ${index + 1}`,
      [student.nombre_completo, matricula.curso].filter(Boolean).join(' · '),
    );
  });
  const guardian = records[0].receiptGuardian || records[0].guardian || {};
  drawField(pdf, font, fields, 1, 'Nombre del apoderado', guardian.nombre_completo);
  drawField(
    pdf, font, fields, 1, 'Fecha de entrega',
    formatDate(records[0].matricula.comprobante_matricula?.fecha_entrega),
  );
}

function applyComprobanteCheques(pdf, font, cheque, fields) {
  drawField(pdf, font, fields, 1, 'Alumno(s)', cheque.alumnos.map((student) => student.nombre_completo).join(', '));
  drawField(pdf, font, fields, 1, 'Curso(s)', cheque.alumnos.map((student) => student.curso).filter(Boolean).join(', '));
  drawField(pdf, font, fields, 1, 'Cantidad de cheques', cheque.total_cheques ?? cheque.cheques.length);
  drawField(pdf, font, fields, 1, 'Monto total', Number(cheque.monto_total || 0).toLocaleString('es-CL'));
  drawField(pdf, font, fields, 1, 'Banco', cheque.banco);
  drawField(pdf, font, fields, 1, 'Cuenta corriente', cheque.cuenta_corriente);
  drawField(pdf, font, fields, 1, 'Nombre del titular', cheque.nombre_titular_cuenta);
  drawField(pdf, font, fields, 1, 'RUT del titular', cheque.rut_titular_cuenta);
  drawField(pdf, font, fields, 1, 'Teléfono del titular', cheque.telefono_titular_cuenta);
  drawField(pdf, font, fields, 1, 'Correo del titular', cheque.email_titular_cuenta);
  drawField(pdf, font, fields, 1, 'Fecha', formatDate(cheque.fecha_firma));

  const months = ['marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
    'septiembre', 'octubre', 'noviembre', 'diciembre', 'enero'];
  months.forEach((month, index) => {
    const item = cheque.cheques.find((entry) => normalizeRelation(entry.mes) === month) || cheque.cheques[index];
    if (!item) return;
    drawField(pdf, font, fields, 1, `Cheque ${month} monto`, Number(item.monto || 0).toLocaleString('es-CL'), 8);
    drawField(pdf, font, fields, 1, `Cheque ${month} fecha`, formatDate(item.fecha), 8);
    drawField(pdf, font, fields, 1, `Cheque ${month} ncheque`, item.numero_cheque, 8);
    drawField(pdf, font, fields, 1, `Cheque ${month} observaciones`, item.observaciones, 8);
  });
}

function applyFichaMatricula(pdf, font, {
  student, matricula, guardian, secondGuardian, alternateGuardian,
}, fields) {
  const personAddress = student.domicilio || {};
  drawField(pdf, font, fields, 1, 'Nombre completo', student.nombre_completo);
  drawField(pdf, font, fields, 1, 'Fecha de nacimiento', formatDate(student.fecha_nacimiento));
  drawField(pdf, font, fields, 1, 'RUT', student.rut);
  drawField(pdf, font, fields, 1, 'Edad al 31/03/2027', matricula.edad_al_31_03);
  drawField(pdf, font, fields, 1, 'Dirección: calle', personAddress.calle);
  drawField(pdf, font, fields, 1, 'Número', personAddress.numero);
  drawField(pdf, font, fields, 1, 'Casa', personAddress.casa);
  drawField(pdf, font, fields, 1, 'Departamento', personAddress.departamento);
  drawField(pdf, font, fields, 1, 'Comuna', personAddress.comuna);
  drawField(pdf, font, fields, 1, 'Curso', matricula.curso);
  drawField(pdf, font, fields, 1, 'Teléfono', student.telefono);
  drawField(pdf, font, fields, 1, 'Jardín o colegio de procedencia', matricula.colegio_procedencia);
  drawField(pdf, font, fields, 1, 'Diagnóstico relevante', matricula.diagnostico_relevante, 8);
  (matricula.personas_con_quien_vive || []).slice(0, 6).forEach((item, index) => {
    drawField(pdf, font, fields, 1, `Conviviente ${index + 1} nombre`, item.nombre_completo, 8);
    drawField(pdf, font, fields, 1, `Conviviente ${index + 1} relacion`, item.tipo_relacion, 8);
  });
  (matricula.contactos_emergencia || []).slice(0, 4).forEach((item, index) => {
    drawField(pdf, font, fields, 1, `Emergencia ${index + 1} nombre`, item.nombre_completo, 8);
    drawField(pdf, font, fields, 1, `Emergencia ${index + 1} relacion`, item.relacion, 8);
    drawField(pdf, font, fields, 1, `Emergencia ${index + 1} telefono`, item.telefono, 8);
    drawField(pdf, font, fields, 1, `Emergencia ${index + 1} celular`, item.celular, 8);
  });

  if (guardian) {
    drawField(pdf, font, fields, 2, 'Responsable: nombre', guardian.nombre_completo);
    drawField(pdf, font, fields, 2, 'Responsable: RUT', guardian.rut);
    drawField(pdf, font, fields, 2, 'Responsable: correo electrónico', guardian.email);
    drawField(pdf, font, fields, 2, 'Responsable: celular', guardian.telefono);
    drawField(pdf, font, fields, 2, 'Responsable: profesión', guardian.profesion_actividad);
    drawField(pdf, font, fields, 2, 'Responsable: lugar de trabajo', guardian.lugar_trabajo);
    drawField(pdf, font, fields, 2, 'Responsable: teléfono de trabajo', guardian.telefono_trabajo);
    drawField(pdf, font, fields, 2, 'Responsable: dirección', address(guardian));
    const role = personRole(guardian);
    if (role && fields.has(2, `Responsable ${role === 'tutor' ? 'tutor' : role}`)) {
      drawMark(pdf, font, fields, 2, `Responsable ${role === 'tutor' ? 'tutor' : role}`);
    }
  }

  if (secondGuardian) {
    drawField(pdf, font, fields, 2, 'Segundo progenitor: nombre', secondGuardian.nombre_completo);
    drawField(pdf, font, fields, 2, 'Segundo progenitor: RUT', secondGuardian.rut);
    drawField(pdf, font, fields, 2, 'Segundo progenitor: profesión', secondGuardian.profesion_actividad);
    drawField(pdf, font, fields, 2, 'Segundo progenitor: lugar de trabajo', secondGuardian.lugar_trabajo);
    drawField(pdf, font, fields, 2, 'Segundo progenitor: teléfono de trabajo', secondGuardian.telefono_trabajo);
    drawField(pdf, font, fields, 2, 'Segundo progenitor: celular', secondGuardian.telefono);
    drawField(pdf, font, fields, 2, 'Segundo progenitor: correo', secondGuardian.email);
    drawField(pdf, font, fields, 2, 'Segundo progenitor: dirección', address(secondGuardian));
    const role = personRole(secondGuardian);
    if (role === 'madre' || role === 'padre') {
      drawMark(pdf, font, fields, 2, `Segundo progenitor: ${role}`);
    }
  }

  if (alternateGuardian) {
    drawField(pdf, font, fields, 3, 'Apoderado: nombre', alternateGuardian.nombre_completo);
    drawField(pdf, font, fields, 3, 'Apoderado: RUT', alternateGuardian.rut);
    drawField(pdf, font, fields, 3, 'Apoderado: relación con el alumno',
      relationshipTo(student, alternateGuardian));
    drawField(pdf, font, fields, 3, 'Apoderado: celular', alternateGuardian.telefono);
    drawField(pdf, font, fields, 3, 'Apoderado: correo', alternateGuardian.email);
    drawField(pdf, font, fields, 3, 'Apoderado: profesión', alternateGuardian.profesion_actividad);
    drawField(pdf, font, fields, 3, 'Apoderado: lugar de trabajo', alternateGuardian.lugar_trabajo);
    drawField(pdf, font, fields, 3, 'Apoderado: teléfono de trabajo', alternateGuardian.telefono_trabajo);
    const alternateAddress = alternateGuardian.domicilio || {};
    drawField(pdf, font, fields, 3, 'Apoderado: dirección',
      [alternateAddress.calle, alternateAddress.numero && `N° ${alternateAddress.numero}`,
        alternateAddress.casa && `Casa ${alternateAddress.casa}`,
        alternateAddress.departamento && `Depto. ${alternateAddress.departamento}`].filter(Boolean).join(', '));
    drawField(pdf, font, fields, 3, 'Apoderado: comuna', alternateAddress.comuna);
  }

  drawField(pdf, font, fields, 3, 'Declaración: nombre', guardian?.nombre_completo);
  const declarationRole = personRole(guardian);
  if (declarationRole === 'padre' || declarationRole === 'madre') {
    drawMark(pdf, font, fields, 3, `Declaración: ${declarationRole}`);
  } else if (declarationRole === 'tutor') {
    drawMark(pdf, font, fields, 3, 'Declaración: tutor legal');
  }
}

function applyFichaSalud(pdf, font, { student, matricula, ficha, guardian, signer }, fields) {
  const conditions = ficha.condiciones_medicas || {};
  const healthSigner = signer || guardian;
  const birth = dateParts(student.fecha_nacimiento);
  drawField(pdf, font, fields, 1, 'Nombre estudiante', student.nombre_completo);
  drawField(pdf, font, fields, 1, 'RUT estudiante', student.rut);
  drawField(pdf, font, fields, 1, 'Nacimiento: día', birth.day);
  drawField(pdf, font, fields, 1, 'Nacimiento: mes', birth.month);
  drawField(pdf, font, fields, 1, 'Nacimiento: año', birth.year);
  drawField(pdf, font, fields, 1, 'Curso o nivel', matricula.curso);
  drawField(pdf, font, fields, 1, 'Domicilio', address(student));
  drawField(pdf, font, fields, 1, 'Teléfono del estudiante', student.telefono);
  drawField(pdf, font, fields, 1, 'Nombre del apoderado', healthSigner?.nombre_completo);
  drawField(pdf, font, fields, 1, 'Relación con el estudiante', relationshipTo(student, healthSigner));
  drawField(pdf, font, fields, 1, 'Teléfono del apoderado', healthSigner?.telefono);
  drawField(pdf, font, fields, 1, 'Correo del apoderado', healthSigner?.email);

  const medicalAnswers = [
    ['Procesos inflamatorios o infecciones', conditions.procesos_inflamatorios_o_infecciones],
    ['Alergias', conditions.alergias?.presenta],
    ['Disminución de agudeza visual', conditions.disminucion_agudeza_visual],
    ['Hipoacusia', conditions.hipoacusia],
    ['Convulsiones', conditions.convulsiones],
    ['Dificultades osteoarticulares', conditions.dificultades_osteo_articulares?.presenta],
    ['Dificultades neuromusculares', conditions.dificultades_neuromusculares?.presenta],
    ['Diabetes', conditions.diabetes],
    ['Cardiopatías', conditions.cardiopatias],
    ['Asma', conditions.asma],
    ['Fracturas recientes', conditions.fracturas_recientes],
    ['Esguinces o luxaciones recientes', conditions.esguinces_o_luxaciones_recientes],
  ];
  medicalAnswers.forEach(([label, value]) => {
    markBoolean(pdf, font, fields, 1, `${label} si`, `${label} no`, value);
  });
  drawField(pdf, font, fields, 1, 'Alergias detalle',
    [conditions.alergias?.detalle, conditions.alergias?.manifestacion].filter(Boolean).join(' · '), 8);
  drawField(pdf, font, fields, 1, 'Dificultades osteoarticulares detalle',
    conditions.dificultades_osteo_articulares?.detalle, 8);
  drawField(pdf, font, fields, 1, 'Dificultades neuromusculares detalle',
    conditions.dificultades_neuromusculares?.detalle, 8);
  drawField(pdf, font, fields, 1, 'Otras enfermedades detalle', conditions.otras_enfermedades, 8);
  drawField(pdf, font, fields, 1, 'Otras lesiones recientes detalle', conditions.otras_lesiones_recientes, 8);
  drawField(pdf, font, fields, 1, 'Intervenciones quirúrgicas detalle', conditions.intervenciones_quirurgicas, 8);
  drawField(pdf, font, fields, 1, 'Otra situación determinada por médico detalle',
    conditions.otra_situacion_medica, 8);

  markBoolean(pdf, font, fields, 2, 'Seguro privado: Sí', 'Seguro privado: No', ficha.seguro_salud_privado);
  drawField(pdf, font, fields, 2, 'Centro de convenio', ficha.centro_convenio);
  drawField(pdf, font, fields, 2, 'Centro de traslado de emergencia', ficha.centro_traslado_emergencia);
  if (normalizeRelation(ficha.cobertura_salud) === 'isapre') {
    drawMark(pdf, font, fields, 2, 'Cobertura Isapre');
  } else if (normalizeRelation(ficha.cobertura_salud) === 'fonasa') {
    drawMark(pdf, font, fields, 2, 'Cobertura Fonasa');
  }
  drawField(pdf, font, fields, 2, 'Nombre del estudiante en declaración', student.nombre_completo);
  drawField(pdf, font, fields, 2, 'Curso en declaración', matricula.curso);
  drawField(pdf, font, fields, 2, 'RUT del firmante', healthSigner?.rut);
  const signatureDate = dateParts(ficha.fecha_firma);
  drawField(pdf, font, fields, 2, 'Fecha: día', signatureDate.day);
  drawField(pdf, font, fields, 2, 'Fecha: mes', signatureDate.month);
  drawField(pdf, font, fields, 2, 'Fecha: año', signatureDate.year);
}

async function appendPages(output, template) {
  const pages = await output.copyPages(template, template.getPageIndices());
  pages.forEach((page) => output.addPage(page));
}

async function createFilledDocument({ templateName, slug, name, apply, data, outputDirectory, fields }) {
  const templatePath = path.join(templatesPath, templateName);
  const templateBytes = await fs.readFile(templatePath);
  const template = await PDFDocument.load(templateBytes);
  const overlay = await PDFDocument.create();
  const font = await overlay.embedFont(StandardFonts.Helvetica);
  template.getPages().forEach((page) => {
    const { width, height } = page.getSize();
    overlay.addPage([width, height]).drawText(' ', { x: 0, y: 0, size: 1, font });
  });
  apply(overlay, font, data, fields);
  const overlayBytes = Buffer.from(await overlay.save());

  const merged = await PDFDocument.create();
  const pageIndices = template.getPageIndices();
  const backgroundPages = await merged.embedPdf(templateBytes, pageIndices);
  const overlayPages = await merged.embedPdf(overlayBytes, pageIndices);
  backgroundPages.forEach((background, index) => {
    const page = merged.addPage([background.width, background.height]);
    page.drawPage(background);
    page.drawPage(overlayPages[index]);
  });
  const mergedBytes = Buffer.from(await merged.save());

  await Promise.all([
    fs.writeFile(path.join(outputDirectory, `plantilla-${slug}.pdf`), templateBytes),
    fs.writeFile(path.join(outputDirectory, `datos-${slug}.pdf`), overlayBytes),
    fs.writeFile(path.join(outputDirectory, `documento-${slug}.pdf`), mergedBytes),
  ]);
  return { name, filename: `documento-${slug}.pdf`, buffer: mergedBytes };
}

async function generateEnrollmentDocuments({ records, cheque, outputDirectory }) {
  await fs.mkdir(outputDirectory, { recursive: true });
  const fields = await loadEnrollmentFieldReports();
  const documents = [
    await createFilledDocument({
      templateName: templateNames.contrato,
      slug: 'contrato',
      name: 'Contrato',
      apply: applyContract,
      data: records,
      outputDirectory,
      fields: fields.contrato,
    }),
    await createFilledDocument({
      templateName: templateNames.comprobanteMatricula,
      slug: 'comprobante-matricula',
      name: 'Comprobante de matrícula',
      apply: applyComprobanteMatricula,
      data: records,
      outputDirectory,
      fields: fields.comprobanteMatricula,
    }),
    await createFilledDocument({
      templateName: templateNames.comprobanteCheques,
      slug: 'comprobante-cheques',
      name: 'Comprobante de cheques',
      apply: applyComprobanteCheques,
      data: cheque,
      outputDirectory,
      fields: fields.comprobanteCheques,
    }),
  ];

  for (const [index, record] of records.entries()) {
    const studentNumber = String(index + 1).padStart(2, '0');
    const studentName = text(record.student.nombre_completo) || `Estudiante ${index + 1}`;
    documents.push(await createFilledDocument({
      templateName: templateNames.fichaMatricula,
      slug: `ficha-matricula-${studentNumber}`,
      name: `Ficha de matrícula - ${studentName}`,
      apply: applyFichaMatricula,
      data: record,
      outputDirectory,
      fields: fields.fichaMatricula,
    }));
    documents.push(await createFilledDocument({
      templateName: templateNames.fichaSalud,
      slug: `ficha-salud-${studentNumber}`,
      name: `Ficha de salud - ${studentName}`,
      apply: applyFichaSalud,
      data: record,
      outputDirectory,
      fields: fields.fichaSalud,
    }));
  }

  const consolidated = await PDFDocument.create();
  for (const document of documents) {
    const source = await PDFDocument.load(document.buffer);
    await appendPages(consolidated, source);
  }
  const consolidatedBytes = Buffer.from(await consolidated.save());
  await fs.writeFile(path.join(outputDirectory, 'documentos-consolidados.pdf'), consolidatedBytes);
  return { documents, consolidated: consolidatedBytes };
}

async function generateEnrollmentPdf({ records, cheque }) {
  const outputDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'matricula-pdf-'));
  try {
    const { consolidated } = await generateEnrollmentDocuments({ records, cheque, outputDirectory });
    return consolidated;
  } finally {
    await fs.rm(outputDirectory, { recursive: true, force: true });
  }
}

module.exports = { generateEnrollmentPdf, generateEnrollmentDocuments };

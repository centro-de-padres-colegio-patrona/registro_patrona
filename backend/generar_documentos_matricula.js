const fs = require('fs/promises');
const path = require('path');
const os = require('os');
const { PDFDocument, StandardFonts } = require('pdf-lib');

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

function drawHealthAnswer(page, font, top, affirmative) {
  draw(page, font, 'X', affirmative ? 492 : 520, top, 12, 8);
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return text(value);
  return new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC' }).format(date);
}

function address(person) {
  const parts = person?.domicilio || {};
  return [parts.calle, parts.numero && `N° ${parts.numero}`, parts.casa && `Casa ${parts.casa}`,
    parts.departamento && `Depto. ${parts.departamento}`, parts.comuna].filter(Boolean).join(', ');
}

function applyContract(pdf, font, records) {
  const page = pdf.getPages()[0];
  const first = records[0];
  const guardian = first.guardian || {};
  const addressFields = guardian.domicilio || {};
  const today = formatDate(first.matricula.contrato?.fecha_firma) || formatDate(new Date());
  draw(page, font, today, 130, 156, 100);
  draw(page, font, guardian.nombre_completo, 105, 213, 100);
  draw(page, font, guardian.tipo_persona, 300, 236, 70);
  draw(page, font, guardian.profesion_actividad, 390, 236, 145);
  draw(page, font, guardian.rut, 215, 236, 90);
  draw(page, font, addressFields.calle, 245, 259, 145);
  draw(page, font, addressFields.numero, 430, 259, 30);
  draw(page, font, addressFields.casa, 480, 259, 20);
  draw(page, font, addressFields.departamento, 510, 259, 40);
  draw(page, font, addressFields.comuna, 100, 281, 140);
  records.slice(0, 4).forEach(({ student, matricula }, index) => {
    const top = 366 + index * 24;
    draw(page, font, student.nombre_completo, 145, top, 225);
    draw(page, font, matricula.curso, 425, top, 70);
  });
}

function applyComprobanteMatricula(pdf, font, records) {
  const page = pdf.getPages()[0];
  records.slice(0, 5).forEach(({ student, matricula }, index) => {
    draw(page, font, `${index + 1}.- ${student.nombre_completo} · ${matricula.curso}`, 62, 224 + index * 30, 480);
  });
  const guardian = records[0].receiptGuardian || records[0].guardian || {};
  draw(page, font, guardian.nombre_completo, 85, 668, 305);
  draw(page, font, records[0].matricula.comprobante_matricula?.folio, 465, 694, 80);
  draw(page, font, formatDate(records[0].matricula.comprobante_matricula?.fecha_entrega), 445, 668, 100);
}

function applyComprobanteCheques(pdf, font, cheque) {
  const page = pdf.getPages()[0];
  const names = cheque.alumnos.map((student) => `${student.nombre_completo} (${student.curso || ''})`).join(', ');
  draw(page, font, names, 145, 234, 390);
  draw(page, font, cheque.total_cheques ?? cheque.cheques.length, 195, 260, 45);
  draw(page, font, Number(cheque.monto_total || 0).toLocaleString('es-CL'), 310, 260, 150);
  draw(page, font, cheque.banco, 285, 310, 220);
  draw(page, font, cheque.cuenta_corriente, 155, 335, 390);
  draw(page, font, cheque.nombre_titular_cuenta, 230, 360, 310);
  draw(page, font, cheque.rut_titular_cuenta, 90, 386, 110);
  draw(page, font, cheque.telefono_titular_cuenta, 300, 386, 200);
  draw(page, font, cheque.email_titular_cuenta, 105, 411, 430);
  cheque.cheques.slice(0, 11).forEach((item, index) => {
    const top = 470 + index * 19;
    draw(page, font, Number(item.monto || 0).toLocaleString('es-CL'), 145, top, 82, 8);
    draw(page, font, formatDate(item.fecha), 230, top, 76, 8);
    draw(page, font, item.numero_cheque, 315, top, 110, 8);
    draw(page, font, item.observaciones, 435, top, 130, 8);
  });
}

function applyFichaMatricula(pdf, font, { student, matricula, guardian, secondGuardian, alternateGuardian }) {
  const page = pdf.getPages()[0];
  const personAddress = student.domicilio || {};
  draw(page, font, student.nombre_completo, 78, 162, 450);
  draw(page, font, formatDate(student.fecha_nacimiento), 185, 184, 90);
  draw(page, font, student.rut, 255, 184, 85);
  draw(page, font, matricula.edad_al_31_03, 385, 184, 60);
  draw(page, font, personAddress.calle, 160, 202, 180);
  draw(page, font, personAddress.numero, 385, 202, 50);
  draw(page, font, personAddress.casa, 95, 219, 55);
  draw(page, font, personAddress.departamento, 165, 219, 80);
  draw(page, font, personAddress.comuna, 335, 219, 180);
  draw(page, font, matricula.curso, 220, 236, 100);
  draw(page, font, student.telefono, 435, 236, 100);
  draw(page, font, matricula.colegio_procedencia, 315, 253, 230);
  draw(page, font, matricula.diagnostico_relevante, 78, 307, 450, 8);
  (matricula.personas_con_quien_vive || []).slice(0, 4).forEach((item, index) => {
    draw(page, font, item.nombre_completo, 175, 399 + index * 23, 140, 8);
    draw(page, font, item.tipo_relacion, 360, 399 + index * 23, 150, 8);
  });
  (matricula.contactos_emergencia || []).slice(0, 4).forEach((item, index) => {
    const top = 594 + index * 22;
    draw(page, font, item.prioridad, 95, top, 25, 8);
    draw(page, font, item.nombre_completo, 145, top, 125, 8);
    draw(page, font, item.relacion, 280, top, 95, 8);
    draw(page, font, item.telefono, 375, top, 75, 8);
    draw(page, font, item.celular, 465, top, 85, 8);
  });
  const responsiblePage = pdf.getPages()[1];
  if (responsiblePage && guardian) {
    draw(responsiblePage, font, guardian.nombre_completo, 185, 226, 300);
    draw(responsiblePage, font, guardian.rut, 180, 250, 150);
    draw(responsiblePage, font, guardian.email, 80, 292, 460);
    draw(responsiblePage, font, guardian.telefono, 180, 318, 160);
    draw(responsiblePage, font, guardian.profesion_actividad, 210, 340, 330);
    draw(responsiblePage, font, guardian.lugar_trabajo, 190, 362, 350);
    draw(responsiblePage, font, guardian.telefono_trabajo, 360, 384, 170);
    draw(responsiblePage, font, address(guardian), 300, 405, 250);
  }
  if (responsiblePage && secondGuardian) {
    draw(responsiblePage, font, secondGuardian.nombre_completo, 180, 479, 320);
    draw(responsiblePage, font, secondGuardian.rut, 180, 501, 120);
    draw(responsiblePage, font, secondGuardian.profesion_actividad, 220, 523, 320);
    draw(responsiblePage, font, secondGuardian.lugar_trabajo, 190, 545, 330);
    draw(responsiblePage, font, secondGuardian.telefono_trabajo, 360, 567, 170);
    draw(responsiblePage, font, secondGuardian.telefono, 160, 589, 160);
    draw(responsiblePage, font, secondGuardian.email, 335, 589, 210);
    draw(responsiblePage, font, address(secondGuardian), 300, 611, 250);
  }
  const alternatePage = pdf.getPages()[2];
  if (alternatePage && alternateGuardian) {
    draw(alternatePage, font, alternateGuardian.nombre_completo, 200, 190, 330);
    draw(alternatePage, font, alternateGuardian.rut, 180, 213, 150);
    draw(alternatePage, font, alternateGuardian.tipo_persona, 250, 235, 250);
    draw(alternatePage, font, alternateGuardian.telefono, 150, 258, 150);
    draw(alternatePage, font, alternateGuardian.email, 330, 258, 210);
    draw(alternatePage, font, alternateGuardian.profesion_actividad, 220, 280, 320);
    draw(alternatePage, font, alternateGuardian.lugar_trabajo, 170, 303, 190);
    draw(alternatePage, font, alternateGuardian.telefono_trabajo, 380, 303, 160);
    draw(alternatePage, font, address(alternateGuardian), 180, 325, 360);
  }
}

function applyFichaSalud(pdf, font, { student, matricula, ficha, guardian, signer }) {
  const page = pdf.getPages()[0];
  const conditions = ficha.condiciones_medicas || {};
  const healthSigner = signer || guardian;
  draw(page, font, student.nombre_completo, 275, 149, 270);
  draw(page, font, student.rut, 275, 172, 270);
  draw(page, font, formatDate(student.fecha_nacimiento), 275, 194, 270);
  draw(page, font, matricula.curso, 275, 217, 270);
  draw(page, font, address(student), 275, 239, 270);
  draw(page, font, student.telefono, 275, 262, 270);
  draw(page, font, healthSigner?.nombre_completo, 275, 307, 270);
  draw(page, font, healthSigner?.telefono, 275, 352, 270);
  draw(page, font, healthSigner?.email, 275, 374, 270);
  draw(page, font, conditions.alergias?.detalle, 280, 475, 270, 8);
  draw(page, font, conditions.alergias?.manifestacion, 280, 490, 270, 8);
  draw(page, font, conditions.dificultades_osteo_articulares?.detalle, 280, 535, 270, 8);
  draw(page, font, conditions.dificultades_neuromusculares?.detalle, 280, 557, 270, 8);
  draw(page, font, conditions.otras_enfermedades, 280, 690, 270, 8);
  draw(page, font, conditions.otras_lesiones_recientes, 280, 790, 270, 8);
  draw(page, font, conditions.intervenciones_quirurgicas, 280, 835, 270, 8);
  draw(page, font, conditions.otra_situacion_medica, 280, 875, 270, 8);

  const secondPage = pdf.getPages()[1];
  draw(secondPage, font, ficha.seguro_salud_privado ? 'X Sí   No' : 'Sí   X No', 230, 155, 120, 9);
  draw(secondPage, font, ficha.centro_convenio, 120, 224, 400, 9);
  draw(secondPage, font, ficha.centro_traslado_emergencia, 160, 270, 380, 9);
  draw(secondPage, font, ficha.cobertura_salud === 'Isapre' ? 'X' : '', 96, 308, 12, 9);
  draw(secondPage, font, ficha.cobertura_salud === 'Fonasa' ? 'X' : '', 201, 308, 12, 9);
  draw(secondPage, font, student.nombre_completo, 121, 352, 300, 9);
  draw(secondPage, font, matricula.curso, 450, 352, 100, 9);
  draw(secondPage, font, healthSigner?.rut, 170, 602, 220, 9);
  draw(secondPage, font, formatDate(ficha.fecha_firma), 170, 624, 220, 9);

  [
    [467, conditions.procesos_inflamatorios_o_infecciones],
    [490, conditions.alergias?.presenta],
    [513, conditions.disminucion_agudeza_visual],
    [536, conditions.hipoacusia],
    [559, conditions.convulsiones],
    [582, conditions.dificultades_osteo_articulares?.presenta],
    [605, conditions.dificultades_neuromusculares?.presenta],
    [651, conditions.diabetes],
    [674, conditions.cardiopatias],
    [697, conditions.asma],
    [766, conditions.fracturas_recientes],
    [789, conditions.esguinces_o_luxaciones_recientes],
  ].forEach(([top, value]) => drawHealthAnswer(page, font, top, Boolean(value)));
}

async function appendPages(output, template) {
  const pages = await output.copyPages(template, template.getPageIndices());
  pages.forEach((page) => output.addPage(page));
}

async function createFilledDocument({ templateName, slug, name, apply, data, outputDirectory }) {
  const templatePath = path.join(templatesPath, templateName);
  const templateBytes = await fs.readFile(templatePath);
  const template = await PDFDocument.load(templateBytes);
  const overlay = await PDFDocument.create();
  const font = await overlay.embedFont(StandardFonts.Helvetica);
  template.getPages().forEach((page) => {
    const { width, height } = page.getSize();
    overlay.addPage([width, height]).drawText(' ', { x: 0, y: 0, size: 1, font });
  });
  apply(overlay, font, data);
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
  const documents = [
    await createFilledDocument({
      templateName: templateNames.contrato,
      slug: 'contrato',
      name: 'Contrato',
      apply: applyContract,
      data: records,
      outputDirectory,
    }),
    await createFilledDocument({
      templateName: templateNames.comprobanteMatricula,
      slug: 'comprobante-matricula',
      name: 'Comprobante de matrícula',
      apply: applyComprobanteMatricula,
      data: records,
      outputDirectory,
    }),
    await createFilledDocument({
      templateName: templateNames.comprobanteCheques,
      slug: 'comprobante-cheques',
      name: 'Comprobante de cheques',
      apply: applyComprobanteCheques,
      data: cheque,
      outputDirectory,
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
    }));
    documents.push(await createFilledDocument({
      templateName: templateNames.fichaSalud,
      slug: `ficha-salud-${studentNumber}`,
      name: `Ficha de salud - ${studentName}`,
      apply: applyFichaSalud,
      data: record,
      outputDirectory,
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

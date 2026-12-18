const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const requests = [];
let nextId = 0;
let storedCheques = [];
const storedHealth = {
  _id: 'ficha-1',
  fecha_firma: '2026-10-03T00:00:00.000Z',
  condiciones_medicas: { alergias: { presenta: true, detalle: 'Polen' } },
  seguro_salud_privado: true,
  certifica_aptitud_educacion_fisica: true,
  autoriza_actividades_deportivas: true,
};
const storedMatricula = {
  _id: 'matricula-1', id_estudiante: 'student-1', anio_escolar: 2027, curso: '1A',
  id_responsable_legal: 'adult-1',
  personas_con_quien_vive: [{ nombre_completo: 'Persona anterior', tipo_relacion: 'Tía' }],
  contactos_emergencia: [{ nombre_completo: 'Contacto anterior', prioridad: 1, relacion: 'madre' }],
  contrato: { fecha_firma: '2026-10-01T00:00:00.000Z' },
  comprobante_matricula: { fecha_entrega: '2026-10-02T00:00:00.000Z' },
};

window.fetch = async (url, options = {}) => {
  const path = new URL(url, location.href).pathname;
  const method = options.method || 'GET';
  const body = options.body ? JSON.parse(options.body) : null;
  requests.push({ path, method, body });
  let result;
  if (path === '/api/config') result = { apiKey: 'test' };
  else if (path === '/api/matricula/borrador') result = method === 'GET' ? { borrador: null } : {};
  else if (path === '/api/info_matricula/generar_pdf') result = {
    documents: [{ name: 'Contrato', filename: 'contrato.pdf', content: 'JVBERi0xLjQ=' }],
    consolidated: { filename: 'documentos-matricula-2027.pdf', content: 'JVBERi0xLjQ=' },
  };
  else if (method !== 'GET') result = { ...body, _id: `saved-${++nextId}` };
  else if (path === '/api/personas') result = [
    {
      _id: 'student-1',
      nombre_completo: 'Estudiante existente',
      tipo_persona: 'estudiante',
    },
    {
      _id: 'student-family',
      nombre_completo: 'Ángela Pérez',
      tipo_persona: 'estudiante',
      rut: '12.345.678-9',
      fecha_nacimiento: '2018-03-10',
      email: 'angela@example.com',
      telefono: '+56 9 1111 2222',
      domicilio: { calle: 'Los Álamos', numero: '123', casa: 'B', departamento: '4', comuna: 'La Florida' },
      relaciones: [{ nombre_completo: 'María Pérez', tipo_relacion: 'madre', es_apoderado: true }],
    },
    { _id: 'adult-1', nombre_completo: 'Adulto existente', tipo_persona: 'apoderado' },
  ];
  else if (path === '/api/info_matricula/matriculas') result = [storedMatricula];
  else if (path === '/api/info_matricula/fichas_salud') result = [storedHealth];
  else if (path === '/api/info_matricula/comprobantes_cheques') result = storedCheques;
  else throw new Error(`Solicitud inesperada: ${method} ${path}`);
  return { ok: true, json: async () => result };
};

window.addEventListener('load', async () => {
  try {
    for (let i = 0; i < 100 && document.querySelector('#matricula-form').classList.contains('hidden'); i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    assert(!document.querySelector('#matricula-form').classList.contains('hidden'), document.querySelector('#loading').textContent);
    assert(document.querySelector('#generate-pdf-button').disabled &&
      document.querySelector('#pdf-status').textContent.includes('Guarde'),
    'No se pueden generar documentos antes de guardar una matrícula');
    const adultCards = [...document.querySelectorAll('.person-card')];
    assert(adultCards.length === 3, 'Deben mostrarse los tres adultos responsables');
    assert(adultCards.map((card) => card.querySelector('.card-heading h3').textContent).join('|') ===
      'Persona responsable del estudiante ante el colegio|Segundo progenitor|Apoderado', 'Los adultos deben estar identificados por su rol');
    const guardianFields = [...adultCards[0].querySelector('.form-row').querySelectorAll('[data-person]')];
    assert(guardianFields[0].dataset.person === 'tipo_persona' && guardianFields[1].dataset.person === 'nombre_completo',
      'El tipo de persona debe aparecer antes del nombre completo');
    const workAddressRows = adultCards[0].querySelectorAll('.form-row');
    const workplaceRow = [...workAddressRows].find((row) => row.querySelector('[data-person="lugar_trabajo"]'));
    const addressRow = adultCards[0].querySelector('.guardian-address-row');
    assert(workplaceRow && addressRow && workplaceRow !== addressRow &&
      addressRow.querySelector('[data-person="domicilio.calle"]'), 'El domicilio debe estar en una línea distinta de los datos laborales');
    const personTypes = [...adultCards[0].querySelector('[data-person="tipo_persona"]').options].map((option) => option.value);
    assert(personTypes.join('|') === 'madre|padre|tutor_legal|apoderado', 'Los tipos de persona no corresponden a los permitidos');
    assert(!document.querySelector('.person-reference'), 'No deben existir campos de persona vinculada');
    assert(!document.querySelector('.existing-student'), 'No debe mostrarse el selector de estudiante existente');
    assert(!document.querySelector('.existing-person'), 'No deben mostrarse selectores de persona existente');
    assert(document.querySelector('#save-button').disabled, 'Guardar debe iniciar deshabilitado cuando no hay cambios');
    const first = studentCards()[0];
    const course = studentField(first, 'curso');
    assert([...course.options].map((option) => option.value).join('|') ===
      '|PK|K|1|2|3|4|5|6|7|8|1M|2M|3M|4M', 'La lista de cursos está incompleta');
    assert([...studentField(first, 'seccion').options].map((option) => option.value).join('|') === '|A|B',
      'La lista de secciones es incorrecta');
    const familyName = first.querySelector('[data-person="nombre_completo"]');
    familyName.value = 'angela perez';
    familyName.dispatchEvent(new Event('input', { bubbles: true }));
    assert(first.querySelector('[data-person="rut"]').value === '12.345.678-9', 'Debe completar el RUT por coincidencia normalizada');
    assert(first.querySelector('[data-person="domicilio.calle"]').value === 'Los Álamos', 'Debe completar la dirección por coincidencia');
    const cohabitantNames = [...studentField(first, 'convivientes-list').querySelectorAll('.repeat-card')]
      .map((row) => row.querySelector('[data-conviviente="nombre_completo"]')?.value);
    assert(cohabitantNames.includes('María Pérez'), 'Debe completar las personas con quien vive');
    const guardianType = adultCards[0].querySelector('[data-person="tipo_persona"]');
    guardianType.value = 'madre';
    guardianType.dispatchEvent(new Event('change', { bubbles: true }));
    assert(adultCards[0].querySelector('[data-person="nombre_completo"]').value === 'María Pérez',
      'Debe completar el nombre de la responsable que coincide con una conviviente');
    assert(addressRow.classList.contains('hidden'), 'Debe ocultarse el domicilio de una responsable que coincide con una conviviente');
    assert(adultCards[0].querySelector('[data-person="domicilio.calle"]').value === 'Los Álamos',
      'El domicilio oculto debe conservar el domicilio compartido del estudiante');
    guardianType.value = 'padre';
    guardianType.dispatchEvent(new Event('change', { bubbles: true }));
    assert(!addressRow.classList.contains('hidden') &&
      !adultCards[0].querySelector('[data-person="nombre_completo"]').value,
    'Debe mostrar el domicilio y limpiar el nombre autocompletado cuando ya no hay coincidencia');
    guardianType.value = 'madre';
    guardianType.dispatchEvent(new Event('change', { bubbles: true }));
    const today = new Date();
    const todayValue = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    assert(first.contains(studentField(first, 'alergia-detalle')), 'La ficha de salud debe pertenecer al estudiante');
    assert(first.querySelector('[data-health="asma"]'), 'Faltan casillas de salud');
    assert(studentField(first, 'contrato-firma').value === todayValue, 'La firma del contrato debe usar la fecha de emisión');
    assert(studentField(first, 'fecha-firma-salud').value === todayValue, 'La firma de salud debe usar la fecha de emisión');
    assert(!document.querySelector('#fecha-firma-cheques'), 'El comprobante de cheques no debe mostrar fecha de firma');
    assert(['contrato-firma', 'comprobante-fecha', 'fecha-firma-salud'].every((id) =>
      studentField(first, id).type === 'hidden'), 'Las fechas eliminadas no deben mostrarse');
    assert(first.querySelectorAll('[data-student-field="consentimiento-educacion-fisica-deportes"]').length === 1, 'Debe existir una sola autorización combinada por estudiante');
    first.querySelector('[data-person="nombre_completo"]').value = 'Estudiante uno';
    first.querySelector('[data-person="nombre_completo"]').dispatchEvent(new Event('input', { bubbles: true }));
    first.querySelector('[data-person="domicilio.calle"]').value = 'Calle del Estudiante';
    studentField(first, 'alergia-detalle').value = 'Polen';
    first.querySelector('[data-health="asma"]').checked = true;
    studentField(first, 'consentimiento-educacion-fisica-deportes').checked = true;
    first.querySelector('[data-field="acepta_reglamentos"]').checked = true;
    studentField(first, 'seguro-privado').checked = true;
    const signer = document.querySelector('.person-card');
    signer.querySelector('[data-person="nombre_completo"]').value = 'Apoderado';
    signer.querySelector('[data-person="rut"]').value = '12.345.678-5';
    signer.querySelector('[data-person="rut"]').dispatchEvent(new Event('input', { bubbles: true }));
    signer.querySelector('[data-role="salud_firmante"]').checked = true;
    signer.querySelector('[data-role="salud_firmante"]').dispatchEvent(new Event('change', { bubbles: true }));
    addRelation(signer.querySelector('.relations-list'), { nombre_completo: 'Persona relacionada', tipo_relacion: 'familiar' });
    const adultRelation = signer.querySelector('.relation-row');
    assert(adultRelation.querySelector('[data-relation="tipo_relacion"]').value === 'otro' &&
      adultRelation.querySelector('.relation-other-input').value === 'familiar', 'Debe conservar relaciones anteriores');
    const relationOptions = '|madre|padre|hermano|tutor_legal|abuelo|otro';
    const relationSelects = [
      adultRelation.querySelector('[data-relation="tipo_relacion"]'),
      studentField(first, 'convivientes-list').querySelector('[data-conviviente="tipo_relacion"]'),
      studentField(first, 'contactos-list').querySelector('[data-contacto="relacion"]'),
    ];
    assert(relationSelects.every((select) => [...select.options].map((option) => option.value).join('|') === relationOptions),
      'Todos los tipos de relación deben tener las mismas opciones');
    course.value = '2M';
    studentField(first, 'seccion').value = 'B';
    assert(first.querySelector('[data-health-signer-rut]').textContent === '12.345.678-5', 'El RUT debe provenir del apoderado firmante');
    const second = addStudentCard();
    second.querySelector('[data-person="nombre_completo"]').value = 'Estudiante dos';
    studentField(second, 'alergia-detalle').value = 'Leche';
    assert(!second.querySelector('[data-health="asma"]').checked, 'La salud de cada estudiante debe ser independiente');
    assert(studentField(first, 'alergia-detalle').id !== studentField(second, 'alergia-detalle').id, 'Los campos deben tener ID únicos');
    const label = second.querySelector('[data-student-for="alergia-detalle"]');
    assert(label.htmlFor === studentField(second, 'alergia-detalle').id, 'La etiqueta debe apuntar al campo del estudiante');
    assert(second.querySelectorAll('.repeat-card').length === 2, 'Faltan filas iniciales del segundo estudiante');
    second.querySelector('[data-student-list="contactos-list"]').click();
    assert(studentField(second, 'contactos-list').querySelectorAll('.repeat-card').length === 2, 'No se agregó el contacto al estudiante correcto');
    assert(studentField(first, 'contactos-list').querySelectorAll('.repeat-card').length === 1, 'Se modificó el contacto de otro estudiante');
    guardianType.value = 'apoderado';
    guardianType.dispatchEvent(new Event('change', { bubbles: true }));
    const contact = studentField(second, 'contactos-list').querySelectorAll('.repeat-card')[1];
    contact.querySelector('[data-contacto="nombre_completo"]').value = 'Contacto familiar';
    const contactRelation = contact.querySelector('[data-contacto="relacion"]');
    contactRelation.value = 'otro';
    contactRelation.dispatchEvent(new Event('change', { bubbles: true }));
    assert(!contact.querySelector('.relation-other').classList.contains('hidden'), 'Otro debe mostrar el campo de texto');
    contact.querySelector('.relation-other-input').value = 'Tía';

    const draft = serializeDraft();
    assert(!Object.hasOwn(draft.students[0].convivientes[0], 'reference'), 'El borrador no debe guardar vínculos a personas');
    await restoreDraft(draft);
    const restored = studentCards();
    assert(restored.length === 2, 'El borrador debe restaurar ambos estudiantes');
    assert(studentField(restored[0], 'curso').value === '2M' && studentField(restored[0], 'seccion').value === 'B',
      'El borrador debe restaurar curso y sección');
    const restoredContact = studentField(restored[1], 'contactos-list').querySelectorAll('.repeat-card')[1];
    assert(restoredContact.querySelector('[data-contacto="relacion"]').value === 'otro' &&
      restoredContact.querySelector('.relation-other-input').value === 'Tía', 'El borrador debe restaurar otra relación');
    assert(studentField(restored[0], 'alergia-detalle').value === 'Polen', 'No se restauró la salud del primer estudiante');
    assert(studentField(restored[1], 'alergia-detalle').value === 'Leche', 'No se restauró la salud del segundo estudiante');
    assert(restored[0].querySelector('[data-health="asma"]').checked, 'No se restauró la casilla de salud');
    assert(restored[0].querySelector('[data-field="acepta_reglamentos"]').checked, 'No se restauró la declaración');
    assert(!restored[1].querySelector('[data-field="acepta_reglamentos"]').checked, 'Las declaraciones deben ser independientes');

    const saving = saveForm({ preventDefault() {} });
    assert(document.querySelector('#save-button').disabled &&
      document.querySelector('#generate-pdf-button').disabled &&
      document.querySelector('#pdf-status').textContent.includes('Guardando') &&
      document.querySelector('#database-status').textContent.includes('Guardando'),
    'Guardar debe deshabilitarse inmediatamente y mostrar el estado de persistencia');
    await saving;
    assert(document.querySelector('#save-button').disabled &&
      document.querySelector('#database-status').textContent.includes('guardados correctamente'),
    'Al completar el guardado se debe mostrar el estado actual de la base de datos');
    const healthSaves = requests.filter((request) => request.path === '/api/info_matricula/fichas_salud' && request.method === 'POST');
    assert(healthSaves.length === 2, `Se esperaban dos fichas guardadas: ${document.querySelector('#status').textContent}`);
    const studentSaves = requests.filter((request) => request.path === '/api/personas' && request.method === 'POST');
    assert(studentSaves[0].body.domicilio.calle === 'Calle del Estudiante', 'La dirección del estudiante debe guardarse con sus datos personales');
    const adultSaves = studentSaves.filter((request) => request.body.tipo_persona !== 'estudiante');
    assert(adultSaves.length === 1 && adultSaves[0].body.tipo_persona === 'apoderado', 'Las personas responsables deben guardar su tipo y omitir tarjetas vacías');
    assert(adultSaves[0].body.relaciones[0].tipo_relacion === 'otro' &&
      adultSaves[0].body.relaciones[0].tipo_relacion_otro === 'familiar', 'Debe guardarse el detalle de otra relación');
    assert(healthSaves[0].body.condiciones_medicas.alergias.detalle === 'Polen', 'Ficha incorrecta del primer estudiante');
    assert(healthSaves[0].body.condiciones_medicas.asma && healthSaves[0].body.seguro_salud_privado, 'No se guardaron las casillas de salud');
    assert(healthSaves[0].body.rut_firmante === '12.345.678-5', 'El RUT guardado debe provenir del apoderado');
    assert(healthSaves[0].body.certifica_aptitud_educacion_fisica && healthSaves[0].body.autoriza_actividades_deportivas, 'La autorización combinada debe llenar ambos campos existentes');
    assert(healthSaves[1].body.condiciones_medicas.alergias.detalle === 'Leche', 'Ficha incorrecta del segundo estudiante');
    const matriculaSaves = requests.filter((request) => request.path === '/api/info_matricula/matriculas' && request.method === 'POST');
    assert(matriculaSaves.every((request) =>
      [...request.body.personas_con_quien_vive, ...request.body.contactos_emergencia].every((item) => !Object.hasOwn(item, 'persona_id'))
    ), 'La matrícula no debe guardar vínculos a personas');
    assert(matriculaSaves[0].body.declaraciones.acepta_reglamentos, 'No se guardó la declaración');
    assert(matriculaSaves[0].body.curso === '2MB', 'El curso y la sección deben guardarse juntos');
    assert(matriculaSaves[0].body.contrato.fecha_firma === todayValue && healthSaves[0].body.fecha_firma === todayValue,
      'Las fechas de emisión deben seguir guardándose');
    assert(matriculaSaves[1].body.contactos_emergencia[0].relacion === 'Tía', 'Debe guardarse la relación especificada');
    const chequeSave = requests.find((request) => request.path === '/api/info_matricula/comprobantes_cheques' && request.method === 'POST');
    assert(chequeSave.body.alumnos[0].curso === '2MB', 'El curso debe coincidir en el comprobante');
    assert(matriculaSaves[0].body.declaraciones.certifica_aptitud_educacion_fisica && matriculaSaves[0].body.declaraciones.autoriza_actividades_deportivas, 'La autorización combinada debe mantenerse compatible con los datos anteriores');

    await loadMatricula('matricula-1');
    const loaded = studentCards()[0];
    assert(studentField(loaded, 'curso').value === '1' && studentField(loaded, 'seccion').value === 'A',
      'Debe separarse el curso guardado anteriormente');
    const legacyRelation = studentField(loaded, 'convivientes-list').querySelector('.repeat-card');
    assert(legacyRelation.querySelector('[data-conviviente="tipo_relacion"]').value === 'otro' &&
      legacyRelation.querySelector('.relation-other-input').value === 'Tía', 'Debe conservarse la relación libre anterior');
    setCourse(loaded, 'Curso histórico');
    assert(courseValue(loaded) === 'Curso histórico', 'No debe perderse un curso histórico desconocido');
    assert(studentField(loaded, 'alergia-detalle').value === 'Polen', 'No se cargó la ficha existente');
    assert(loaded.querySelector('[data-health="alergias.presenta"]').checked, 'No se cargó la alergia existente');
    assert(studentField(loaded, 'seguro-privado').checked, 'No se cargó el seguro existente');
    assert(studentField(loaded, 'contrato-firma').value === '2026-10-01' &&
      studentField(loaded, 'comprobante-fecha').value === '2026-10-02' &&
      studentField(loaded, 'fecha-firma-salud').value === '2026-10-03', 'Deben conservarse las fechas históricas');
    assert(studentField(loaded, 'consentimiento-educacion-fisica-deportes').checked, 'No se combinaron las autorizaciones anteriores');
    const beforeUpdate = requests.length;
    await saveForm({ preventDefault() {} });
    const updates = requests.slice(beforeUpdate);
    const savedMatricula = updates.find((request) => request.path === '/api/info_matricula/matriculas/matricula-1' && request.method === 'PUT');
    const savedHealth = updates.find((request) => request.path === '/api/info_matricula/fichas_salud/ficha-1' && request.method === 'PUT');
    assert(updates.some((request) => request.path === '/api/personas/adult-1' && request.method === 'PUT'),
      'El adulto cargado debe actualizarse sin selector');
    assert(savedMatricula?.body.contrato.fecha_firma === '2026-10-01' &&
      savedMatricula.body.comprobante_matricula.fecha_entrega === '2026-10-02' &&
      savedHealth?.body.fecha_firma === '2026-10-03', 'Las fechas históricas deben conservarse al guardar');
    resetStudents();
    assert(!studentField(studentCards()[0], 'alergia-detalle').value, 'No se limpió la ficha');
    assert(!studentField(studentCards()[0], 'seguro-privado').checked, 'No se limpió el seguro');
    assert(!studentCards()[0].querySelector('[data-field="acepta_reglamentos"]').checked, 'No se limpió la declaración');
    await restoreDraft({
      version: 1,
      fields: {
        'alergia-detalle': 'Legado',
        curso: '1M-A',
        banco: 'Banco antiguo',
        'contrato-firma': '',
        'fecha-firma-salud': '',
        'fecha-firma-cheques': '',
        'campo-desconocido': 'ignorar',
      },
      personas: [], convivientes: [], contactos: [], cheques: [],
    });
    assert(studentField(studentCards()[0], 'alergia-detalle').value === 'Legado', 'No se restauró la ficha de un borrador anterior');
    assert(studentField(studentCards()[0], 'curso').value === '1M' && studentField(studentCards()[0], 'seccion').value === 'A',
      'Debe restaurarse el curso de un borrador anterior');
    assert(document.querySelector('#banco').value === 'Banco antiguo', 'No se restauró el campo compartido anterior');
    assert(studentField(studentCards()[0], 'contrato-firma').value === todayValue, 'Los borradores antiguos deben completar la fecha del contrato');
    assert(studentField(studentCards()[0], 'fecha-firma-salud').value === todayValue, 'Los borradores antiguos deben completar la fecha de salud');
    assert(!document.querySelector('#fecha-firma-cheques'), 'Los borradores antiguos no deben mostrar fecha de firma de cheques');

    await restoreDraft({
      version: 2,
      students: [
        {
          data: { nombre_completo: 'Cristóbal Nicolás Herrera Messina' },
          convivientes: [{
            values: { nombre_completo: 'Florencia Isidora Herrera Messina', tipo_relacion: 'hermano' },
            relationSelection: 'hermano',
            relationOther: '',
          }],
          contactos: [{
            values: { nombre_completo: 'Contacto familiar', telefono: '12345', relacion: 'madre' },
            relationSelection: 'madre',
            relationOther: '',
          }],
        },
        {
          data: { nombre_completo: 'Florencia Isidora Herrera Messina' },
          convivientes: [],
          contactos: [],
        },
      ],
      personas: [],
      cheques: [],
    });
    const restoredSibling = studentCards()[1];
    assert(
      studentField(restoredSibling, 'convivientes-list').querySelector('[data-conviviente="nombre_completo"]').value ===
        'Cristóbal Nicolás Herrera Messina',
      'Al restaurar un borrador, el estudiante coincidente debe reemplazarse por el primero en la lista de convivientes'
    );
    assert(
      studentField(restoredSibling, 'contactos-list').querySelector('[data-contacto="telefono"]').value === '12345',
      'Al restaurar un borrador, deben repetirse los contactos en el segundo estudiante coincidente'
    );

    resetStudents();
    const source = studentCards()[0];
    const sourceName = source.querySelector('[data-person="nombre_completo"]');
    sourceName.value = 'Estudiante uno';
    const sharedAddress = {
      calle: 'Los Copihues',
      numero: '123',
      casa: '4',
      departamento: '12B',
      comuna: 'La Florida',
    };
    Object.entries(sharedAddress).forEach(([field, fieldValue]) => {
      source.querySelector(`[data-person="domicilio.${field}"]`).value = fieldValue;
    });
    const siblingRow = studentField(source, 'convivientes-list').querySelector('.repeat-card');
    siblingRow.querySelector('[data-conviviente="nombre_completo"]').value = 'Ángela Pérez';
    const sourceRelation = siblingRow.querySelector('[data-conviviente="tipo_relacion"]');
    sourceRelation.value = 'hermano';
    const sourceContact = studentField(source, 'contactos-list').querySelector('.repeat-card');
    sourceContact.querySelector('[data-contacto="nombre_completo"]').value = 'Contacto familiar';
    sourceContact.querySelector('[data-contacto="telefono"]').value = '12345';
    const sourceContactRelation = sourceContact.querySelector('[data-contacto="relacion"]');
    sourceContactRelation.value = 'otro';
    sourceContactRelation.dispatchEvent(new Event('change', { bubbles: true }));
    sourceContact.querySelector('.relation-other-input').value = 'Tía';
    const sibling = addStudentCard();
    const siblingName = sibling.querySelector('[data-person="nombre_completo"]');
    siblingName.value = ' angela   perez ';
    siblingName.dispatchEvent(new Event('input', { bubbles: true }));
    assert(Object.entries(sharedAddress).every(([field, fieldValue]) =>
      sibling.querySelector(`[data-person="domicilio.${field}"]`).value === fieldValue),
    'Los estudiantes que viven juntos deben completar el domicilio desde el primero');
    assert(
      studentField(sibling, 'convivientes-list').querySelector('[data-conviviente="nombre_completo"]').value === 'Estudiante uno',
      'La lista copiada debe reemplazar el segundo estudiante por el primero'
    );
    const siblingContact = studentField(sibling, 'contactos-list').querySelector('.repeat-card');
    assert(siblingContact.querySelector('[data-contacto="nombre_completo"]').value === 'Contacto familiar' &&
      siblingContact.querySelector('[data-contacto="telefono"]').value === '12345' &&
      siblingContact.querySelector('.relation-other-input').value === 'Tía', 'Deben copiarse todos los datos del contacto');
    assert(studentField(sibling, 'convivientes-list').querySelector('[data-conviviente="tipo_relacion"]').value === 'hermano',
      'Debe copiarse la lista de convivientes al reconocer al estudiante');
    siblingContact.querySelector('[data-contacto="telefono"]').value = 'personalizado';
    sourceContact.querySelector('[data-contacto="nombre_completo"]').click();
    assert(siblingContact.querySelector('[data-contacto="telefono"]').value === 'personalizado',
      'Un clic sin cambios no debe sobrescribir los datos del estudiante');
    const unrelated = addStudentCard();
    const unrelatedName = unrelated.querySelector('[data-person="nombre_completo"]');
    unrelatedName.value = 'Otra persona';
    unrelated.querySelector('[data-person="domicilio.calle"]').value = 'Dirección independiente';
    const unrelatedContact = studentField(unrelated, 'contactos-list').querySelector('[data-contacto="nombre_completo"]');
    unrelatedContact.value = 'Contacto independiente';
    source.querySelector('[data-person="domicilio.calle"]').value = 'Nueva calle compartida';
    source.querySelector('[data-person="domicilio.calle"]').dispatchEvent(new Event('input', { bubbles: true }));
    assert(sibling.querySelector('[data-person="domicilio.calle"]').value === 'Nueva calle compartida',
      'Los cambios de domicilio del primer estudiante deben actualizar a sus convivientes');
    assert(unrelated.querySelector('[data-person="domicilio.calle"]').value === 'Dirección independiente',
      'El domicilio de estudiantes que no viven juntos debe mantenerse independiente');
    sourceContact.querySelector('[data-contacto="telefono"]').value = '67890';
    sourceContact.querySelector('[data-contacto="telefono"]').dispatchEvent(new Event('input', { bubbles: true }));
    assert(studentField(sibling, 'contactos-list').querySelector('[data-contacto="telefono"]').value === '67890',
      'Los cambios en la primera lista deben repetirse');
    assert(unrelatedContact.value === 'Contacto independiente', 'No deben cambiarse estudiantes sin coincidencia');
    source.querySelector('[data-student-list="contactos-list"]').click();
    assert(studentField(sibling, 'contactos-list').querySelectorAll('.repeat-card').length === 2, 'Debe copiarse un contacto agregado');
    studentField(source, 'contactos-list').querySelectorAll('.remove-card')[1].click();
    assert(studentField(sibling, 'contactos-list').querySelectorAll('.repeat-card').length === 1, 'Debe reflejarse la eliminación de un contacto');
    source.querySelector('[data-student-list="convivientes-list"]').click();
    const laterRow = studentField(source, 'convivientes-list').querySelectorAll('.repeat-card')[1];
    const laterName = laterRow.querySelector('[data-conviviente="nombre_completo"]');
    laterName.value = 'Otra persona';
    laterName.dispatchEvent(new Event('input', { bubbles: true }));
    assert(studentField(unrelated, 'contactos-list').querySelector('[data-contacto="telefono"]').value === '67890',
      'Una coincidencia posterior debe copiar las listas al otro estudiante');
    assert(studentField(sibling, 'convivientes-list').querySelectorAll('.repeat-card').length === 2,
      'Las listas deben repetirse para todos los estudiantes coincidentes');
    assert(
      [...studentField(sibling, 'convivientes-list').querySelectorAll('[data-conviviente="nombre_completo"]')]
        .map((input) => input.value).join('|') === 'Estudiante uno|Otra persona',
      'El segundo estudiante debe reemplazarse por el primero cuando sus listas se actualizan'
    );
    assert(
      [...studentField(unrelated, 'convivientes-list').querySelectorAll('[data-conviviente="nombre_completo"]')]
        .map((input) => input.value).join('|') === 'Ángela Pérez|Estudiante uno',
      'El tercer estudiante debe reemplazarse por el primero en la lista copiada'
    );
    const familyDraft = serializeDraft();
    await restoreDraft(familyDraft);
    assert(studentField(studentCards()[1], 'contactos-list').querySelector('[data-contacto="telefono"]').value === '67890',
      'Los datos copiados deben restaurarse desde el borrador');
    assert(
      [...studentField(studentCards()[1], 'convivientes-list').querySelectorAll('[data-conviviente="nombre_completo"]')]
        .map((input) => input.value).join('|') === 'Estudiante uno|Otra persona' &&
      [...studentField(studentCards()[2], 'convivientes-list').querySelectorAll('[data-conviviente="nombre_completo"]')]
        .map((input) => input.value).join('|') === 'Ángela Pérez|Estudiante uno',
      'La sustitución de convivientes debe conservarse al restaurar un borrador'
    );
    const requestCount = requests.length;
    await saveForm({ preventDefault() {} });
    const copiedSaves = requests.slice(requestCount).filter((request) =>
      request.path === '/api/info_matricula/matriculas' && request.method === 'POST');
    assert(copiedSaves.length === 3 && copiedSaves.slice(1).every((request) =>
      request.body.personas_con_quien_vive.length === 2 &&
      request.body.contactos_emergencia[0].telefono === '67890' && request.body.contactos_emergencia[0].relacion === 'Tía'),
    `Las listas copiadas deben guardarse para los estudiantes coincidentes: ${document.querySelector('#status').textContent}`);
    assert(
      copiedSaves[1].body.personas_con_quien_vive[0].nombre_completo === 'Estudiante uno' &&
      copiedSaves[2].body.personas_con_quien_vive[1].nombre_completo === 'Estudiante uno',
      'Las listas de convivientes guardadas deben incluir el reemplazo para cada estudiante coincidente'
    );
    const copiedPeople = requests.slice(requestCount).filter((request) =>
      request.path.startsWith('/api/personas'));
    const savedSibling = copiedPeople.find((request) =>
      normalizePersonName(request.body.nombre_completo) === 'angela perez');
    assert(savedSibling?.body.domicilio.calle === 'Nueva calle compartida',
      'El domicilio compartido debe guardarse con los datos del estudiante coincidente');

    resetStudents();
    const chequeRows = () => [...document.querySelectorAll('#cheques-list .repeat-card')];
    const expectedChequeMonths = 'Marzo|Abril|Mayo|Junio|Julio|Agosto|Septiembre|Octubre|Noviembre|Diciembre|Enero';
    assert(chequeRows().map((row) => row.querySelector('[data-cheque="mes"]').value).join('|') === expectedChequeMonths,
      'Deben mostrarse exactamente los once cheques de marzo a enero');
    assert(chequeRows().every((row) => row.querySelector('[data-cheque="mes"]').readOnly &&
      !row.querySelector('.remove-card')), 'Los meses de los cheques deben ser fijos y las filas no se deben poder eliminar');
    assert(!document.querySelector('[data-list="cheques-list"]'), 'No se deben poder agregar cheques adicionales');
    assert(document.querySelector('#total-cheques').value === '11' &&
      document.querySelector('#total-cheques').readOnly, 'El total debe coincidir con las once filas');
    for (const row of chequeRows().slice(0, 2)) {
      const inputs = [...row.querySelectorAll('[data-cheque]')];
      const tops = inputs.map((input) => input.getBoundingClientRect().top);
      const labels = inputs.map((input) => input.previousElementSibling.getBoundingClientRect().top);
      assert(Math.max(...tops) - Math.min(...tops) < 1 && Math.max(...labels) - Math.min(...labels) < 1,
        `Los campos y sus etiquetas deben quedar alineados en cada fila de cheques: ${tops}; ${labels}`);
      assert(row.getBoundingClientRect().height < 100, 'Las filas de cheques deben ser compactas');
    }
    const chequeAmounts = () => chequeRows().map((row) => row.querySelector('[data-cheque="monto"]').value);
    const firstAmount = chequeRows()[0].querySelector('[data-cheque="monto"]');
    firstAmount.value = '260000';
    firstAmount.dispatchEvent(new Event('input', { bubbles: true }));
    const totalAmount = document.querySelector('#monto-total');
    assert(totalAmount.readOnly && totalAmount.value === '$260.000', 'El total debe sumar los montos ingresados');
    firstAmount.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    assert(firstAmount.value === '$260.000', 'El monto debe mostrarse en pesos sin decimales');
    firstAmount.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    assert(firstAmount.value === '260000', 'El monto debe poder editarse sin separadores');
    firstAmount.value = '260,5';
    firstAmount.dispatchEvent(new Event('input', { bubbles: true }));
    assert(!totalAmount.value, 'No se debe mostrar un total parcial con montos inválidos');
    assert(!firstAmount.checkValidity(), 'Los montos decimales deben ser inválidos');
    const beforeInvalidSave = requests.length;
    assert(!await saveForm({ preventDefault() {} }, { generatePdf: true }) &&
      document.querySelector('#status').textContent.includes('sin decimales') &&
      !requests.slice(beforeInvalidSave).some((request) => request.path === '/api/personas' && request.method === 'POST'),
    'No se deben guardar matrículas ni generar documentos con montos inválidos');
    firstAmount.value = '';
    firstAmount.dispatchEvent(new Event('input', { bubbles: true }));
    assert(!totalAmount.value, 'El total debe quedar vacío cuando no hay montos');
    firstAmount.value = '9007199254740991';
    firstAmount.dispatchEvent(new Event('input', { bubbles: true }));
    const secondAmount = chequeRows()[1].querySelector('[data-cheque="monto"]');
    secondAmount.value = '1';
    secondAmount.dispatchEvent(new Event('input', { bubbles: true }));
    assert(!totalAmount.value && !await saveForm({ preventDefault() {} }) &&
      document.querySelector('#status').textContent.includes('excede el valor permitido'),
    'No se debe guardar una suma fuera del rango seguro');
    firstAmount.value = '';
    secondAmount.value = '';
    secondAmount.dispatchEvent(new Event('input', { bubbles: true }));
    const repeatAmount = chequeRows()[0].querySelector('[data-cheque-repeat="monto"]');
    const repeatDate = chequeRows()[0].querySelector('[data-cheque-repeat="fecha"]');
    assert(!repeatAmount.closest('.cheque-repeat-option').classList.contains('hidden') &&
      !repeatDate.closest('.cheque-repeat-option').classList.contains('hidden') &&
      chequeRows().slice(1).every((row) =>
        [...row.querySelectorAll('.cheque-repeat-option')].every((option) => option.classList.contains('hidden'))),
    'Las opciones para repetir monto y día deben aparecer únicamente en el primer cheque');
    chequeRows()[10].querySelector('[data-cheque="monto"]').value = '80000';
    repeatAmount.checked = true;
    repeatAmount.dispatchEvent(new Event('change', { bubbles: true }));
    assert(!repeatAmount.checked && chequeAmounts()[10] === '80000' &&
      document.querySelector('#status').dataset.kind === 'error',
    'Un primer monto vacío no debe borrar los montos existentes');
    chequeRows()[0].querySelector('[data-cheque="monto"]').value = '-1';
    repeatAmount.checked = true;
    repeatAmount.dispatchEvent(new Event('change', { bubbles: true }));
    assert(chequeAmounts()[10] === '80000', 'Un monto inválido no debe sobrescribir los demás');
    chequeRows()[0].querySelector('[data-cheque="monto"]').value = '0';
    repeatAmount.checked = true;
    repeatAmount.dispatchEvent(new Event('change', { bubbles: true }));
    assert(chequeAmounts()[0] === '0' && chequeAmounts().slice(1).every((amount) => amount === '$0'),
      'El monto cero debe poder aplicarse a todos los cheques');
    assert(totalAmount.value === '$0', 'El total de once cheques de cero debe ser cero');
    chequeRows()[0].querySelector('[data-cheque="monto"]').value = '120000';
    chequeRows()[0].querySelector('[data-cheque="fecha"]').value = '2027-03-05';
    chequeRows()[0].querySelector('[data-cheque="numero_cheque"]').value = '1001';
    chequeRows()[0].querySelector('[data-cheque="observaciones"]').value = 'Primer pago';
    const revisionBeforeApply = changeRevision;
    chequeRows()[0].querySelector('[data-cheque="monto"]').dispatchEvent(new Event('input', { bubbles: true }));
    assert(chequeAmounts()[0] === '120000' && chequeAmounts().slice(1).every((amount) => amount === '$120.000') && changeRevision > revisionBeforeApply,
      'Al repetir el monto, editar el primero debe actualizar los once cheques');
    assert(totalAmount.value === '$1.320.000', 'El total debe actualizarse al repetir el monto');
    chequeRows()[0].querySelector('[data-cheque="fecha"]').value = '2027-03-31';
    repeatDate.checked = true;
    repeatDate.dispatchEvent(new Event('change', { bubbles: true }));
    const chequeDates = chequeRows().map((row) => row.querySelector('[data-cheque="fecha"]').value);
    assert(chequeDates[0] === '2027-03-31' && chequeDates[1] === '2027-04-30' &&
      chequeDates[10] === '2028-01-31', 'Repetir día debe avanzar por meses y ajustar al último día válido');
    chequeRows()[0].querySelector('[data-cheque="fecha"]').value = '2027-03-05';
    chequeRows()[0].querySelector('[data-cheque="fecha"]').dispatchEvent(new Event('input', { bubbles: true }));
    const consecutive = chequeRows().map((row) => row.querySelector('[data-cheque-consecutivo]'));
    assert(!consecutive[0] && consecutive.slice(1).every(Boolean),
      'El primer cheque no debe mostrar consecutivo y los demás sí');
    chequeRows()[0].querySelector('[data-cheque="numero_cheque"]').value = '1001';
    consecutive[1].checked = true;
    consecutive[1].dispatchEvent(new Event('change', { bubbles: true }));
    consecutive[2].checked = true;
    consecutive[2].dispatchEvent(new Event('change', { bubbles: true }));
    assert(chequeRows()[1].querySelector('[data-cheque="numero_cheque"]').value === '1002' &&
      chequeRows()[2].querySelector('[data-cheque="numero_cheque"]').value === '1003',
    'Cada número consecutivo debe aumentar el número de la fila anterior en uno');
    chequeRows()[0].querySelector('[data-cheque="numero_cheque"]').value = '1100';
    chequeRows()[0].querySelector('[data-cheque="numero_cheque"]').dispatchEvent(new Event('input', { bubbles: true }));
    assert(chequeRows()[1].querySelector('[data-cheque="numero_cheque"]').value === '1101' &&
      chequeRows()[2].querySelector('[data-cheque="numero_cheque"]').value === '1102',
    'Los números consecutivos deben actualizarse cuando cambia el número inicial');
    chequeRows()[0].querySelector('[data-cheque="numero_cheque"]').value = '1001';
    chequeRows()[0].querySelector('[data-cheque="numero_cheque"]').dispatchEvent(new Event('input', { bubbles: true }));
    repeatAmount.checked = false;
    repeatAmount.dispatchEvent(new Event('change', { bubbles: true }));
    chequeRows()[10].querySelector('[data-cheque="monto"]').value = '80000';
    chequeRows()[10].querySelector('[data-cheque="monto"]').dispatchEvent(new Event('input', { bubbles: true }));
    chequeRows()[10].querySelector('[data-cheque="monto"]').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    assert(totalAmount.value === '$1.280.000' && serializeDraft().fields['monto-total'] === '1280000',
      'El total debe actualizarse al cambiar un cheque y guardarse sin formato');
    chequeRows()[10].querySelector('[data-cheque="numero_cheque"]').value = '1011';
    studentCards()[0].querySelector('[data-person="nombre_completo"]').value = 'Estudiante prueba cheques';
    const [firstSigner, secondSigner] = document.querySelectorAll('.person-card');
    const fillSigner = (card, data) => Object.entries(data).forEach(([field, fieldValue]) => {
      card.querySelector(`[data-person="${field}"]`).value = fieldValue;
    });
    const firstSignerData = { nombre_completo: 'Primera persona', rut: '11-1', telefono: '111', email: 'primera@example.com' };
    const secondSignerData = { nombre_completo: 'Segunda persona', rut: '22-2', telefono: '222', email: 'segunda@example.com' };
    fillSigner(firstSigner, firstSignerData);
    fillSigner(secondSigner, secondSignerData);
    document.querySelector('#banco').value = 'Banco prueba';
    document.querySelector('#cuenta-corriente').value = '123';
    const toggleSigner = (card, checked) => {
      const checkbox = card.querySelector('[data-role="cheque_firmante"]');
      checkbox.checked = checked;
      checkbox.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const chequeDetails = () => ['titular', 'rut-titular', 'telefono-titular', 'email-titular']
      .map((id) => document.getElementById(id).value);
    toggleSigner(firstSigner, true);
    assert(chequeDetails().join('|') === Object.values(firstSignerData).join('|'),
      'Al seleccionar el firmante deben copiarse nombre, RUT, teléfono y correo');
    const signerPhone = firstSigner.querySelector('[data-person="telefono"]');
    signerPhone.value = '';
    signerPhone.dispatchEvent(new Event('input', { bubbles: true }));
    assert(!document.querySelector('#telefono-titular').value, 'Debe reflejarse la eliminación de un dato del firmante');
    document.querySelector('#email-titular').value = 'manual@example.com';
    toggleSigner(firstSigner, false);
    assert(chequeDetails().join('|') === '|||manual@example.com',
      'Al quitar al firmante deben limpiarse sus datos copiados y conservarse las ediciones manuales');
    toggleSigner(secondSigner, true);
    assert(chequeDetails().join('|') === Object.values(secondSignerData).join('|'),
      'Al elegir otra persona deben copiarse sus datos');
    assert(document.querySelector('#banco').value === 'Banco prueba' &&
      document.querySelector('#cuenta-corriente').value === '123', 'No deben modificarse los datos bancarios');
    secondSigner.querySelector('[data-person="nombre_completo"]').value = 'Nombre actualizado';
    secondSigner.querySelector('[data-person="nombre_completo"]').dispatchEvent(new Event('input', { bubbles: true }));
    assert(document.querySelector('#titular').value === 'Nombre actualizado', 'Los cambios del firmante deben reflejarse');
    document.querySelector('#email-titular').value = 'personalizado@example.com';
    const chequeDraft = serializeDraft();
    chequeDraft.fields['monto-total'] = '2860000';
    assert(chequeDraft.cheques.length === 11 &&
      chequeDraft.cheques[0].values.monto === '120000' &&
      chequeDraft.cheques[0].values.numero_cheque === '1001' &&
      chequeDraft.cheques[10].values.mes === 'Enero' &&
      chequeDraft.cheques[10].values.monto === '80000',
    'El borrador debe guardar los once cheques y sus datos');
    await restoreDraft(chequeDraft);
    assert(document.querySelector('#titular').value === 'Nombre actualizado' &&
      document.querySelector('#email-titular').value === 'personalizado@example.com' &&
      document.querySelector('#banco').value === 'Banco prueba',
    'El borrador debe conservar los datos autocompletados y las ediciones manuales');
    assert(chequeRows().map((row) => row.querySelector('[data-cheque="mes"]').value).join('|') === expectedChequeMonths &&
      chequeRows()[0].querySelector('[data-cheque="fecha"]').value === '2027-03-05' &&
      chequeRows()[0].querySelector('[data-cheque="observaciones"]').value === 'Primer pago' &&
      chequeRows()[1].querySelector('[data-cheque="monto"]').value === '$120.000' &&
      document.querySelector('#monto-total').value === '$1.280.000' &&
      chequeRows()[10].querySelector('[data-cheque="numero_cheque"]').value === '1011',
    'La restauración del borrador debe mantener los meses fijos y los datos de cada cheque');
    const chequeRequestCount = requests.length;
    await saveForm({ preventDefault() {} });
    const savedCheque = requests.slice(chequeRequestCount).find((request) =>
      request.path === '/api/info_matricula/comprobantes_cheques' && request.method === 'POST');
    assert(savedCheque?.body.nombre_titular_cuenta === 'Nombre actualizado' &&
      savedCheque.body.rut_titular_cuenta === '22-2' &&
      savedCheque.body.telefono_titular_cuenta === '222' &&
      savedCheque.body.email_titular_cuenta === 'personalizado@example.com' &&
      savedCheque.body.id_persona_firmante &&
      savedCheque.body.total_cheques === 11 &&
      savedCheque.body.monto_total === 1280000 &&
      savedCheque.body.cheques.length === 11 &&
      savedCheque.body.cheques.map((item) => item.mes).join('|') === expectedChequeMonths &&
      savedCheque.body.cheques[0].monto === 120000 &&
      savedCheque.body.cheques[1].monto === 120000 &&
      savedCheque.body.cheques[10].monto === 80000 &&
      savedCheque.body.cheques[0].numero_cheque === '1001' &&
      savedCheque.body.cheques[1].numero_cheque === '1002' &&
      savedCheque.body.cheques[10].numero_cheque === '1011',
    'El comprobante debe guardar los datos visibles y la persona firmante');
    storedCheques = [{ ...savedCheque.body, _id: 'cheque-guardado', id_matriculas: ['matricula-1'] }];
    await loadMatricula('matricula-1');
    assert(chequeRows()[0].querySelector('[data-cheque="numero_cheque"]').value === '1001' &&
      chequeRows()[1].querySelector('[data-cheque="numero_cheque"]').value === '1002' &&
      chequeRows()[10].querySelector('[data-cheque="numero_cheque"]').value === '1011',
    'Los números enviados deben recuperarse al volver a cargar la matrícula');
    const oldDraft = serializeDraft();
    delete oldDraft.cheques;
    await restoreDraft(oldDraft);
    assert(chequeRows()[0].querySelector('[data-cheque="numero_cheque"]').value === '1001' &&
      chequeRows()[10].querySelector('[data-cheque="numero_cheque"]').value === '1011',
    'Un borrador sin cheques debe conservar los números recuperados de la base de datos');
    storedCheques = [];
    await restoreDraft(chequeDraft);
    const restoredSigner = chequeSigner();
    restoredSigner.querySelector('.remove-card').click();
    assert(!document.querySelector('#titular').value && document.querySelector('#email-titular').value === 'personalizado@example.com',
      'Al eliminar al firmante deben limpiarse sus datos copiados sin borrar ediciones manuales');

    resetStudents();
    const householdSigner = document.querySelector('.person-card');
    const householdRow = studentField(studentCards()[0], 'convivientes-list').querySelector('.repeat-card');
    const householdName = householdRow.querySelector('[data-conviviente="nombre_completo"]');
    const householdRelation = householdRow.querySelector('[data-conviviente="tipo_relacion"]');
    householdName.value = 'Nombre conviviente';
    householdRelation.value = 'madre';
    const householdType = householdSigner.querySelector('[data-person="tipo_persona"]');
    householdType.value = 'madre';
    householdType.dispatchEvent(new Event('change', { bubbles: true }));
    toggleSigner(householdSigner, true);
    householdName.value = 'Nombre conviviente actualizado';
    householdName.dispatchEvent(new Event('input', { bubbles: true }));
    assert(document.querySelector('#titular').value === 'Nombre conviviente actualizado',
      'El nombre autocompletado desde convivientes debe actualizar también al titular');
    householdType.value = 'padre';
    householdType.dispatchEvent(new Event('change', { bubbles: true }));
    assert(!document.querySelector('#titular').value, 'Debe reflejarse la pérdida de coincidencia del conviviente');

    storedCheques = [{
      _id: 'cheque-historico', id_matriculas: ['matricula-1'], id_persona_firmante: 'adult-1',
      nombre_titular_cuenta: 'Titular histórico', rut_titular_cuenta: '99-9',
      telefono_titular_cuenta: '999', email_titular_cuenta: 'historico@example.com',
      cheques: [
        { mes: 'Diciembre', monto: 45000, fecha: '2027-12-05', numero_cheque: '1200', observaciones: 'Cierre' },
        { mes: 'Mayo', monto: 35000, numero_cheque: '1201' },
      ],
    }];
    await loadMatricula('matricula-1');
    assert(chequeSigner()?.dataset.personId === 'adult-1' &&
      chequeDetails().join('|') === 'Titular histórico|99-9|999|historico@example.com',
    'Al cargar un comprobante deben conservarse sus datos históricos');
    assert(chequeRows().length === 11 &&
      chequeRows()[2].querySelector('[data-cheque="monto"]').value === '$35.000' &&
      chequeRows()[2].querySelector('[data-cheque="numero_cheque"]').value === '1201' &&
      totalAmount.value === '$80.000' &&
      chequeRows()[9].querySelector('[data-cheque="fecha"]').value === '2027-12-05' &&
      chequeRows()[9].querySelector('[data-cheque="numero_cheque"]').value === '1200' &&
      chequeRows()[9].querySelector('[data-cheque="observaciones"]').value === 'Cierre',
    'Al cargar un comprobante deben mantenerse los datos asociados a cada mes dentro de las once filas');
    await restoreDraft(serializeDraft());
    assert(chequeSigner()?.dataset.personId === 'adult-1' &&
      chequeDetails().join('|') === 'Titular histórico|99-9|999|historico@example.com',
    'Al restaurar el borrador de una matrícula deben conservarse los datos históricos del comprobante');
    storedCheques = [];

    await loadMatricula('matricula-1');
    assert(document.querySelector('#save-button').disabled,
      'La comparación con los datos recuperados debe mantener Guardar deshabilitado');
    const databaseWriteCount = requests.filter((request) =>
      request.method !== 'GET' &&
      !['/api/matricula/borrador', '/api/info_matricula/generar_pdf'].includes(request.path)).length;
    const bankInput = document.querySelector('#banco');
    bankInput.value = 'Cambio pendiente';
    bankInput.dispatchEvent(new Event('input', { bubbles: true }));
    assert(!document.querySelector('#save-button').disabled &&
      document.querySelector('#generate-pdf-button').disabled &&
      document.querySelector('#pdf-status').textContent.includes('Guarde') &&
      document.querySelector('#database-status').textContent === '',
    'Cualquier cambio debe habilitar Guardar y limpiar el estado de base de datos');
    await generateDocuments();
    assert(!requests.some((request) => request.path === '/api/info_matricula/generar_pdf'),
      'No se deben generar documentos si hay cambios sin guardar');
    bankInput.value = '';
    bankInput.dispatchEvent(new Event('input', { bubbles: true }));
    assert(!document.querySelector('#generate-pdf-button').disabled, 'Debe habilitarse con datos guardados');
    const fetchBeforeGeneration = window.fetch;
    let finishGeneration;
    window.fetch = async (url, options) => {
      if (new URL(url, location.href).pathname === '/api/info_matricula/generar_pdf') {
        await new Promise((resolve) => { finishGeneration = resolve; });
      }
      return fetchBeforeGeneration(url, options);
    };
    const generating = generateDocuments();
    assert(document.querySelector('#generate-pdf-button').disabled &&
      document.querySelector('#pdf-status').textContent.includes('Generando') &&
      !await generateDocuments(), 'La generación debe bloquear solicitudes simultáneas');
    finishGeneration();
    assert(await generating, 'Los documentos deben generarse después de guardar los cambios');
    window.fetch = fetchBeforeGeneration;
    assert(!document.querySelector('#generate-pdf-button').disabled, 'El botón debe rehabilitarse al terminar');
    assert(requests.filter((request) => request.path === '/api/info_matricula/generar_pdf').length === 1 &&
      requests.filter((request) => request.method !== 'GET' &&
        !['/api/matricula/borrador', '/api/info_matricula/generar_pdf'].includes(request.path)).length === databaseWriteCount,
    'La generación de documentos no debe guardar información en la base de datos');
    assert(document.querySelectorAll('#generated-documents-list li').length === 1,
      'Se debe mostrar la lista de documentos generados');
    window.fetch = async () => ({ ok: false, status: 500, json: async () => ({ error: 'Error de prueba' }) });
    assert(!await generateDocuments() && !document.querySelector('#generate-pdf-button').disabled &&
      document.querySelector('#status').textContent.includes('Error de prueba'),
    'Un error debe informarse y permitir reintentar la generación');
    window.fetch = fetchBeforeGeneration;

    const secondParent = [...document.querySelectorAll('.person-card')].find((card) => !card.dataset.personId);
    secondParent.querySelector('[data-person="nombre_completo"]').value = 'Segundo progenitor';
    secondParent.querySelector('[data-person="tipo_persona"]').value = 'padre';
    secondParent.querySelector('[data-role="segundo_progenitor"]').checked = true;
    secondParent.querySelector('[data-person="nombre_completo"]').dispatchEvent(new Event('input', { bubbles: true }));
    const roleRequestCount = requests.length;
    assert(await saveForm({ preventDefault() {} }), 'Debe guardar el segundo progenitor');
    const roleRequests = requests.slice(roleRequestCount);
    const secondParentSave = roleRequests.find((request) =>
      request.path === '/api/personas' && request.body?.nombre_completo === 'Segundo progenitor');
    const enrollmentSave = roleRequests.find((request) => request.path.startsWith('/api/info_matricula/matriculas/'));
    assert(secondParentSave && enrollmentSave?.body.id_segundo_progenitor === secondParent.dataset.personId &&
      enrollmentSave.body.id_responsable_legal !== enrollmentSave.body.id_segundo_progenitor,
    'El segundo progenitor debe guardarse aunque no sea el apoderado');

    const previousName = studentCards()[0].querySelector('[data-person="nombre_completo"]').value;
    const originalConfirm = window.confirm;
    window.confirm = () => false;
    document.querySelector('#reset-button').click();
    assert(studentCards()[0].querySelector('[data-person="nombre_completo"]').value === previousName,
      'Cancelar la limpieza debe conservar los datos ingresados');
    window.confirm = () => true;
    document.querySelector('#reset-button').click();
    window.confirm = originalConfirm;
    assert(!studentCards()[0].querySelector('[data-person="nombre_completo"]').value,
      'La limpieza debe ejecutarse después de confirmar');

    const fetchBeforeUnauthorizedTest = window.fetch;
    window.fetch = async () => ({
      ok: false,
      status: 401,
      json: async () => ({ error: 'Debe iniciar sesión para acceder a su borrador de matrícula.' }),
    });
    let unauthorizedStatus;
    try {
      await request('/api/matricula/borrador');
    } catch (error) {
      unauthorizedStatus = error.status;
    }
    window.fetch = fetchBeforeUnauthorizedTest;
    assert(unauthorizedStatus === 401, 'La solicitud debe conservar el estado 401 para redirigir al inicio');
    document.body.dataset.testResult = 'ok';
  } catch (error) {
    document.body.dataset.testResult = `ERROR: ${error.stack || error.message}`;
  }
});

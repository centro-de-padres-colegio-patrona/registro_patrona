const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const requests = [];
let nextId = 0;
const storedHealth = {
  _id: 'ficha-1',
  condiciones_medicas: { alergias: { presenta: true, detalle: 'Polen' } },
  seguro_salud_privado: true,
};
const storedMatricula = { _id: 'matricula-1', id_estudiante: 'student-1', anio_escolar: 2027, curso: '1A' };

window.fetch = async (url, options = {}) => {
  const path = new URL(url, location.href).pathname;
  const method = options.method || 'GET';
  const body = options.body ? JSON.parse(options.body) : null;
  requests.push({ path, method, body });
  let result;
  if (path === '/api/config') result = { apiKey: 'test' };
  else if (path === '/api/matricula/borrador') result = method === 'GET' ? { borrador: null } : {};
  else if (method !== 'GET') result = { ...body, _id: `saved-${++nextId}` };
  else if (path === '/api/personas') result = [{ _id: 'student-1', nombre_completo: 'Estudiante existente', tipo_persona: 'estudiante' }];
  else if (path === '/api/info_matricula/matriculas') result = [storedMatricula];
  else if (path === '/api/info_matricula/fichas_salud') result = [storedHealth];
  else if (path === '/api/info_matricula/comprobantes_cheques') result = [];
  else throw new Error(`Solicitud inesperada: ${method} ${path}`);
  return { ok: true, json: async () => result };
};

window.addEventListener('load', async () => {
  try {
    for (let i = 0; i < 100 && document.querySelector('#matricula-form').classList.contains('hidden'); i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    assert(!document.querySelector('#matricula-form').classList.contains('hidden'), document.querySelector('#loading').textContent);
    const first = studentCards()[0];
    assert(first.contains(studentField(first, 'alergia-detalle')), 'La ficha de salud debe pertenecer al estudiante');
    assert(first.querySelector('[data-health="asma"]'), 'Faltan casillas de salud');
    first.querySelector('[data-person="nombre_completo"]').value = 'Estudiante uno';
    studentField(first, 'alergia-detalle').value = 'Polen';
    first.querySelector('[data-health="asma"]').checked = true;
    first.querySelector('[data-field="acepta_reglamentos"]').checked = true;
    studentField(first, 'seguro-privado').checked = true;
    document.querySelector('.person-card [data-person="nombre_completo"]').value = 'Apoderado';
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

    const draft = serializeDraft();
    await restoreDraft(draft);
    const restored = studentCards();
    assert(restored.length === 2, 'El borrador debe restaurar ambos estudiantes');
    assert(studentField(restored[0], 'alergia-detalle').value === 'Polen', 'No se restauró la salud del primer estudiante');
    assert(studentField(restored[1], 'alergia-detalle').value === 'Leche', 'No se restauró la salud del segundo estudiante');
    assert(restored[0].querySelector('[data-health="asma"]').checked, 'No se restauró la casilla de salud');
    assert(restored[0].querySelector('[data-field="acepta_reglamentos"]').checked, 'No se restauró la declaración');
    assert(!restored[1].querySelector('[data-field="acepta_reglamentos"]').checked, 'Las declaraciones deben ser independientes');

    await saveForm({ preventDefault() {} });
    const healthSaves = requests.filter((request) => request.path === '/api/info_matricula/fichas_salud' && request.method === 'POST');
    assert(healthSaves.length === 2, `Se esperaban dos fichas guardadas: ${document.querySelector('#status').textContent}`);
    assert(healthSaves[0].body.condiciones_medicas.alergias.detalle === 'Polen', 'Ficha incorrecta del primer estudiante');
    assert(healthSaves[0].body.condiciones_medicas.asma && healthSaves[0].body.seguro_salud_privado, 'No se guardaron las casillas de salud');
    assert(healthSaves[1].body.condiciones_medicas.alergias.detalle === 'Leche', 'Ficha incorrecta del segundo estudiante');
    const matriculaSaves = requests.filter((request) => request.path === '/api/info_matricula/matriculas' && request.method === 'POST');
    assert(matriculaSaves[0].body.declaraciones.acepta_reglamentos, 'No se guardó la declaración');

    await loadMatricula('matricula-1');
    const loaded = studentCards()[0];
    assert(studentField(loaded, 'alergia-detalle').value === 'Polen', 'No se cargó la ficha existente');
    assert(loaded.querySelector('[data-health="alergias.presenta"]').checked, 'No se cargó la alergia existente');
    assert(studentField(loaded, 'seguro-privado').checked, 'No se cargó el seguro existente');
    resetStudents();
    assert(!studentField(studentCards()[0], 'alergia-detalle').value, 'No se limpió la ficha');
    assert(!studentField(studentCards()[0], 'seguro-privado').checked, 'No se limpió el seguro');
    assert(!studentCards()[0].querySelector('[data-field="acepta_reglamentos"]').checked, 'No se limpió la declaración');
    await restoreDraft({
      version: 1,
      fields: { 'alergia-detalle': 'Legado', banco: 'Banco antiguo', 'campo-desconocido': 'ignorar' },
      personas: [], convivientes: [], contactos: [], cheques: [],
    });
    assert(studentField(studentCards()[0], 'alergia-detalle').value === 'Legado', 'No se restauró la ficha de un borrador anterior');
    assert(document.querySelector('#banco').value === 'Banco antiguo', 'No se restauró el campo compartido anterior');
    document.body.dataset.testResult = 'ok';
  } catch (error) {
    document.body.dataset.testResult = `ERROR: ${error.stack || error.message}`;
  }
});

const fs = require('fs');
const path = require('path');
const dns = require('dns');

// Usar DNS de Google y Cloudflare para evitar bloqueos de ISP en consultas SRV
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

// Si existe db_support.local.js, usarlo como mock local (ignorado por Git)
const localMockPath = path.join(__dirname, 'db_support.local.js');
if (fs.existsSync(localMockPath)) {
  module.exports = require('./db_support.local');
} else {

const mongoose = require('mongoose');
const test_api = require('./test_api');
const config_env = require('../src/setup/config/env.js');

let dbUri = '';

const hijoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  rut: { type: String, required: true },
  curso: { type: String, required: true },
  seccion: { type: String, required: true }
});

const padreSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  apellido: { type: String, required: true },
  rut: { type: String, required: true },
  correo: { type: String, required: true },
  telefono: String,
  parentesco: { type: String, required: true },
  es_usuario_cuenta: { type: Boolean, default: false }
});

const invitadoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  apellido: { type: String, required: true },
  rut: { type: String, required: true },
  correo: { type: String, required: true },
  telefono: String,
  parentesco: { type: String, required: true }
});

const familiasEstudiantesSchema = new mongoose.Schema({
  id: { type: String, required: true },
  integrantes: Array
});

const familiaSchema = new mongoose.Schema({
  hijos: [hijoSchema],
  padres: [padreSchema],
  invitados: [invitadoSchema],
  fechaRegistro: { type: Date, default: Date.now }
});

const userHistorialSchema = new mongoose.Schema({
  fecha: { type: Date, default: Date.now },
  id_pagina: { type: String, required: true },
  id_evento: { type: String, required: true },
  id_organizacion: { type: String, required: true },
  accion: { type: String, required: true },
  detalles: { type: Object, required: true }
});

const userHistorialEntradasSchema = new mongoose.Schema({
  fecha: { type: Date, default: Date.now },
  id_pagina: { type: String},
  id_evento: { type: String, required: true },
  id_organizacion: { type: String, required: true },
  folios: { type: [Number], required: true },
  accion: { type: String, required: true },
  detalles: { type: Object, required: true }
});

const userDeliverySchema = new mongoose.Schema({
  fecha: { type: Date, default: Date.now },
  id_pagina: { type: String, required: true },
  id_evento: { type: String, required: true },
  id_organizacion: { type: String, required: true },
  detalles: { type: Object, required: true }
});

const userSchema = new mongoose.Schema({
  googleId: String,
  displayName: String,
  email: String,
  photo: String,
  hijos: [hijoSchema],
  padres: [padreSchema],
  invitados: [invitadoSchema],
  fechaRegistro: { type: Date, default: Date.now },
  pagos: Object,
  correoEntradas: Object,
  estado_pago: Object,
  jornadasFiesta: Object,
  entradas_enviadas: Boolean,
  notificacion_enviada: Boolean,
  fecha_notificacion: Date,
  fecha_envio_entradas: Date,
  correo_validado: Boolean,
  password: String,
  intentosFallidos: Number,
  bloqueadoHasta: Date,
  passwordHash: String,
  historial: [userHistorialSchema],
  entregas: [userDeliverySchema],
  historialEntradas: [userHistorialEntradasSchema],
  historialEmail: [userHistorialSchema],
});

const matriculaBorradorSchema = new mongoose.Schema({
  id_usuario: { type: String, required: true },
  id_organizacion: { type: String, required: true },
  borrador: { type: mongoose.Schema.Types.Mixed, required: true },
}, { timestamps: { createdAt: 'fecha_creacion', updatedAt: 'fecha_actualizacion' } });
matriculaBorradorSchema.index({ id_usuario: 1, id_organizacion: 1 }, { unique: true });

const userActionsSchema = new mongoose.Schema({
  fecha: { type: Date, default: Date.now },
  action: { type: String, required: true },
  details: { type: Object, required: true }
});

const userLoginEventParametersSchema = new mongoose.Schema({
  fecha_login: { type: Date, default: Date.now },
  actions : [userActionsSchema],
  ip_address: { type: String, default: '' },
  user_agent: { type: String, default: '' },
  session_id: { type: String, default: '' }
});

const userLoginEventSchema = new mongoose.Schema({
  user_email: { type: String, default: '' },
  google_id: { type: String, default: '' },
  display_name: { type: String, default: '' },
  auth_provider: { type: String, default: 'google' },
  historial: [userLoginEventParametersSchema]
});

const testRunHistorialSchema = new mongoose.Schema({
  fecha: { type: Date, default: Date.now },
  id_pagina: { type: String, required: true },
  id_evento: { type: String, required: true },
  id_organizacion: { type: String, required: true },
  accion: { type: String, required: true },
  detalles: { type: Object, required: true }
});

  const nombreCursoSchema = new mongoose.Schema({
    id: String,
    value: String,
  });

  const compromisosPagoSchema = new mongoose.Schema({
    id: String,
    nombre: String,
    descripcion: String,
    monto: Number,
    tipo: String,
    limite_maximo_por_cliente: Object,
    clientes: Array,
    beneficios: Array,
    no_mostrar: Boolean
  });

  const hermanosMapSchema = new mongoose.Schema({
    id: String,
    nombre_familia: String,
    hermanos: Array,
    serial: Number,
    apoderado_email: Array,
  });

const bingo_solidario = new mongoose.Schema({ 
  email: String,
  });

  const deliverySchema = new mongoose.Schema({
  familia: String,
  nombre_completo: String, 
  bloques: Array, 
  serial: Number, 
  total: Number, 
  num_listado: Number, 
  curso: String, 
  jornada: String, 
  tipo: String,
  nombreArchivo: String,
  fecha_delivery: { type: Date, default: Date.now },
  hora_delivery: {
    type: String,
    default: () => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    }
  }});

/// --------------------------------
const cursoSchema = new mongoose.Schema({
  id: String,
  estudiantesCurso: Object,      // e.g., "Básico", "Medio"
  listaCurso: Array,       // e.g., 1, 2, 3...
  prof_jefe: Array,
  numeroInvitados: Number,
  bloque: Object,
});

const commerceSchema = new mongoose.Schema({
  apiKey: String,
  commerceOrder: String,
  currency: String,
  amount: Number,
  email: String,
  paymentMethod: Number,
  urlConfirmation: String,
  urlReturn: String,
  optional: String,
  timeout: Number,
  checkout_timeout: Number,
  merchantId: String,
  payment_currency: String,
  timestamp: String,
  timeout: Number,
  merchantId: String,
  sign: String,
  token: String,
  url: String,
  flowOrder: String,
  pending_info: Object,
  paymentData: Object,
  status: { type: Number , default: 0 },
  statusText: String,
  requestDate: String,
  estado_del_pago: { type: String, required: true, enum: ['esperando_confirmacion', 'confirmando', 'pagado', 'rechazado', 'cancelado'], default: 'esperando_confirmacion' },
  pasarela_de_pagos: {type: String, required: true, enum: ['flow', 'transbank', "mercado pago"], default: 'flow'},
  compromisos_de_pago: Array,
  cantidades: Object,
});

const pagosSchema = new mongoose.Schema({
  id: String,
  num_folio: Number,
  tipo: String,
  subtipo: String,
  cuota_cpa: Boolean,
  monto: Number,
  cantidad_agendas: Number,
  entrega_agendas: Number,
  fecha: String,
  comentarios: String,
  entradas_pagadas: Number,
  payment_method: String,
  commerce_order: String,
  compromisos_de_pago: Array,
  cantidades: Object,
  email_apoderado: String
});

/// --------------------------------------
const registradosSchema = new mongoose.Schema({
  nombre: String,
  rut: String,
  curso: String,
  seccion: String,
  tipo: String,
  parents: [String]
});

const cursoBloqueMapSchema = new mongoose.Schema({
  id_evento: String,
  id_organizacion: String,
  id: String,
  descripcion: String,
  bloque: String,
  jornada: String,
  color: String,
  pases_apoderados: { type: Number, default: 2 , required: true},
  pases_invitados:  { type: Number, default: 2 , required: true},
}, { strict: false });

const registroEntradasSchema = new mongoose.Schema({
  id: String,
  registros: Object,
});

const commerceOrderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // Ejemplo: 'pagos_flow'
  secuencia: { type: Number, default: 0 }
});

const eventoCounterSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // Ejemplo: 'pagos_flow'
  secuencia: { type: Number, default: 0 }
});

const perfilSchema = new mongoose.Schema({
  email: { type: String, required: true },
  rut: { type: String, required: true },
  nombre_completo: { type: String, required: true },
  rol: { type: String, required: true, enum: ['administrador', 'apoderado', 'validador', 'supervisor', 'presidente', 'tester'] },
  pagina_inicio: { type: String, default: '' },
  curso_asignado: { type: String, default: '' },
  activo: { type: Boolean, default: true },
  fecha_creacion: { type: Date, default: Date.now }
});

const ubicacionSchema = new mongoose.Schema({
    id_pais : { type: String, required: true},
    id_region: { type: String, required: true},
    id_ciudad: { type: String, required: true},
    id_comuna: { type: String, required: true},
    id_calle: { type: String, required: true},
    numeracion: { type: String, required: true},
    codigo_postal: { type: String}
});

const correosTipoSchema = new mongoose.Schema({
    id_organizacion: { type: String, required: true},
    id_evento: { type: String, required: true},
    asuntoCorreo: { type: String, required: true},
    mensajeCorreo: { type: [String], required: true},
    tipo_attachment: { type: String, required: true},
});

const personaRelacionSchema = new mongoose.Schema({
  nombre_completo: { type: String, required: true, trim: true },
  tipo_relacion: { type: String, required: true, enum: ['padre', 'madre', 'familiar', 'apoderado', 'hijo'] },
  es_apoderado: { type: Boolean, default: false },
}, { _id: false });

const domicilioPersonaSchema = new mongoose.Schema({
  calle: { type: String, trim: true },
  numero: { type: String, trim: true },
  casa: { type: String, trim: true },
  departamento: { type: String, trim: true },
  comuna: { type: String, trim: true },
}, { _id: false });

const personaSchema = new mongoose.Schema({
  id_organizacion: { type: String, required: true, index: true },
  nombre_completo: { type: String, required: true, trim: true },
  tipo_persona: { type: String, required: true, enum: ['apoderado', 'estudiante', 'familiar'] },
  email: { type: String, trim: true, lowercase: true },
  rut: { type: String, trim: true },
  fecha_nacimiento: Date,
  telefono: { type: String, trim: true },
  domicilio: domicilioPersonaSchema,
  profesion_actividad: { type: String, trim: true },
  lugar_trabajo: { type: String, trim: true },
  telefono_trabajo: { type: String, trim: true },
  relaciones: { type: [personaRelacionSchema], default: [] },
}, {
  timestamps: { createdAt: 'fecha_creacion', updatedAt: 'fecha_actualizacion' },
});

const personaVinculoSchema = new mongoose.Schema({
  persona_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona' },
  nombre_completo: { type: String, required: true, trim: true },
  tipo_relacion: { type: String, trim: true },
}, { _id: false });

const contactoEmergenciaSchema = new mongoose.Schema({
  prioridad: { type: Number, required: true, min: 1, max: 4 },
  persona_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona' },
  nombre_completo: { type: String, required: true, trim: true },
  relacion: { type: String, trim: true },
  telefono: { type: String, trim: true },
  celular: { type: String, trim: true },
}, { _id: false });

const matriculaSchema = new mongoose.Schema({
  id_organizacion: { type: String, required: true, index: true },
  id_estudiante: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona', required: true },
  anio_escolar: { type: Number, required: true },
  curso: { type: String, trim: true },
  edad_al_31_03: { type: Number, min: 0 },
  colegio_procedencia: { type: String, trim: true },
  diagnostico_relevante: { type: String, trim: true },
  personas_con_quien_vive: { type: [personaVinculoSchema], default: [] },
  contactos_emergencia: { type: [contactoEmergenciaSchema], default: [] },
  id_responsable_legal: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona' },
  id_segundo_progenitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona' },
  id_apoderado_suplente: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona' },
  contrato: {
    fecha_firma: Date,
    fecha_inicio_vigencia: Date,
    fecha_termino_vigencia: Date,
  },
  declaraciones: {
    acepta_reglamentos: Boolean,
    autoriza_uso_datos_personales: Boolean,
    autoriza_mandato_cobranza: Boolean,
    presenta_resolucion_juzgado_familia: Boolean,
    autoriza_uso_ficha_en_emergencia: Boolean,
    certifica_aptitud_educacion_fisica: Boolean,
    autoriza_actividades_deportivas: Boolean,
  },
  comprobante_matricula: {
    id_apoderado: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona' },
    fecha_entrega: Date,
    folio: { type: String, trim: true },
  },
}, { timestamps: { createdAt: 'fecha_creacion', updatedAt: 'fecha_actualizacion' } });

const fichaSaludSchema = new mongoose.Schema({
  id_organizacion: { type: String, required: true, index: true },
  id_matricula: { type: mongoose.Schema.Types.ObjectId, ref: 'Matricula', required: true },
  id_estudiante: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona', required: true },
  condiciones_medicas: {
    procesos_inflamatorios_o_infecciones: Boolean,
    alergias: {
      presenta: Boolean,
      detalle: { type: String, trim: true },
      manifestacion: { type: String, trim: true },
    },
    disminucion_agudeza_visual: Boolean,
    hipoacusia: Boolean,
    convulsiones: Boolean,
    dificultades_osteo_articulares: { presenta: Boolean, detalle: { type: String, trim: true } },
    dificultades_neuromusculares: { presenta: Boolean, detalle: { type: String, trim: true } },
    diabetes: Boolean,
    cardiopatias: Boolean,
    asma: Boolean,
    otras_enfermedades: { type: String, trim: true },
    fracturas_recientes: Boolean,
    esguinces_o_luxaciones_recientes: Boolean,
    otras_lesiones_recientes: { type: String, trim: true },
    intervenciones_quirurgicas: { type: String, trim: true },
    otra_situacion_medica: { type: String, trim: true },
  },
  seguro_salud_privado: Boolean,
  centro_convenio: { type: String, trim: true },
  centro_traslado_emergencia: { type: String, trim: true },
  cobertura_salud: { type: String, enum: ['Fonasa', 'Isapre'] },
  rut_firmante: { type: String, trim: true },
  id_apoderado_firmante: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona' },
  fecha_firma: Date,
  declaracion_veracidad: Boolean,
  autoriza_uso_en_emergencia: Boolean,
  certifica_aptitud_educacion_fisica: Boolean,
  autoriza_actividades_deportivas: Boolean,
}, { timestamps: { createdAt: 'fecha_creacion', updatedAt: 'fecha_actualizacion' } });

const alumnoComprobanteSchema = new mongoose.Schema({
  id_estudiante: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona' },
  nombre_completo: { type: String, required: true, trim: true },
  curso: { type: String, trim: true },
}, { _id: false });

const chequeMensualSchema = new mongoose.Schema({
  mes: { type: String, required: true, trim: true },
  monto: { type: Number, min: 0 },
  fecha: Date,
  numero_cheque: { type: String, trim: true },
  observaciones: { type: String, trim: true },
}, { _id: false });

const comprobanteChequesSchema = new mongoose.Schema({
  id_organizacion: { type: String, required: true, index: true },
  anio_escolar: { type: Number, required: true },
  id_matriculas: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Matricula' }],
  alumnos: { type: [alumnoComprobanteSchema], default: [] },
  total_cheques: { type: Number, min: 0 },
  monto_total: { type: Number, min: 0 },
  banco: { type: String, trim: true },
  cuenta_corriente: { type: String, trim: true },
  nombre_titular_cuenta: { type: String, trim: true },
  rut_titular_cuenta: { type: String, trim: true },
  telefono_titular_cuenta: { type: String, trim: true },
  email_titular_cuenta: { type: String, trim: true, lowercase: true },
  cheques: { type: [chequeMensualSchema], default: [] },
  id_persona_firmante: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona' },
  fecha_firma: Date,
}, { timestamps: { createdAt: 'fecha_creacion', updatedAt: 'fecha_actualizacion' } });

const InfoOrganizacionSchema = new mongoose.Schema({
  id_organizacion: { 
    type: String, 
    required: true, 
    unique: true 
  },
  index_organizacion: { 
    type: Number,
    unique: true
  },
  total_usuarios: { 
    type: Number, 
    default: 0 
  },
  nombre: { type: String, required: true },
  descripcion: { type: String },
  direccion_comercial: { type: ubicacionSchema },
  tipo_organizacion: { type: String, 
        enum: [ 'centro_padres', 'colegio', 'club_deportivo', 'grupo_scout', 'junta__vecinos', 'local_minorista', 'comercial', 'municipalidad'] 
    },
  duracion_database: { type: String, enum: ['mensual', 'anual', 'unica']},
  rut: { type: String, required: true}
});


const PaseRuleSchema = new mongoose.Schema({
  id_rule : { type: String, required: true },
  descripcion: { type: String},
  compromiso_name: { type: String, required: true},
  pases_por_compromiso: { type: Number, required: true },
  compromisos_maximo: { type: Number, required: true },
  compromiso_maximo_alcanzado: { type: String, required: true , enum: ['liberar_maximo_de_pases', 'ninguna_accion_adicional']},
});


const EventoSchema = new mongoose.Schema({
  id_evento: { 
    type: String, 
    required: true, 
    unique: true 
  },
  index_evento: { 
    type: Number,
    unique: true
  },
  total_entradas: { 
    type: Number, 
    default: 0 
  },
  nombre: { type: String, required: true },
  fecha: { type: Date, required: true },
  descripcion: { type: String },
  lugar: { type: String },
  tipo_evento: { type: String, enum: ['fiesta', 'bingo', 'otro'] },
  hora_inicio: { type: String },
  hora_termino: { type: String },
  hora_apertura_puertas: { type: String },
  regla_de_negocios_entradas: { type: Object },
  entradas_disponibles: { type: Number, default: 0 },
  entradas_vendidas: { type: Number, default: 0 },
  entradas_usadas: { type: Number, default: 0 },
  precio_entrada: { type: Number, default: 0 },
  layout_tickets: { type: Object, default: [{}] },
  url_imagen: { type: String },
  url_imagen_ticket: { type: String },
  imagen_png: { type: Buffer },
  imagen_ticket_png: { type: Buffer },
  imagen_path: { type: String },
  imagen_ticket_path: { type: String },
  cursoBloqueMap: { type: Object, default: [] } ,
  fecha_creacion: { type: Date, default: Date.now },
  fecha_actualizacion: { type: Date, default: Date.now }
});

// Middleware para autoincrementar el index_evento globalmente
EventoSchema.pre('save', async function (next) {
  const doc = this;
  if (doc.isNew) {
    try {
      // Usamos el modelo CommerceOrders como generador de secuencias generales
      const secuenciaActualizada = await mongoose.model('CommerceOrders').findOneAndUpdate(
        { id: 'secuencia_eventos_global' },
        { $inc: { secuencia: 1 } },
        { new: true, upsert: true }
      );
      doc.index_evento = secuenciaActualizada.secuencia;
      next();
    } catch (error) {
      next(error);
    }
  } else {
    next();
  }
});

const EventDB = mongoose.model('eventos', EventoSchema, 'eventos');

const ticketAccionSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  accion : { 
    type: String,
    enum: ['consulta', 'ingreso', 'anulacion', 'denegar_acceso', 'creacion', 'reversion', 'activacion', 'desactivacion'],
    required: true },
  descripcion: String
});

const ticketHistorialConsultaSchema = new mongoose.Schema({
  fecha: { type: Date, default: Date.now },
  ip: { type: String, default: '' },
  platform: { type: String, default: '' },
  type: {
    type: String,
    enum: ['html', 'json'],
    default: 'html'
  },
  id_organizacion: { type: String, default: '' },
  id_evento: { type: String, default: '' },
  folio: { type: Number, default: null }
});

const ticketEventoSchema = new mongoose.Schema({
  id_organizacion: { type: String, required: true },
  id_evento: { type: String, required: true },
  folio: { type: Number},
  familia: { type: String, required: true },
  nombre_completo: String,
  tipo: String,
  jornada: String,
  curso: String,
  bloques: String,
  num_listado: Number,
  total: Number,
  fecha_generacion: { type: Date, default: Date.now },
  usado: Boolean,
  estado: { 
    type: String,
    enum: ['inactiva', 'activa', 'usada', 'anulada'],
     default: 'inactiva' },
  fecha_uso: Date,
  validado_por: String,
  //imagen_ticket: Buffer,
  qr_str: String,
  // Correo del destinatario (usado por entradas de cortesía para el historial).
  correo_destinatario: String,
  historial: [ticketAccionSchema]
});

// Forzamos que la combinación de id_evento y folio sea única en la BD
ticketEventoSchema.index({ id_evento: 1, folio: 1 }, { unique: true });

// Pre-save Middleware: Autogenerar el correlativo de forma atómica
ticketEventoSchema.pre('save', async function (next) {
  const doc = this;

  // Solo generamos el correlativo si el documento es nuevo
  if (doc.isNew) {
    try {
      const eventoActualizado = await EventDB.findOneAndUpdate(
        { id_evento: doc.id_evento },
        { $inc: { total_entradas: 1 } },
        { 
          new: true,      // Retorna el documento modificado (con el número ya incrementado)
          upsert: false   // El evento debiera existir previamente; no queremos crear uno nuevo aquí
        }
      );

      if (!eventoActualizado) {
        return next(new Error(`El evento con id_evento '${doc.id_evento}' no existe.`));
      }
      
      // Asignamos el número correlativo generado al ticket actual
      doc.folio = eventoActualizado.total_entradas;
      next();
    } catch (error) {
      next(error);
    }
  } else {
    next();
  }
});

const FeatureSchema = new mongoose.Schema({
  feature: { type: String, required: true },
  enabled: { type: Boolean, default: false },
  options: { type: Object, default: {} }
});

const FrontEndFeaturesSchema = new mongoose.Schema({
  id_organizacion: { type: String, required: true },
  //id_evento: { type: String, required: true },
  id_pagina: { type: String, required: true },
  features: { type: [FeatureSchema], default: [] }
});

const TicketEventoDB = mongoose.model('TicketEvento', ticketEventoSchema, 'ticketEventos');
const TicketHistorialConsultaDB = mongoose.model('TicketHistorialConsulta', ticketHistorialConsultaSchema, 'ticketHistorialConsultas');
const infoOrganizacionDB = mongoose.model('organizacion', InfoOrganizacionSchema, 'info_organizacion');
const FrontEndFeaturesDB = mongoose.model('FrontEndFeatures', FrontEndFeaturesSchema, 'front_end_features');


const ReportIssueSchema = new mongoose.Schema({
  fecha_reporte: { type: Date, default: Date.now },
  descripcion: { type: String, required: true },
  issue_type: { type: String, required: true },
  estado: {
    type: String,
    enum: ['pendiente', 'en_proceso', 'resuelto', 'cerrado'],
    default: 'pendiente' 
  },
  comentarios: { type: [String], default: [] }
});

const UserReportIssueSchema = new mongoose.Schema({
  id_organizacion: { type: String, required: true },
  user_email: { type: String, required: true },
  reports: { type: [ReportIssueSchema], required: true },
});

const UserReportIssueDB = mongoose.model('UserReportIssue', UserReportIssueSchema, 'user_report_issues');



const HuilenMapSchema = new mongoose.Schema({
  id_organizacion: { type: String },
  id: { type: String, required: true },
  value: { type: String, required: true }
});

const HuilenMapDB = mongoose.model('nombreHuilenMap', HuilenMapSchema, 'nombreHuilenMap');

/////////////////////////////////////////////////
/// Access Right Helpers
/////////////////////////////////////////////////

// Definimos explícitamente los roles permitidos por nivel
const ROLES_VALIDADOR = ['administrador', 'supervisor', 'validador', 'presidente'];
const ROLES_SUPERVISOR = ['administrador', 'supervisor'];
const ROLES_ADMINISTRADOR = ['administrador'];

function hasValidadorAccessRights(rol) {
  return ROLES_VALIDADOR.includes(rol);
}

function hasSupervisorAccessRights(rol) {
  return ROLES_SUPERVISOR.includes(rol);
}

function hasAdministradorAccessRights(rol) {
  return ROLES_ADMINISTRADOR.includes(rol);
}



let current_database_name = '';

async function connectToDB(year = '', url_server = 'http://localhost:5001') {
  //return;
  const db_year = year ? `_${year}` : '';
  const db_password = config_env.DB_PASSWORD || 'tPyw2Cvb2Hco8HM3';
  const db_user = config_env.DB_USER || 'lherreramena_db_user';
  const db_url_template = config_env.DB_URL || 'mongodb+srv://${db_user}:${db_password}@old-data.g2qp95c.mongodb.net/${database_name}?retryWrites=true&w=majority&appName=old-data';
  const database_name = `cpa_patrona${db_year}`;
  const db_uri = db_url_template
    .replace('${db_user}', db_user)
    .replace('${db_password}', db_password)
    .replace('${database_name}', database_name);
  dbUri = db_uri;
  console.log(`Conectando a la base de datos: ${database_name}`);
  try {
    await mongoose.connect(db_uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    current_database_name = database_name;
    console.log('Conexión exitosa a MongoDB Atlas');
    test_api.lauch_test_api(500, url_server, db_uri);
    run_db_tests();
  } catch (err) {
    console.error('Error de conexión:', err);
  }
}


/////////////////////////////////////////////////////////////////////////////
/// Test Database
/////////////////////////////////////////////////////////////////////////////

async function run_db_tests() {
  setTimeout(test_info_organizacion, 500);
}

/// Testear Info Organizacion
async function test_info_organizacion() {
  const tag = '[test_info_organizacion]'
  const organizaInfoMap = {
    'cpa_patrona': {
      nombre: 'Centro General de Padres y Apoderados Colegio Patrona de Lourdes de la Florida',
      descripcion: 'centro de padres',
      direccion_comercial: { 
        id_pais: 'chile',
        id_region: 'metropolitana',
        id_ciudad: 'santiago',
        id_comuna: 'la florida',
        id_calle: 'Alicahue',
        numeracion: '7370',
        codigo_postal: '8270829',
      },
      rut: '65.062.640-0',
      tipo_organizacion: 'centro_padres',
      duracion_database: 'anual'
    }
  };

  let testResult = 'pass';
  try {
    // Iterar sobre los objectos del mapa
    for ( const [id_organizacion, info] of Object.entries(organizaInfoMap) ) {
      // Verificar si la informacion de la organizacion existe
      const infoDB = await infoOrganizacionDB.findOne({id_organizacion})
      if (!infoDB) {
        console.log(`${tag} Informacion de la Organizacion ${id_organizacion} no encontrada. Creando informacion ...`);
        testResult = 'fail';
        const new_info = await infoOrganizacionDB.create({
          id_organizacion,
          nombre: info.nombre,
          descripcion: info.descripcion,
          direccion_comercial: info.direccion_comercial,
          rut: info.rut,
          tipo_organizacion: info.tipo_organizacion,
          duracion_database: info.duracion_database
        });
        if (!new_info) {
          console.log(`${tag} La informacion no pudo ser creada`);
        } else {
          console.log(`${tag} Informacion creada satisfactoriamente`);
        }
        continue;
      }
    }
  } catch ( err ) {
    console.log(`${tag} Error: `, err.stack || err.message || err);
    testResult = 'fail';
  }
  console.log(`${tag} ... ${testResult}`);
}

const UserLoginEventDB = mongoose.model('UserLoginEvent', userLoginEventSchema, 'user_login_events');

async function registerUserLoginEvent({
  user_email = '',
  google_id = '',
  display_name = '',
  auth_provider = 'google',
  ip_address = '',
  user_agent = '',
  session_id = '',
  action = 'login',
  details = {},
} = {}) {
  const safeUserEmail = typeof user_email === 'string' ? user_email.trim() : '';
  const safeGoogleId = typeof google_id === 'string' ? google_id.trim() : '';
  const safeDisplayName = typeof display_name === 'string' ? display_name : '';
  const safeAuthProvider = typeof auth_provider === 'string' ? auth_provider : 'google';
  const safeIp = typeof ip_address === 'string' ? ip_address : '';
  const safeUserAgent = typeof user_agent === 'string' ? user_agent : '';
  const safeSessionId = typeof session_id === 'string' ? session_id : '';
  const safeAction = typeof action === 'string' ? action : 'login';
  const safeDetails = (details && typeof details === 'object' && !Array.isArray(details)) ? details : {};

  if (!safeUserEmail && !safeGoogleId) {
    throw new Error('Se requiere user_email o google_id para registrar login');
  }

  const filter = safeUserEmail ? { user_email: safeUserEmail } : { google_id: safeGoogleId };

  if (safeAction === 'login') {
    const loginDetail = {
      fecha_login: new Date(),
      ip_address: safeIp,
      user_agent: safeUserAgent,
      session_id: safeSessionId,
      actions: []
    };

    return UserLoginEventDB.findOneAndUpdate(
      filter,
      {
        $setOnInsert: {
          user_email: safeUserEmail,
          google_id: safeGoogleId,
          display_name: safeDisplayName,
          auth_provider: safeAuthProvider
        },
        $push: { historial: loginDetail }
      },
      { new: true, upsert: true }
    );
  }

  const actionDetail = {
    fecha: new Date(),
    action: safeAction,
    details: safeDetails
  };

  let userDoc = await UserLoginEventDB.findOneAndUpdate(
    filter,
    {
      $setOnInsert: {
        user_email: safeUserEmail,
        google_id: safeGoogleId,
        display_name: safeDisplayName,
        auth_provider: safeAuthProvider
      }
    },
    { new: true, upsert: true }
  );

  if (!Array.isArray(userDoc.historial) || userDoc.historial.length === 0) {
    userDoc = await UserLoginEventDB.findByIdAndUpdate(
      userDoc._id,
      {
        $push: {
          historial: {
            fecha_login: new Date(),
            actions: [],
            ip_address: safeIp,
            user_agent: safeUserAgent,
            session_id: safeSessionId
          }
        }
      },
      { new: true }
    );
  }

  const lastIndex = userDoc.historial.length - 1;
  return UserLoginEventDB.findByIdAndUpdate(
    userDoc._id,
    { $push: { [`historial.${lastIndex}.actions`]: actionDetail } },
    { new: true }
  );
  
}

/////////////////////////////////////////////////////////////////////////////
/// Exporting 
/////////////////////////////////////////////////////////////////////////////

//module.exports = mongoose.model('users', userSchema);
module.exports.connectToDB = connectToDB;

module.exports.usersDB = mongoose.model('users', userSchema);
module.exports.matriculaBorradoresDB = mongoose.model('MatriculaBorrador', matriculaBorradorSchema, 'matricula_borradores');
module.exports.listadoCursosDB = mongoose.model('listado_cursos', cursoSchema);
module.exports.pagosDB = mongoose.model('pagos', pagosSchema);
module.exports.cursoBloqueMap = mongoose.model('cursoBloqueMap', cursoBloqueMapSchema, 'cursoBloqueMap');
module.exports.registroEntradasDB = mongoose.model('registro_entradas', registroEntradasSchema);
module.exports.deliveryDB = mongoose.model('delivery_entradas', deliverySchema);
module.exports.hermanosMapDB = mongoose.model('nombreHermanosMap', hermanosMapSchema, 'nombreHermanosMap');
module.exports.nombreCursoMapDB = mongoose.model('nombreCursoMap', nombreCursoSchema, 'nombreCursoMap');
module.exports.compromisosPagoDB = mongoose.model('compromisosPagoApoderados', compromisosPagoSchema, 'compromisosPagoApoderados');
module.exports.paymentOrdersDB = mongoose.model('paymentOrders', commerceSchema, 'paymentOrders');
module.exports.commerceOrderDB = mongoose.model('CommerceOrders', commerceOrderSchema, 'CommerceOrders');
module.exports.eventoCounterDB = mongoose.model('contador_eventos', eventoCounterSchema, 'contador_eventos');
module.exports.perfilesDB = mongoose.model('perfiles', perfilSchema, 'perfiles');
module.exports.familiasDB = mongoose.model('familias', familiasEstudiantesSchema, 'familias');
module.exports.correosTipoDB = mongoose.model('correos_tipo', correosTipoSchema, 'correos_tipo');
module.exports.personasDB = mongoose.model('Persona', personaSchema, 'personas');
module.exports.matriculasDB = mongoose.model('Matricula', matriculaSchema, 'matriculas');
module.exports.fichasSaludDB = mongoose.model('FichaSalud', fichaSaludSchema, 'fichas_salud');
module.exports.comprobantesChequesDB = mongoose.model('ComprobanteCheque', comprobanteChequesSchema, 'comprobantes_cheques');
module.exports.PaseRuleDB = mongoose.model('PaseRule', PaseRuleSchema, 'PaseRule');
module.exports.infoOrganizacionDB = infoOrganizacionDB
module.exports.EventDB = EventDB;
module.exports.TicketEventoDB = TicketEventoDB;
module.exports.TicketHistorialConsultaDB = TicketHistorialConsultaDB;
module.exports.dbUri = dbUri;
module.exports.FrontEndFeaturesDB = FrontEndFeaturesDB;
module.exports.UserReportIssueDB = UserReportIssueDB;
module.exports.HuilenMapDB = HuilenMapDB;
module.exports.UserLoginEventDB = UserLoginEventDB;

module.exports.hasValidadorAccessRights = hasValidadorAccessRights;
module.exports.hasSupervisorAccessRights = hasSupervisorAccessRights;
module.exports.hasAdministradorAccessRights = hasAdministradorAccessRights;
module.exports.registerUserLoginEvent = registerUserLoginEvent;

module.exports.current_database_name = current_database_name;

//module.exports.ticketsDB = mongoose.model('tickets', ticketSchema, 'tickets');

} // fin else (conexión Atlas)

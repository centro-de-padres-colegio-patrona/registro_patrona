// Import the express lirbary
const express = require('express')
const bodyParser = require('body-parser');
const session = require('express-session');
const { rateLimit } = require('express-rate-limit');
const bcrypt = require('bcrypt');
const CryptoJS = require("crypto-js");

const config_env = require('./setup/config/env.js');

const git_branch = require('../backend/git_branch');


const { genEntradaCanvas } = require('./generateTicket');
const { send_fiesta_chilena_email, send_email_registro_success, send_email_from_cpa_account } = require('../api-correo/send_fiesta_chilena_email.js');

const nodemailer = require('nodemailer');
const cors = require('cors');

const ngrok = require('@ngrok/ngrok');

const LOCAL_PORT = config_env.LOCAL_PORT;
const PORT = process.env.PORT || LOCAL_PORT;

//const SECRET_API_KEY = config_env.API_KEY;

// Si corre en local usa ngrok para callbacks de pago, si no usa la URL de producción (Render)
let BASEURL = (PORT === LOCAL_PORT)
  ? null  // Se asignará dinámicamente al iniciar ngrok
  : git_branch.BASEURL;  //'https://registro-patrona.onrender.com';

console.log(`Starting Server with PORT: ${PORT}`);

const database_year_name = config_env.TEST_DATABASE_YEAR_NAME ? config_env.TEST_DATABASE_YEAR_NAME : config_env.DATABASE_YEAR_NAME || '';
const db_support = require('../backend/db_support');
const url_api = (PORT == LOCAL_PORT) ? `http://localhost:${LOCAL_PORT}` : BASEURL;
db_support.connectToDB(database_year_name, url_api);

//const listado_cursos = require('./backend/listadoCurso');

const path = require('path'); 
const fs = require('fs');

/// Pasarelas de Pago
const FlowApi = require('./flow_api');
const MercadoPagoApi = require('./mercado_pago_api');

let pasarela_endpoint = 'sandbox'; // 'sandbox' o 'production';
let flow = null;
let mp = null;
{
  // Obtener el nombre del archivo actual (server.js) y la rama de git
  const filename = path.basename(__filename);
  const nombre = 'pasarelas_pago';
  const features_keys = ['flow', 'mercadopago'];
  const key_option = 'endpoint';
  fetch(`${url_api}/api/feature/options?id_organizacion=${encodeURIComponent(filename)}&id_pagina=${encodeURIComponent(nombre)}&key=${encodeURIComponent(key_option)}&features=${encodeURIComponent(JSON.stringify(features_keys))}&default=${encodeURIComponent(pasarela_endpoint)}`)
  .then(response => response.json())
  .then(features => {
    const feature_flow = features.find(f => f.feature === 'flow');
    if (feature_flow && feature_flow.options && feature_flow.options.endpoint)
      pasarela_endpoint = feature_flow.options.endpoint;
      pasarela_user_email = feature_flow.options.user_email || 'centrodepadres@colegiopatrona.cl';
    flow = new FlowApi(null, null, pasarela_endpoint, pasarela_user_email);
    console.log(`Flow API initialized with endpoint: ${pasarela_endpoint}, userEmail: ${pasarela_user_email}`);
    const feature_mp = features.find(f => f.feature === 'mercadopago');
    if (feature_mp && feature_mp.options && feature_mp.options.endpoint)
      pasarela_endpoint = feature_mp.options.endpoint;
    mp = new MercadoPagoApi(pasarela_endpoint);
    console.log(`Mercado Pago API initialized with endpoint: ${pasarela_endpoint}`);
  });
}
/// Fin Pasarelas de Pago

// Import the axios library, to make HTTP requests
const axios = require('axios')

// This is the client ID and client secret that you obtained
// while registering the application
const clientID = config_env.GMAIL_OAUTH2_CLIENT_ID;
const clientSecret = config_env.GMAIL_OAUTH2_CLIENT_SECRET;

const curso_map = {
  "Prekínder": 'PK',
  "Kínder": 'K',
  "1° Básico": '1',
  "2° Básico": '2',
  "3° Básico": '3',
  "4° Básico": '4',
  "5° Básico": '5',
  "6° Básico": '6',
  "7° Básico": '7',
  "8° Básico": '8',
  "I° Medio": '1M',
  "II° Medio": '2M',
  "III° Medio": '3M',
  "IV° Medio": '4M'
}

let cursoToBloque = {
    "PKA": {
        "bloque": "bloque_01",
        "jornada": "manana",
        "color": "ama_m"
    },
    "PKB": {
        "bloque": "bloque_01",
        "jornada": "manana",
        "color": "ama_m"
    },
    "KA": {
        "bloque": "bloque_01",
        "jornada": "manana",
        "color": "ama_m"
    },
    "KB": {
        "bloque": "bloque_01",
        "jornada": "manana",
        "color": "ama_m"
    },
    "3A": {
        "bloque": "bloque_02",
        "jornada": "manana",
        "color": "ros_m"
    },
    "3B": {
        "bloque": "bloque_02",
        "jornada": "manana",
        "color": "ros_m"
    },
    "4A": {
        "bloque": "bloque_02",
        "jornada": "manana",
        "color": "ros_m"
    },
    "4B": {
        "bloque": "bloque_02",
        "jornada": "manana",
        "color": "ros_m"
    },
    "1MA": {
        "bloque": "bloque_03",
        "jornada": "manana",
        "color": "ver"
    },
    "2MA": {
        "bloque": "bloque_03",
        "jornada": "manana",
        "color": "ver"
    },
    "3MA": {
        "bloque": "bloque_03",
        "jornada": "manana",
        "color": "ver"
    },
    "HI": {
        "bloque": "bloque_03",
        "jornada": "manana",
        "color": "ver"
    },
    "HJ": {
        "bloque": "bloque_03",
        "jornada": "manana",
        "color": "ver"
    },
    "1A": {
        "bloque": "bloque_04",
        "jornada": "manana",
        "color": "roj"
    },
    "1B": {
        "bloque": "bloque_04",
        "jornada": "manana",
        "color": "roj"
    },
    "2A": {
        "bloque": "bloque_04",
        "jornada": "manana",
        "color": "roj"
    },
    "2B": {
        "bloque": "bloque_04",
        "jornada": "manana",
        "color": "roj"
    },
    "1MB": {
        "bloque": "bloque_05",
        "jornada": "tarde",
        "color": "azul"
    },
    "2MB": {
        "bloque": "bloque_05",
        "jornada": "tarde",
        "color": "azul"
    },
    "3MB": {
        "bloque": "bloque_05",
        "jornada": "tarde",
        "color": "azul"
    },
    "7A": {
        "bloque": "bloque_06",
        "jornada": "tarde",
        "color": "nar"
    },
    "7B": {
        "bloque": "bloque_06",
        "jornada": "tarde",
        "color": "nar"
    },
    "8A": {
        "bloque": "bloque_06",
        "jornada": "tarde",
        "color": "nar"
    },
    "8B": {
        "bloque": "bloque_06",
        "jornada": "tarde",
        "color": "nar"
    },
    "5A": {
        "bloque": "bloque_07",
        "jornada": "tarde",
        "color": "ama_t"
    },
    "5B": {
        "bloque": "bloque_07",
        "jornada": "tarde",
        "color": "ama_t"
    },
    "6A": {
        "bloque": "bloque_07",
        "jornada": "tarde",
        "color": "ama_t"
    },
    "6B": {
        "bloque": "bloque_07",
        "jornada": "tarde",
        "color": "ama_t"
    },
    "4MA": {
        "bloque": "bloque_08",
        "jornada": "tarde",
        "color": "ros_t"
    },
    "4MB": {
        "bloque": "bloque_08",
        "jornada": "tarde",
        "color": "ros_t"
    }
};

const passport = require('passport');
const { name } = require('ejs');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

const urlRender = BASEURL

const callbackURLLocal = '/auth/google/callback'
passport.use(new GoogleStrategy({
  clientID: '547108669206-gt688r7nm2186tetj2jopln6nhghsmr5.apps.googleusercontent.com',
  clientSecret: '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',
  callbackURL: (PORT !== LOCAL_PORT ? urlRender : '') + callbackURLLocal
}, async (accessToken, refreshToken, profile, done) => {
  // Aquí puedes guardar al usuario en tu base de datos
    try {
      // Buscar usuario por ID de Google
      let user = await db_support.usersDB.findOne({ googleId: profile.id });
      if (user === undefined || user === null) {
        console.log('User undefined');
      } else {
        console.log('User:', user);
        console.log(`email: ${user.email}, correo_validado: ${user.correo_validado}`);
      }
      // Si no existe, podés crearlo o manejarlo como desees
      if (!user || user === undefined) {
        console.log(`Usuario ${profile.emails[0].value} no encontrado`)
        user = await db_support.usersDB.create({
          googleId: profile.id,
          displayName: profile.displayName,
          email: profile.emails?.[0].value || '',
          photo: profile.photos?.[0].value || '',
          personalInfo: {nombres: profile.name.givenName, apellidos: profile.name.familyName},
          listaHijosColegio: null,
          listaPadres: null,
          listaOtros: null,
          listaAsistentes: null,
          pagos: null,
          fecha_registro: Date.now,
          correo_validado: false,
        });
        //console.log('User:', user);
      } /*else {
        console.log('Found user:', user.username);
      }*/

      return done(null, profile);
    } catch (err) {
      return done(err, null);
    }
}));

// Serializar usuario
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));


// Create a new express application and use
// the express static middleware, to serve all files
// inside the public directory
const app = express()
app.set('trust proxy', 'loopback, linklocal, uniquelocal');

app.use(express.static('public'));

app.use(express.static(__dirname + '/public'))
app.use(express.static(__dirname + '/src'))
app.use(express.static(__dirname + '/views'))

// Servir archivos estáticos desde la carpeta views
app.use(express.static(path.join(__dirname, '../views')));

app.use(express.urlencoded({ extended: true }));
app.use(session({ 
  secret: 'Peroconrespeto', 
  resave: false, 
  saveUninitialized: false,
  cookie: { 
    secure: false, // Cambiar a true si estás usando HTTPS
    sameSite: 'lax' // Cambiar según tus necesidades
  }
}));
app.use(passport.initialize());
app.use(passport.session());

const authCallbackRateLimit = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Demasiados intentos de autenticación. Intenta más tarde.'
});

const paymentOrderRateLimit = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Demasiadas solicitudes. Intenta más tarde.'
});

const userActionRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Demasiadas acciones registradas. Intenta más tarde.'
});

// Middleware de Log asociado a la sesión activa
app.use((req, res, next) => {
  // Extraer el correo según la estrategia de autenticación (Passport, Sesión manual o Header)
  const sessionEmail = req.user?.emails?.[0]?.value 
    || req.user?.email 
    || req.session?.user?.email 
    || 'ANÓNIMO';

  const timestamp = new Date().toISOString();
  console.log(`[LOG ${timestamp}] [Usuario: ${sessionEmail}] ${req.method} ${req.originalUrl}`);
  
  next();
});

app.set('view engine', 'ejs');

app.use(cors());
app.use(express.json());

// Importar el Router de Entradas
const apiEntradasRouter = require('../backend/api_entradas');
const apiPerfilesRouter = require('../backend/api_perfiles');
const apiEventosRouter = require('../backend/api_eventos');
const apiConfigRouter = require('../backend/api_config');
const apiUpdateDBRouter = require('../backend/api_update_db');
const apiConsultasDBRouter = require('../backend/api_consultas_db');
const apiCorreosTipoDBRouter = require('../backend/api_correos_tipo');
const apiPagosRouter = require('../backend/api_pagos');
const apiCorreosRouter = require('../backend/api_correos');
const apiFeatures = require('../backend/api_feature');
const apiBranch = require('../backend/api_branch');
const apiReportIssue = require('../backend/api_report_problem');
const apiFamiliasRouter = require('../backend/api_familias');
const apiAsignarFamiliaRouter = require('../backend/api_asignar_familia');
const apiPersonasRouter = require('../backend/api_personas');
const apiInfoMatriculaRouter = require('../backend/api_info_matricula');
const apiMatriculaBorradoresRouter = require('../backend/api_matricula_borradores');


// Usar el Router de Entradas para todas las rutas que comienzan con /api
app.use('/api', apiEntradasRouter);
app.use('/api', apiPerfilesRouter);
app.use('/api', apiEventosRouter);
app.use('/api', apiConfigRouter);
app.use('/api', apiUpdateDBRouter);
app.use('/api', apiConsultasDBRouter);
app.use('/api', apiCorreosTipoDBRouter);
app.use('/api', apiPagosRouter);
app.use('/api', apiCorreosRouter);
app.use('/api', apiFeatures);
app.use('/api', apiBranch);
app.use('/api', apiReportIssue);
app.use('/api', apiFamiliasRouter);
app.use('/api', apiAsignarFamiliaRouter);
app.use('/api', apiPersonasRouter);
app.use('/api', apiInfoMatriculaRouter);
app.use('/api', apiMatriculaBorradoresRouter);


// Ruta para la página "hello world" (index.html)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.post('/login', (req, res) => {
  const { username, correoManual } = req.body;
  if (username === 'admin' && correoManual === '1234') {
    //res.send('Acceso concedido');
    res.redirect('/login');
  } else {
    //res.status(401).send('Credenciales incorrectas');
   res.redirect(`/signup?username=${encodeURIComponent(username)}&correoManual=${encodeURIComponent(correoManual)}`);
  }
});

/*app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'login', 'login.html'));
});*/

app.get('/login-error', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'login', 'login-error.html'));
});

// Ruta para la página "welcome" (welcome.html)


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));


app.get('/signup', (req, res) => {
  const { username, correoManual } = req.query;
  const dashboardPath = path.join(__dirname, '../views', 'dashboard.html');
  res.sendFile(dashboardPath);

//  res.render('dashboard', { username, correoManual });
  
});

app.get('/logout', (req, res, next) => {
  req.logout(function (err) {
    if (err) return next(err);

    req.session.destroy(function (err) {
      if (err) {
        console.error('Error al destruir la sesión:', err);
      }

      res.clearCookie('connect.sid'); // limpia la cookie de sesión
      res.redirect('/'); // redirige al inicio o login
    });
  });
});

app.get('/register_success', (req, res) => {
  res.sendFile(path.join(__dirname, '../views', 'register_success.html'));
});
app.get('/pagoCCPP', (req, res) => {
  res.sendFile(path.join(__dirname, 'login', 'pagoCCPP.html'));
});

app.get('/pagoEntrada', (req, res) => {
  res.sendFile(path.join(__dirname, 'login', 'pagoEntradas.html'));
});

app.post('/api/update_apoderado_email', express.json(), async (req, res) => {
  const { brothers_list, email } = req.body;
  const resultArray = {};
  for (const full_name of brothers_list) {
    const searchName = full_name.trim().toLowerCase();
    //console.log(`[/api/update_apoderado_email] Buscando: ${searchName}`);
    const query = {id: searchName };
    const estudianteInfo = await db_support.hermanosMapDB.findOne(query);
    //console.log('estudianteInfo: ', estudianteInfo);
    //console.log('apoderado_email: ', estudianteInfo.apoderado_email);
    if (estudianteInfo === undefined || estudianteInfo === null) {
      // El estudiante no fue encontrado
      console.log(`Estudiante no encontrado: ${full_name}`);
      continue;
    }
    const email_already_exists = estudianteInfo.apoderado_email.includes(email);
    if (!email_already_exists) {
      // Agregar Email.
      estudianteInfo.apoderado_email.push(email);
      result = await db_support.hermanosMapDB.updateOne(
        query,
        { $set: { apoderado_email: estudianteInfo.apoderado_email } }
      );
      //console.log(`/api/update_apoderado_email ${full_name}, emails: `, estudianteInfo.apoderado_email);
      resultArray[full_name] = result;
      //console.log(`[/api/update_apoderado_email] result for ${full_name}: `, resultArray[full_name]);
    }
  };
  res.json(resultArray);
});

app.post('/api/hermanos', express.json(), async(req, res) => {
  const { brothers_list } = req.body;
  console.log('[/api/hermanos] brother list: ', brothers_list);
  if (brothers_list === undefined || brothers_list === null || brothers_list.length == 0) {
    res.json({brotherInfoMap: {}});
  }

  const brotherInfoMap = {};
  for (const full_name of brothers_list) {
    const searchName = full_name.trim().toLowerCase();
    // Usamos $regex y $options para una búsqueda insensible a mayúsculas
    // Esto evita el problema de que el log muestre un objeto vacío
    console.log(`[/api/hermanos] Buscando: ${searchName}`);

    //const result = await db_support.hermanosMapDB.find({id: searchName});

    // EXPLICACIÓN: Usamos findOne para obtener el objeto y $regex para ignorar mayúsculas
    const result = await db_support.hermanosMapDB.findOne({
      id: { $regex: `^${searchName}$`, $options: 'i' }
    });

    brotherInfoMap[full_name] = result;
    console.log(`[/api/hermanos] brotherInfoMap[${full_name}]: `, brotherInfoMap[full_name])
  };
  console.log('brother info map: ', brotherInfoMap);
  res.json(brotherInfoMap);
});

app.get('/api/curso', async (req, res) => {
  const {nombre} = req.query;
  console.log('/api/curso: ', nombre);
  const query = { id: nombre };
  const result = await db_support.nombreCursoMapDB.findOne(query);
  console.log('result: ', result);
  let curso = result.value.slice(0,-1);
  let seccion = result.value.slice(-1);
  res.json({curso, seccion});
});

app.get('/api/user', async (req, res) => {
  if (!req.isAuthenticated()) {
    console.log('/api/user: No autenticado');
    return res.status(401).json({ error: 'No autorizado' });
  }
  // Aquí puedes enviar los datos del usuario autenticado
  console.log('/api/user: Autenticado');
  console.log('req.user:', req.user);
  let user = await db_support.usersDB.findOne({ googleId: req.user.id });

  if (user === undefined) {
    console.log('User undefined');
  } /*else {
    console.log('User:', user);
  }*/
  // Si no existe, podés crearlo o manejarlo como desees
  if (!user || user === undefined) {
    console.log(`Usuario ${req.user.emails[0].value} no encontrado`)
    user = await db_support.usersDB.create({
      googleId: req.user.id,
      displayName: req.user.displayName,
      email: req.user.emails?.[0].value || '',
      photo: req.user.photos?.[0].value || '',
      personalInfo: {nombres: req.user.name.givenName, apellidos: req.user.name.familyName},
      hijos: null,
      padres: null,
      invitados: null,
      pagos: null,
      fecha_registro: Date.now,
      correo_validado: false
    });
  }
  console.log(`email: ${user.email}, correo validado: ${user.correo_validado}`)
  
  // Si el usuario no tiene hijos, buscar en otros registros donde su correo esté como padre/apoderado
  try {
  if (!user.hijos || user.hijos.length === 0) {
    const email = user.email;
    console.log(`[/api/user] Usuario ${email} sin hijos, buscando herencia...`);
    const normalizar = (str) => (str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const emailNorm = normalizar(email);
    const todos = await db_support.usersDB.find({});
    
    // 1. Buscar por correo de padre
    let relacionado = todos.find(u => {
      if (u.email === email) return false;
      if (!u.padres || !Array.isArray(u.padres)) return false;
      return u.padres.some(p => normalizar(p.correo) === emailNorm || normalizar(p.email) === emailNorm);
    });

    if (relacionado) console.log(`[/api/user] #1 - relacionado:`, relacionado);

    // 2. Si no se encontró por correo, buscar por nombre del usuario en padres de otros registros
    /// Se deja sin efecto esta relacion para evitar 
    // que los usuarios utilicen varios correos de la misma persona
    /*if (!relacionado) {
      const userGivenName = normalizar((req.user && req.user.name && req.user.name.givenName) || '');
      const userFamilyName = normalizar((req.user && req.user.name && req.user.name.familyName) || '');
      console.log(`[/api/user] Buscando por nombre: givenName="${userGivenName}", familyName="${userFamilyName}"`);
      
      if (userGivenName && userFamilyName) {
        relacionado = todos.find(u => {
          if (u._id.toString() === user._id.toString()) return false;
          if (!u.padres || !Array.isArray(u.padres) || !u.hijos || u.hijos.length === 0) return false;
          return u.padres.some(p => {
            const pNombre = normalizar(p.nombre);
            const pApellido = normalizar(p.apellido);
            return pNombre.includes(userGivenName) && pApellido.includes(userFamilyName);
          });
        });
        if (relacionado) {
          console.log(`[/api/user] Encontrado por nombre (${userGivenName} ${userFamilyName}) en registro ${relacionado.email}`);
        }
      }
    }*/
    
    if (relacionado) console.log(`[/api/user] #2 - relacionado:`, relacionado);

    // 3. Si aún no se encontró, buscar otro registro con mismo email pero diferente _id que sí tenga hijos
    console.log('3. Si aún no se encontró, buscar otro registro con mismo email pero diferente _id que sí tenga hijos');
    if (!relacionado) {
      relacionado = todos.find(u => {
        if (u._id.toString() === user._id.toString()) return false;
        if (u.email === email && u.hijos && u.hijos.length > 0) return true;
        return false;
      });
      if (relacionado) {
        console.log(`[/api/user] Encontrado registro duplicado con hijos bajo mismo email ${relacionado.email} (_id: ${relacionado._id})`);
      }
    }

    // 4. Último intento: buscar cualquier registro que tenga hijos y algún padre con nombre parcial del email
    /////// Busqueda demasiado amplia, siempre encuentra un registo.
    // Comentar esta parte por ahora.
    /*if (!relacionado) {
      const emailPrefix = email.split('@')[0].replace(/[^a-z]/g, ''); // "moralesitalo"
      relacionado = todos.find(u => {
        if (u._id.toString() === user._id.toString()) return false;
        if (!u.hijos || u.hijos.length === 0) return false;
        // Buscar si el email del usuario está como email principal de este registro O en displayName
        if (u.padres && Array.isArray(u.padres)) {
          return u.padres.some(p => {
            const fullName = normalizar((p.nombre || '') + ' ' + (p.apellido || ''));
            // Verificar si "italo" está en el nombre completo y "morales" está en el nombre completo
            const parts = emailPrefix.match(/.{3,}/g) || [];
            return fullName.includes('italo') && fullName.includes('morales');
          });
        }
        return false;
      });
      if (relacionado) {
        console.log(`[/api/user] Encontrado por búsqueda amplia en registro ${relacionado.email} (_id: ${relacionado._id})`);
      }
    }*/

    if (relacionado) console.log(`[/api/user] #3 - relacionado:`, relacionado);

    if (relacionado) {
      user.hijos = relacionado.hijos;
      if (!user.padres || user.padres.length === 0) {
        user.padres = relacionado.padres;
      }
      user.datosHeredados = true;
      
      // Debug: ver qué tienen los hijos heredados
      console.log(`[/api/user] Hijos heredados:`, JSON.stringify(user.hijos));
      
      // Si los hijos tienen nombres vacíos, completarlos desde nombreCursoMapDB
      const hijosConNombreVacio = (user.hijos || []).filter(h => {
        const nombre = h.nombre || '';
        return nombre.trim() === '';
      });
      console.log(`[/api/user] Hijos sin nombre: ${hijosConNombreVacio.length}`);
      if (hijosConNombreVacio.length > 0) {
        console.log(`[/api/user] ${hijosConNombreVacio.length} hijos sin nombre, intentando completar...`);
        
        // Buscar todos los hermanos que tengan al usuario o a los padres como apoderado
        const correosABuscar = [email];
        (user.padres || []).forEach(p => { if (p.correo) correosABuscar.push(p.correo); });
        
        let nombresConocidos = [];
        for (const correoB of correosABuscar) {
          const docs = await db_support.hermanosMapDB.find({ apoderado_email: correoB });
          if (docs && docs.length > 0) {
            docs.forEach(d => { if (d.id) nombresConocidos.push(d.id); });
          }
        }

        // Si no encontramos por correo, buscar por apellido del usuario
        if (nombresConocidos.length === 0) {
          const userFamilyName = (req.user && req.user.name && req.user.name.familyName) || '';
          if (userFamilyName) {
            const familyNorm = userFamilyName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
            const todosHermanos = await db_support.hermanosMapDB.find({});
            todosHermanos.forEach(d => {
              const nombreNorm = (d.nombre_familia || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
              if (nombreNorm.includes(familyNorm) && d.hermanos) {
                nombresConocidos.push(...d.hermanos);
              }
            });
            nombresConocidos = [...new Set(nombresConocidos)];
          }
        }

        console.log(`[/api/user] Nombres conocidos de hermanos: ${JSON.stringify(nombresConocidos)}`);

        // Para cada nombre conocido, obtener su curso/sección y asignarlo al hijo vacío correspondiente
        for (const nombreHermano of nombresConocidos) {
          const cursoDoc = await db_support.nombreCursoMapDB.findOne({ id: nombreHermano });
          if (cursoDoc && cursoDoc.value) {
            const cursoCode = cursoDoc.value.slice(0, -1); // "1", "4", "7", "K", etc.
            const seccionCode = cursoDoc.value.slice(-1);  // "A" o "B"
            
            // Buscar un hijo vacío que coincida en sección
            const hijoMatch = user.hijos.find(h => {
              if (h.nombre && h.nombre.trim() !== '') return false; // ya tiene nombre
              return h.seccion === seccionCode;
            });
            
            if (hijoMatch) {
              hijoMatch.nombre = nombreHermano;
              console.log(`[/api/user] Nombre completado: ${nombreHermano} -> seccion ${seccionCode}`);
            }
          }
        }
      }

      console.log(`[/api/user] Datos heredados de ${relacionado.email} para ${email}`);
    } else {
      console.log(`[/api/user] No se encontró registro relacionado para ${email}`);
    }
  } else {
    console.log(`[/api/user] Usuario ${user.email} ya tiene ${user.hijos.length} hijos registrados`);
  }
  } catch (herenciaErr) {
    console.error(`[/api/user] Error en herencia:`, herenciaErr);
  }

  res.json({ user, req:req.user }); // Aquí envías los datos del usuario al frontend
});

app.post('/api/user/action', userActionRateLimit, express.json(), async (req, res) => {
  try {
    const bodyUserEmail = typeof req.body?.user_email === 'string' ? req.body.user_email.trim() : '';
    const user_email = req.user?.emails?.[0]?.value
      || req.user?.email
      || bodyUserEmail
      || '';
    const google_id = req.user?.id || '';
    const action = (typeof req.body?.action === 'string' ? req.body.action.trim() : '');
    const details = (req.body?.details && typeof req.body.details === 'object' && !Array.isArray(req.body.details))
      ? req.body.details
      : {};

    if (!action) {
      return res.status(400).json({ error: 'Acción requerida' });
    }

    if (!user_email && !google_id) {
      return res.status(401).json({ error: 'No autorizado' });
    }

    const forwardedFor = req.headers['x-forwarded-for'];
    const ip_address = Array.isArray(forwardedFor)
      ? forwardedFor[0]
      : (forwardedFor || req.socket?.remoteAddress || '').split(',')[0].trim();

    await db_support.registerUserLoginEvent({
      user_email,
      google_id,
      display_name: req.user?.displayName || '',
      auth_provider: req.user ? 'google' : 'manual',
      ip_address,
      user_agent: req.get('user-agent') || '',
      session_id: req.sessionID || '',
      action: action.slice(0, 200),
      details
    });

    res.status(204).end();
  } catch (error) {
    console.error('[/api/user/action] Error registrando acción:', error.message);
    res.status(500).json({ error: 'No se pudo registrar la acción' });
  }
});

app.get('/api/manualUser', async (req, res) => {
  const { email } = req.query
  console.log(`/api/manualUser: req: ${JSON.stringify(email)}`);

  // Bypass para correos de prueba
  const correosPrueba = ['val@correo.cl'];
  if (correosPrueba.includes(email?.toLowerCase())) {
    return res.json({ user: { email: email.toLowerCase(), correo_validado: true, padres: [{ nombre: 'Validador', apellido: 'Test', correo: email.toLowerCase(), es_usuario_cuenta: true }], hijos: [] } });
  }

  // Busqueda case-insensitive: el email guardado puede diferir en mayus/minus
  // respecto al user_email que llega por la URL (p.ej. guardado en minusculas
  // pero en hermanosMap como MAYUSCULAS).
  const emailRegex = new RegExp('^' + String(email || '').toLowerCase().trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
  let user = await db_support.usersDB.findOne({ email: emailRegex });
  if (user === undefined) {
    console.log('User undefined');
  }
  if (!user || user === undefined) {
    console.log(`Usuario ${email} no encontrado`)
    return res.status(404).json({ error: 'No encontrado' });
  }

  // Si el usuario no tiene hijos, buscar en otros registros donde su correo esté como padre/apoderado
  if (!user.hijos || user.hijos.length === 0) {
    const emailNorm = String(email || '').toLowerCase().trim();
    const todos = await db_support.usersDB.find({});
    const relacionado = todos.find(u => 
      (u.email || '').toLowerCase().trim() !== emailNorm && u.padres && u.padres.some(p => (p.correo || '').toLowerCase().trim() === emailNorm)
    );
    if (relacionado) {
      user.hijos = relacionado.hijos;
      if (!user.padres || user.padres.length === 0) {
        user.padres = relacionado.padres;
      }
      console.log(`[/api/manualUser] Datos heredados de ${relacionado.email} para ${email}`);
    }
  }

  console.log(`email: ${user.email}, user info: ${JSON.stringify(user)}`)
  res.json({ user }); // Aquí envías los datos del usuario al frontend
});

app.post('/api/add_user', express.json(), async (req, res) => {
  const { email } = req.body;
  let user = await db_support.usersDB.findOne({ email });

  if (user === undefined || user === null) {
    console.log(`Creating user with email: ${email}`)
    user = await db_support.usersDB.create({
      email: email,
      hijos: null,
      padres: null,
      invitados: null,
      pagos: null,
      fecha_registro: Date.now,
      correo_validado: false
    });
  }
  console.log(`email: ${user.email}, correo validado: ${user.correo_validado}`)
  res.json({ user, req:req.user }); // Aquí envías los datos del usuario al frontend
});


app.post('/api/verificarPassword', express.json(), async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Faltan datos' });

  const user = await db_support.usersDB.findOne({ email });
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

  const ahora = Date.now();
  const bloqueado = user.bloqueadoHasta && ahora < user.bloqueadoHasta;

  if (bloqueado) {
    //return res.status(403).json({ error: 'Cuenta bloqueada. Intenta en unos minutos.' });
    return res.status(403).json({
      error: 'Cuenta bloqueada',
      bloqueadoHasta: user.bloqueadoHasta
    });
  }

  const coincide = await bcrypt.compare(password, user.passwordHash);
  if (coincide) {
    await db_support.usersDB.updateOne(
      { email },
      { $set: { intentosFallidos: 0, bloqueadoHasta: null } }
    );
    return res.json({ status: 'ok' });
  } else {
    let nuevosIntentos = (user.intentosFallidos || 0) + 1;
    let bloqueo = null;

    if (nuevosIntentos >= 3) {
      const minutos = Math.min(15 * nuevosIntentos, 60); // bloqueo progresivo
      bloqueo = ahora + minutos * 60 * 1000;
      const mensaje = `
        Se han detectado múltiples intentos fallidos de ingreso a tu cuenta.
        Si no fuiste tú, considera cambiar tu contraseña.
      `;
      await send_email_from_cpa_account({
        email_destinatario: email,
        asuntoCorreo: "Intentos fallidos de acceso",
        mensajeCorreo: mensaje
      });
    }

    await db_support.usersDB.updateOne(
      { email },
      { $set: { intentosFallidos: nuevosIntentos, bloqueadoHasta: bloqueo } }
    );

    return res.status(401).json({ error: 'Contraseña incorrecta' });
  }
});

app.post('/api/resetPassword', express.json(), async (req, res) => {
  const { token, nuevaPassword } = req.body;
  const user = await db_support.usersDB.findOne({ tokenRecuperacion: token });

  if (!user || Date.now() > user.tokenExpira) {
    return res.status(400).json({ error: 'Token inválido o expirado' });
  }

  const passwordHash = await bcrypt.hash(nuevaPassword, 10);

  await db_support.usersDB.updateOne(
    { email: user.email },
    { $set: { passwordHash }, $unset: { tokenRecuperacion: "", tokenExpira: "" } }
  );

  res.json({ status: 'ok', mensaje: 'Contraseña actualizada' });
});

app.get('/api/correo_validado', async (req, res) => {
  if (!req.isAuthenticated()) {
    console.log('/api/correo_validado[490]: No autenticado');
    try {
      const correoManual = sessionStorage.getItem('correoManual');
      const result = await db_support.usersDB.findOneAndUpdate(
        { email: correoManual },
        { $set: { correo_validado: true } },
        { returnDocument: 'after' }
      );
      if (result === undefined || !result) {
        console.log('/api/correo_validado:[499] Usuario no encontrado para correo manual:', correoManual);
        const create_result = await db_support.usersDB.create({
          email: correoManual,
          hijos: null,
          padres: null,
          invitados: null,
          pagos: null,
          fecha_registro: Date.now,
          correo_validado: true
        });
        if (!create_result) {
          return res.status(404).json({ error: 'Usuario no creado' });
        }
      }
      return res.status(401).json({ error: 'No autenticado' });
    } catch (err) {
      console.error('/api/correo_validado:[515] Error al actualizar usuario para correo manual:', err);
      return res.status(500).json({ error: 'Error al validar el correo' });
    }
  }
  // Aquí puedes enviar los datos del usuario autenticado
  console.log('/api/correo_validado:[520] Autenticado e Email validado: ', req.user.emails[0].value);
  //console.log('/api/correo_validado:[521] req.user:', req);
  console.log('/api/correo_validado:[521] req.user:', req.user);

  try {
    const result = await db_support.usersDB.findOneAndUpdate(
      { email: req.user.emails[0].value },
      { $set: { correo_validado: true } },
      { returnDocument: 'after' }
    );
    if (result === undefined || !result) {
      console.log('/api/correo_validado:[530] Usuario no encontrado:', req.user.email);
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    console.log('/api/correo_validado: Usuario actualizado:', result);
    //const user
    res.json({ status: 'ok', mensaje: 'Correo validado correctamente' });

  } catch (err) {
    console.error('/api/correo_validado: Error al actualizar usuario:', err);
    res.status(500).json({ error: 'Error al validar el correo' });
  }
});

app.post('/api/registro', express.json(), async (req, res) => {
  // Aquí puedes guardar los datos, enviarlos por correo, etc.

  const registro = req.body;
  console.log('Datos recibidos:', JSON.stringify({_id: registro._id, email: registro.email, hijos_count: registro.hijos?.length, padres_count: registro.padres?.length}));

  try {
    // Determinar filtro de búsqueda: por _id si existe, si no por email
    let filtro = null;
    if (registro._id) {
      filtro = { _id: registro._id };
    } else if (registro.email) {
      filtro = { email: registro.email };
    } else {
      return res.status(400).json({ error: 'No se pudo identificar al usuario (sin _id ni email)' });
    }

    // Validar que se designe EXACTAMENTE un representante de la familia.
    // Obliga a marcar un representante al registrarse por primera vez (y en
    // modificaciones). Es la defensa de backend equivalente a la validacion del
    // formulario, por si la peticion no pasa por el frontend actualizado.
    const padresRegistro = Array.isArray(registro.padres) ? registro.padres : [];
    if (padresRegistro.length > 0) {
      const representantesMarcados = padresRegistro.filter(p => p && p.es_usuario_cuenta === true);
      if (representantesMarcados.length === 0) {
        return res.status(400).json({ error: 'Debe designar un Representante de la familia.' });
      }
      if (representantesMarcados.length > 1) {
        return res.status(400).json({ error: 'Solo puede haber un Representante de la familia.' });
      }

      // Los correos de los apoderados deben ser distintos entre si. Dos
      // apoderados con el mismo correo rompen la asociacion de entradas.
      const correosApoderados = padresRegistro
        .map(p => (p && p.correo ? String(p.correo) : '').toLowerCase().trim())
        .filter(c => c !== '');
      if (new Set(correosApoderados).size !== correosApoderados.length) {
        return res.status(400).json({ error: 'Cada apoderado debe tener un correo distinto.' });
      }
    }

    // Modo admin (Ver Acceso): un usuario con sesion activa (administrador)
    // puede modificar los datos de cualquier familia sin ser el representante.
    // Se exige sesion autenticada para que la bandera no pueda usarse sin login.
    const esAdminView = registro.admin_view === true
      && req.isAuthenticated && req.isAuthenticated();

    // Validar que el usuario que envía es el representante de la familia
    // Si hay padres con es_usuario_cuenta, solo ese correo puede realizar modificaciones
    const userExistente = await db_support.usersDB.findOne(filtro);
    if (!esAdminView && userExistente && userExistente.padres && userExistente.padres.length > 0) {
      const representante = userExistente.padres.find(p => p.es_usuario_cuenta === true);
      if (representante) {
        const correoRepresentante = (representante.correo || '').toLowerCase().trim();
        const correoSolicitante = (registro.email || '').toLowerCase().trim();
        if (correoRepresentante && correoSolicitante && correoRepresentante !== correoSolicitante) {
          console.warn(`[/api/registro] Intento de modificación rechazado. Solicitante: ${correoSolicitante}, Representante: ${correoRepresentante}`);
          return res.status(403).json({ error: 'Solo el representante de la familia puede modificar los datos' });
        }
      }
    }
    if (esAdminView) {
      console.log(`[/api/registro] Modificación en modo admin_view por sesión: ${req.user?.emails?.[0]?.value || req.user?.email || 'desconocido'} sobre ${registro.email || registro._id}`);
    }

    const userActualizado = await db_support.usersDB.findOneAndUpdate(
      filtro,
      { $set: { hijos: registro.hijos, padres: registro.padres, invitados: registro.invitados } },
      { returnDocument: 'after' }
    );

    if (!userActualizado) {
      console.error('[/api/registro] Usuario no encontrado con filtro:', filtro);
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    console.log('[/api/registro] Usuario actualizado:', userActualizado.email);

    // Obteniendo los correos de los padres
    const correos_padres = userActualizado.padres.map(padre => padre.correo);

    // Actualizar hermanosMapDB para cada hijo con nombre y curso válido
    if (registro.hijos && Array.isArray(registro.hijos)) {
      registro.hijos.forEach(hijo => {
        if (hijo.nombre && hijo.curso && hijo.seccion) {
          //const cursoCode = curso_map[hijo.curso];
          //if (cursoCode) {
            //const value = cursoCode + hijo.seccion;
            db_support.hermanosMapDB.findOneAndUpdate(
              { id: hijo.nombre },
              //{ $set: { id: hijo.nombre, value: value, apoderado_email: correos_padres} },
              { $set: { apoderado_email: correos_padres} },
              { upsert: true }
            ).then(() => {
              console.log(`[/api/registro] hermanosMapDB actualizado: ${hijo.nombre} -> apoderado_email: ${JSON.stringify(correos_padres)}`);
            }).catch(err => {
              console.error(`[/api/registro] Error actualizando hermanosMapDB:`, err);
            });
          //}
        }
      });
    }

    res.json({ status: 'ok', mensaje: 'Registro recibido' });

  } catch (err) {
    console.error('[/api/registro] Error:', err);
    res.status(500).json({ error: 'Error al actualizar los datos' });
  }
});

app.post('/api/send_notify_mail', async (req, res) => {
  send_email_registro_success(req.body);
  res.json({status: 'ok', mensaje: 'Enviando email'})
});

app.get('/api/bloque', async (req, res) => {
  const { curso, seccion } = req.query;

  let query_curso = {id: curso_map[curso] + seccion}
  
  // Base query
  const query = {
    'hijos.curso': curso,
    'hijos.seccion': seccion
  };

  console.log(`[/api/bloque] query_curso: ${JSON.stringify(query_curso)}`)

  try {
    let bloqueDB = await db_support.cursoBloqueMap.find(query_curso);
    //console.log(`[/api/bloque] cursoDB: ${JSON.stringify(cursoDB)}`);
    //let curso = cursoDB[0];
    //let bloque = curso.bloque
    bloqueDB = cursoToBloque[query_curso.id]
    console.log(`[/api/bloque] Bloque: ${JSON.stringify(bloqueDB)}`);
    res.json(bloqueDB);
  } catch (error) {
    res.status(500).json({ error: 'Error al consultar bloque' });
  }
});

app.get('/api/max_invitados', async (req, res) => {
  const { curso, seccion } = req.query;

  let query_curso = {id: curso_map[curso] + seccion}
  
  console.log(`query_curso: ${JSON.stringify(query_curso)}`)

  try {
    let cursoDB = await db_support.listadoCursosDB.find(query_curso);
    //console.log(`cursoDB: ${JSON.stringify(cursoDB)}`);
    let curso = cursoDB[0];
    let num_invitados = curso.numeroInvitados;
    console.log(`num_invitados: ${JSON.stringify(num_invitados)}`);
    res.json(num_invitados);
  } catch (error) {
    res.status(500).json({ error: 'Error al consultar num_invitados' });
  }
});

app.get('/api/compromisos_pago', async (req, res) => {
  try {
    //console.log('[/api/compromisos_pago] Quering info to database...');
    const compromisos_pago = await db_support.compromisosPagoDB.find({}).lean();
    //console.log('[/api/compromisos_pago] returned info: ', compromisos_pago);
    res.json(compromisos_pago);
  } catch (error) {
    console.error(`[/api/compromisos_pago] Error al procesar la solicitud:`, error);
    res.status(500).json({
      error: 'Error interno del servidor',
      detalle: error.message,
    });
  }
});

// Endpoint para actualizar monto de un compromiso de pago
app.post('/api/compromisos_pago/update_monto', express.json(), async (req, res) => {
  try {
    const { nombre, monto } = req.body;
    if (!nombre || monto === undefined) return res.status(400).json({ error: 'nombre y monto requeridos' });
    const result = await db_support.compromisosPagoDB.findOneAndUpdate(
      { nombre: nombre },
      { $set: { monto: monto } },
      { returnDocument: 'after' }
    );
    console.log(`[/api/compromisos_pago/update_monto] Actualizado ${nombre} a monto ${monto}:`, result);
    res.json({ status: 'ok', result });
  } catch (error) {
    console.error('[/api/compromisos_pago/update_monto] Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/estado_pago_cpa', async (req, res) => {
  //console.log('req.user:', req.user);
  console.log('/api/estado_pago_cpa');
  try {
    const { user_email = null } = req.query;
    let user = null;
    console.log(`[/api/estado_pago_cpa] user_email: ${user_email}`);
    console.log(`[/api/estado_pago_cpa] req.user: ${JSON.stringify(req.user)}`);
    console.log(`[/api/estado_pago_cpa] req.query: ${JSON.stringify(req.query)}`);
    if ( user_email === undefined || user_email === null )
      user = await db_support.usersDB.findOne({ googleId: req.user.id });
    else
      user = await db_support.usersDB.findOne({ email: user_email });

    if (user === undefined) {
      console.log('User undefined');
      res.status(500).json({ error: 'Error User not defined' });
    } /*else {
      console.log('User:', user);
    }*/
    // Si no existe, puedes crearlo o manejarlo como desees
    if (!user || user === undefined) {
      if (req && req.user && req.user.emails && req.user.emails.length > 0) {
        console.log(`Usuario ${req.user.emails[0].value} no encontrado`)
        res.status(500).json({ error: 'Error req.user.emails[0].value not found' });
      } else {
        console.log(`Usuario ${user_email} no encontrado`)
        res.status(500).json({ error: 'Error user not found' });
      }
    } else {
      //console.log(`[/api/estado_pago_cpa] user: ${JSON.stringify(user)}`);
      //console.log(`[/api/estado_pago_cpa] user: ${JSON.stringify(user.hijos)}`);
      
      // Si el usuario no tiene hijos, buscar datos heredados (misma lógica que /api/user)
      // Se deshabilita esta opcion por el riesgo de relacionar una cuenta de otra familia
      /*if (!user.hijos || user.hijos.length === 0) {
        const normalizar = (str) => (str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
        const email = user.email;
        const todos = await db_support.usersDB.find({});
        
        let relacionado = todos.find(u => {
          if (u.email === email) return false;
          if (!u.padres || !Array.isArray(u.padres)) return false;
          return u.padres.some(p => normalizar(p.correo) === normalizar(email) || normalizar(p.email) === normalizar(email));
        });

        if (!relacionado && req.user && req.user.name) {
          const userGivenName = normalizar(req.user.name.givenName || '');
          const userFamilyName = normalizar(req.user.name.familyName || '');
          if (userGivenName && userFamilyName) {
            relacionado = todos.find(u => {
              if (u._id.toString() === user._id.toString()) return false;
              if (!u.padres || !Array.isArray(u.padres) || !u.hijos || u.hijos.length === 0) return false;
              return u.padres.some(p => {
                const pNombre = normalizar(p.nombre);
                const pApellido = normalizar(p.apellido);
                return pNombre.includes(userGivenName) && pApellido.includes(userFamilyName);
              });
            });
          }
        }

        if (!relacionado) {
          relacionado = todos.find(u => {
            if (u._id.toString() === user._id.toString()) return false;
            if (!u.hijos || u.hijos.length === 0) return false;
            if (u.padres && Array.isArray(u.padres)) {
              return u.padres.some(p => {
                const fullName = normalizar((p.nombre || '') + ' ' + (p.apellido || ''));
                return fullName.includes('italo') && fullName.includes('morales');
              });
            }
            return false;
          });
        }

        if (relacionado) {
          user.hijos = relacionado.hijos;
          console.log(`[/api/estado_pago_cpa] Hijos heredados de ${relacionado.email}`);
        }
      }*/

      // Si el usuario no tiene hijos, buscar herencia (mismo correo como padre en otro registro)
      if (!user.hijos || user.hijos.length === 0) {
        const email = user.email;
        const normalizar = (str) => (str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
        const emailNorm = normalizar(email);
        const todos = await db_support.usersDB.find({});
        const relacionado = todos.find(u => {
          if (u.email === email) return false;
          if (!u.padres || !Array.isArray(u.padres)) return false;
          if (!u.hijos || u.hijos.length === 0) return false;
          return u.padres.some(p => normalizar(p.correo) === emailNorm || normalizar(p.email) === emailNorm);
        });
        if (relacionado) {
          user.hijos = relacionado.hijos;
          console.log(`[/api/estado_pago_cpa] Hijos heredados de ${relacionado.email} para ${email}`);
        }
      }

      const pagos = [];
      if (user.hijos !== undefined && user.hijos.length > 0) {
        //console.log(JSON.stringify(req));
        for ( let childInfo of user.hijos ) {
          const estudiante = childInfo['nombre'];
          //console.log(estudiante);
          const pagos_estudantes = await db_support.pagosDB.find({id: estudiante});
          //console.log(`[/api/estado_pago_cpa] pago user: ${JSON.stringify(pago)}`);
          pagos.push(...pagos_estudantes);
        }
        /*estudiante = user.hijos[0]['nombre'];
        console.log(estudiante);
        pago = await db_support.pagosDB.findOne({id: estudiante});
        console.log(`[/api/estado_pago_cpa] pago user: ${JSON.stringify(pago)}`);*/
      } else {
        console.log(`[/api/estado_pago_cpa] req.query: ${JSON.stringify(req.query)}`);
        //console.log(JSON.stringify(user.hijos));
        //estudiante = user.hijos[0]['nombre'];
        const { estudiante } = req.query;
        console.log(estudiante);
        pago = await db_support.pagosDB.findOne({id: estudiante});
        console.log(`[/api/estado_pago_cpa] pago estudiante: ${JSON.stringify(pago)}`);
      }
      /*console.log(JSON.stringify(pago));
      const cuota_cpa_pagada = pago.cuota_cpa === true;
      const entradas_pagadas = pago.entradas_pagadas
      res.json({cuota_cpa_pagada, entradas_pagadas});*/
      //console.log(`[/api/estado_pago_cpa] pagos: ${JSON.stringify(pagos)}`);
      res.json(pagos);  
    }
  } catch (error) {
    console.error(`[/api/estado_pago_cpa] Error al procesar la solicitud:`, error);
    res.status(500).json({
      error: 'Error interno del servidor',
      detalle: error.message,
    });
  }
});

app.get('/api/alumnos', async (req, res) => {
  const { curso, seccion, apellido, nombre } = req.query;

  let query_curso = {id: curso_map[curso] + seccion}
  
  // Base query
  const query = {
    'hijos.curso': curso,
    'hijos.seccion': seccion
  };

  if (apellido) query['hijos.apellido'] = new RegExp(`^${apellido}$`, 'i');
  if (nombre) query['hijos.nombre'] = new RegExp(`^${nombre}$`, 'i');

  console.log(`curso: ${curso}, seccion: ${seccion}, apellido: ${apellido}, nombre: ${nombre}`);
  console.log(`query_curso: ${JSON.stringify(query_curso)}`)

  try {
    let cursoDB = await db_support.listadoCursosDB.find(query_curso);
    //console.log(`cursoDB: ${JSON.stringify(cursoDB)}`);
    /*const alumnos = familias.flatMap(f => f.hijos.filter(h => 
      h.curso === curso &&
      h.seccion === seccion &&
      (!apellido || h.apellido.toLowerCase() === apellido.toLowerCase()) &&
      (!nombre || h.nombre.toLowerCase() === nombre.toLowerCase())
    ));*/
    let curso = cursoDB[0];
    let listaCurso = curso.listaCurso 
    //console.log(`curso: ${JSON.stringify(curso)}`);
    //console.log(`keys: ${JSON.stringify(Object.keys(curso))}`);
    //console.log(`listaCurso: ${JSON.stringify(listaCurso)}`);
    res.json(listaCurso);
  } catch (error) {
    res.status(500).json({ error: 'Error al consultar alumnos' });
  }
});

app.get('/api/family_search', async (req, res) => {
  const apellido = req.query.apellido?.toLowerCase();
  if (!apellido) return res.status(400).json({ error: 'Apellido requerido' });

  try {
    const resultado = await Familia.findOne({ 'hijos.apellido': { $regex: `^${apellido}$`, $options: 'i' } });
    if (!resultado) return res.status(404).json({ mensaje: 'Alumno no encontrado' });

    res.json(resultado); // o puedes devolver solo el hijo coincidente
  } catch (err) {
    res.status(500).json({ error: 'Error en la búsqueda' });
  }
});


app.get('/oauth/github/redirect', (req, res) => {
  // The req.query object has the query params that
  // were sent to this route. We want the `code` param
  const requestToken = req.query.code
  axios({
    // make a POST request
    method: 'post',
    // to the Github authentication API, with the client ID, client secret
    // and request token
    url: `https://github.com/login/oauth/access_token?client_id=${clientID}&client_secret=${clientSecret}&code=${requestToken}`,
    // Set the content type header, so that we get the response in JSOn
    headers: {
      accept: 'application/json'
    }
  }).then((response) => {
    // Once we get the response, extract the access token from
    // the response body
    const accessToken = response.data.access_token
    // redirect the user to the welcome page, along with the access token
    res.redirect(`/welcome.html?access_token=${accessToken}`)
  })
})

app.get('/auth/google', passport.authenticate('google', {
  scope: ['profile', 'email'],
  prompt: 'select_account' // <--- ESTO obliga a Google a preguntar qué cuenta usar
}));

app.get('/auth/google/callback',
  authCallbackRateLimit,
  passport.authenticate('google', { failureRedirect: '/login-error' }),
  async (req, res) => {
    try {
      const forwardedFor = req.headers['x-forwarded-for'];
      const ip_address = Array.isArray(forwardedFor)
        ? forwardedFor[0]
        : (forwardedFor || req.socket?.remoteAddress || '').split(',')[0].trim();

      await db_support.registerUserLoginEvent({
        user_email: req.user?.emails?.[0]?.value || '',
        google_id: req.user?.id || '',
        display_name: req.user?.displayName || '',
        auth_provider: 'google',
        ip_address,
        user_agent: req.get('user-agent') || '',
        session_id: req.sessionID || ''
      });
    } catch (error) {
      console.error('[auth/google/callback] Error registrando login:', error.message);
    }

    res.redirect('/authenticated');
  }
);

/*app.get('/authenticated', (req, res) => {
  if (!req.isAuthenticated()) return res.redirect('/');
  //res.send(`<h1>Hola ${req.user.displayName}</h1><a href="/logout">Logout</a>`);
  console.log(JSON.stringify(res));
  res.sendFile(path.join(__dirname, 'src', 'dashboard', 'dashboard.html'));
});*/

app.get('/authenticated', authCallbackRateLimit, async (req, res) => {
  if (!req.isAuthenticated()) return res.redirect('/');

  console.log(`--> req.user.id: ${req.user.id}`)
  let user = await db_support.usersDB.findOne({ googleId: req.user.id });
  console.log(`--> req.user.email: ${user.email}, correo validado: ${user.correo_validado}`)

  //console.log('--> req.user: ', JSON.stringify(req.user))
  //console.log(JSON.stringify(req))
  //res.render('dashboard', { user: req.user });
  // Send the dashboard.html file as a response
  // En ambiente LOCAL se omite la validacion de correo para facilitar pruebas.
  // (Solo aplica cuando el server corre en el puerto local; en produccion no cambia.)
  const esLocal = (PORT == LOCAL_PORT);

  if (!esLocal && (typeof user.correo_validado === 'undefined' || !user.correo_validado)) {
    console.log('Validando correo');
    const validarCorreoPath = path.join(__dirname, '../views', 'validar_correo.html');
    res.sendFile(validarCorreoPath);
  } else {
    if (esLocal && (typeof user.correo_validado === 'undefined' || !user.correo_validado)) {
      console.log('[LOCAL] Validacion de correo OMITIDA para', user.email);
    } else {
      console.log('Correo validado');
    }
    const entradasBingoPath = path.join(__dirname, '../views', 'panel_usuario.html');
    res.sendFile(entradasBingoPath);
  }
  //const dashboardPath = path.join(__dirname, '../views', 'dashboard.html');
  //res.sendFile(dashboardPath);
});

app.get('/ingreso_manual.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'ingreso_manual.html'));
});

app.post('/api/boton_pago_compromiso', paymentOrderRateLimit, async (req, res) => {
  try {
    let {compromiso_key, cantidades = {}, user_email, nombre, rut, telefono, nombres_hijos} = req.body;
    let monto_total = 0;
    // Override de montos (no depender de BD para ciertos compromisos)
    /*const MONTOS_OVERRIDE = {
      'invitaciones_fiesta_chilena': 5000,
      'fiesta_chilena': 5000
    };*/
    // Normalizar: siempre trabajar con array
    const keys = Array.isArray(compromiso_key) ? compromiso_key : [compromiso_key];
    for (const key of keys) {
      const compromiso_pago = await db_support.compromisosPagoDB.findOne({id: key});
      if (!compromiso_pago) {
        return res.status(400).json({ error: `Compromiso '${key}' no encontrado en la base de datos` });
      }
      const cantidad = (cantidades && cantidades[key]) ? parseInt(cantidades[key]) : 1;
      //const montoUnitario = MONTOS_OVERRIDE[compromiso_pago.nombre] || MONTOS_OVERRIDE[key] || compromiso_pago.monto;
      const montoUnitario = compromiso_pago.monto;
      monto_total += montoUnitario * cantidad;
    }
    if ( user_email === undefined || user_email === null) 
      user_email = req.user.emails[0].value;
    console.log('email: ', user_email);
    console.log('compromiso_key: ', compromiso_key);
    console.log('nombre: ', nombre);
    console.log('rut: ', rut);
    console.log('telefono: ', telefono);
    console.log('nombres_hijos: ', nombres_hijos);
    //console.log('compromiso pago: ', compromiso_pago);
    console.log('monto_total: ', monto_total);

    // Flow limita el largo del campo 'optional' (error 2002 "optional parameter
    // is too long"). Con familias de varios hijos de nombre largo, concatenar
    // todos los nombres desborda ese limite. Aguas abajo (confirmacion de pago)
    // solo se usa nombres_hijos[0] como id del pago, por lo que basta con enviar
    // el primer hijo. Los nombres completos siguen disponibles en users.hijos y
    // en nombreHermanosMap, asi que no se pierde informacion del sistema.
    const primerHijo = Array.isArray(nombres_hijos)
      ? (nombres_hijos[0] || '')
      : ((nombres_hijos || '').split(',')[0] || '').trim();

    optional = {
      rut: rut || "9999999-9",
      nombre: nombre || "Unknown",
      telefono: telefono || "",
      nombres_hijos: primerHijo,
      otroDato: "sin datos adicionales"
    };

    /*const params = {
      commerceOrder: 1111,
      subject: compromiso_key,
      currency: 'CLP',
      amount: String(monto_total),
      email: user_email,
      urlConfirmation: BASEURL + '/api/payments/confirm',
      urlReturn: BASEURL + '/api/payments/return',
      optional: JSON.stringify(optional)
    };*/
    /*const params_post = await fetch('/api/generate_payment_order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject: compromiso_key,
        email: user_email,
        amount: monto,
        optional: optional
      })
    });
    const params = await params_post.json();*/
    // Generar subject legible
    const subjectMap = {
      'cuota_cpa': 'Cuota CGPA',
      'invitaciones_fiesta_chilena': null // se define dinámicamente según cantidad
    };
    const subjectParts = keys.map(key => {
      if (key === 'invitaciones_fiesta_chilena' || key === 'fiesta_chilena') {
        const cant = (cantidades && cantidades[key]) ? parseInt(cantidades[key]) : 1;
        return cant === 1 ? 'Invitación adicional' : `Invitaciones adicionales (${cant})`;
      }
      return subjectMap[key] || key;
    });
    const subjectLegible = subjectParts.join(', ');

    const params = await generatePaymentOrder(monto_total, subjectLegible, user_email, optional);

    const allParams = await flow.send("payment/create", params, "POST");
    //const {allParams} = response;
    commerceOrderUpdateResult = await db_support.paymentOrdersDB.findOneAndUpdate(
      { commerceOrder: allParams.commerceOrder },
      { $set: allParams, compromisos_de_pago: keys, cantidades },
      { returnDocument: 'after' }
    );
    console.log('Commerce Order Update Result: ', commerceOrderUpdateResult);
    console.log('Flow Response: ', allParams);
    //const {code} = allParams;
    if ( allParams.code === undefined && allParams.token !== undefined && allParams.url !== undefined && allParams.flowOrder !== undefined)
      return res.status(200).json(allParams);
    else
      return res.status(400).json({ error: 'Error al efectuar el pago: ' + allParams.message });
  } catch (error) {
    console.error("Error al enviar:", error);
    return res.status(400).json({ error: 'Error al efectuar el pago: ' + error });
  }

});

/*async function generarSiguienteCommerceOrder() {
  // Buscamos el último registro ordenado por commerceOrder de forma descendente[cite: 4]
  const lastOrder = await db_support.pagosDB.findOne({}, { sort: { commerceOrder: -1 } });
  
  let siguienteNumero = 1;
  
  if (lastOrder && lastOrder.commerceOrder) {
    // Asumiendo que commerceOrder es un número. 
    // Si es un string como "CPA-100", necesitarías usar regex para extraer el número.
    siguienteNumero = parseInt(lastOrder.commerceOrder) + 1;
  }
  
  return siguienteNumero;
}*/
async function getNextCorrelativeCommerceOrder() {
  const commerceOrder = await db_support.commerceOrderDB.findOneAndUpdate(
    { id: "pagos_flow" }, 
    { $inc: { secuencia: 1 } }, 
    { 
      upsert: true,     // Si no existe el documento, lo crea
      new: true,        // Retorna el documento actualizado
      returnDocument: 'after' 
    }
  );
  return commerceOrder.secuencia;
}

async function generatePaymentOrder(amount, subject, email, optional) {
  try {
    const commerceOrder = await getNextCorrelativeCommerceOrder();
    console.log(`[generatePaymentOrder] amount: ${amount}, subject: ${subject}, email: ${email}`);
    if (Array.isArray(subject)) {
      // Manejar el caso donde subject es un array de IDs
      subject = subject.join(','); // Convertir el array a una cadena separada por comas
    }
    const paymentOrder = {
      commerceOrder: commerceOrder,
      subject: subject,
      currency: 'CLP',
      amount: parseInt(amount),
      email: email,
      urlConfirmation: BASEURL + '/api/payments/confirm',
      urlReturn: BASEURL + '/api/payments/return',
      optional: JSON.stringify(optional)
    };
    const resp = await db_support.paymentOrdersDB.create(paymentOrder);
    if (!resp) {
      console.error(`[generatePaymentOrder] Error al guardar la orden de pago en la base de datos. No se puede generar la orden de pago.`);
      //return res.status(500).json({ error: 'Error al generar la orden de pago' });
      throw new Error({ message: 'Error al generar la orden de pago', status: 500 });
    }
    console.log(`[generatePaymentOrder] order: ${JSON.stringify(paymentOrder)}`);
    return paymentOrder;
  } catch (error) {
    console.error(`[generatePaymentOrder] Error al generar la orden de pago:`, error);
    throw new Error({
      error: 'Error interno del servidor',
      detalle: error.message,
    });
  }
}
app.post('/api/generate_payment_order', async (req, res) => {
  try {
    const { amount, subject, email, optional } = req.body;
    console.log(`[/api/generate_payment_order] amount: ${amount}, subject: ${subject}, email: ${email}`);
    const paymentOrder = await generatePaymentOrder(amount, subject, email, optional);
    res.json(paymentOrder);
  } catch (error) {
    console.error(`[/api/generate_payment_order] Error al generar la orden de pago:`, error);
    res.status(500).json({
      error: 'Error interno del servidor',
      detalle: error.message,
    });
  }
}
);

app.get('/api/payments/confirm', async (req, res) => {
  console.log('[/api/payments/confirm] GET - Esto es una prueba');
  res.status(200).send('Test Request');
});

async function confirmar_pago_flow(token = '') {
  const tag = '[confirmar_pago_flow]';

  const pagoEnProceso = await db_support.paymentOrdersDB.findOneAndUpdate(
    { token: token, estado_del_pago: 'esperando_confirmacion' },
    { $set: { estado_del_pago: 'confirmando' } },
    { returnDocument: 'after' }
  );
  if (!pagoEnProceso) {
    console.log(`${tag} token: ${token} por confirmar o confirmado.`);
    return await db_support.paymentOrdersDB.findOne({ token: token });
    //throw new Error('Pago no encontrado');
  }

  // 1. Consultar el estado real del pago en Flow
  console.log(`${tag} Consultando estado del pago en Flow...`);
  const result = await flow.send("payment/getStatus", { token }, "GET");

  let resultDbUpdate = pagoEnProceso; // Valor por defecto si no se actualiza

  // Verificar si Status es 200
  if (result.status === 200) { // Estado 2 es "Pagado" en Flow
    console.log(`${tag} Pago confirmado exitosamente. commerceOrder:`, result.commerceOrder);
    //console.log(`${tag} result:`, result);

    let nombres_hijos = [];
    let optional = {};

    // Verificando el tipo de dato de result.optional
    if (typeof result.optional === 'string') {
      // Recuperar hijos desde el campo optional
      optional = JSON.parse(result.optional);
    } else {
      optional = result.optional;
      // Serializar optional
      result.optional = JSON.stringify(result.optional);
    }

    if ( optional ) {
      if ( optional.nombres_hijos ) 
        nombres_hijos = optional.nombres_hijos.split(',');
    }

    // Guardar el resultado en la base de datos
    //console.log(`${tag} Resultado:`, result);
    //console.log(`${tag} Nombres hijos:`, nombres_hijos);
    
    resultDbUpdate = await db_support.paymentOrdersDB.findOneAndUpdate(
      { commerceOrder: result.commerceOrder },
      { $set: { ...result, estado_del_pago: 'pagado' } },
      { returnDocument: 'after' }
    );
    //console.log(`${tag} Resultado guardado en DB:`, resultDbUpdate);
    console.log(`${tag} payment updated a pagado:`);

    //console.log(`${tag} result.optional:`, result.optional);
    //const nombres_hijos = result.optional.nombres_hijos.split(',');
    //const optional = {...result.optional};
    //result.optional = JSON.stringify(optional);
    // 2. AQUÍ ACTUALIZAS TU BASE DE DATOS
    //const resultDbCreate = await db_support.paymentOrdersDB.create(result);
    const pago = {
      id: nombres_hijos[0],
      num_folio: parseInt(result.commerceOrder) || 0,
      tipo: '',
      subtipo: result.subject || '',
      cuota_cpa: result.subject === 'cuota_cpa' || result.subject === 'Cuota CPA' || result.subject === 'Cuota CGPA',
      monto: result.amount,
      cantidad_agendas: 0,
      entrega_agendas: 0,
      fecha: result.requestDate,
      comentarios: '',
      entradas_pagadas: 0,
      payment_method: resultDbUpdate.pasarela_de_pagos,
      commerce_order: result.commerceOrder,
      compromisos_de_pago: resultDbUpdate.compromisos_de_pago || [],
      cantidades: resultDbUpdate.cantidades || {},
      email_apoderado: result.payer
    }
    //console.log(`${tag} Pago a guardar en DB:`, pago);
    const resultPagoCreate = await db_support.pagosDB.create(pago);
    //console.log(`${tag} Pago guardado en DB:`, resultPagoCreate);
    console.log(`${tag} Pago guardado en DB:`);
  }
  return resultDbUpdate;
}

// Flow enviará un POST a esta ruta con el token del pago
app.post('/api/payments/confirm', express.urlencoded({ extended: true }), async (req, res) => {
  const tag = 'POST [/api/payments/confirm]';
  try {
    const { token } = req.body;
    console.log(`${tag} Recibida confirmación de Flow para el token:`, token);

    console.log(`${tag} Confirmando pago en Flow...`);
    await confirmar_pago_flow(token);

    // SIEMPRE responder con un 200 para que Flow sepa que recibiste la notificación
    console.log(`${tag} Confirmación de pago procesada correctamente.`);
    res.status(200).send('OK');
  } catch (error) {
    console.error(`${tag} Error en confirmación de pago:`, error);
    res.status(500).send('Error');
  }
});

// Flow redirige al usuario aquí mediante POST
app.post('/api/payments/return', express.urlencoded({ extended: true }), async (req, res) => {
  const tag = 'POST [/api/payments/return]';
  const url_panel_usuario = path.join(__dirname, '../views', 'pagos_cpa.html');
  try {
    const { token } = req.body;
    
    // Consultamos el estado para mostrar un mensaje personalizado
    // const result = await flow.send("payment/getStatus", { token }, "GET");
    console.log(`${tag} Recibida redirección de Flow para el token:`, token);
    const result = await confirmar_pago_flow(token);
    
    // Renderizamos una vista con el resultado
    // Puedes crear un 'resultado_pago.ejs' o redirigir al panel con un mensaje
    let mensaje = "";
    let exito = false;

    if (result.estado_del_pago === 'pagado') {
      mensaje = "¡Tu pago ha sido procesado con exito!";
      exito = true;
    } else if (result.estado_del_pago === 'esperando_confirmacion') {
      mensaje = "Tu pago aún está pendiente de confirmación.";
    } else {
      mensaje = "Tu pago no pudo ser procesado o fue cancelado.";
    }

    console.log(`${tag} Resultado del pago:`, result);
    console.log(`${tag} Mensaje para el usuario:`, mensaje);

    const optional = typeof result.optional === 'string' ? JSON.parse(result.optional) : result.optional;
    const payer = result.email || req.user?.emails?.[0]?.value || '';

    console.log(`${tag} Payer:`, payer);
    console.log(`${tag} Optional:`, optional);

    if (!req.session.user && payer) {
      // Asumiendo que guardas al usuario en req.session.user o req.session.passport
      req.session.user = { email: payer }; 
    }

    //const forwarding = `${url_panel_usuario}?user_email=${encodeURIComponent(result.payer)}&hijos=${encodeURIComponent(result.optional.nombres_hijos)}`;
    const webPath = "/pagos_cpa.html";
    const params = `?user_email=${encodeURIComponent(payer)}&hijos=${encodeURIComponent(optional.nombres_hijos)}`;
    console.log(`${tag} Redirigiendo al panel de usuario con mensaje...`, webPath + params);
    // Opción A: Redirigir de vuelta al panel con parámetros
    req.session.save((err) => {
      if (err) {
        console.error(`${tag} Error guardando la sesión:`, err);
      }
      console.log(`${tag} Redirigiendo al panel con sesión guardada...`);
      res.redirect(webPath + params);
    });
    //res.redirect(webPath + params);
    
  } catch (error) {
    console.error(`${tag} Error al verificar el estado del pago:`, error);
    res.redirect(`${url_panel_usuario}?status=error&msg=${encodeURIComponent('Error al verificar el estado del pago')}`);
  }
});

app.post('/api/send_email_entradas', async (req, res) => {
  const {email_destinatario} = req.body;
  send_fiesta_chilena_email(req.body);
  return res.status(200).json({ data: `enviando correa a ${email_destinatario}` });

  console.log(`body: ${JSON.stringify(req.body)}`)

  const asuntoCorreo = 'PATRONA: Registro exitoso';
  const mensajeCorreo = 'El registro se ha enviado correctamente.';

    if (!email_destinatario || !asuntoCorreo || !mensajeCorreo) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
      console.info ('Faltan campos requeridos..');
    }

    const entradas = req.body.vectores_entradas.manana + req.body.vectores_entradas.tarde 
    const attachments = await Promise.all(
      entradas.map(async (entrada) => {
        const buffer = await genEntradaCanvas(entrada);
        const nombreArchivo = `entrada_${entrada.familia.replace(/\s+/g, '_')}_${String(entrada.folio).padStart(4, '0')}.png`;
        return {
          filename: nombreArchivo,
          content: buffer,
          contentType: 'image/png'
        };
      })
    );

    console.log(`entradas: ${JSON.stringify(entradas)}`);

    const transporter = nodemailer.createTransport({
     service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: 'centrodepadres@colegiopatrona.cl',
        pass: 'Peroconrespeto',
        clientId: '110435636758-vvkr480b6l0lu7ninig8ddvrkbssuhk7.apps.googleusercontent.com',
        clientSecret: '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',
        refreshToken: '1//04wg4HDhyOi4YCgYIARAAGAQSNgF-L9IrEtcIbrnUQ_loGfqrIiEN8NNMACKBBvuNyCW1uKkegggwVsaQmsS9-2ikc2qMQldxpA'
      },
      tls: {
        rejectUnauthorized: false  // evita problemas con certificados autofirmados
      }
    });

  const mailOptions = {
    from: 'centrodepadres@colegiopatrona.cl',
    to: 'leo.herrera.mena.fotos.2020@gmail.com',
    subject: asuntoCorreo,
    text: mensajeCorreo,
    attachments
  };

  transporter.sendMail(mailOptions, (error, info) => {
  if (error) {
    console.error("Error al enviar:", error);
    return res.status(400).json({ error: 'Error al enviar correo: ' + error });
  } else {
    console.log("Correo enviado:", info.response);
    return res.status(200).json({ data: `enviando correa a ${email_destinatario}` });
  }
});
});


/// Endpoint reemplazado por /api/entrada/imagen
/*app.post('/api/generar_entrada_canvas', async (req, res) => {
    try {
      console.log(JSON.stringify(req.body));
      const { familia, nombre_completo, colores, correlativo, total, num_listado, curso, jornada, tipo } = req.body;

      // Guardar ticket en BD
      const bloqueText = Array.isArray(colores) ? colores.join('/') : colores;
      await db_support.ticketsDB.create({
        correlativo: parseInt(correlativo),
        familia,
        nombre_completo,
        tipo,
        jornada,
        curso,
        bloque: bloqueText,
        num_listado: parseInt(num_listado) || 0,
        total: parseInt(total) || 0,
        fecha_generacion: new Date(),
        usado: false
      });
      console.log(`[/api/generar_entrada_canvas] Ticket ${correlativo} guardado en BD`);

      const buffer = await genEntradaCanvas(req.body);
      res.set('Content-Type', 'image/png');
      res.send(buffer);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error generando entrada' });
    }
  });*/


app.post('/api/enviarCodigo', express.json(), async (req, res) => {

  function mensaje_codigo_validacion(codigo) {
    return `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="left" style="font-family:Arial,sans-serif;font-size:16px;color:#333;padding:0;"><p style="margin:0 0 12px 0;">Estimado/a apoderado/a,</p><p style="margin:0 0 12px 0;">Gracias por utilizar el <strong>Sistema de Registro</strong> del Centro de Padres del Colegio Patrona.</p><p style="margin:0 0 16px 0;">Para validar su correo electr&oacute;nico, por favor ingrese el siguiente c&oacute;digo en el formulario:</p><table border="0" cellpadding="0" cellspacing="0" align="center" style="border-collapse:collapse;margin:0 auto 16px auto;"><tr><td style="border:3px solid #1a3a6b;padding:18px 48px;background-color:#1a3a6b;"><span style="font-size:36px;font-weight:bold;color:#ffffff;letter-spacing:8px;font-family:monospace;">${codigo}</span></td></tr></table><p style="margin:0 0 12px 0;">Este c&oacute;digo es v&aacute;lido por unos minutos. Si no solicit&oacute; esta validaci&oacute;n, puede ignorar este mensaje.</p><p style="margin:16px 0 0 0;"><em>Centro de Padres - Colegio Patrona de Lourdes</em></p></td></tr></table>`;
  }

  const { email_destinatario, codigo } = req.body;
  console.log(`Código enviado al correo: ${codigo}`);
  const asuntoCorreo = `Centro General de Padres y Apoderados: Validaci\u00f3n de Correo #${codigo}`;
  const mensajeCorreo = mensaje_codigo_validacion(codigo);
  body = {email_destinatario, asuntoCorreo, mensajeCorreo};
  result = await send_email_from_cpa_account(body);
  if (result.status === 'ok') {
    res.json({ status: 'ok' });
  } else {
    console.log(`/api/enviarCodigo: error sending email to ${email_destinatario}. Error: ${result.message}`);
    res.status(500).json({ error: result.message });
  }
});


// ─── Perfiles / Roles ────────────────────────────────────────────────────────

// Obtener perfil del usuario logueado
app.get('/api/mi-perfil', async (req, res) => {
  try {
    let email = null;
    // forzar_email permite consultar el perfil de un correo especifico aunque
    // haya una sesion activa (modo "Ver Acceso": un admin visualiza el panel de
    // un apoderado sin usar su propia sesion).
    if (req.query.forzar_email) {
      email = req.query.forzar_email;
    } else if (req.isAuthenticated && req.isAuthenticated()) {
      email = req.user.emails?.[0]?.value || req.user.email;
    } else {
      email = req.query.email;
    }
    if (!email) return res.status(401).json({ error: 'No autenticado' });

    // Bypass para correo de prueba (validador)
    const correosPrueba = { 'val@correo.cl': 'validador' };
    if (correosPrueba[email.toLowerCase()]) {
      return res.json({ email, rol: correosPrueba[email.toLowerCase()], roles: ['validador'], nombre_completo: 'Validador Test', rut: '' });
    }

    const perfiles = await db_support.perfilesDB.find({ email: email.toLowerCase() });
    if (!perfiles || perfiles.length === 0) {
      // Usuario sin perfil asignado = apoderado por defecto
      return res.json({ email, rol: 'apoderado', roles: ['apoderado'], nombre_completo: '', rut: '' });
    }

    // Determinar el rol principal por jerarquía
    const jerarquia = ['administrador', 'supervisor', 'presidente', 'validador', 'tester', 'apoderado'];
    const roles = perfiles.filter(p => p.activo !== false).map(p => p.rol);
    const rolPrincipal = jerarquia.find(r => roles.includes(r)) || 'apoderado';
    const perfilPrincipal = perfiles.find(p => p.rol === rolPrincipal) || perfiles[0];

    // Si tiene perfil de presidente, incluir curso_asignado
    const perfilPresidente = perfiles.find(p => p.rol === 'presidente' && p.activo !== false);
    const cursoAsignado = perfilPresidente ? (perfilPresidente.curso_asignado || '') : '';

    res.json({ 
      ...perfilPrincipal.toObject ? perfilPrincipal.toObject() : perfilPrincipal,
      rol: rolPrincipal,
      roles: roles,
      curso_asignado: cursoAsignado
    });
  } catch (error) {
    console.error('[/api/mi-perfil] Error:', error);
    res.status(500).json({ error: 'Error al obtener perfil' });
  }
});

// Listar todos los perfiles (solo admin)
app.get('/api/perfiles', async (req, res) => {
  try {
    const perfiles = await db_support.perfilesDB.find({});
    res.json(perfiles);
  } catch (error) {
    console.error('[/api/perfiles] Error:', error);
    res.status(500).json({ error: 'Error al listar perfiles' });
  }
});

// Crear perfil
app.post('/api/perfiles', express.json(), async (req, res) => {
  try {
    const { email, rut, nombre_completo, rol, pagina_inicio } = req.body;
    if (!email || !rut || !nombre_completo || !rol) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }
    const rolesValidos = ['administrador', 'apoderado', 'validador', 'supervisor', 'presidente', 'tester'];
    if (!rolesValidos.includes(rol)) {
      return res.status(400).json({ error: `Rol inválido. Opciones: ${rolesValidos.join(', ')}` });
    }
    // Verificar si ya existe un perfil con ese correo Y ese mismo rol
    const existente = await db_support.perfilesDB.findOne({ email: email.toLowerCase(), rol });
    if (existente) {
      return res.status(409).json({ error: 'Ya existe un perfil con ese correo y rol' });
    }
    const nuevo = await db_support.perfilesDB.create({
      email: email.toLowerCase(),
      rut,
      nombre_completo,
      rol,
      pagina_inicio: pagina_inicio || '',
      activo: true,
      fecha_creacion: new Date()
    });
    res.status(201).json(nuevo);
  } catch (error) {
    console.error('[POST /api/perfiles] Error:', error);
    res.status(500).json({ error: 'Error al crear perfil' });
  }
});

// Actualizar perfil
app.put('/api/perfiles/:email', express.json(), async (req, res) => {
  try {
    const emailParam = decodeURIComponent(req.params.email).toLowerCase().trim();
    const { rut, nombre_completo, rol, activo, pagina_inicio, curso_asignado } = req.body;
    const updateData = {};
    if (rut !== undefined) updateData.rut = rut;
    if (nombre_completo !== undefined) updateData.nombre_completo = nombre_completo;
    if (rol !== undefined) updateData.rol = rol;
    if (activo !== undefined) updateData.activo = activo;
    if (pagina_inicio !== undefined) updateData.pagina_inicio = pagina_inicio;
    if (curso_asignado !== undefined) updateData.curso_asignado = curso_asignado;

    // Buscar con regex case-insensitive para mayor robustez
    const emailRegex = new RegExp('^' + emailParam.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
    const queryFilter = { email: { $regex: emailRegex } };
    
    // Si se está actualizando curso_asignado, buscar específicamente el perfil de presidente
    if (curso_asignado !== undefined) {
      queryFilter.rol = 'presidente';
    }
    // Para edición general, no filtrar por rol (permite cambiar el rol del perfil)

    console.log('[PUT /api/perfiles] Buscando con filtro:', JSON.stringify({email: emailParam, ...queryFilter}));

    const result = await db_support.perfilesDB.findOneAndUpdate(
      queryFilter,
      { $set: updateData },
      { new: true }
    );
    if (!result) {
      console.log('[PUT /api/perfiles] Perfil no encontrado');
      return res.status(404).json({ error: 'Perfil no encontrado' });
    }
    console.log('[PUT /api/perfiles] Perfil actualizado:', result.email, result.rol);
    res.json(result);
  } catch (error) {
    console.error('[PUT /api/perfiles] Error:', error);
    res.status(500).json({ error: 'Error al actualizar perfil' });
  }
});

// Eliminar perfil
app.delete('/api/perfiles/:email', async (req, res) => {
  const tag = '[DELETE /api/perfiles]';
  try {
    const emailParam = decodeURIComponent(req.params.email).toLowerCase().trim();
    const { rol } = req.query;
    
    console.log(`${tag} Solicitud recibida - email: ${emailParam}, rol: ${rol}`);

    // Buscar con regex case-insensitive para mayor robustez
    const emailRegex = new RegExp('^' + emailParam.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
    const queryFilter = { email: { $regex: emailRegex } };
    if (rol) queryFilter.rol = rol.toLowerCase().trim();

    const perfil = await db_support.perfilesDB.findOne(queryFilter);
    if (!perfil) {
      console.log(`${tag} Perfil NO encontrado con filtro:`, JSON.stringify(queryFilter));
      // Intentar buscar sin rol para debug
      const todosDelEmail = await db_support.perfilesDB.find({ email: { $regex: emailRegex } });
      console.log(`${tag} Perfiles con ese email:`, todosDelEmail.map(p => `${p.email}/${p.rol}/${p.activo}`));
      return res.status(404).json({ error: 'Perfil no encontrado' });
    }
    
    // Eliminar TODOS los perfiles que coincidan (en caso de duplicados)
    const deleteResult = await db_support.perfilesDB.deleteMany(queryFilter);
    console.log(`${tag} Perfiles ELIMINADOS: ${deleteResult.deletedCount} - email: ${perfil.email} (${perfil.rol})`);
    res.json({ status: 'ok', mensaje: `${deleteResult.deletedCount} perfil(es) eliminado(s)` });
  } catch (error) {
    console.error(`${tag} Error:`, error);
    res.status(500).json({ error: 'Error al eliminar perfil' });
  }
});

// ─── Cursos/Bloque ───────────────────────────────────────────────────────────

// Listar todos los cursos/bloque
app.get('/api/cursos-bloque', async (req, res) => {
  try {
    const cursos = await db_support.cursoBloqueMap.find({});
    res.json(cursos);
  } catch (error) {
    console.error('[GET /api/cursos-bloque] Error:', error);
    res.status(500).json({ error: 'Error al listar cursos/bloque' });
  }
});

// Crear curso/bloque
app.post('/api/cursos-bloque', express.json(), async (req, res) => {
  try {
    const { id, color, jornada, bloque, descripcion, pases_apoderados, pases_invitados } = req.body;
    if (!id || !color || !jornada || !bloque) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }
    const existente = await db_support.cursoBloqueMap.findOne({ id });
    if (existente) {
      return res.status(409).json({ error: 'Ya existe un curso con ese ID' });
    }
    const nuevo = await db_support.cursoBloqueMap.create({ 
      id, color, jornada, bloque, 
      descripcion: descripcion || '',
      pases_apoderados: pases_apoderados !== undefined ? pases_apoderados : 2,
      pases_invitados: pases_invitados !== undefined ? pases_invitados : 2
    });
    res.status(201).json(nuevo);
  } catch (error) {
    console.error('[POST /api/cursos-bloque] Error:', error);
    res.status(500).json({ error: 'Error al crear curso/bloque' });
  }
});

// Actualizar curso/bloque
app.put('/api/cursos-bloque/:id', express.json(), async (req, res) => {
  try {
    const originalId = decodeURIComponent(req.params.id);
    const { id, color, jornada, bloque, descripcion, pases_apoderados, pases_invitados } = req.body;
    const updateData = {};
    if (id !== undefined) updateData.id = id;
    if (color !== undefined) updateData.color = color;
    if (jornada !== undefined) updateData.jornada = jornada;
    if (bloque !== undefined) updateData.bloque = bloque;
    if (descripcion !== undefined) updateData.descripcion = descripcion;
    if (pases_apoderados !== undefined) updateData.pases_apoderados = pases_apoderados;
    if (pases_invitados !== undefined) updateData.pases_invitados = pases_invitados;

    const result = await db_support.cursoBloqueMap.findOneAndUpdate(
      { id: originalId },
      { $set: updateData },
      { new: true }
    );
    if (!result) return res.status(404).json({ error: 'Curso/bloque no encontrado' });
    res.json(result);
  } catch (error) {
    console.error('[PUT /api/cursos-bloque] Error:', error);
    res.status(500).json({ error: 'Error al actualizar curso/bloque' });
  }
});

// Eliminar curso/bloque
app.delete('/api/cursos-bloque/:id', async (req, res) => {
  try {
    const id = decodeURIComponent(req.params.id);
    const result = await db_support.cursoBloqueMap.findOneAndDelete({ id });
    if (!result) return res.status(404).json({ error: 'Curso/bloque no encontrado' });
    res.json({ status: 'ok', mensaje: 'Curso/bloque eliminado' });
  } catch (error) {
    console.error('[DELETE /api/cursos-bloque] Error:', error);
    res.status(500).json({ error: 'Error al eliminar curso/bloque' });
  }
});

// ─── QR Entrada ──────────────────────────────────────────────────────────────

// ─── Buscar Apoderados (Admin) ───────────────────────────────────────────────

// Actualizar estado de cuota CPA para un apoderado
app.post('/api/actualizar_cuota_cpa', express.json(), async (req, res) => {
  try {
    const { email, cuota_cpa } = req.body;
    if (!email) return res.status(400).json({ error: 'Email requerido' });

    // Buscar usuario por email
    const user = await db_support.usersDB.findOne({ email });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

    // Buscar pagos de sus hijos y actualizar/crear el registro de cuota_cpa
    const hijos = user.hijos || [];
    console.log(`[/api/actualizar_cuota_cpa] Hijos encontrados: ${hijos.length}`, hijos.map(h => h.nombre));
    if (hijos.length > 0) {
      if (cuota_cpa) {
        // Crear/actualizar pago de cuota CPA para TODOS los hijos
        for (const hijo of hijos) {
          const nombreHijo = hijo.nombre;
          if (!nombreHijo) continue;
          const pagoExistente = await db_support.pagosDB.findOne({ id: nombreHijo, tipo: 'cuota_cpa' });
          if (!pagoExistente) {
            await db_support.pagosDB.create({
              id: nombreHijo,
              tipo: 'cuota_cpa',
              cuota_cpa: true,
              monto: 20000,
              fecha: new Date().toLocaleDateString('es-CL'),
              payment_method: 'manual',
              commerce_order: 'manual'
            });
            console.log(`[/api/actualizar_cuota_cpa] Pago CREADO para: "${nombreHijo}"`);
          } else {
            await db_support.pagosDB.updateOne({ _id: pagoExistente._id }, { $set: { cuota_cpa: true } });
            console.log(`[/api/actualizar_cuota_cpa] Pago ACTUALIZADO para: "${nombreHijo}"`);
          }
        }
      } else {
        // Eliminar o marcar como no pagado para TODOS los hijos
        for (const hijo of hijos) {
          if (!hijo.nombre) continue;
          await db_support.pagosDB.deleteMany({ id: hijo.nombre, tipo: 'cuota_cpa' });
          await db_support.pagosDB.updateMany({ id: hijo.nombre, cuota_cpa: true }, { $set: { cuota_cpa: false } });
        }
      }
    }

    console.log(`[/api/actualizar_cuota_cpa] ${email} -> cuota_cpa: ${cuota_cpa}`);
    res.json({ status: 'ok' });
  } catch (error) {
    console.error('[/api/actualizar_cuota_cpa] Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Actualizar estado CPA por nombre de alumno (sin apoderado registrado)
app.post('/api/actualizar_cuota_cpa_alumno', express.json(), async (req, res) => {
  try {
    const { nombre_alumno, cuota_cpa } = req.body;
    if (!nombre_alumno) return res.status(400).json({ error: 'Nombre del alumno requerido' });

    if (cuota_cpa) {
      const pagoExistente = await db_support.pagosDB.findOne({ id: nombre_alumno, tipo: 'cuota_cpa' });
      if (!pagoExistente) {
        await db_support.pagosDB.create({
          id: nombre_alumno,
          tipo: 'cuota_cpa',
          cuota_cpa: true,
          monto: 20000,
          fecha: new Date().toLocaleDateString('es-CL'),
          payment_method: 'manual',
          commerce_order: 'manual'
        });
      } else {
        await db_support.pagosDB.updateOne({ _id: pagoExistente._id }, { $set: { cuota_cpa: true } });
      }
    } else {
      await db_support.pagosDB.deleteMany({ id: nombre_alumno, tipo: 'cuota_cpa' });
      await db_support.pagosDB.updateMany({ id: nombre_alumno, cuota_cpa: true }, { $set: { cuota_cpa: false } });
    }

    console.log(`[/api/actualizar_cuota_cpa_alumno] ${nombre_alumno} -> cuota_cpa: ${cuota_cpa}`);
    res.json({ status: 'ok' });
  } catch (error) {
    console.error('[/api/actualizar_cuota_cpa_alumno] Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Consultar estado de envío de entradas por correo de un apoderado
app.get('/api/estado_envio_entradas', async (req, res) => {
  const tag = '[GET /api/estado_envio_entradas]';
  try {
    const { user_email } = req.query;
    if (!user_email) return res.status(400).json({ error: 'Falta user_email' });

    const emailRegex = new RegExp('^' + user_email.toLowerCase().trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
    const user = await db_support.usersDB.findOne({ email: { $regex: emailRegex } });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

    res.json({
      entradas_enviadas: user.entradas_enviadas === true,
      fecha_envio_entradas: user.fecha_envio_entradas || null
    });
  } catch (error) {
    console.error(`${tag} Error:`, error);
    res.status(500).json({ error: 'Error al consultar estado de envío' });
  }
});

// Reenviar entradas por correo a un apoderado (usado desde el mantenedor de Apoderados)
app.post('/api/reenviar_entradas', express.json(), async (req, res) => {
  const tag = '[POST /api/reenviar_entradas]';
  try {
    const { user_email } = req.body;
    if (!user_email) return res.status(400).json({ error: 'Falta user_email' });

    const id_organizacion = 'cpa_patrona';
    const id_evento = 'fiesta_chilena_2026';
    const apiKey = config_env.API_KEY || '123456';
    const baseUrl = (PORT == LOCAL_PORT) ? `http://localhost:${LOCAL_PORT}` : (BASEURL || config_env.URL_SERVER);

    // 1. Buscar el usuario y su primer hijo para determinar la familia
    const emailRegex = new RegExp('^' + user_email.toLowerCase().trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
    const user = await db_support.usersDB.findOne({ email: { $regex: emailRegex } });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    if (!user.hijos || user.hijos.length === 0) return res.status(400).json({ error: 'El usuario no tiene hijos registrados' });

    const nombreHijo = user.hijos[0].nombre;
    const familiaInfo = await db_support.hermanosMapDB.findOne({ id: nombreHijo });
    if (!familiaInfo || !familiaInfo.nombre_familia) return res.status(404).json({ error: 'No se encontró la familia del usuario' });
    const familia = familiaInfo.nombre_familia;

    // 2. Obtener las entradas de la familia
    const tickets = await db_support.TicketEventoDB.find({ id_organizacion, id_evento, familia }).sort({ folio: 1 }).lean();
    const ticketsActivos = (tickets || []).filter(t => t.estado === 'activa');
    if (ticketsActivos.length === 0) return res.status(400).json({ error: 'No hay entradas activas para enviar' });

    // 3. Obtener el asunto/mensaje/tipo de correo configurado para el evento
    let asuntoCorreo = 'Tus entradas para la actividad';
    let mensajeCorreo = 'Adjuntamos tus entradas.';
    let tipo_attachment = 'pdf';
    try {
      const respCorreo = await fetch(`${baseUrl}/api/correo_tipo?id_organizacion=${encodeURIComponent(id_organizacion)}&id_evento=${encodeURIComponent(id_evento)}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey }
      });
      if (respCorreo.ok) {
        const cfg = await respCorreo.json();
        asuntoCorreo = cfg.asuntoCorreo || asuntoCorreo;
        mensajeCorreo = cfg.mensajeCorreo || mensajeCorreo;
        tipo_attachment = cfg.tipo_attachment || tipo_attachment;
      }
    } catch (e) { /* usar valores por defecto */ }

    // 4. Enviar el correo con las entradas
    const respEnvio = await fetch(`${baseUrl}/api/entradas/send_email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey },
      body: JSON.stringify({ email_destinatario: user_email, asuntoCorreo, mensajeCorreo, tickets: ticketsActivos, save_file: false, tipo_attachment })
    });
    const dataEnvio = await respEnvio.json();

    if (!respEnvio.ok) {
      console.error(`${tag} Error del envío:`, dataEnvio);
      return res.status(500).json({ error: dataEnvio.message || dataEnvio.error || 'Error al enviar el correo' });
    }

    // 5. Marcar como enviadas en el registro del usuario
    await db_support.usersDB.updateOne(
      { _id: user._id },
      { $set: { entradas_enviadas: true, fecha_envio_entradas: new Date() } }
    );

    console.log(`${tag} Entradas reenviadas a ${user_email} (familia: ${familia}, ${ticketsActivos.length} entradas)`);
    res.json({ status: 'ok', enviadas: ticketsActivos.length });
  } catch (error) {
    console.error(`${tag} Error:`, error);
    res.status(500).json({ error: 'Error al reenviar las entradas' });
  }
});

// Eliminar apoderado (borrar datos de padres e hijos)
app.post('/api/eliminar_apoderado', express.json(), async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Falta email' });

    const user = await db_support.usersDB.findOne({ email });
    if (!user) return res.status(404).json({ error: 'Apoderado no encontrado' });

    // Limpiar datos del usuario (no eliminar el registro, solo vaciar padres e hijos)
    await db_support.usersDB.findOneAndUpdate(
      { email },
      { $set: { padres: [], hijos: [], invitados: [] } }
    );

    res.json({ status: 'ok', mensaje: 'Datos del apoderado eliminados' });
  } catch (error) {
    console.error('[/api/eliminar_apoderado] Error:', error);
    res.status(500).json({ error: 'Error al eliminar apoderado' });
  }
});

app.get('/api/buscar_apoderados', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Ingrese al menos 2 caracteres para buscar' });
    }

    const normalizar = (str) => (str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const busqueda = normalizar(q.trim());
    const todos = await db_support.usersDB.find({});

    const resultados = todos.filter(user => {
      const campos = [
        normalizar(user.email),
        normalizar(user.displayName),
      ];
      // Agregar datos de padres
      if (user.padres && Array.isArray(user.padres)) {
        user.padres.forEach(p => {
          campos.push(normalizar(p.nombre));
          campos.push(normalizar(p.apellido));
          campos.push(normalizar(p.rut));
          campos.push(normalizar(p.correo));
        });
      }
      // Agregar datos de hijos
      if (user.hijos && Array.isArray(user.hijos)) {
        user.hijos.forEach(h => {
          campos.push(normalizar(h.nombre));
          campos.push(normalizar(h.rut));
        });
      }
      return campos.join(' ').includes(busqueda);
    });

    // Retornar solo los que tienen padres registrados
    const apoderados = resultados.filter(u => u.padres && u.padres.length > 0);

    // Deduplicar por email: la colección users puede tener documentos
    // duplicados con el mismo correo (no hay índice único por email). Para la
    // vista de Apoderados se muestra solo el registro más reciente por correo.
    // "Más reciente" se determina por fechaRegistro y, en su defecto/empate,
    // por el timestamp embebido en el _id (ObjectId).
    const tiempoDoc = (u) => {
      const fReg = u.fechaRegistro ? new Date(u.fechaRegistro).getTime() : 0;
      let fId = 0;
      try {
        if (u._id && typeof u._id.getTimestamp === 'function') {
          fId = u._id.getTimestamp().getTime();
        }
      } catch (e) { /* ignorar _id sin timestamp */ }
      return Math.max(fReg, fId);
    };

    // La familia se identifica por los RUT de los hijos (únicos por estudiante),
    // no por el email de la cuenta: una misma familia puede registrarse con dos
    // cuentas de Google distintas (p. ej. padre y madre), generando documentos
    // con emails diferentes pero los mismos hijos. Se agrupa por el conjunto de
    // RUT de hijos y se conserva el documento más reciente. Si un documento no
    // tiene hijos con RUT, se usa el email como respaldo y, en su defecto, no
    // se agrupa (se conserva).
    const claveFamilia = (u) => {
      const ruts = (u.hijos || [])
        .map(h => (h.rut || '').replace(/[.\s]/g, '').toLowerCase().trim())
        .filter(Boolean)
        .sort();
      if (ruts.length > 0) return 'hijos:' + ruts.join('|');
      const email = (u.email || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
      if (email) return 'email:' + email;
      return '__unico__' + u._id;
    };

    const porFamilia = new Map();
    for (const u of apoderados) {
      const key = claveFamilia(u);
      const existente = porFamilia.get(key);
      if (!existente || tiempoDoc(u) >= tiempoDoc(existente)) {
        porFamilia.set(key, u);
      }
    }

    res.json(Array.from(porFamilia.values()));
  } catch (error) {
    console.error('[/api/buscar_apoderados] Error:', error);
    res.status(500).json({ error: 'Error al buscar apoderados' });
  }
});

// ─── Buscar Entradas (Supervisor) ────────────────────────────────────────────
// Endpoint reemplazado por /api/entrada/buscar
/*app.get('/api/buscar_entradas', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Ingrese al menos 2 caracteres para buscar' });
    }

    // Normalizar: quitar tildes y pasar a minúsculas
    const normalizar = (str) => (str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const busqueda = normalizar(q.trim());
    const todos = await db_support.ticketsDB.find({});

    // Filtrar por correlativo, familia, nombre_completo o curso (búsqueda flexible, sin tildes)
    const resultados = todos.filter(ticket => {
      const campos = [
        String(ticket.correlativo || ''),
        normalizar(ticket.familia),
        normalizar(ticket.nombre_completo),
        normalizar(ticket.curso),
        normalizar(ticket.bloque)
      ].join(' ');
      return campos.includes(busqueda);
    });

    res.json(resultados);
  } catch (error) {
    console.error('[/api/buscar_entradas] Error:', error);
    res.status(500).json({ error: 'Error al buscar entradas' });
  }
});*/

// ─── Consultar y Validar Entradas ────────────────────────────────────────────

// Consultar estado de un ticket (si existe y si fue usado)
// endpoint renombrado como /api/entrada/consultar
/*app.get('/api/consultar_entrada', async (req, res) => {
  try {
    const { correlativo, familia } = req.query;
    if (!correlativo) return res.status(400).json({ error: 'Falta correlativo' });

    const ticket = await db_support.ticketsDB.findOne({ correlativo: parseInt(correlativo) });

    if (!ticket) {
      return res.json({ existe: false, mensaje: 'Ticket no registrado en el sistema' });
    }

    return res.json({
      existe: true,
      usado: ticket.usado || false,
      fecha_uso: ticket.fecha_uso || null,
      validado_por: ticket.validado_por || null,
      familia: ticket.familia,
      nombre_completo: ticket.nombre_completo,
      tipo: ticket.tipo,
      jornada: ticket.jornada,
      curso: ticket.curso,
      bloque: ticket.bloque,
      num_listado: ticket.num_listado,
      total: ticket.total,
      correlativo: ticket.correlativo
    });
  } catch (error) {
    console.error('[/api/consultar_entrada] Error:', error);
    res.status(500).json({ error: 'Error al consultar entrada' });
  }
});*/

// Marcar ticket como usado (validado)
// Endpoint reemplazdo por /api/entrada/validar
/*app.post('/api/validar_entrada', express.json(), async (req, res) => {
  try {
    const { correlativo, validado_por } = req.body;
    if (!correlativo) return res.status(400).json({ error: 'Falta correlativo' });

    const ticket = await db_support.ticketsDB.findOne({ correlativo: parseInt(correlativo) });

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket no encontrado en el sistema' });
    }

    if (ticket.usado) {
      return res.status(409).json({
        error: 'Este ticket ya fue utilizado',
        fecha_uso: ticket.fecha_uso,
        validado_por: ticket.validado_por
      });
    }

    // Marcar como usado
    await db_support.ticketsDB.findOneAndUpdate(
      { correlativo: parseInt(correlativo) },
      { $set: { usado: true, fecha_uso: new Date(), validado_por: validado_por || 'desconocido' } }
    );

    console.log(`[/api/validar_entrada] Ticket ${correlativo} marcado como usado por ${validado_por}`);
    res.json({ status: 'ok', mensaje: 'Ticket validado correctamente' });
  } catch (error) {
    console.error('[/api/validar_entrada] Error:', error);
    res.status(500).json({ error: 'Error al validar entrada' });
  }
});*/

// Endpoint JSON para obtener datos completos de una entrada (usado por validar_qr.html)
// Endpoint reemplazado por /api/entrada/qr_data
/*app.get('/api/entrada_qr_data', async (req, res) => {
  try {
    const { familia, jornada, tipo, correlativo } = req.query;

    const jornadaMap = { 'manana': 'Mañana', 'tarde': 'Tarde' };
    const jornadaDisplay = jornadaMap[jornada] || jornada;

    // Buscar info en deliveryDB
    let info = null;
    if (correlativo) {
      info = await db_support.deliveryDB.findOne({ serial: parseInt(correlativo) });
    }

    res.json({
      familia: familia || '—',
      nombre_completo: info?.nombre_completo || familia || '—',
      tipo: tipo || '—',
      jornada: jornadaDisplay,
      curso: info?.curso || '—',
      bloque: info?.bloques ? (Array.isArray(info.bloques) ? info.bloques.join('/') : info.bloques) : '—',
      num_listado: info?.num_listado || '—',
      total: info?.total || '—',
      correlativo: correlativo || '—'
    });
  } catch (error) {
    console.error('[/api/entrada_qr_data] Error:', error);
    res.status(500).json({ error: 'Error al obtener datos de entrada' });
  }
});*/

// Endpoint reemplazado por /api/entrada/qr
/*app.get('/api/entrada_qr', async (req, res) => {
  try {
    const { familia, jornada, tipo, correlativo } = req.query;

    const jornadaMap = { 'manana': 'Mañana', 'tarde': 'Tarde' };
    const jornadaDisplay = jornadaMap[jornada] || jornada;

    // Buscar info adicional en la BD si existe
    let info = null;
    if (correlativo) {
      info = await db_support.deliveryDB.findOne({ serial: parseInt(correlativo) });
    }

    const nombre = info?.nombre_completo || familia || '—';
    const curso = info?.curso || '—';
    const bloque = info?.bloques || '—';
    const numListado = info?.num_listado || '—';
    const serial = String(correlativo).padStart(4, '0');

    // Responder con HTML presentable
    res.send(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Entrada - Fiesta a la Chilena</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: 'Segoe UI', Tahoma, sans-serif;
            background: #f1f4f9;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
          }
          .ticket-card {
            background: white;
            border-radius: 14px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.12);
            max-width: 420px;
            width: 100%;
            overflow: hidden;
          }
          .ticket-header {
            background: linear-gradient(135deg, #e53935, #d32f2f);
            padding: 24px 20px;
            text-align: center;
            color: white;
          }
          .ticket-header h1 {
            font-size: 1.4rem;
            margin-bottom: 4px;
          }
          .ticket-header p {
            font-size: 0.85rem;
            opacity: 0.9;
          }
          .ticket-body {
            padding: 24px 20px;
          }
          .ticket-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #f0f0f0;
          }
          .ticket-row:last-child { border-bottom: none; }
          .ticket-label {
            font-size: 0.8rem;
            font-weight: 700;
            color: #888;
            text-transform: uppercase;
          }
          .ticket-value {
            font-size: 0.95rem;
            font-weight: 600;
            color: #333;
            text-align: right;
          }
          .ticket-serial {
            text-align: center;
            margin-top: 16px;
            padding: 12px;
            background: #f8f9fa;
            border-radius: 8px;
          }
          .ticket-serial span {
            font-size: 1.8rem;
            font-weight: 800;
            color: #e53935;
            letter-spacing: 3px;
          }
          .ticket-serial small {
            display: block;
            font-size: 0.75rem;
            color: #999;
            margin-top: 2px;
          }
          .badge {
            display: inline-block;
            background: #e8f5e9;
            color: #2e7d32;
            font-size: 0.8rem;
            font-weight: 700;
            padding: 3px 10px;
            border-radius: 20px;
          }
        </style>
      </head>
      <body>
        <div class="ticket-card">
          <div class="ticket-header">
            <h1>🎉 Fiesta a la Chilena 2025</h1>
            <p>Colegio Patrona de Lourdes</p>
          </div>
          <div class="ticket-body">
            <div class="ticket-row">
              <span class="ticket-label">Tipo</span>
              <span class="ticket-value"><span class="badge">${tipo || '—'}</span></span>
            </div>
            <div class="ticket-row">
              <span class="ticket-label">Nombre</span>
              <span class="ticket-value">${nombre}</span>
            </div>
            <div class="ticket-row">
              <span class="ticket-label">Familia</span>
              <span class="ticket-value">${familia || '—'}</span>
            </div>
            <div class="ticket-row">
              <span class="ticket-label">Jornada</span>
              <span class="ticket-value">${jornadaDisplay}</span>
            </div>
            <div class="ticket-row">
              <span class="ticket-label">Curso</span>
              <span class="ticket-value">${curso}</span>
            </div>
            <div class="ticket-row">
              <span class="ticket-label">N° Listado</span>
              <span class="ticket-value">${numListado}</span>
            </div>
            <div class="ticket-serial">
              <small>N° ENTRADA</small>
              <span>${serial}</span>
            </div>
          </div>
        </div>
      </body>
      </html>
    `);
  } catch (error) {
    console.error('[/api/entrada_qr] Error:', error);
    res.status(500).send('Error al cargar entrada');
  }
});*/

// ─── Mercado Pago ────────────────────────────────────────────────────────────

// Crear preferencia de pago en MP
app.post('/api/mp/create', async (req, res) => {
  try {
    let { compromiso_key, cantidades = {}, user_email, nombre, rut, telefono, nombres_hijos } = req.body;

    // Calcular monto total igual que Flow
    let monto_total = 0;
    const MONTOS_OVERRIDE_MP = {
      'invitaciones_fiesta_chilena': 5000,
      'fiesta_chilena': 5000
    };
    const keys = Array.isArray(compromiso_key) ? compromiso_key : [compromiso_key];
    const subjects = [];
    for (const key of keys) {
      const compromiso_pago = await db_support.compromisosPagoDB.findOne({ id: key });
      if (!compromiso_pago) {
        return res.status(400).json({ error: `Compromiso '${key}' no encontrado` });
      }
      const cantidad = (cantidades && cantidades[key]) ? parseInt(cantidades[key]) : 1;
      const montoUnitario = MONTOS_OVERRIDE_MP[compromiso_pago.nombre] || MONTOS_OVERRIDE_MP[key] || compromiso_pago.monto;
      monto_total += montoUnitario * cantidad;
      subjects.push(key);
    }

    if (user_email === undefined || user_email === null)
      user_email = req.user.emails[0].value;

    const commerceOrder = await getNextCorrelativeCommerceOrder();
    const subject = subjects.join(',');

    // Mapa de códigos a glosas legibles
    const glosaMap = {
      'cuota_cpa': 'Cuota CGPA',
      'invitaciones_fiesta_chilena': null,
      'fiesta_chilena': null,
      'entradas_fiesta': 'Entradas Fiesta'
    };
    const glosaPartes = subjects.map(s => {
      if (s === 'invitaciones_fiesta_chilena' || s === 'fiesta_chilena') {
        const cant = (cantidades && cantidades[s]) ? parseInt(cantidades[s]) : 1;
        return cant === 1 ? 'Invitación adicional' : `Invitaciones adicionales (${cant})`;
      }
      return glosaMap[s] || s;
    });
    const glosa = glosaPartes.join(' + ');

    // Se envia solo el primer hijo en 'optional' (mismo criterio que Flow): la
    // confirmacion solo usa nombres_hijos[0] como id del pago, y asi se evita
    // desbordar el limite de longitud del campo optional en la pasarela.
    const primerHijoMp = Array.isArray(nombres_hijos)
      ? (nombres_hijos[0] || '')
      : ((nombres_hijos || '').split(',')[0] || '').trim();

    const optional = {
      rut: rut || '9999999-9',
      nombre: nombre || 'Unknown',
      telefono: telefono || '',
      nombres_hijos: primerHijoMp,
    };

    // Guardar la orden en BD (mismo modelo que Flow)
    const paymentOrder = {
      commerceOrder: String(commerceOrder),
      subject,
      currency: 'CLP',
      amount: monto_total,
      email: user_email,
      urlConfirmation: BASEURL + '/api/mp/confirm',
      urlReturn: BASEURL + '/api/mp/return',
      optional: JSON.stringify(optional),
      payment_method: 'mercadopago'
    };
    await db_support.paymentOrdersDB.create(paymentOrder);

    // Crear preferencia en MP
    const preference = await mp.createPreference({
      title: glosa,
      amount: monto_total,
      email: user_email,
      externalReference: commerceOrder,
      backUrls: {
        success: BASEURL + '/api/mp/return?status=approved',
        failure: BASEURL + '/api/mp/return?status=failure',
        pending: BASEURL + '/api/mp/return?status=pending'
      }
    });

    console.log('[/api/mp/create] Preferencia creada:', preference.id);
    return res.status(200).json({
      preference_id: preference.id,
      init_point: preference.init_point,
      sandbox_init_point: preference.sandbox_init_point
    });

  } catch (error) {
    console.error('[/api/mp/create] Error:', error);
    return res.status(500).json({ error: 'Error al crear preferencia MP: ' + error.message });
  }
});

// MP notifica el pago aquí (webhook IPN)
app.post('/api/mp/confirm', express.json(), async (req, res) => {
  try {
    console.log('[/api/mp/confirm] Notificación recibida:', req.body, req.query);
    const { type, data } = req.body;

    if (type === 'payment' && data?.id) {
      const { MercadoPagoConfig, Payment } = require('mercadopago');
      const mpClient = new MercadoPagoConfig({ accessToken: mp.accessToken });
      const paymentClient = new Payment(mpClient);
      const payment = await paymentClient.get({ id: data.id });

      console.log('[/api/mp/confirm] Payment status:', payment.status, 'external_ref:', payment.external_reference);

      if (payment.status === 'approved') {
        const commerceOrder = payment.external_reference;
        const orderInDB = await db_support.paymentOrdersDB.findOne({ commerceOrder });
        if (orderInDB) {
          await db_support.paymentOrdersDB.findOneAndUpdate(
            { commerceOrder },
            { $set: { estado_del_pago: 'pagado', paymentData: payment } },
            { returnDocument: 'after' }
          );

          const optional = orderInDB.optional ? JSON.parse(orderInDB.optional) : {};
          const nombres_hijos = optional.nombres_hijos ? optional.nombres_hijos.split(',') : [];

          const pago = {
            id: nombres_hijos[0] || orderInDB.email,
            num_folio: commerceOrder,
            tipo: 'mercadopago',
            cuota_cpa: orderInDB.subject?.includes('cuota_cpa'),
            monto: payment.transaction_amount,
            cantidad_agendas: 0,
            entrega_agendas: 0,
            fecha: new Date().toLocaleDateString('es-CL'),
            comentarios: '',
            entradas_pagadas: 0,
            payment_method: 'mercadopago',
            commerce_order: commerceOrder,
          };
          await db_support.pagosDB.create(pago);
          console.log('[/api/mp/confirm] Pago guardado en DB');
        }
      }
    }
    res.status(200).send('OK');
  } catch (error) {
    console.error('[/api/mp/confirm] Error:', error);
    res.status(500).send('Error');
  }
});

// MP redirige al usuario aquí después del pago
app.get('/api/mp/return', async (req, res) => {
  try {
    const { status, external_reference, payment_id } = req.query;
    console.log('[/api/mp/return] status:', status, 'ref:', external_reference);

    const webPath = '/pagos_cpa.html';
    let params = '';

    if (external_reference) {
      const orderInDB = await db_support.paymentOrdersDB.findOne({ commerceOrder: external_reference });
      if (orderInDB) {
        const optional = orderInDB.optional ? JSON.parse(orderInDB.optional) : {};
        params = `?user_email=${encodeURIComponent(orderInDB.email)}&mp_status=${status}`;
        if (optional.nombres_hijos) {
          params += `&hijos=${encodeURIComponent(optional.nombres_hijos)}`;
        }
      }
    }

    res.redirect(webPath + params);
  } catch (error) {
    console.error('[/api/mp/return] Error:', error);
    res.redirect('/pagos_cpa.html?mp_status=error');
  }
});

// ─────────────────────────────────────────────────────────────────────────────

// Start the server
app.listen(PORT, async () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);

  // Si estamos en modo local, iniciar túnel ngrok automáticamente
  if (PORT == LOCAL_PORT) {
    try {
      // Cerrar todas las sesiones/tunnels previos de la cuenta ngrok
      try { 
        await ngrok.disconnect();
        await ngrok.kill();
      } catch(e) {}
      
      const listener = await ngrok.forward({
        addr: PORT,
        authtoken_from_env: true,
      });
      BASEURL = listener.url();
      console.log(`ngrok túnel establecido: ${BASEURL}`);
    } catch (err) {
      // Si el endpoint ya está online, intentar obtener la URL del error
      if (err.message && err.message.includes('already online')) {
        const match = err.message.match(/https:\/\/[^\s']+\.ngrok-free\.dev/);
        if (match) {
          BASEURL = match[0];
          console.log(`ngrok ya estaba corriendo, reutilizando: ${BASEURL}`);
        } else {
          console.error('Error al iniciar ngrok:', err.message);
          console.log('Continuando sin ngrok. Los callbacks de pago no funcionarán en local.');
          BASEURL = `http://localhost:${PORT}`;
        }
      } else {
        console.error('Error al iniciar ngrok:', err.message);
        console.log('Continuando sin ngrok. Los callbacks de pago no funcionarán en local.');
        BASEURL = `http://localhost:${PORT}`;
      }
    }
  } else {
    console.log(`BASEURL (producción): ${BASEURL}`);
  }
})

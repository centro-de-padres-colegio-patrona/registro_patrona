const express = require('express');
const router = express.Router();
const db_support = require('./db_support');
const apiKeyAuth = require('./apiKeyAuth');

const recursos = {
    matriculas: db_support.matriculasDB,
    fichas_salud: db_support.fichasSaludDB,
    comprobantes_cheques: db_support.comprobantesChequesDB,
};

function handleError(res, tag, error) {
    console.error(`${tag} Error:`, error);
    const invalid = error.name === 'ValidationError' || error.name === 'CastError';
    const status = invalid ? 400 : error.code === 11000 ? 409 : 500;
    return res.status(status).json({
        error: invalid ? 'Datos inválidos' : status === 409 ? 'El registro ya existe' : 'Error interno del servidor',
        ...(invalid ? { details: error.message } : {}),
    });
}

function getModel(recurso, res) {
    const model = Object.prototype.hasOwnProperty.call(recursos, recurso) ? recursos[recurso] : null;
    if (!model) res.status(404).json({ error: 'Recurso de matrícula no encontrado.' });
    return model;
}

function requireOrganization(id_organizacion, res) {
    if (!id_organizacion || typeof id_organizacion !== 'string') {
        res.status(400).json({ error: 'El campo "id_organizacion" es obligatorio.' });
        return false;
    }
    return true;
}

router.get('/info_matricula/:recurso', apiKeyAuth, async (req, res) => {
    const tag = '[GET /api/info_matricula/:recurso]';
    try {
        const model = getModel(req.params.recurso, res);
        if (!model) return;
        const { id_organizacion, id_estudiante, id_matricula, anio_escolar } = req.query;
        if (!requireOrganization(id_organizacion, res)) return;

        const filtros = { id_organizacion };
        if (id_estudiante) filtros.id_estudiante = id_estudiante;
        if (id_matricula && req.params.recurso === 'fichas_salud') filtros.id_matricula = id_matricula;
        if (anio_escolar) filtros.anio_escolar = anio_escolar;
        return res.json(await model.find(filtros).lean());
    } catch (error) {
        return handleError(res, tag, error);
    }
});

router.get('/info_matricula/:recurso/:id', apiKeyAuth, async (req, res) => {
    const tag = '[GET /api/info_matricula/:recurso/:id]';
    try {
        const model = getModel(req.params.recurso, res);
        if (!model) return;
        const { id_organizacion } = req.query;
        if (!requireOrganization(id_organizacion, res)) return;

        const registro = await model.findOne({
            _id: req.params.id,
            id_organizacion,
        }).lean();
        if (!registro) return res.status(404).json({ error: 'Registro de matrícula no encontrado.' });
        return res.json(registro);
    } catch (error) {
        return handleError(res, tag, error);
    }
});

router.post('/info_matricula/:recurso', apiKeyAuth, async (req, res) => {
    const tag = '[POST /api/info_matricula/:recurso]';
    try {
        const model = getModel(req.params.recurso, res);
        if (!model) return;
        if (!requireOrganization(req.body.id_organizacion, res)) return;
        const registro = await model.create(req.body);
        return res.status(201).json(registro);
    } catch (error) {
        return handleError(res, tag, error);
    }
});

router.put('/info_matricula/:recurso/:id', apiKeyAuth, async (req, res) => {
    const tag = '[PUT /api/info_matricula/:recurso/:id]';
    try {
        const model = getModel(req.params.recurso, res);
        if (!model) return;
        const { id_organizacion } = req.body;
        if (!requireOrganization(id_organizacion, res)) return;
        const actualizacion = { ...req.body };
        delete actualizacion.id_organizacion;
        delete actualizacion._id;
        delete actualizacion.fecha_creacion;
        delete actualizacion.fecha_actualizacion;
        delete actualizacion.__v;

        const registro = await model.findOneAndUpdate(
            { _id: req.params.id, id_organizacion },
            { $set: actualizacion },
            { new: true, runValidators: true }
        );
        if (!registro) return res.status(404).json({ error: 'Registro de matrícula no encontrado.' });
        return res.json(registro);
    } catch (error) {
        return handleError(res, tag, error);
    }
});

router.delete('/info_matricula/:recurso/:id', apiKeyAuth, async (req, res) => {
    const tag = '[DELETE /api/info_matricula/:recurso/:id]';
    try {
        const model = getModel(req.params.recurso, res);
        if (!model) return;
        const { id_organizacion } = req.query;
        if (!requireOrganization(id_organizacion, res)) return;
        const resultado = await model.deleteOne({
            _id: req.params.id,
            id_organizacion,
        });
        if (!resultado.deletedCount) return res.status(404).json({ error: 'Registro de matrícula no encontrado.' });
        return res.json({ message: 'Registro de matrícula eliminado.' });
    } catch (error) {
        return handleError(res, tag, error);
    }
});

module.exports = router;

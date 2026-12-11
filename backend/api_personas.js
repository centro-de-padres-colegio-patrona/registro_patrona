const express = require('express');
const router = express.Router();
const db_support = require('./db_support');
const apiKeyAuth = require('./apiKeyAuth');

function handleError(res, tag, error) {
    console.error(`${tag} Error:`, error);
    const invalid = error.name === 'ValidationError' || error.name === 'CastError';
    const status = invalid ? 400 : error.code === 11000 ? 409 : 500;
    return res.status(status).json({
        error: invalid ? 'Datos inválidos' : status === 409 ? 'El registro ya existe' : 'Error interno del servidor',
        ...(invalid ? { details: error.message } : {}),
    });
}

function requireOrganization(id_organizacion, res) {
    if (!id_organizacion || typeof id_organizacion !== 'string') {
        res.status(400).json({ error: 'El campo "id_organizacion" es obligatorio.' });
        return false;
    }
    return true;
}

router.get('/personas', apiKeyAuth, async (req, res) => {
    const tag = '[GET /api/personas]';
    try {
        const { id_organizacion, tipo_persona, email, rut } = req.query;
        if (!requireOrganization(id_organizacion, res)) return;

        const filtros = { id_organizacion };
        if (tipo_persona) filtros.tipo_persona = tipo_persona;
        if (email) filtros.email = email.toLowerCase();
        if (rut) filtros.rut = rut;
        return res.json(await db_support.personasDB.find(filtros).lean());
    } catch (error) {
        return handleError(res, tag, error);
    }
});

router.get('/personas/:id', apiKeyAuth, async (req, res) => {
    const tag = '[GET /api/personas/:id]';
    try {
        const { id_organizacion } = req.query;
        if (!requireOrganization(id_organizacion, res)) return;

        const persona = await db_support.personasDB.findOne({
            _id: req.params.id,
            id_organizacion,
        }).lean();
        if (!persona) return res.status(404).json({ error: 'Persona no encontrada.' });
        return res.json(persona);
    } catch (error) {
        return handleError(res, tag, error);
    }
});

router.post('/personas', apiKeyAuth, async (req, res) => {
    const tag = '[POST /api/personas]';
    try {
        if (!requireOrganization(req.body.id_organizacion, res)) return;
        const persona = await db_support.personasDB.create(req.body);
        return res.status(201).json(persona);
    } catch (error) {
        return handleError(res, tag, error);
    }
});

router.put('/personas/:id', apiKeyAuth, async (req, res) => {
    const tag = '[PUT /api/personas/:id]';
    try {
        const { id_organizacion } = req.body;
        if (!requireOrganization(id_organizacion, res)) return;
        const actualizacion = { ...req.body };
        delete actualizacion.id_organizacion;
        delete actualizacion._id;
        delete actualizacion.fecha_creacion;
        delete actualizacion.fecha_actualizacion;
        delete actualizacion.__v;

        const persona = await db_support.personasDB.findOneAndUpdate(
            { _id: req.params.id, id_organizacion },
            { $set: actualizacion },
            { new: true, runValidators: true }
        );
        if (!persona) return res.status(404).json({ error: 'Persona no encontrada.' });
        return res.json(persona);
    } catch (error) {
        return handleError(res, tag, error);
    }
});

router.delete('/personas/:id', apiKeyAuth, async (req, res) => {
    const tag = '[DELETE /api/personas/:id]';
    try {
        const { id_organizacion } = req.query;
        if (!requireOrganization(id_organizacion, res)) return;
        const resultado = await db_support.personasDB.deleteOne({
            _id: req.params.id,
            id_organizacion,
        });
        if (!resultado.deletedCount) return res.status(404).json({ error: 'Persona no encontrada.' });
        return res.json({ message: 'Persona eliminada.' });
    } catch (error) {
        return handleError(res, tag, error);
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const db_support = require('./db_support');

function requireAuthenticatedUser(req, res) {
    if (!req.isAuthenticated || !req.isAuthenticated() || !req.user?.id) {
        res.status(401).json({ error: 'Debe iniciar sesión para acceder a su borrador de matrícula.' });
        return false;
    }
    return true;
}

function requireOrganization(id_organizacion, res) {
    if (typeof id_organizacion !== 'string' || !id_organizacion.trim()) {
        res.status(400).json({ error: 'El campo "id_organizacion" es obligatorio.' });
        return false;
    }
    return true;
}

router.get('/matricula/borrador', async (req, res) => {
    try {
        if (!requireAuthenticatedUser(req, res)) return;
        const { id_organizacion } = req.query;
        if (!requireOrganization(id_organizacion, res)) return;

        const borrador = await db_support.matriculaBorradoresDB.findOne({
            id_usuario: req.user.id,
            id_organizacion: id_organizacion.trim(),
        }).select('borrador').lean();
        return res.json({ borrador: borrador?.borrador || null });
    } catch (error) {
        console.error('[GET /api/matricula/borrador] Error:', error);
        return res.status(500).json({ error: 'No fue posible cargar el borrador de matrícula.' });
    }
});

router.put('/matricula/borrador', async (req, res) => {
    try {
        if (!requireAuthenticatedUser(req, res)) return;
        const { id_organizacion, borrador } = req.body;
        if (!requireOrganization(id_organizacion, res)) return;
        if (!borrador || typeof borrador !== 'object' || Array.isArray(borrador)) {
            return res.status(400).json({ error: 'El contenido del borrador debe ser un objeto.' });
        }

        await db_support.matriculaBorradoresDB.findOneAndUpdate(
            { id_usuario: req.user.id, id_organizacion: id_organizacion.trim() },
            { $set: { borrador } },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
        );
        return res.json({ message: 'Borrador de matrícula guardado.' });
    } catch (error) {
        console.error('[PUT /api/matricula/borrador] Error:', error);
        return res.status(500).json({ error: 'No fue posible guardar el borrador de matrícula.' });
    }
});

router.delete('/matricula/borrador', async (req, res) => {
    try {
        if (!requireAuthenticatedUser(req, res)) return;
        const { id_organizacion } = req.query;
        if (!requireOrganization(id_organizacion, res)) return;

        await db_support.matriculaBorradoresDB.deleteOne({
            id_usuario: req.user.id,
            id_organizacion: id_organizacion.trim(),
        });
        return res.json({ message: 'Borrador de matrícula eliminado.' });
    } catch (error) {
        console.error('[DELETE /api/matricula/borrador] Error:', error);
        return res.status(500).json({ error: 'No fue posible eliminar el borrador de matrícula.' });
    }
});

module.exports = router;

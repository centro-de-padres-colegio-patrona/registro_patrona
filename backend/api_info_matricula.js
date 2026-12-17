const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const router = express.Router();
const db_support = require('./db_support');
const apiKeyAuth = require('./apiKeyAuth');
const { generateEnrollmentDocuments } = require('./generar_documentos_matricula');

const generatedDocumentsPath = path.join(__dirname, '../tmp/documentos_matricula');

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

router.post('/info_matricula/generar_pdf', apiKeyAuth, async (req, res) => {
    const tag = '[POST /api/info_matricula/generar_pdf]';
    try {
        const { id_organizacion, id_matriculas } = req.body;
        if (!requireOrganization(id_organizacion, res)) return;
        if (!Array.isArray(id_matriculas) || id_matriculas.length === 0 || id_matriculas.length > 4) {
            return res.status(400).json({ error: 'Las plantillas del contrato admiten hasta 4 estudiantes por documento.' });
        }

        const ids = [...new Set(id_matriculas.map(String))];
        if (ids.length !== id_matriculas.length || ids.some((id) => !/^[a-f\d]{24}$/i.test(id))) {
            return res.status(400).json({ error: 'La lista de matrículas contiene identificadores inválidos o repetidos.' });
        }

        const matriculas = await db_support.matriculasDB.find({
            _id: { $in: ids },
            id_organizacion,
        }).lean();
        if (matriculas.length !== ids.length) {
            return res.status(404).json({ error: 'Una o más matrículas no existen en esta organización.' });
        }

        const fichas = await db_support.fichasSaludDB.find({
            id_matricula: { $in: ids },
            id_organizacion,
        }).lean();
        const fichasByMatricula = new Map(fichas.map((ficha) => [String(ficha.id_matricula), ficha]));
        const personIds = [...new Set(matriculas.flatMap((matricula) => [
            matricula.id_estudiante,
            matricula.id_responsable_legal,
            matricula.id_segundo_progenitor,
            matricula.id_apoderado_suplente,
            matricula.comprobante_matricula?.id_apoderado,
            fichasByMatricula.get(String(matricula._id))?.id_apoderado_firmante,
        ]).filter(Boolean).map(String))];
        const people = await db_support.personasDB.find({
            _id: { $in: personIds },
            id_organizacion,
        }).lean();
        const peopleById = new Map(people.map((person) => [String(person._id), person]));
        const matriculasById = new Map(matriculas.map((matricula) => [String(matricula._id), matricula]));
        const records = [];
        for (const id of ids) {
            const matricula = matriculasById.get(id);
            const student = peopleById.get(String(matricula.id_estudiante));
            const guardian = peopleById.get(String(matricula.id_responsable_legal)) ||
                peopleById.get(String(matricula.comprobante_matricula?.id_apoderado));
            if (!student || !guardian) {
                return res.status(400).json({
                    error: `Faltan datos personales del estudiante o responsable para la matrícula ${matricula._id}.`,
                });
            }
            const ficha = fichasByMatricula.get(id);
            if (!ficha) {
                return res.status(400).json({ error: `No se encontró la ficha de salud de ${student.nombre_completo}.` });
            }
            const signer = ficha.id_apoderado_firmante
                ? peopleById.get(String(ficha.id_apoderado_firmante))
                : guardian;
            records.push({
                student,
                matricula,
                ficha,
                guardian,
                receiptGuardian: peopleById.get(String(matricula.comprobante_matricula?.id_apoderado)) || guardian,
                secondGuardian: peopleById.get(String(matricula.id_segundo_progenitor)),
                alternateGuardian: peopleById.get(String(matricula.id_apoderado_suplente)),
                signer: signer || guardian,
            });
        }

        const cheque = await db_support.comprobantesChequesDB.findOne({
            id_organizacion,
            id_matriculas: { $in: ids },
        }).lean();
        if (!cheque) {
            return res.status(400).json({ error: 'No se encontró el comprobante de cheques de estas matrículas.' });
        }

        const batchId = randomUUID();
        const outputDirectory = path.join(generatedDocumentsPath, batchId);
        const { documents, consolidated } = await generateEnrollmentDocuments({
            records,
            cheque,
            outputDirectory,
        });
        return res.json({
            documents: documents.map(({ name, filename, buffer }) => ({
                name,
                filename,
                content: buffer.toString('base64'),
            })),
            consolidated: {
                filename: 'documentos-matricula-2027.pdf',
                content: consolidated.toString('base64'),
            },
        });
    } catch (error) {
        console.error(`${tag} Error:`, error);
        return handleError(res, tag, error);
    }
});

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

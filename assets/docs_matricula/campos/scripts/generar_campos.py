import pymupdf, sys, os, csv, json

SRC = sys.argv[1]
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
FILLCH = set('_…')


# ---------------------------------------------------------------- geometry helpers
class Page:
    def __init__(self, page, margin):
        self.p = page
        self.margin = margin
        self.lines = []   # list of (chars) per text line
        self.obst = []    # obstacle rects (x0,y0,x1,y1)
        self.runs = []    # fill runs: dict(x0,x1,y0,y1,base)
        raw = page.get_text('rawdict')
        for b in raw['blocks']:
            if b['type'] == 1:
                self.obst.append(tuple(b['bbox']))
                continue
            for l in b.get('lines', []):
                chars = [c for s in l['spans'] for c in s['chars']]
                self.lines.append(chars)
                i = 0
                while i < len(chars):
                    c = chars[i]
                    isfill = c['c'] in FILLCH or (c['c'] == '.' and self._dotrun(chars, i) >= 4)
                    if isfill:
                        j = i
                        kind = set('_') if c['c'] == '_' else set('….')
                        while j + 1 < len(chars) and chars[j + 1]['c'] in kind:
                            j += 1
                        base = chars[i]['origin'][1]
                        x0, x1 = chars[i]['bbox'][0], chars[j]['bbox'][2]
                        self.runs.append(dict(x0=x0, x1=x1, y0=min(k['bbox'][1] for k in chars[i:j + 1]),
                                              y1=max(k['bbox'][3] for k in chars[i:j + 1]), base=base))
                        # the visible stroke of a fill run is an obstacle for other fields
                        self.obst.append((x0, base - 1.5, x1, base + 1.5))
                        i = j + 1
                        continue
                    if c['c'].strip():
                        x0, y0, x1, y1 = c['bbox']
                        # tighten glyph box to ascender/baseline+descender actually used
                        self.obst.append((x0, y0, x1, y1))
                    i += 1
        for img in page.get_image_info():
            self.obst.append(tuple(img['bbox']))
        self.hlines = []
        for dr in page.get_drawings():
            for it in dr['items']:
                if it[0] == 're':
                    r = it[1]
                    self.obst.append((r.x0, r.y0, r.x1, r.y1) if (r.width < 2 or r.height < 2) else None)
                    if r.width >= 2 and r.height >= 2:  # outline of a box: add its 4 edges
                        for e in ((r.x0, r.y0, r.x1, r.y0), (r.x0, r.y1, r.x1, r.y1), (r.x0, r.y0, r.x0, r.y1), (r.x1, r.y0, r.x1, r.y1)):
                            self.obst.append(e)
                    if r.height < 2 and r.width > 15:
                        self.hlines.append((r.x0, r.y0, r.x1, r.y1))
                elif it[0] == 'l':
                    a, b2 = it[1], it[2]
                    self.obst.append((min(a.x, b2.x), min(a.y, b2.y), max(a.x, b2.x), max(a.y, b2.y)))
        self.obst = [o for o in self.obst if o]

    @staticmethod
    def _dotrun(chars, i):
        n = 0
        while i + n < len(chars) and chars[i + n]['c'] in '.…':
            n += 1
        return n

    def find_run(self, x, y):
        best = None
        for r in self.runs:
            if r['x0'] - 1 <= x <= r['x1'] + 1 and r['y0'] - 2 <= y <= r['y1'] + 2:
                best = r
        return best

    def find_hline(self, x0, x1, y):
        c = [h for h in self.hlines if abs(h[1] - y) < 3 and h[0] < x1 and h[2] > x0]
        return c

    def free_right(self, x1, top, bottom, limit):
        xs = [o[0] for o in self.obst if o[0] >= x1 - 0.5 and o[1] < bottom - 0.5 and o[3] > top + 0.5]
        return min([limit] + [v - 2 for v in xs])

    def free_top(self, x0, x1, bottom, cap):
        ys = [o[3] for o in self.obst if o[0] < x1 - 0.3 and o[2] > x0 + 0.3 and o[3] <= bottom - 2.5]
        top = max(ys) + 0.5 if ys else bottom - cap
        return max(top, bottom - cap)


# ---------------------------------------------------------------- field builders
def underline(pg, x, y, ext=True, cap=18, x1_override=None, x0_override=None):
    """Field whose bottom is a printed line of '_' / dots or a drawn rule."""
    r = pg.find_run(x, y)
    if r is None:
        hl = [h for h in pg.hlines if h[0] - 1 <= x <= h[2] + 1 and abs(h[1] - y) < 4]
        assert hl, f'no line near {x},{y}'
        h = hl[0]
        x0, x1, bottom = h[0], h[2], h[1]
        linew = x1 - x0
    else:
        x0, x1 = r['x0'], r['x1']
        hl = pg.find_hline(x0, x1, r['base'] + 1)
        if hl:  # a drawn rule underlines the run: use its y and union x
            bottom = min(h[1] for h in hl)
            x0 = min([x0] + [h[0] for h in hl]); x1 = max([x1] + [h[2] for h in hl])
        else:
            bottom = r['base'] + (0.5 if '_' else 0)
        linew = x1 - x0
    if x0_override is not None: x0 = x0_override
    if x1_override is not None: x1 = x1_override; linew = x1 - x0
    if ext:
        x1 = pg.free_right(x1, bottom - 9, bottom - 0.5, pg.margin)
    top = pg.free_top(x0, x1, bottom, cap)
    return (x0, top, x1, bottom), linew


def cell(x0, y0, x1, y1, pad=1.0):
    return (x0 + pad, y0 + pad, x1 - pad, y1 - pad)


def mark_after(pg, y, word, nth=0):
    """Box over the dots that follow an option word ('Madre …', 'Padre….')."""
    found = 0
    for chars in pg.lines:
        if not chars or abs(chars[0]['bbox'][1] - y) > 3 and not any(abs(c['bbox'][1] - y) < 3 for c in chars):
            continue
        txt = ''.join(c['c'] for c in chars)
        start = 0
        while True:
            i = txt.find(word, start)
            if i < 0: break
            if found == nth:
                j = i + len(word)
                while j < len(chars) and chars[j]['c'] == ' ': j += 1
                k = j
                while k < len(chars) and chars[k]['c'] in '.…': k += 1
                x0 = chars[j]['bbox'][0]; x1 = chars[k - 1]['bbox'][2]
                base = chars[i]['origin'][1]
                return (x0 - 1, base - 9, x1 + 1, base + 1.5)
            found += 1; start = i + 1
    raise AssertionError(f'mark {word} not found at {y}')


# ---------------------------------------------------------------- specs
FIELDS = {}


def F(doc, fid, page, rect, tipo, obs, linew=None):
    FIELDS.setdefault(doc, []).append(dict(id=fid, page=page, rect=rect, tipo=tipo, obs=obs, linew=linew))


def U(doc, pg_obj, page, fid, x, y, obs, tipo='texto', **kw):
    rect, lw = underline(pg_obj, x, y, **kw)
    F(doc, fid, page, rect, tipo, obs, lw)


def build_comprobante_matricula(d):
    doc = 'COMPROBANTE-DE-MATRICULA-2027-La-Florida'
    p = Page(d[0], 559.4)
    for i, y in enumerate([228, 250, 273, 295, 318], 1):
        U(doc, p, 1, f'cm_alumno_{i}', 200, y, f'Alumno matriculado N°{i}: nombre, apellidos y curso en una sola línea.')
    U(doc, p, 1, 'cm_firma_colegio', 370, 430, 'Timbre y firma del colegio (manuscrito; no autocompletar).', 'firma', ext=False, cap=60)
    U(doc, p, 1, 'cm_nombre_apoderado', 250, 674, 'Nombre completo del apoderado que recibe el comprobante (sección desprendible).')
    U(doc, p, 1, 'cm_fecha', 470, 674, 'Fecha de recepción (dd-mm-aaaa).')
    U(doc, p, 1, 'cm_firma_apoderado', 250, 701, 'Firma del apoderado (manuscrita).', 'firma', ext=False)
    U(doc, p, 1, 'cm_folio', 475, 701, 'Número de folio de la matrícula.')


def build_cheques(d):
    doc = 'COMPROBANTE-CHEQUES-2027-La-Florida'
    p = Page(d[0], 570.0)
    U(doc, p, 1, 'cc_alumnos', 200, 240, 'Nombre(s) del/los alumno(s) por quienes se entregan los cheques.')
    U(doc, p, 1, 'cc_cursos', 400, 240, 'Curso(s) del/los alumno(s) en 2027.')
    U(doc, p, 1, 'cc_cantidad_cheques', 155, 265, 'Cantidad de cheques entregados (número, ej. 11).', ext=False)
    U(doc, p, 1, 'cc_monto_total', 350, 265, 'Monto total en pesos (sólo cifra; el "$" y "pesos" ya están impresos).', ext=False)
    U(doc, p, 1, 'cc_banco', 350, 316, 'Banco emisor de los cheques.')
    U(doc, p, 1, 'cc_cuenta_corriente', 300, 341, 'Número de cuenta corriente.')
    U(doc, p, 1, 'cc_titular_nombre', 330, 366, 'Nombre del titular de la cuenta corriente.')
    U(doc, p, 1, 'cc_titular_rut', 140, 391, 'RUT del titular de la cuenta.')
    U(doc, p, 1, 'cc_titular_telefono', 350, 391, 'Teléfono de contacto del titular.')
    U(doc, p, 1, 'cc_titular_correo', 250, 417, 'Correo electrónico del titular.')
    rows = [488.6, 501.8, 516.1, 529.2, 542.4, 555.5, 568.7, 581.9, 595.0, 608.2, 621.2]
    rows_end = [501.4, 515.6, 528.7, 541.9, 555.0, 568.2, 581.4, 594.5, 607.7, 620.8, 634.0]
    meses = ['marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre', 'enero']
    cols = [('monto', 121.8, 205.4, 'Monto del cheque'), ('fecha', 205.9, 283.3, 'Fecha del cheque (días permitidos 01, 05, 10, 20, 25, 30)'),
            ('ncheque', 283.8, 389.6, 'Número de serie del cheque'), ('obs', 390.1, 559.8, 'Observaciones')]
    for m, y0, y1 in zip(meses, rows, rows_end):
        for key, x0, x1, desc in cols:
            F(doc, f'cc_{m[:3]}_{key}', 1, cell(x0, y0, x1, y1, 0.8), 'celda',
              f'{desc} – mensualidad de {m}. Celda de tabla (la guía "____" impresa queda dentro).')
    U(doc, p, 1, 'cc_firma_apoderado', 200, 806, 'Nombre y firma de madre, padre o tutor legal (manuscrito).', 'firma', ext=False, cap=60)
    U(doc, p, 1, 'cc_firma_colegio', 400, 806, 'Recibido colegio: firma y timbre (manuscrito; no autocompletar).', 'firma', ext=False, cap=60)
    U(doc, p, 1, 'cc_fecha', 130, 920, 'Fecha de entrega del comprobante.')


def build_contrato(d):
    doc = 'CONTRATO-MATRICULA-2027-La-Florida'
    p = Page(d[0], 569.4)
    U(doc, p, 1, 'ct_fecha_contrato', 180, 161, 'Fecha de firma del contrato ("En Santiago a ..."), ej. "15 de diciembre de 2026".', ext=False)
    U(doc, p, 1, 'ct_resp_nombre', 160, 219, 'Nombre completo de la madre, padre o tutor legal que firma.', ext=False)
    U(doc, p, 1, 'ct_resp_calidad', 385, 219, 'Calidad del firmante: Madre / Padre / Tutor legal.', ext=False, x1_override=446.4)
    U(doc, p, 1, 'ct_resp_profesion', 100, 242, 'Profesión u oficio del firmante.', ext=False)
    U(doc, p, 1, 'ct_resp_rut', 260, 242, 'RUT del firmante.', ext=False)
    U(doc, p, 1, 'ct_resp_calle', 500, 242, 'Domicilio: calle.', ext=False)
    U(doc, p, 1, 'ct_resp_numero', 80, 265, 'Domicilio: número.', ext=False)
    U(doc, p, 1, 'ct_resp_casa', 137, 265, 'Domicilio: casa (si aplica).', ext=False)
    U(doc, p, 1, 'ct_resp_depto', 188, 265, 'Domicilio: departamento (si aplica).', ext=False)
    U(doc, p, 1, 'ct_resp_comuna', 260, 265, 'Domicilio: comuna.')
    for i, y in enumerate([371, 395, 419, 443], 1):
        U(doc, p, 1, f'ct_alumno_{i}_nombre', 250, y, f'Nombre completo del alumno N°{i} matriculado.', ext=False)
        U(doc, p, 1, f'ct_alumno_{i}_curso', 445, y, f'Curso 2027 del alumno N°{i}.')
    p4 = Page(d[3], 569.4)
    U(doc, p4, 4, 'ct_firma_apoderado', 200, 440, 'Firma de madre, padre o tutor legal (manuscrita).', 'firma', ext=False, cap=60)
    F(doc, 'ct_huella', 4, cell(51.8, 390.4, 106.6, 477.4, 1.0), 'huella', 'Recuadro para la huella digital del firmante (manual).')
    U(doc, p4, 4, 'ct_firma_representante', 450, 440, 'Firma del representante legal del colegio (Alex Pérez Villalba; manual).', 'firma', ext=False, cap=60)
    U(doc, p4, 4, 'ct_firma_nombre', 240, 524, 'Nombre del firmante (madre, padre o tutor legal).')
    U(doc, p4, 4, 'ct_firma_ci', 210, 536, 'Cédula de identidad (RUT) del firmante.')
    U(doc, p4, 4, 'ct_firma_correo', 260, 560, 'Correo electrónico del firmante.')
    U(doc, p4, 4, 'ct_fecha_dia', 110, 596, 'Fecha de firma: día (2 dígitos).')
    U(doc, p4, 4, 'ct_fecha_mes', 180, 596, 'Fecha de firma: mes en palabras.')
    U(doc, p4, 4, 'ct_fecha_anio', 258, 596, 'Fecha de firma: dos últimos dígitos del año ("20__").')


def build_ficha_matricula(d):
    doc = 'FICHA-DE-MATRICULA-2027-La-Florida'
    p = Page(d[0], 559.4)
    U(doc, p, 1, 'fm_est_nombre', 250, 173, 'I. Estudiante: nombre completo (nombres y apellidos).')
    U(doc, p, 1, 'fm_est_fecha_nac', 205, 190, 'I. Fecha de nacimiento (dd-mm-aaaa).')
    U(doc, p, 1, 'fm_est_rut', 300, 190, 'I. RUT del estudiante.')
    U(doc, p, 1, 'fm_est_edad', 447, 190, 'I. Edad cumplida al 31/03/2027 (años).')
    U(doc, p, 1, 'fm_est_direccion', 200, 207, 'I. Dirección: calle.')
    U(doc, p, 1, 'fm_est_numero', 340, 207, 'I. Dirección: número.')
    U(doc, p, 1, 'fm_est_casa', 125, 224, 'I. Casa (si aplica).')
    U(doc, p, 1, 'fm_est_depto', 225, 224, 'I. Departamento (si aplica).')
    U(doc, p, 1, 'fm_est_comuna', 370, 224, 'I. Comuna.')
    U(doc, p, 1, 'fm_est_curso', 280, 242, 'I. Curso al cual se matricula en 2027.')
    U(doc, p, 1, 'fm_est_telefono', 430, 242, 'I. Teléfono de contacto.')
    U(doc, p, 1, 'fm_est_procedencia', 390, 259, 'I. Jardín o colegio de procedencia (año 2026).')
    U(doc, p, 1, 'fm_est_diagnostico', 150, 334, 'I. Diagnóstico fisiológico/médico relevante. Hay ~20 pt libres adicionales bajo la línea.')
    rows = [403.9, 423.5, 442.9, 462.4, 481.8, 501.4]
    rows_end = [423.0, 442.4, 461.9, 481.3, 500.9, 520.3]
    for i, (y0, y1) in enumerate(zip(rows, rows_end), 1):
        F(doc, f'fm_vive_{i}_nombre', 1, cell(78.5, y0, 318.7, y1), 'celda', f'Persona con quien vive N°{i}: nombre.')
        F(doc, f'fm_vive_{i}_relacion', 1, cell(319.2, y0, 558.9, y1), 'celda', f'Persona con quien vive N°{i}: relación con el alumno.')
    rows = [597.6, 617.0, 636.5, 655.9]
    rows_end = [616.6, 636.0, 655.4, 674.9]
    cols = [('nombre', 128.9, 255.5, 'nombre'), ('relacion', 256.0, 360.6, 'relación con el alumno'),
            ('telefono', 361.1, 459.8, 'teléfono'), ('celular', 460.3, 558.9, 'celular')]
    for i, (y0, y1) in enumerate(zip(rows, rows_end), 1):
        for key, x0, x1, desc in cols:
            F(doc, f'fm_emerg_{i}_{key}', 1, cell(x0, y0, x1, y1), 'celda', f'II. Contacto de emergencia prioridad {i}: {desc}.')

    p2 = Page(d[1], 559.4)
    U(doc, p2, 2, 'fm_resp_nombre', 220, 231, 'III. Persona responsable: nombre completo (debe ser quien firma el contrato).')
    U(doc, p2, 2, 'fm_resp_rut', 150, 248, 'III. RUT de la persona responsable.')
    F(doc, 'fm_resp_rel_madre', 2, mark_after(p2, 260.3, 'Madre'), 'marca', 'III. Relación: marcar "X" si es Madre.')
    F(doc, 'fm_resp_rel_padre', 2, mark_after(p2, 260.3, 'Padre'), 'marca', 'III. Relación: marcar "X" si es Padre.')
    F(doc, 'fm_resp_rel_tutor', 2, mark_after(p2, 260.3, 'Legal'), 'marca', 'III. Relación: marcar "X" si es Tutor legal.')
    U(doc, p2, 2, 'fm_resp_correo', 300, 318, 'III. Correo electrónico oficial (en mayúsculas claras si es manuscrito).')
    U(doc, p2, 2, 'fm_resp_celular', 185, 352, 'III. N° celular.')
    U(doc, p2, 2, 'fm_resp_profesion', 300, 369, 'III. Profesión o actividad laboral.')
    U(doc, p2, 2, 'fm_resp_lugar_trabajo', 220, 386, 'III. Lugar de trabajo.')
    U(doc, p2, 2, 'fm_resp_tel_trabajo', 245, 403, 'III. Teléfono del trabajo.')
    U(doc, p2, 2, 'fm_resp_direccion', 360, 421, 'III. Dirección, sólo si es distinta a la del alumno.')
    U(doc, p2, 2, 'fm_prog2_nombre', 220, 485, 'IV. Segundo progenitor: nombre completo.')
    U(doc, p2, 2, 'fm_prog2_rut', 150, 502, 'IV. RUT del segundo progenitor.', ext=False)
    F(doc, 'fm_prog2_rel_madre', 2, mark_after(p2, 496.6, 'Madre'), 'marca', 'IV. Relación: marcar "X" si es Madre.')
    F(doc, 'fm_prog2_rel_padre', 2, mark_after(p2, 496.6, 'Padre'), 'marca', 'IV. Relación: marcar "X" si es Padre.')
    U(doc, p2, 2, 'fm_prog2_profesion', 300, 519, 'IV. Profesión o actividad laboral.')
    U(doc, p2, 2, 'fm_prog2_lugar_trabajo', 220, 536, 'IV. Lugar de trabajo.')
    U(doc, p2, 2, 'fm_prog2_tel_trabajo', 245, 553, 'IV. Teléfono del trabajo.')
    U(doc, p2, 2, 'fm_prog2_celular', 170, 571, 'IV. Celular.')
    U(doc, p2, 2, 'fm_prog2_correo', 380, 571, 'IV. Correo electrónico.')
    U(doc, p2, 2, 'fm_prog2_direccion', 360, 588, 'IV. Dirección, sólo si es distinta a la del alumno.')

    p3 = Page(d[2], 559.4)
    U(doc, p3, 3, 'fm_apod_nombre', 240, 174, 'V. Apoderado (sólo si es distinto a madre/padre/tutor): nombre completo.')
    U(doc, p3, 3, 'fm_apod_rut', 170, 191, 'V. RUT del apoderado.')
    U(doc, p3, 3, 'fm_apod_relacion', 320, 209, 'V. Tipo de relación con el alumno.')
    U(doc, p3, 3, 'fm_apod_celular', 170, 226, 'V. Celular.')
    U(doc, p3, 3, 'fm_apod_correo', 400, 226, 'V. Correo electrónico.')
    U(doc, p3, 3, 'fm_apod_profesion', 315, 243, 'V. Profesión o actividad laboral.')
    U(doc, p3, 3, 'fm_apod_lugar_trabajo', 240, 260, 'V. Lugar de trabajo.')
    U(doc, p3, 3, 'fm_apod_tel_trabajo', 475, 260, 'V. Teléfono del trabajo.')
    U(doc, p3, 3, 'fm_apod_direccion', 195, 278, 'V. Dirección (calle y número).')
    U(doc, p3, 3, 'fm_apod_comuna', 370, 278, 'V. Comuna.')
    U(doc, p3, 3, 'fm_apod_firma', 175, 312, 'V. Firma del apoderado (manuscrita).', 'firma', ext=False, cap=40)
    U(doc, p3, 3, 'fm_apod_fecha', 390, 312, 'V. Fecha.')
    U(doc, p3, 3, 'fm_decl_nombre', 200, 672, 'VI. Declaración: nombre completo de quien firma (madre, padre o tutor).', ext=False, cap=60)
    U(doc, p3, 3, 'fm_decl_firma_rut', 440, 672, 'VI. Firma y RUT del firmante (firma manuscrita).', 'firma', ext=False, cap=60)
    F(doc, 'fm_decl_rel_padre', 3, mark_after(p3, 703.6, 'Padre'), 'marca', 'VI. Marcar "X" si firma el Padre.')
    F(doc, 'fm_decl_rel_madre', 3, mark_after(p3, 703.6, 'Madre'), 'marca', 'VI. Marcar "X" si firma la Madre.')
    F(doc, 'fm_decl_rel_tutor', 3, mark_after(p3, 703.6, 'Legal'), 'marca', 'VI. Marcar "X" si firma el Tutor legal.')


def build_salud(d):
    doc = 'Ficha-de-Salud-2027-La-Florida'
    p = Page(d[0], 548.9)
    U(doc, p, 1, 'fs_est_nombre', 300, 156, '1. Estudiante: nombre completo.')
    U(doc, p, 1, 'fs_est_rut', 250, 178, '1. RUT del estudiante.')
    U(doc, p, 1, 'fs_est_fnac_dia', 231, 201, '1. Fecha de nacimiento: día (dd).')
    U(doc, p, 1, 'fs_est_fnac_mes', 263, 201, '1. Fecha de nacimiento: mes (mm).')
    U(doc, p, 1, 'fs_est_fnac_anio', 300, 201, '1. Fecha de nacimiento: año (aaaa).')
    U(doc, p, 1, 'fs_est_curso', 300, 223, '1. Curso / nivel 2027.')
    U(doc, p, 1, 'fs_est_domicilio', 300, 246, '1. Domicilio.')
    U(doc, p, 1, 'fs_est_telefono', 410, 268, '1. Teléfono de contacto del estudiante (si corresponde).')
    U(doc, p, 1, 'fs_apod_nombre', 300, 313, '2. Apoderado/a: nombre completo.')
    U(doc, p, 1, 'fs_apod_relacion', 350, 336, '2. Relación con el estudiante.')
    U(doc, p, 1, 'fs_apod_telefono', 285, 358, '2. Teléfono de contacto del apoderado.')
    U(doc, p, 1, 'fs_apod_correo', 330, 381, '2. Correo electrónico del apoderado.')
    L = [420.6, 443.5, 466.6, 489.5, 512.5, 535.6, 558.5, 581.5, 604.4, 627.5, 650.4, 673.4, 696.5, 719.4, 742.4,
         765.4, 788.4, 811.4, 856.9, 902.4, 925.3]
    items = {  # row index (0=header) -> (key, desc, detail rect x0 or None)
        2: ('procesos_inflamatorios', 'Procesos inflamatorios o infecciones', None),
        3: ('alergia', 'Alergia', 253.5),
        4: ('agudeza_visual', 'Disminución de la agudeza visual', None),
        5: ('hipoacusia', 'Hipoacusia', None),
        6: ('convulsiones', 'Convulsiones', None),
        7: ('osteoarticulares', 'Dificultades osteoarticulares', 246.0),
        8: ('neuromusculares', 'Dificultades neuromusculares', 249.0),
        10: ('diabetes', 'Diabetes', None),
        11: ('cardiopatias', 'Cardiopatías', None),
        12: ('asma', 'Asma', None),
        13: ('otras_enfermedades', 'Otras enfermedades', 182.0),
        15: ('fracturas', 'Fracturas', None),
        16: ('esguinces', 'Esguinces o luxaciones', None),
        17: ('otras_lesiones', 'Otras lesiones recientes', 'below'),
        18: ('intervenciones', 'Intervenciones quirúrgicas', 'below'),
        19: ('otra_situacion', 'Otra situación particular determinada por el médico', 353.5),
    }
    for idx, (key, desc, det) in items.items():
        y0, y1 = L[idx] + 0.5, L[idx + 1]
        F(doc, f'fs_{key}_si', 1, cell(488.8, y0, 516.6, y1), 'marca', f'3. {desc}: marcar "X" en SÍ.')
        F(doc, f'fs_{key}_no', 1, cell(517.1, y0, 548.9, y1), 'marca', f'3. {desc}: marcar "X" en NO.')
        if det == 'below':
            F(doc, f'fs_{key}_detalle', 1, cell(63.1, L[idx] + 15.0, 488.3, y1), 'texto',
              f'3. {desc}: especificar (área bajo el título de la fila, admite 2 líneas).')
        elif det is not None:
            F(doc, f'fs_{key}_detalle', 1, cell(det, y0, 488.3, y1), 'texto',
              f'3. {desc}: especificar en el espacio libre a la derecha del texto de la fila.')

    p2 = Page(d[1], 548.9)
    import re
    boxes = []
    for chars in p2.lines:
        for c in chars:
            if c['c'] == '☐':
                boxes.append(c)
    boxes.sort(key=lambda c: (round(c['bbox'][1]), c['bbox'][0]))
    names = [('fs_seguro_si', '4. ¿Seguro de salud privado? Marcar Sí.'), ('fs_seguro_no', '4. ¿Seguro de salud privado? Marcar No.'),
             ('fs_isapre', '5. Cobertura de salud: marcar Isapre.'), ('fs_fonasa', '5. Cobertura de salud: marcar Fonasa.')]
    for (fid, obs), c in zip(names, boxes):
        x0, y0, x1, y1 = c['bbox']; base = c['origin'][1]
        F(doc, fid, 2, (x0, base - (x1 - x0) - 0.5, x1, base + 1.0), 'casilla', obs + ' (casilla ☐).')
    F(doc, 'fs_centro_convenio', 2, (85.1, 179.6, 526.8, 196.5), 'texto', '4. Nombre del centro donde posee convenio (sólo si tiene seguro).')
    F(doc, 'fs_centro_emergencia', 2, (85.1, 239.2, 526.8, 256.1), 'texto', '4. Centro asistencial al que debe ser trasladado en caso de emergencia.')
    U(doc, p2, 2, 'fs_cert_hijo', 400, 360, '6. Nombre del hijo(a) en la autorización de Educación Física.', ext=False)
    U(doc, p2, 2, 'fs_cert_curso', 560, 360, '6. Curso del hijo(a). Las líneas de puntos llegan casi al borde de la hoja.', ext=False)
    U(doc, p2, 2, 'fs_firma', 220, 586, '7. Firma del apoderado (manuscrita).', 'firma', ext=False)
    U(doc, p2, 2, 'fs_firma_rut', 210, 608, '7. RUT del apoderado.')
    U(doc, p2, 2, 'fs_fecha_dia', 163, 631, '7. Fecha: día.')
    U(doc, p2, 2, 'fs_fecha_mes', 195, 631, '7. Fecha: mes.')
    U(doc, p2, 2, 'fs_fecha_anio', 232, 631, '7. Fecha: año.')


BUILDERS = {
    'COMPROBANTE-DE-MATRICULA-2027-La-Florida': build_comprobante_matricula,
    'COMPROBANTE-CHEQUES-2027-La-Florida': build_cheques,
    'CONTRATO-MATRICULA-2027-La-Florida': build_contrato,
    'FICHA-DE-MATRICULA-2027-La-Florida': build_ficha_matricula,
    'Ficha-de-Salud-2027-La-Florida': build_salud,
}

COLORS = {'texto': (0.85, 0.1, 0.1), 'celda': (0.1, 0.35, 0.85), 'marca': (0.0, 0.55, 0.2), 'casilla': (0.0, 0.55, 0.2),
          'firma': (0.6, 0.2, 0.7), 'huella': (0.6, 0.2, 0.7)}

summary = {}
for doc, fn in BUILDERS.items():
    src = pymupdf.open(os.path.join(SRC, doc + '.pdf'))
    fn(src)
    fields = FIELDS[doc]
    ids = [f['id'] for f in fields]
    assert len(ids) == len(set(ids)), doc
    # bbox-only pdf + overlay pdf
    bb = pymupdf.open()
    ov = pymupdf.open(); ov.insert_pdf(src)
    for pi, page in enumerate(src):
        np_ = bb.new_page(width=page.rect.width, height=page.rect.height)
        np_.insert_text((20, 20), f'{doc} - página {pi + 1}/{len(src)} - bounding boxes de campos (pt, origen sup. izq.)', fontsize=7, color=(0.4, 0.4, 0.4))
        for target, fill_op in ((np_, 0.12), (ov[pi], 0.18)):
            for f in fields:
                if f['page'] != pi + 1: continue
                r = pymupdf.Rect(f['rect'])
                col = COLORS[f['tipo']]
                target.draw_rect(r, color=col, fill=col, fill_opacity=fill_op, width=0.6)
                fs = max(2.2, min(4.2, (r.width - 1.5) / (0.5 * len(f['id']))))
                target.insert_text((r.x0 + 0.8, r.y0 + fs + 0.3), f['id'], fontsize=fs, color=col)
    bb.save(os.path.join(OUT, doc + '_bbox.pdf'), garbage=3, deflate=True)
    ov.save(os.path.join(OUT, doc + '_bbox_sobre_original.pdf'), garbage=3, deflate=True)
    summary[doc] = dict(pages=[(p.rect.width, p.rect.height) for p in src], fields=[
        dict(id=f['id'], pagina=f['page'], x=round(f['rect'][0], 1), y=round(f['rect'][1], 1),
             ancho_max=round(f['rect'][2] - f['rect'][0], 1), alto_max=round(f['rect'][3] - f['rect'][1], 1),
             ancho_linea=round(f['linew'], 1) if f['linew'] else None, tipo=f['tipo'], observacion=f['obs']) for f in fields])
    with open(os.path.join(OUT, doc + '_campos.csv'), 'w', newline='', encoding='utf-8-sig') as fh:
        w = csv.DictWriter(fh, fieldnames=list(summary[doc]['fields'][0].keys()), delimiter=';')
        w.writeheader(); w.writerows(summary[doc]['fields'])

with open(os.path.join(OUT, 'campos.json'), 'w', encoding='utf-8') as fh:
    json.dump(summary, fh, ensure_ascii=False, indent=1)
for doc, s in summary.items():
    print(doc, len(s['fields']))

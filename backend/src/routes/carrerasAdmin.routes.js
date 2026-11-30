import { Router } from 'express';
import { db } from '../db.js';
import { verificarToken, soloAdmin } from '../middlewares/auth.js';

// Armar cada carrera a medida: datos, distancias (y las categorías están en config.routes.js)
const router = Router();
router.use(verificarToken, soloAdmin);

const TIPOS = ['trail', 'calle', 'ciclismo'];

// Categorías que se cargan si el admin elige "empezar con categorías estándar"
const CATEGORIAS_ESTANDAR = [
  ['Damas 18-29', 'F', 18, 29], ['Damas 30-39', 'F', 30, 39], ['Damas 40-49', 'F', 40, 49], ['Damas 50+', 'F', 50, 99],
  ['Caballeros 18-29', 'M', 18, 29], ['Caballeros 30-39', 'M', 30, 39], ['Caballeros 40-49', 'M', 40, 49], ['Caballeros 50+', 'M', 50, 99],
];

// =====================================================
// CARRERAS
// =====================================================

// Revisa los datos de una carrera. Devuelve el error o null.
function validarCarrera({ nombre, tipo, fecha, hora, lugar }) {
  if (!nombre || !nombre.trim()) return 'Poné el nombre de la carrera';
  if (!TIPOS.includes(tipo)) return 'Elegí el tipo de carrera';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) return 'Elegí la fecha';
  if (!/^\d{2}:\d{2}$/.test(hora || '')) return 'Elegí la hora de largada';
  if (!lugar || !lugar.trim()) return 'Poné el lugar';
  return null;
}

// POST /api/admin/carreras  -> crear carrera nueva
router.post('/carreras', async (req, res) => {
  const error = validarCarrera(req.body);
  if (error) return res.status(400).json({ error });

  const { nombre, tipo, fecha, hora, lugar, descripcion, categorias_estandar } = req.body;
  const [r] = await db.query(
    'INSERT INTO carreras (nombre, tipo, fecha, hora, lugar, descripcion) VALUES (?,?,?,?,?,?)',
    [nombre.trim(), tipo, fecha, hora, lugar.trim(), descripcion || null]
  );

  if (categorias_estandar) {
    for (const [n, sexo, min, max] of CATEGORIAS_ESTANDAR) {
      await db.query(
        'INSERT INTO categorias (carrera_id, nombre, sexo, edad_min, edad_max) VALUES (?,?,?,?,?)',
        [r.insertId, n, sexo, min, max]
      );
    }
  }
  res.status(201).json({ id: r.insertId });
});

// PUT /api/admin/carreras/:id  -> editar datos de la carrera
router.put('/carreras/:id', async (req, res) => {
  const error = validarCarrera(req.body);
  if (error) return res.status(400).json({ error });

  const { nombre, tipo, fecha, hora, lugar, descripcion } = req.body;
  const [r] = await db.query(
    'UPDATE carreras SET nombre = ?, tipo = ?, fecha = ?, hora = ?, lugar = ?, descripcion = ? WHERE id = ?',
    [nombre.trim(), tipo, fecha, hora, lugar.trim(), descripcion || null, req.params.id]
  );
  if (r.affectedRows === 0) return res.status(404).json({ error: 'Carrera no encontrada' });
  res.json({ ok: true });
});

// DELETE /api/admin/carreras/:id  -> solo si nadie pagó todavía
router.delete('/carreras/:id', async (req, res) => {
  const [[{ numeros }]] = await db.query('SELECT COUNT(*) AS numeros FROM inscripciones WHERE carrera_id = ?', [req.params.id]);
  if (numeros > 0) {
    return res.status(400).json({ error: `No se puede eliminar: ya tiene ${numeros} número(s) de corredor habilitados` });
  }
  await db.query('DELETE FROM carreras WHERE id = ?', [req.params.id]); // distancias y categorías se borran solas (CASCADE)
  res.json({ ok: true });
});

// =====================================================
// DISTANCIAS
// =====================================================

function validarDistancia({ nombre, km }) {
  if (!nombre || !nombre.trim()) return 'Poné un nombre para la distancia (ej: 21K)';
  const n = Number(km);
  if (!Number.isFinite(n) || n <= 0 || n > 1000) return 'Los kilómetros tienen que ser un número mayor a 0';
  return null;
}

// GET /api/admin/carreras/:id/distancias  -> con cuántos inscriptos tiene cada una
router.get('/carreras/:id/distancias', async (req, res) => {
  const [filas] = await db.query(
    `SELECT d.id, d.nombre, d.km, d.activa, COUNT(i.id) AS inscriptos
     FROM distancias d
     LEFT JOIN inscripciones i ON i.distancia_id = d.id
     WHERE d.carrera_id = ?
     GROUP BY d.id
     ORDER BY d.km DESC`,
    [req.params.id]
  );
  res.json(filas);
});

// POST /api/admin/carreras/:id/distancias  -> agregar
router.post('/carreras/:id/distancias', async (req, res) => {
  const error = validarDistancia(req.body);
  if (error) return res.status(400).json({ error });
  const [r] = await db.query(
    'INSERT INTO distancias (carrera_id, nombre, km) VALUES (?,?,?)',
    [req.params.id, req.body.nombre.trim(), Number(req.body.km)]
  );
  res.status(201).json({ id: r.insertId });
});

// PUT /api/admin/distancias/:id  -> editar nombre, km o dar de baja / reactivar
router.put('/distancias/:id', async (req, res) => {
  const error = validarDistancia(req.body);
  if (error) return res.status(400).json({ error });
  const activa = req.body.activa === false || req.body.activa === 0 ? 0 : 1;
  const [r] = await db.query(
    'UPDATE distancias SET nombre = ?, km = ?, activa = ? WHERE id = ?',
    [req.body.nombre.trim(), Number(req.body.km), activa, req.params.id]
  );
  if (r.affectedRows === 0) return res.status(404).json({ error: 'Distancia no encontrada' });
  res.json({ ok: true });
});

// DELETE /api/admin/distancias/:id  -> solo si no tiene inscriptos
router.delete('/distancias/:id', async (req, res) => {
  const [[{ inscriptos }]] = await db.query('SELECT COUNT(*) AS inscriptos FROM inscripciones WHERE distancia_id = ?', [req.params.id]);
  if (inscriptos > 0) {
    return res.status(400).json({ error: `No se puede eliminar: tiene ${inscriptos} inscripto(s). Podés darla de baja.` });
  }
  await db.query('DELETE FROM distancias WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

export default router;

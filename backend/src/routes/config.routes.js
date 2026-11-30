import { Router } from 'express';
import { db } from '../db.js';
import { verificarToken, soloAdmin } from '../middlewares/auth.js';

const router = Router();
router.use(verificarToken, soloAdmin); // solo el admin

// =====================================================
// CONFIGURACIÓN GENERAL
// =====================================================

// GET /api/admin/configuracion  -> { microfono_activo: true }
router.get('/configuracion', async (req, res) => {
  const [filas] = await db.query('SELECT clave, valor FROM configuracion');
  const config = {};
  for (const f of filas) config[f.clave] = f.valor;
  res.json({ microfono_activo: config.microfono_activo !== '0' });
});

// PUT /api/admin/configuracion  -> guarda los cambios
router.put('/configuracion', async (req, res) => {
  const { microfono_activo } = req.body;
  await db.query(
    `INSERT INTO configuracion (clave, valor) VALUES ('microfono_activo', ?)
     ON DUPLICATE KEY UPDATE valor = VALUES(valor)`,
    [microfono_activo ? '1' : '0']
  );
  res.json({ microfono_activo: Boolean(microfono_activo) });
});

// =====================================================
// CATEGORÍAS
// =====================================================

// Revisa que los datos de una categoría sean correctos. Devuelve el error o null.
function validarCategoria({ nombre, sexo, edad_min, edad_max }) {
  if (!nombre || !nombre.trim()) return 'Poné un nombre para la categoría';
  if (!['F', 'M'].includes(sexo)) return 'Elegí el sexo de la categoría';
  const min = Number(edad_min);
  const max = Number(edad_max);
  if (!Number.isInteger(min) || !Number.isInteger(max)) return 'Las edades tienen que ser números enteros';
  if (min < 0 || max > 120) return 'Las edades tienen que estar entre 0 y 120';
  if (min > max) return 'La edad mínima no puede ser mayor que la máxima';
  return null;
}

// GET /api/admin/carreras/:id/categorias  -> categorías con cuántos inscriptos tiene cada una
router.get('/carreras/:id/categorias', async (req, res) => {
  const [filas] = await db.query(
    `SELECT c.id, c.nombre, c.sexo, c.edad_min, c.edad_max, COUNT(i.id) AS inscriptos
     FROM categorias c
     LEFT JOIN inscripciones i ON i.categoria_id = c.id
     WHERE c.carrera_id = ?
     GROUP BY c.id
     ORDER BY c.sexo, c.edad_min`,
    [req.params.id]
  );
  res.json(filas);
});

// POST /api/admin/carreras/:id/categorias  -> agregar
router.post('/carreras/:id/categorias', async (req, res) => {
  const error = validarCategoria(req.body);
  if (error) return res.status(400).json({ error });

  const { nombre, sexo, edad_min, edad_max } = req.body;
  const [r] = await db.query(
    'INSERT INTO categorias (carrera_id, nombre, sexo, edad_min, edad_max) VALUES (?,?,?,?,?)',
    [req.params.id, nombre.trim(), sexo, edad_min, edad_max]
  );
  res.status(201).json({ id: r.insertId });
});

// PUT /api/admin/categorias/:id  -> editar
router.put('/categorias/:id', async (req, res) => {
  const error = validarCategoria(req.body);
  if (error) return res.status(400).json({ error });

  // Si ya tiene inscriptos, no se puede cambiar el sexo (quedarían mal ubicados)
  const [[actual]] = await db.query(
    'SELECT c.sexo, COUNT(i.id) AS inscriptos FROM categorias c LEFT JOIN inscripciones i ON i.categoria_id = c.id WHERE c.id = ? GROUP BY c.id',
    [req.params.id]
  );
  if (!actual) return res.status(404).json({ error: 'Categoría no encontrada' });
  if (actual.inscriptos > 0 && actual.sexo !== req.body.sexo) {
    return res.status(400).json({ error: 'No podés cambiar el sexo: la categoría ya tiene inscriptos' });
  }

  const { nombre, sexo, edad_min, edad_max } = req.body;
  await db.query(
    'UPDATE categorias SET nombre = ?, sexo = ?, edad_min = ?, edad_max = ? WHERE id = ?',
    [nombre.trim(), sexo, edad_min, edad_max, req.params.id]
  );
  res.json({ ok: true });
});

// DELETE /api/admin/categorias/:id  -> eliminar (solo si no tiene inscriptos)
router.delete('/categorias/:id', async (req, res) => {
  const [[{ inscriptos }]] = await db.query(
    'SELECT COUNT(*) AS inscriptos FROM inscripciones WHERE categoria_id = ?',
    [req.params.id]
  );
  if (inscriptos > 0) {
    return res.status(400).json({ error: `No se puede eliminar: tiene ${inscriptos} inscripto(s)` });
  }
  await db.query('DELETE FROM categorias WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

export default router;

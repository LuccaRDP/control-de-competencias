import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

// Junta cada carrera con sus distancias y categorías
async function armarCarrera(carrera) {
  const [distancias] = await db.query('SELECT id, nombre, km, activa FROM distancias WHERE carrera_id = ? ORDER BY km DESC', [carrera.id]);
  const [categorias] = await db.query('SELECT id, nombre, sexo, edad_min, edad_max FROM categorias WHERE carrera_id = ? ORDER BY sexo, edad_min', [carrera.id]);
  const [[{ inscriptos }]] = await db.query(
    "SELECT COUNT(*) AS inscriptos FROM inscripciones WHERE carrera_id = ? AND estado = 'inscripto'",
    [carrera.id]
  );
  return { ...carrera, distancias, categorias, inscriptos };
}

// GET /api/carreras  -> lista pública de carreras
router.get('/', async (req, res) => {
  const [carreras] = await db.query('SELECT * FROM carreras ORDER BY fecha');
  res.json(await Promise.all(carreras.map(armarCarrera)));
});

// GET /api/carreras/:id
router.get('/:id', async (req, res) => {
  const [[carrera]] = await db.query('SELECT * FROM carreras WHERE id = ?', [req.params.id]);
  if (!carrera) return res.status(404).json({ error: 'Carrera no encontrada' });
  res.json(await armarCarrera(carrera));
});

export default router;

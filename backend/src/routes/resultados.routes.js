import { Router } from 'express';
import { db } from '../db.js';

// Rutas PÚBLICAS: la tabla de tiempos que ve cualquier persona
const router = Router();

// GET /api/resultados/:carreraId
// Devuelve la carrera y TODOS los inscriptos con su tiempo (si ya llegaron).
// No se muestran DNI, teléfono ni email: son datos privados.
router.get('/:carreraId', async (req, res) => {
  const [[carrera]] = await db.query(
    'SELECT id, nombre, fecha, lugar, estado, largada_ms, fin_ms FROM carreras WHERE id = ?',
    [req.params.carreraId]
  );
  if (!carrera) return res.status(404).json({ error: 'Carrera no encontrada' });

  const [corredores] = await db.query(
    `SELECT i.dorsal, i.nombre, i.apellido, i.sexo, i.localidad, i.team,
            d.id AS distancia_id, d.nombre AS distancia, d.km,
            cat.nombre AS categoria, l.tiempo_ms
     FROM inscripciones i
     JOIN distancias d   ON d.id = i.distancia_id
     JOIN categorias cat ON cat.id = i.categoria_id
     LEFT JOIN llegadas l ON l.inscripcion_id = i.id
     WHERE i.carrera_id = ? AND i.estado = 'inscripto'
     ORDER BY l.tiempo_ms IS NULL, l.tiempo_ms, i.dorsal`,
    [carrera.id]
  );

  res.json({ carrera, corredores, ahora: Date.now() });
});

export default router;

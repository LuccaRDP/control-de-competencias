import { Router } from 'express';
import { db } from '../db.js';
import { verificarToken, soloAdmin } from '../middlewares/auth.js';

const router = Router();
router.use(verificarToken, soloAdmin); // todo esto es solo para el admin

// =====================================================
// DORSALES Y PAGOS
// =====================================================

// Código de 4 caracteres sin letras que se confunden (sin 0/O, 1/I/L)
function generarCodigo() {
  const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let codigo = '';
  for (let i = 0; i < 4; i++) codigo += letras[Math.floor(Math.random() * letras.length)];
  return codigo;
}

// GET /api/admin/carreras/:id/dorsales  -> todos los números (habilitados e inscriptos)
router.get('/carreras/:id/dorsales', async (req, res) => {
  const [filas] = await db.query(
    `SELECT id, dorsal, codigo, estado, nota, nombre, apellido, habilitado_en, inscripto_en
     FROM inscripciones WHERE carrera_id = ? ORDER BY dorsal`,
    [req.params.id]
  );
  res.json(filas);
});

// POST /api/admin/carreras/:id/dorsales  -> habilitar números cuando alguien paga
// body: { cantidad: 1, nota: "Pagó Juan Pérez" }
router.post('/carreras/:id/dorsales', async (req, res) => {
  const cantidad = Math.min(Math.max(Number(req.body.cantidad) || 1, 1), 200);
  const nota = req.body.nota?.trim() || null;

  const [[carrera]] = await db.query('SELECT id FROM carreras WHERE id = ?', [req.params.id]);
  if (!carrera) return res.status(404).json({ error: 'Carrera no encontrada' });

  const [[{ ultimo }]] = await db.query(
    'SELECT COALESCE(MAX(dorsal), 0) AS ultimo FROM inscripciones WHERE carrera_id = ?',
    [carrera.id]
  );

  const nuevos = [];
  for (let n = 1; n <= cantidad; n++) {
    const dorsal = ultimo + n;
    const codigo = generarCodigo();
    await db.query(
      'INSERT INTO inscripciones (carrera_id, dorsal, codigo, nota) VALUES (?,?,?,?)',
      [carrera.id, dorsal, codigo, nota]
    );
    nuevos.push({ dorsal, codigo });
  }
  res.status(201).json(nuevos);
});

// DELETE /api/admin/dorsales/:id  -> borrar un número que todavía no se usó
router.delete('/dorsales/:id', async (req, res) => {
  const [r] = await db.query(
    "DELETE FROM inscripciones WHERE id = ? AND estado = 'habilitado'",
    [req.params.id]
  );
  if (r.affectedRows === 0) {
    return res.status(400).json({ error: 'Solo se pueden borrar números que todavía no se usaron' });
  }
  res.json({ ok: true });
});

// =====================================================
// PARTICIPANTES (los que ya completaron sus datos)
// =====================================================
router.get('/carreras/:id/participantes', async (req, res) => {
  const [filas] = await db.query(
    `SELECT i.id AS inscripcion_id, i.dorsal,
            i.nombre, i.apellido, i.dni, i.email, i.telefono, i.sexo, i.localidad, i.team, i.fecha_nacimiento,
            TIMESTAMPDIFF(YEAR, i.fecha_nacimiento, CURDATE()) AS edad,
            d.id AS distancia_id, d.nombre AS distancia, d.km,
            cat.id AS categoria_id, cat.nombre AS categoria,
            l.tiempo_ms
     FROM inscripciones i
     JOIN distancias d   ON d.id = i.distancia_id
     JOIN categorias cat ON cat.id = i.categoria_id
     LEFT JOIN llegadas l ON l.inscripcion_id = i.id
     WHERE i.carrera_id = ? AND i.estado = 'inscripto'
     ORDER BY i.dorsal`,
    [req.params.id]
  );
  res.json(filas);
});

// =====================================================
// CRONÓMETRO Y LLEGADAS
// =====================================================

// GET /api/admin/carreras/:id/llegadas  -> lista de llegadas en orden
router.get('/carreras/:id/llegadas', async (req, res) => {
  const [filas] = await db.query(
    `SELECT l.id, l.tiempo_ms, l.hora_ms, l.video_seg, l.metodo,
            i.dorsal, i.nombre, i.apellido, i.sexo, d.nombre AS distancia, cat.nombre AS categoria
     FROM llegadas l
     JOIN inscripciones i ON i.id = l.inscripcion_id
     JOIN distancias d    ON d.id = i.distancia_id
     JOIN categorias cat  ON cat.id = i.categoria_id
     WHERE l.carrera_id = ?
     ORDER BY l.tiempo_ms`,
    [req.params.id]
  );
  res.json(filas);
});

// POST /api/admin/carreras/:id/largada  -> arranca el cronómetro
router.post('/carreras/:id/largada', async (req, res) => {
  const [[carrera]] = await db.query('SELECT * FROM carreras WHERE id = ?', [req.params.id]);
  if (!carrera) return res.status(404).json({ error: 'Carrera no encontrada' });
  if (carrera.estado === 'en_curso') return res.status(400).json({ error: 'La carrera ya largó' });

  const largada = Date.now();
  await db.query(
    "UPDATE carreras SET estado = 'en_curso', largada_ms = ?, fin_ms = NULL WHERE id = ?",
    [largada, carrera.id]
  );
  res.json({ largada_ms: largada });
});

// POST /api/admin/carreras/:id/finalizar  -> detiene el cronómetro
router.post('/carreras/:id/finalizar', async (req, res) => {
  const fin = Date.now();
  await db.query("UPDATE carreras SET estado = 'finalizada', fin_ms = ? WHERE id = ?", [fin, req.params.id]);
  res.json({ fin_ms: fin });
});

// POST /api/admin/carreras/:id/reiniciar  -> borra llegadas y vuelve a inscripción (para pruebas)
router.post('/carreras/:id/reiniciar', async (req, res) => {
  await db.query('DELETE FROM llegadas WHERE carrera_id = ?', [req.params.id]);
  await db.query(
    "UPDATE carreras SET estado = 'inscripcion', largada_ms = NULL, fin_ms = NULL WHERE id = ?",
    [req.params.id]
  );
  res.json({ ok: true });
});

// POST /api/admin/carreras/:id/llegadas  -> GUARDA UNA LLEGADA
// El tiempo se calcula acá, en el momento exacto en que llega el pedido (cuando apretás Enter)
router.post('/carreras/:id/llegadas', async (req, res) => {
  const ahora = Date.now(); // lo primero: capturar la hora
  const { dorsal, metodo, video_seg } = req.body;

  const [[carrera]] = await db.query('SELECT * FROM carreras WHERE id = ?', [req.params.id]);
  if (!carrera || carrera.estado !== 'en_curso') {
    return res.status(400).json({ error: 'La carrera no está en curso' });
  }

  const [[insc]] = await db.query(
    "SELECT id FROM inscripciones WHERE carrera_id = ? AND dorsal = ? AND estado = 'inscripto'",
    [carrera.id, dorsal]
  );
  if (!insc) return res.status(404).json({ error: `No hay un corredor inscripto con el dorsal ${dorsal}` });

  try {
    const tiempo = ahora - Number(carrera.largada_ms);
    await db.query(
      'INSERT INTO llegadas (carrera_id, inscripcion_id, hora_ms, tiempo_ms, video_seg, metodo) VALUES (?,?,?,?,?,?)',
      [carrera.id, insc.id, ahora, tiempo, video_seg ?? null, metodo === 'voz' ? 'voz' : 'teclado']
    );
    res.status(201).json({ tiempo_ms: tiempo });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: `El dorsal ${dorsal} ya tiene llegada registrada` });
    }
    console.error(err);
    res.status(500).json({ error: 'Error al guardar la llegada' });
  }
});

// DELETE /api/admin/llegadas/:id  -> borrar una llegada cargada por error
router.delete('/llegadas/:id', async (req, res) => {
  await db.query('DELETE FROM llegadas WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

export default router;

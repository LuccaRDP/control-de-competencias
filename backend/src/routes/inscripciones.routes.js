import { Router } from 'express';
import { db } from '../db.js';

// Rutas PÚBLICAS: el corredor se inscribe sin cuenta, con su dorsal + código
const router = Router();

// Busca el dorsal habilitado y revisa el código. Devuelve { fila } o { error }.
async function buscarHabilitado(carrera_id, dorsal, codigo) {
  const [[carrera]] = await db.query('SELECT * FROM carreras WHERE id = ?', [carrera_id]);
  if (!carrera) return { error: 'Carrera no encontrada' };
  if (carrera.estado !== 'inscripcion') return { error: 'Las inscripciones de esta carrera están cerradas' };

  const [[fila]] = await db.query(
    'SELECT * FROM inscripciones WHERE carrera_id = ? AND dorsal = ?',
    [carrera_id, Number(dorsal)]
  );
  // Mismo mensaje si no existe o si el código está mal: así no se puede adivinar qué números existen
  if (!fila || fila.codigo !== String(codigo || '').trim().toUpperCase()) {
    return { error: 'El número de corredor o el código no son correctos' };
  }
  if (fila.estado === 'inscripto') return { error: 'Este número ya fue usado para inscribirse' };
  return { fila, carrera };
}

// POST /api/inscripciones/validar  -> paso 1: revisa número + código
router.post('/validar', async (req, res) => {
  const { carrera_id, dorsal, codigo } = req.body;
  const r = await buscarHabilitado(carrera_id, dorsal, codigo);
  if (r.error) return res.status(400).json({ error: r.error });
  res.json({ ok: true, dorsal: r.fila.dorsal });
});

// POST /api/inscripciones  -> paso 2: guarda los datos del corredor
router.post('/', async (req, res) => {
  const { carrera_id, dorsal, codigo, nombre, apellido, dni, fecha_nacimiento, sexo,
          telefono, email, localidad, team, distancia_id, categoria_id } = req.body;

  const r = await buscarHabilitado(carrera_id, dorsal, codigo);
  if (r.error) return res.status(400).json({ error: r.error });

  if (!nombre || !apellido || !dni || !fecha_nacimiento || !sexo || !distancia_id || !categoria_id) {
    return res.status(400).json({ error: 'Completá todos los campos obligatorios' });
  }

  // La distancia y la categoría tienen que ser de ESA carrera
  const [[dist]] = await db.query('SELECT id, activa FROM distancias WHERE id = ? AND carrera_id = ?', [distancia_id, carrera_id]);
  const [[cat]] = await db.query('SELECT * FROM categorias WHERE id = ? AND carrera_id = ?', [categoria_id, carrera_id]);
  if (!dist || !cat) return res.status(400).json({ error: 'Distancia o categoría inválida' });
  if (!dist.activa) return res.status(400).json({ error: 'Esa distancia ya no está disponible' });
  if (cat.sexo !== sexo) return res.status(400).json({ error: 'Esa categoría no corresponde al sexo elegido' });

  try {
    await db.query(
      `UPDATE inscripciones SET
         estado = 'inscripto', inscripto_en = NOW(),
         nombre = ?, apellido = ?, dni = ?, fecha_nacimiento = ?, sexo = ?,
         telefono = ?, email = ?, localidad = ?, team = ?, distancia_id = ?, categoria_id = ?
       WHERE id = ? AND estado = 'habilitado'`,
      [nombre.trim(), apellido.trim(), String(dni).trim(), fecha_nacimiento, sexo,
       telefono, email, localidad, team, distancia_id, categoria_id, r.fila.id]
    );
    res.status(201).json({ mensaje: '¡Inscripción confirmada!', dorsal: r.fila.dorsal });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Ya hay una inscripción con ese DNI en esta carrera' });
    }
    console.error(err);
    res.status(500).json({ error: 'Error al inscribir' });
  }
});

export default router;

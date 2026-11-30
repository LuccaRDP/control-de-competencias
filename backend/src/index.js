import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import 'dotenv/config';
import { db } from './db.js';

import authRoutes from './routes/auth.routes.js';
import carrerasRoutes from './routes/carreras.routes.js';
import inscripcionesRoutes from './routes/inscripciones.routes.js';
import adminRoutes from './routes/admin.routes.js';
import configRoutes from './routes/config.routes.js';
import resultadosRoutes from './routes/resultados.routes.js';
import carrerasAdminRoutes from './routes/carrerasAdmin.routes.js';

const app = express();
app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/carreras', carrerasRoutes);
app.use('/api/inscripciones', inscripcionesRoutes);
app.use('/api/resultados', resultadosRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin', configRoutes);
app.use('/api/admin', carrerasAdminRoutes);

// Hora del servidor: el cronómetro del front se sincroniza con esto
app.get('/api/hora', (req, res) => res.json({ ahora: Date.now() }));

// Crea el usuario administrador si todavía no existe
async function crearAdmin() {
  const email = process.env.ADMIN_EMAIL || 'admin@carreras.com';
  const [[existe]] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
  if (existe) return;

  const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
  await db.query(
    "INSERT INTO usuarios (nombre, email, password_hash) VALUES ('Administrador', ?, ?)",
    [email, hash]
  );
  console.log(`👤 Admin creado: ${email}`);
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  try {
    await crearAdmin();
    console.log(`✅ Servidor en http://localhost:${PORT}`);
  } catch (err) {
    console.error('❌ No se pudo conectar a MySQL. Revisá el archivo .env', err.message);
  }
});

import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db.js';
import { verificarToken } from '../middlewares/auth.js';

// Login SOLO para administradores. Los corredores no tienen cuenta.
const router = Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const [[usuario]] = await db.query('SELECT * FROM usuarios WHERE email = ?', [String(email).toLowerCase()]);

  if (!usuario || !(await bcrypt.compare(password, usuario.password_hash))) {
    return res.status(400).json({ error: 'Email o contraseña incorrectos' });
  }

  const token = jwt.sign(
    { id: usuario.id, rol: 'admin', nombre: usuario.nombre },
    process.env.JWT_SECRET,
    { expiresIn: '12h' }
  );
  res.json({ token, usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: 'admin' } });
});

// GET /api/auth/yo  -> datos del admin logueado
router.get('/yo', verificarToken, async (req, res) => {
  const [[u]] = await db.query('SELECT id, nombre, email FROM usuarios WHERE id = ?', [req.usuario.id]);
  if (!u) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json({ ...u, rol: 'admin' });
});

export default router;

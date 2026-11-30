import jwt from 'jsonwebtoken';

// 1) Verifica que el usuario esté logueado (que mande un token válido)
export function verificarToken(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Tenés que iniciar sesión' });

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET); // { id, rol, nombre }
    next();
  } catch {
    res.status(401).json({ error: 'Sesión vencida, volvé a iniciar sesión' });
  }
}

// 2) Deja pasar solo al administrador
export function soloAdmin(req, res, next) {
  if (req.usuario.rol !== 'admin') {
    return res.status(403).json({ error: 'Solo el administrador puede hacer esto' });
  }
  next();
}

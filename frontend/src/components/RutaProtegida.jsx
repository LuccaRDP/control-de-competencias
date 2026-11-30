import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

// Si el admin no está logueado -> al login.
export default function RutaProtegida({ rol, children }) {
  const usuario = useAuthStore((s) => s.usuario);
  if (!usuario || usuario.rol !== rol) return <Navigate to="/login" replace />;
  return children;
}

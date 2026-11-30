import { NavLink, Outlet, useHref, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import Logo from './Logo';

export default function LayoutAdmin() {
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const sitio = useHref('/');

  return (
    <div className="layout-admin">
      <aside className="sidebar">
        <Logo claro />
        <p className="sidebar-titulo">Panel de control</p>
        <nav>
          <NavLink to="/admin/carreras">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 22V4a1 1 0 0 1 1-1h10l-2 4 2 4H5" /></svg>
            Carreras
          </NavLink>
          <NavLink to="/admin/participantes">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></svg>
            Participantes
          </NavLink>
          <NavLink to="/admin/dorsales">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></svg>
            Números y pagos
          </NavLink>
          <NavLink to="/admin/cronometro">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2 2M9 2h6" /></svg>
            Cronómetro y llegadas
          </NavLink>
          <NavLink to="/admin/configuracion">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
            Configuración
          </NavLink>
        </nav>
        <a className="sidebar-sitio" href={sitio} target="_blank" rel="noreferrer">Ver sitio público ↗</a>
        <button className="sidebar-salir" onClick={() => { logout(); navigate('/login'); }}>
          Cerrar sesión
        </button>
      </aside>
      <main className="contenido-admin">
        <Outlet />
      </main>
    </div>
  );
}

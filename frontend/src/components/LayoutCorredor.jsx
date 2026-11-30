import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import Logo from './Logo';

export default function LayoutCorredor() {
  const { usuario, logout } = useAuthStore();
  const navigate = useNavigate();

  function salir() {
    logout();
    navigate('/login');
  }

  return (
    <div className="layout-corredor">
      <header className="topbar">
        <Logo claro />
        <nav>
          <NavLink to="/carreras">Carreras</NavLink>
          <NavLink to="/mis-inscripciones">Mis inscripciones</NavLink>
        </nav>
        <div className="topbar-usuario">
          <span className="avatar">{usuario.nombre[0]}{usuario.apellido[0]}</span>
          <span className="ocultar-movil">{usuario.nombre}</span>
          <button className="btn-texto" onClick={salir}>Salir</button>
        </div>
      </header>
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  );
}

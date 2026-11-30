import { Link, NavLink, Outlet } from 'react-router-dom';
import Logo from './Logo';

// Marco del sitio público: barra de arriba + contenido + pie
export default function LayoutPublico() {
  return (
    <div className="layout-publico">
      <header className="topbar">
        <Link to="/"><Logo claro /></Link>
        <nav>
          <NavLink to="/" end>Carreras</NavLink>
          <NavLink to="/inscripcion">Inscribirme</NavLink>
          <NavLink to="/resultados">Resultados</NavLink>
        </nav>
      </header>
      <main className="contenido">
        <Outlet />
      </main>
      <footer className="pie">
        <span>Sistema Carreras · cronometraje</span>
        <Link to="/login">Acceso organizador</Link>
      </footer>
    </div>
  );
}

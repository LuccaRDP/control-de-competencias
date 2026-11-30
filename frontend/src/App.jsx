import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import RutaProtegida from './components/RutaProtegida';
import LayoutPublico from './components/LayoutPublico';
import LayoutAdmin from './components/LayoutAdmin';

import Login from './pages/Login';
import Carreras from './pages/publico/Carreras';
import Inscripcion from './pages/publico/Inscripcion';
import Resultados from './pages/publico/Resultados';
import Participantes from './pages/admin/Participantes';
import Dorsales from './pages/admin/Dorsales';
import Cronometro from './pages/admin/Cronometro';
import Configuracion from './pages/admin/Configuracion';
import CarrerasAdmin from './pages/admin/Carreras';

// Cada vez que se entra a "Inscribirme" el formulario arranca de cero
function InscripcionNueva() {
  const location = useLocation();
  return <Inscripcion key={location.key} />;
}

export default function App() {
  return (
    <Routes>
      {/* SITIO PÚBLICO: no hace falta loguearse */}
      <Route element={<LayoutPublico />}>
        <Route path="/" element={<Carreras />} />
        <Route path="/inscripcion" element={<InscripcionNueva />} />
        <Route path="/resultados" element={<Resultados />} />
        <Route path="/resultados/:id" element={<Resultados />} />
      </Route>

      {/* Login solo para el administrador */}
      <Route path="/login" element={<Login />} />

      {/* PANEL DEL ADMIN */}
      <Route element={<RutaProtegida rol="admin"><LayoutAdmin /></RutaProtegida>}>
        <Route path="/admin" element={<Navigate to="/admin/participantes" replace />} />
        <Route path="/admin/carreras" element={<CarrerasAdmin />} />
        <Route path="/admin/participantes" element={<Participantes />} />
        <Route path="/admin/dorsales" element={<Dorsales />} />
        <Route path="/admin/cronometro" element={<Cronometro />} />
        <Route path="/admin/configuracion" element={<Configuracion />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

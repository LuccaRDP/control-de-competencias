import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuthStore } from '../store/authStore';
import Logo from '../components/Logo';

const VACIO = {
  nombre: '', apellido: '', dni: '', fecha_nacimiento: '', sexo: '',
  telefono: '', localidad: '', team: '', email: '', password: '', repetir: '',
};

export default function Registro() {
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  // Un solo handler para todos los inputs (usa el "name" de cada uno)
  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setError('');
    if (form.password !== form.repetir) return setError('Las contraseñas no coinciden');

    setCargando(true);
    try {
      const { repetir, ...datos } = form;
      const data = await api('/auth/registro', { method: 'POST', body: datos });
      login(data.token, data.usuario);
      navigate('/carreras');
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="auth">
      <section className="auth-portada auth-portada-chica">
        <Logo claro />
        <div>
          <h1>Sumate a<br />la largada.</h1>
          <p>Creá tu cuenta una sola vez y usala para inscribirte en todas las carreras.</p>
        </div>
      </section>

      <section className="auth-form-lado">
        <form className="auth-form auth-form-ancho" onSubmit={enviar}>
          <h2>Crear cuenta de corredor</h2>
          <p className="texto-suave">Estos datos aparecen en tu inscripción y en los resultados.</p>

          <h4 className="form-seccion">Datos personales</h4>
          <div className="grid-2">
            <label>Nombre *<input name="nombre" value={form.nombre} onChange={cambiar} required /></label>
            <label>Apellido *<input name="apellido" value={form.apellido} onChange={cambiar} required /></label>
            <label>DNI *<input name="dni" value={form.dni} onChange={cambiar} required inputMode="numeric" /></label>
            <label>Fecha de nacimiento *<input type="date" name="fecha_nacimiento" value={form.fecha_nacimiento} onChange={cambiar} required /></label>
            <label>Sexo *
              <select name="sexo" value={form.sexo} onChange={cambiar} required>
                <option value="">Elegí...</option>
                <option value="F">Femenino</option>
                <option value="M">Masculino</option>
              </select>
            </label>
            <label>Teléfono<input name="telefono" value={form.telefono} onChange={cambiar} placeholder="381..." /></label>
            <label>Localidad<input name="localidad" value={form.localidad} onChange={cambiar} /></label>
            <label>Team / club<input name="team" value={form.team} onChange={cambiar} placeholder="Opcional" /></label>
          </div>

          <h4 className="form-seccion">Datos de acceso</h4>
          <label>Email *<input type="email" name="email" value={form.email} onChange={cambiar} required /></label>
          <div className="grid-2">
            <label>Contraseña *<input type="password" name="password" value={form.password} onChange={cambiar} required minLength={6} /></label>
            <label>Repetir contraseña *<input type="password" name="repetir" value={form.repetir} onChange={cambiar} required /></label>
          </div>

          {error && <div className="alerta alerta-error">{error}</div>}

          <button className="btn btn-primario btn-bloque" disabled={cargando}>
            {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
          <p className="auth-cambio">¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link></p>
        </form>
      </section>
    </div>
  );
}

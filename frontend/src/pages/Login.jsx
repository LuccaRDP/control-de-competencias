import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuthStore } from '../store/authStore';
import Logo from '../components/Logo';

// Login SOLO para el organizador / administrador
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } });
      login(data.token, data.usuario);
      navigate('/admin/participantes');
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="auth">
      <section className="auth-portada">
        <Logo claro />
        <div>
          <h1>Cada segundo<br />cuenta.</h1>
          <p>Panel del organizador: pagos, participantes, cronómetro en la meta y resultados al instante.</p>
        </div>
        <div className="auth-stats">
          <div><strong>0,1 s</strong><span>precisión</span></div>
          <div><strong>🎙 + ⌨</strong><span>carga por voz o teclado</span></div>
          <div><strong>100%</strong><span>con video de respaldo</span></div>
        </div>
      </section>

      <section className="auth-form-lado">
        <form className="auth-form" onSubmit={enviar}>
          <h2>Acceso organizador</h2>
          <p className="texto-suave">Los corredores no necesitan cuenta: se inscriben con su número y código.</p>

          <label>Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </label>
          <label>Contraseña
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>

          {error && <div className="alerta alerta-error">{error}</div>}

          <button className="btn btn-primario btn-bloque" disabled={cargando}>
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </button>

          <p className="auth-cambio"><Link to="/">← Volver al sitio</Link></p>
        </form>
      </section>
    </div>
  );
}

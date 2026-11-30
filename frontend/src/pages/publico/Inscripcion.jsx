import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../api';
import { dorsalTxt, edadDesde } from '../../utils/formato';

const DATOS_VACIOS = {
  nombre: '', apellido: '', dni: '', fecha_nacimiento: '', sexo: '',
  telefono: '', email: '', localidad: '', team: '', distancia_id: null, categoria_id: '',
};

// Inscripción en 3 pasos, SIN crear cuenta:
// 1) número de corredor + código  2) datos personales  3) confirmación
export default function Inscripcion() {
  const [params] = useSearchParams();
  const [carreras, setCarreras] = useState([]);
  const [paso, setPaso] = useState(1);
  const [acceso, setAcceso] = useState({
    carrera_id: params.get('carrera') || '',
    dorsal: params.get('dorsal') || '',
    codigo: params.get('codigo') || '',
  });
  const [datos, setDatos] = useState(DATOS_VACIOS);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Solo las carreras con inscripción abierta
  useEffect(() => {
    api('/carreras').then((lista) => setCarreras(lista.filter((c) => c.estado === 'inscripcion')));
  }, []);

  // Si el link ya trae carrera + número + código, validamos solo
  useEffect(() => {
    if (acceso.carrera_id && acceso.dorsal && acceso.codigo) validar();
  }, []);

  const carrera = carreras.find((c) => c.id === Number(acceso.carrera_id));

  // ---------- Paso 1 ----------
  async function validar(e) {
    e?.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await api('/inscripciones/validar', {
        method: 'POST',
        body: { carrera_id: Number(acceso.carrera_id), dorsal: Number(acceso.dorsal), codigo: acceso.codigo },
      });
      setPaso(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  // ---------- Paso 2 ----------
  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const edad = datos.fecha_nacimiento ? edadDesde(datos.fecha_nacimiento) : null;
  const categorias = carrera ? carrera.categorias.filter((c) => c.sexo === datos.sexo) : [];
  const sugerida = categorias.find((c) => edad !== null && edad >= c.edad_min && edad <= c.edad_max);

  // Cuando cambia el sexo o la edad, proponemos la categoría que corresponde
  useEffect(() => {
    setDatos((d) => ({ ...d, categoria_id: sugerida ? String(sugerida.id) : '' }));
  }, [datos.sexo, datos.fecha_nacimiento, carrera?.id]);

  async function inscribir(e) {
    e.preventDefault();
    setError('');
    if (!datos.distancia_id) return setError('Elegí la distancia');
    if (!datos.categoria_id) return setError('Elegí tu categoría');
    setEnviando(true);
    try {
      await api('/inscripciones', {
        method: 'POST',
        body: {
          ...datos,
          categoria_id: Number(datos.categoria_id),
          carrera_id: Number(acceso.carrera_id),
          dorsal: Number(acceso.dorsal),
          codigo: acceso.codigo,
        },
      });
      setPaso(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="inscripcion-pagina">
      <div className="pasos">
        {['Tu número', 'Tus datos', 'Listo'].map((t, i) => (
          <div key={t} className={`paso ${paso === i + 1 ? 'actual' : ''} ${paso > i + 1 ? 'hecho' : ''}`}>
            <span>{paso > i + 1 ? '✓' : i + 1}</span>{t}
          </div>
        ))}
      </div>

      {/* ===== PASO 1 ===== */}
      {paso === 1 && (
        <form className="panel tarjeta-form" onSubmit={validar}>
          <p className="sobretitulo">Paso 1</p>
          <h2>Ingresá tu número de corredor</h2>
          <p className="texto-suave">Te lo envió el organizador cuando pagaste la inscripción, junto con un código de 4 letras.</p>

          <label>Carrera
            <select value={acceso.carrera_id} onChange={(e) => setAcceso({ ...acceso, carrera_id: e.target.value })} required>
              <option value="">Elegí la carrera...</option>
              {carreras.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </label>
          <div className="grid-2">
            <label>Número de corredor
              <input className="input-grande" inputMode="numeric" placeholder="0032" value={acceso.dorsal}
                onChange={(e) => setAcceso({ ...acceso, dorsal: e.target.value.replace(/\D/g, '') })} required />
            </label>
            <label>Código
              <input className="input-grande" placeholder="K7P2" maxLength={6} value={acceso.codigo}
                onChange={(e) => setAcceso({ ...acceso, codigo: e.target.value.toUpperCase() })} required />
            </label>
          </div>

          {error && <div className="alerta alerta-error">{error}</div>}
          <button className="btn btn-primario btn-bloque" disabled={enviando}>
            {enviando ? 'Verificando...' : 'Continuar'}
          </button>
          <p className="texto-suave chico centrado">¿Todavía no pagaste? Contactá al organizador de la carrera.</p>
        </form>
      )}

      {/* ===== PASO 2 ===== */}
      {paso === 2 && carrera && (
        <form className="panel tarjeta-form tarjeta-form-ancha" onSubmit={inscribir}>
          <div className="encabezado-form">
            <div>
              <p className="sobretitulo">Paso 2 · {carrera.nombre}</p>
              <h2>Completá tus datos</h2>
            </div>
            <div className="dorsal-mini"><span>Tu número</span><strong>{dorsalTxt(acceso.dorsal)}</strong></div>
          </div>

          <h4 className="form-seccion">Datos personales</h4>
          <div className="grid-2">
            <label>Nombre *<input name="nombre" value={datos.nombre} onChange={cambiar} required /></label>
            <label>Apellido *<input name="apellido" value={datos.apellido} onChange={cambiar} required /></label>
            <label>DNI *<input name="dni" value={datos.dni} onChange={cambiar} inputMode="numeric" required /></label>
            <label>Fecha de nacimiento *<input type="date" name="fecha_nacimiento" value={datos.fecha_nacimiento} onChange={cambiar} required /></label>
            <label>Sexo *
              <select name="sexo" value={datos.sexo} onChange={cambiar} required>
                <option value="">Elegí...</option>
                <option value="F">Femenino</option>
                <option value="M">Masculino</option>
              </select>
            </label>
            <label>Teléfono<input name="telefono" value={datos.telefono} onChange={cambiar} placeholder="381..." /></label>
            <label>Email<input type="email" name="email" value={datos.email} onChange={cambiar} /></label>
            <label>Localidad<input name="localidad" value={datos.localidad} onChange={cambiar} /></label>
            <label>Team / club<input name="team" value={datos.team} onChange={cambiar} placeholder="Opcional" /></label>
          </div>

          <h4 className="form-seccion">Distancia *</h4>
          <div className="opciones-distancia">
            {carrera.distancias.filter((d) => d.activa).map((d) => (
              <button key={d.id} type="button"
                className={`opcion ${datos.distancia_id === d.id ? 'activa' : ''}`}
                onClick={() => setDatos({ ...datos, distancia_id: d.id })}>
                <strong>{d.nombre}</strong><span>{Number(d.km)} km</span>
              </button>
            ))}
          </div>

          <h4 className="form-seccion">Categoría *</h4>
          {!datos.sexo ? (
            <p className="texto-suave chico">Elegí primero tu sexo y fecha de nacimiento.</p>
          ) : (
            <select name="categoria_id" value={datos.categoria_id} onChange={cambiar} required>
              <option value="">Elegí...</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}{c.id === sugerida?.id ? '  (según tu edad)' : ''}</option>
              ))}
            </select>
          )}

          {error && <div className="alerta alerta-error">{error}</div>}
          <button className="btn btn-primario btn-bloque" disabled={enviando}>
            {enviando ? 'Guardando...' : 'Confirmar inscripción'}
          </button>
        </form>
      )}

      {/* ===== PASO 3 ===== */}
      {paso === 3 && carrera && (
        <div className="panel tarjeta-form confirmacion">
          <p className="sobretitulo">¡Inscripción confirmada!</p>
          <div className="dorsal-grande">
            <span>{carrera.nombre}</span>
            <strong>{dorsalTxt(acceso.dorsal)}</strong>
            <span>{datos.nombre} {datos.apellido}</span>
          </div>
          <p className="texto-suave">
            Guardá tu número. El día de la carrera vas a poder ver tu tiempo en la sección Resultados.
          </p>
          <Link to={`/resultados/${carrera.id}`} className="btn btn-primario btn-bloque">Ver lista de inscriptos</Link>
        </div>
      )}
    </div>
  );
}

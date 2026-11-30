import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useAuthStore } from '../../store/authStore';
import { dorsalTxt, edadDesde, fechaLarga, sexoTxt } from '../../utils/formato';

const ETIQUETA_TIPO = { trail: 'Trail running', calle: 'Calle', ciclismo: 'Ciclismo' };

export default function Carreras() {
  const [carreras, setCarreras] = useState([]);
  const [mias, setMias] = useState([]);
  const [elegida, setElegida] = useState(null); // carrera abierta en el formulario
  const [error, setError] = useState('');

  async function cargar() {
    try {
      const [lista, inscripciones] = await Promise.all([api('/carreras'), api('/inscripciones/mias')]);
      setCarreras(lista);
      setMias(inscripciones);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { cargar(); }, []);

  const inscripcionDe = (carreraId) => mias.find((m) => m.carrera_id === carreraId);

  return (
    <>
      <div className="encabezado-pagina">
        <div>
          <p className="sobretitulo">Temporada 2026</p>
          <h1>Próximas carreras</h1>
        </div>
      </div>

      {error && <div className="alerta alerta-error">{error}</div>}

      <div className="grid-carreras">
        {carreras.map((c) => {
          const insc = inscripcionDe(c.id);
          return (
            <article key={c.id} className="tarjeta-carrera">
              <div className={`portada portada-${c.tipo}`}>
                <span className="chip chip-oscuro">{ETIQUETA_TIPO[c.tipo]}</span>
                <div className="portada-fecha">
                  <strong>{c.fecha.split('-')[2]}</strong>
                  <span>{new Date(c.fecha + 'T00:00').toLocaleDateString('es-AR', { month: 'short' })}</span>
                </div>
              </div>
              <div className="tarjeta-cuerpo">
                <h3>{c.nombre}</h3>
                <p className="dato">📍 {c.lugar}</p>
                <p className="dato">🕖 {fechaLarga(c.fecha)} · {c.hora} h</p>
                <p className="texto-suave">{c.descripcion}</p>
                <div className="chips">
                  {c.distancias.map((d) => <span key={d.id} className="chip">{d.nombre}</span>)}
                </div>
                <div className="tarjeta-pie">
                  <span className="texto-suave">{c.inscriptos} inscriptos</span>
                  {insc ? (
                    <Link to="/mis-inscripciones" className="btn btn-exito">✓ Inscripto · #{dorsalTxt(insc.dorsal)}</Link>
                  ) : c.estado !== 'inscripcion' ? (
                    <span className="chip">Inscripción cerrada</span>
                  ) : (
                    <button className="btn btn-primario" onClick={() => setElegida(c)}>Inscribirme</button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {elegida && (
        <FormularioInscripcion
          carrera={elegida}
          onCerrar={() => setElegida(null)}
          onListo={() => { cargar(); }}
        />
      )}
    </>
  );
}

// ---------------------------------------------------------------
// Ventana para elegir distancia y categoría
// ---------------------------------------------------------------
function FormularioInscripcion({ carrera, onCerrar, onListo }) {
  const usuario = useAuthStore((s) => s.usuario);
  const edad = edadDesde(usuario.fecha_nacimiento);

  // Solo las categorías del sexo del corredor
  const categorias = carrera.categorias.filter((c) => c.sexo === usuario.sexo);
  const sugerida = categorias.find((c) => edad >= c.edad_min && edad <= c.edad_max);

  const [distanciaId, setDistanciaId] = useState(null);
  const [categoriaId, setCategoriaId] = useState(sugerida?.id ?? '');
  const [error, setError] = useState('');
  const [dorsal, setDorsal] = useState(null); // cuando se confirma
  const [enviando, setEnviando] = useState(false);

  async function confirmar() {
    setError('');
    if (!distanciaId || !categoriaId) return setError('Elegí la distancia y la categoría');
    setEnviando(true);
    try {
      const r = await api('/inscripciones', {
        method: 'POST',
        body: { carrera_id: carrera.id, distancia_id: distanciaId, categoria_id: Number(categoriaId) },
      });
      setDorsal(r.dorsal);
      onListo();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-cerrar" onClick={onCerrar}>✕</button>

        {dorsal ? (
          <div className="confirmacion">
            <p className="sobretitulo">¡Inscripción confirmada!</p>
            <div className="dorsal-grande">
              <span>{carrera.nombre}</span>
              <strong>{dorsalTxt(dorsal)}</strong>
              <span>{usuario.nombre} {usuario.apellido}</span>
            </div>
            <p className="texto-suave">Este es tu número de corredor. Lo vas a ver también en "Mis inscripciones".</p>
            <button className="btn btn-primario btn-bloque" onClick={onCerrar}>Listo</button>
          </div>
        ) : (
          <>
            <p className="sobretitulo">Inscripción</p>
            <h2>{carrera.nombre}</h2>

            <h4 className="form-seccion">Tus datos</h4>
            <div className="datos-corredor">
              <div><span>Corredor</span><strong>{usuario.nombre} {usuario.apellido}</strong></div>
              <div><span>DNI</span><strong>{usuario.dni}</strong></div>
              <div><span>Sexo</span><strong>{sexoTxt(usuario.sexo)}</strong></div>
              <div><span>Edad</span><strong>{edad} años</strong></div>
              <div><span>Localidad</span><strong>{usuario.localidad || '-'}</strong></div>
              <div><span>Team</span><strong>{usuario.team || 'Libre'}</strong></div>
            </div>

            <h4 className="form-seccion">1. Elegí la distancia</h4>
            <div className="opciones-distancia">
              {carrera.distancias.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`opcion ${distanciaId === d.id ? 'activa' : ''}`}
                  onClick={() => setDistanciaId(d.id)}
                >
                  <strong>{d.nombre}</strong>
                  <span>{Number(d.km)} km</span>
                </button>
              ))}
            </div>

            <h4 className="form-seccion">2. Elegí tu categoría</h4>
            <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
              <option value="">Elegí...</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}{c.id === sugerida?.id ? '  (sugerida por tu edad)' : ''}
                </option>
              ))}
            </select>

            {error && <div className="alerta alerta-error">{error}</div>}

            <button className="btn btn-primario btn-bloque" onClick={confirmar} disabled={enviando}>
              {enviando ? 'Confirmando...' : 'Confirmar inscripción'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

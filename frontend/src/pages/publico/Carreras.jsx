import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { fechaLarga } from '../../utils/formato';

const ETIQUETA_TIPO = { trail: 'Trail running', calle: 'Calle', ciclismo: 'Ciclismo' };

export default function Carreras() {
  const [carreras, setCarreras] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/carreras').then(setCarreras).catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <section className="hero">
        <div>
          <p className="sobretitulo">Temporada 2026</p>
          <h1>Corré. Nosotros<br />medimos cada segundo.</h1>
          <p>¿Ya pagaste tu inscripción? Completá tus datos con el número y el código que te dio el organizador.</p>
          <div className="hero-botones">
            <Link to="/inscripcion" className="btn btn-primario">Completar mi inscripción</Link>
            <Link to="/resultados" className="btn btn-fantasma">Ver resultados</Link>
          </div>
        </div>
      </section>

      <div className="encabezado-pagina">
        <h2>Próximas carreras</h2>
      </div>

      {error && <div className="alerta alerta-error">{error}</div>}

      <div className="grid-carreras">
        {carreras.map((c) => (
          <article key={c.id} className="tarjeta-carrera">
            <div className={`portada portada-${c.tipo}`}>
              <span className="chip chip-oscuro">{ETIQUETA_TIPO[c.tipo]}</span>
              {c.estado === 'en_curso' && <span className="chip chip-vivo">● EN VIVO</span>}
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
                {c.distancias.filter((d) => d.activa).map((d) => <span key={d.id} className="chip">{d.nombre}</span>)}
              </div>
              <div className="tarjeta-pie">
                <span className="texto-suave">{c.inscriptos} inscriptos</span>
                <div className="botones-fila">
                  <Link to={`/resultados/${c.id}`} className="btn btn-fantasma-claro">Resultados</Link>
                  {c.estado === 'inscripcion' && (
                    <Link to={`/inscripcion?carrera=${c.id}`} className="btn btn-primario">Inscribirme</Link>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

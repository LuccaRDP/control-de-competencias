import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { dorsalTxt, fechaLarga, formatoTiempo, ritmo } from '../../utils/formato';

const ESTADO = {
  inscripcion: { texto: 'Próxima', clase: 'chip-info' },
  en_curso: { texto: 'En carrera', clase: 'chip-vivo' },
  finalizada: { texto: 'Finalizada', clase: 'chip' },
};

export default function MisInscripciones() {
  const [lista, setLista] = useState(null);

  useEffect(() => {
    api('/inscripciones/mias').then(setLista).catch(() => setLista([]));
  }, []);

  if (!lista) return <p className="texto-suave">Cargando...</p>;

  return (
    <>
      <div className="encabezado-pagina">
        <div>
          <p className="sobretitulo">Tu historial</p>
          <h1>Mis inscripciones</h1>
        </div>
      </div>

      {lista.length === 0 && (
        <div className="vacio">
          <p>Todavía no te inscribiste en ninguna carrera.</p>
          <Link to="/carreras" className="btn btn-primario">Ver carreras</Link>
        </div>
      )}

      <div className="lista-inscripciones">
        {lista.map((i) => (
          <article key={i.id} className="inscripcion">
            <div className="inscripcion-dorsal">
              <span>Dorsal</span>
              <strong>{dorsalTxt(i.dorsal)}</strong>
            </div>
            <div className="inscripcion-info">
              <span className={`chip ${ESTADO[i.estado].clase}`}>{ESTADO[i.estado].texto}</span>
              <h3>{i.carrera}</h3>
              <p className="texto-suave">{fechaLarga(i.fecha)} · {i.hora} h · {i.lugar}</p>
              <div className="chips">
                <span className="chip">{i.distancia}</span>
                <span className="chip">{i.categoria}</span>
              </div>
            </div>
            <div className="inscripcion-tiempo">
              <span>Tu tiempo</span>
              <strong>{i.tiempo_ms ? formatoTiempo(i.tiempo_ms, false) : '--:--:--'}</strong>
              {i.tiempo_ms && <small>{ritmo(i.tiempo_ms, i.km)}</small>}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

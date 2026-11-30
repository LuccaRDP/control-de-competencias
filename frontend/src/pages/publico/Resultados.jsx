import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api';
import { dorsalTxt, formatoTiempo, ritmo } from '../../utils/formato';

// Tabla pública de tiempos. Cualquiera la ve, sin loguearse.
export default function Resultados() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [carreras, setCarreras] = useState([]);
  const [datos, setDatos] = useState(null);       // { carrera, corredores, ahora }
  const [desfase, setDesfase] = useState(0);
  const [ahora, setAhora] = useState(Date.now());
  const [distanciaId, setDistanciaId] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('');

  // Lista de carreras para las pestañas. Si no hay una elegida, vamos a la primera.
  useEffect(() => {
    api('/carreras').then((lista) => {
      setCarreras(lista);
      if (!id && lista.length) navigate(`/resultados/${lista[0].id}`, { replace: true });
    });
  }, [id]);

  const carreraInfo = carreras.find((c) => c.id === Number(id));

  async function cargar() {
    if (!id) return;
    const r = await api(`/resultados/${id}`);
    setDatos(r);
    setDesfase(r.ahora - Date.now());
  }

  // Al cambiar de carrera: cargamos y elegimos la primera distancia
  useEffect(() => {
    setDatos(null);
    setDistanciaId(null);
    setCategoria('');
    cargar();
  }, [id]);

  // Pestañas: las distancias activas, más las dadas de baja que igual tienen corredores
  const distanciasVisibles = carreraInfo && datos
    ? carreraInfo.distancias.filter((d) => d.activa || datos.corredores.some((c) => c.distancia_id === d.id))
    : [];

  useEffect(() => {
    if (distanciasVisibles.length && !distanciasVisibles.some((d) => d.id === distanciaId)) {
      setDistanciaId(distanciasVisibles[0].id);
    }
  }, [carreraInfo, datos]);

  // EN VIVO: si la carrera está en curso, recargamos cada 10 segundos y movemos el reloj
  const enCurso = datos?.carrera.estado === 'en_curso';
  useEffect(() => {
    if (!enCurso) return;
    const recarga = setInterval(cargar, 10000);
    const reloj = setInterval(() => setAhora(Date.now()), 1000);
    return () => { clearInterval(recarga); clearInterval(reloj); };
  }, [enCurso, id]);

  // Posiciones dentro de la distancia elegida (general y por categoría)
  const tabla = useMemo(() => {
    if (!datos) return [];
    const deLaDistancia = datos.corredores.filter((c) => c.distancia_id === distanciaId);
    const porCategoria = {};
    let puesto = 0;
    return deLaDistancia.map((c) => {
      if (c.tiempo_ms == null) return { ...c, puesto: null, puestoCat: null };
      puesto++;
      porCategoria[c.categoria] = (porCategoria[c.categoria] || 0) + 1;
      return { ...c, puesto, puestoCat: porCategoria[c.categoria] };
    });
  }, [datos, distanciaId]);

  // Filtros de búsqueda (después de calcular posiciones, así el puesto es el real)
  const texto = busqueda.toLowerCase().trim();
  const visibles = tabla.filter((c) =>
    (!categoria || c.categoria === categoria) &&
    (!texto || `${c.nombre} ${c.apellido}`.toLowerCase().includes(texto) || dorsalTxt(c.dorsal).includes(texto))
  );

  const podio = tabla.filter((c) => c.puesto && c.puesto <= 3);
  const llegaron = tabla.filter((c) => c.puesto).length;
  const categoriasDeTabla = [...new Set(tabla.map((c) => c.categoria))].sort();
  const distancia = carreraInfo?.distancias.find((d) => d.id === distanciaId);

  function estadoSinTiempo() {
    if (datos.carrera.estado === 'en_curso') return <span className="chip chip-info">En carrera</span>;
    if (datos.carrera.estado === 'finalizada') return <span className="chip">Sin tiempo</span>;
    return <span className="chip">Inscripto</span>;
  }

  return (
    <>
      <div className="encabezado-pagina">
        <div>
          <p className="sobretitulo">Clasificación</p>
          <h1>Resultados</h1>
        </div>
        <div className="selector-carrera">
          {carreras.map((c) => (
            <button key={c.id} className={c.id === Number(id) ? 'activa' : ''} onClick={() => navigate(`/resultados/${c.id}`)}>
              {c.nombre}
            </button>
          ))}
        </div>
      </div>

      {datos && carreraInfo && (
        <>
          {/* Encabezado de la carrera */}
          <section className={`banda-resultados ${enCurso ? 'reloj-vivo' : ''}`}>
            <div>
              {enCurso && <span className="chip chip-vivo">● EN VIVO</span>}
              {datos.carrera.estado === 'finalizada' && <span className="chip chip-oscuro">RESULTADOS OFICIALES</span>}
              {datos.carrera.estado === 'inscripcion' && <span className="chip chip-info">INSCRIPCIÓN ABIERTA</span>}
              <h2>{datos.carrera.nombre}</h2>
              <p>{datos.carrera.lugar}</p>
            </div>
            {enCurso && (
              <div className="banda-reloj">
                <span>Tiempo de carrera</span>
                <strong>{formatoTiempo(ahora + desfase - datos.carrera.largada_ms, false)}</strong>
              </div>
            )}
          </section>

          {/* Pestañas de distancia */}
          <div className="pestanas">
            {distanciasVisibles.map((d) => (
              <button key={d.id} className={d.id === distanciaId ? 'activa' : ''} onClick={() => { setDistanciaId(d.id); setCategoria(''); }}>
                {d.nombre}
                <small>{datos.corredores.filter((c) => c.distancia_id === d.id).length}</small>
              </button>
            ))}
          </div>

          {/* Podio */}
          {podio.length > 0 && (
            <div className="podio">
              {podio.map((c) => (
                <div key={c.dorsal} className={`podio-tarjeta podio-tarjeta-${c.puesto}`}>
                  <span className="podio-puesto">{c.puesto}°</span>
                  <div>
                    <strong>{c.nombre} {c.apellido}</strong>
                    <p>{c.categoria}</p>
                  </div>
                  <span className="podio-tiempo">{formatoTiempo(c.tiempo_ms, false)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="panel">
            <div className="filtros filtros-2">
              <input className="buscador" placeholder="Buscate por nombre o número de corredor..."
                value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
              <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                <option value="">Todas las categorías</option>
                {categoriasDeTabla.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <p className="texto-suave chico">
              {distancia?.nombre} · {llegaron} de {tabla.length} corredores con tiempo
              {enCurso && ' · se actualiza sola cada 10 segundos'}
            </p>

            <div className="tabla-contenedor">
              <table className="tabla tabla-resultados">
                <thead>
                  <tr><th>Pos.</th><th className="col-ocultable">Dorsal</th><th>Corredor</th><th className="col-ocultable">Categoría</th><th className="col-ocultable">Pos. cat.</th><th>Tiempo</th><th className="col-ocultable">Ritmo</th></tr>
                </thead>
                <tbody>
                  {visibles.map((c) => (
                    <tr key={c.dorsal}>
                      <td>{c.puesto ? <span className={`puesto ${c.puesto <= 3 ? `podio-${c.puesto}` : ''}`}>{c.puesto}</span> : '—'}</td>
                      <td className="col-ocultable"><span className="dorsal">{dorsalTxt(c.dorsal)}</span></td>
                      <td>
                        <strong>{c.apellido}, {c.nombre}</strong>
                        <div className="texto-suave chico">{[c.team, c.localidad].filter(Boolean).join(' · ') || ' '}</div>
                        {/* En el celular: dorsal y categoría van debajo del nombre */}
                        <div className="solo-movil chico">
                          <span className="dorsal">{dorsalTxt(c.dorsal)}</span> {c.categoria}{c.puestoCat ? ` · ${c.puestoCat}°` : ''}
                        </div>
                      </td>
                      <td className="col-ocultable">{c.categoria}</td>
                      <td className="col-ocultable">{c.puestoCat ? `${c.puestoCat}°` : '—'}</td>
                      <td className="tiempo">
                        {c.tiempo_ms != null ? formatoTiempo(c.tiempo_ms, false) : estadoSinTiempo()}
                        {c.tiempo_ms != null && <div className="solo-movil texto-suave chico">{ritmo(c.tiempo_ms, c.km)}</div>}
                      </td>
                      <td className="col-ocultable texto-suave">{c.tiempo_ms != null ? ritmo(c.tiempo_ms, c.km) : ''}</td>
                    </tr>
                  ))}
                  {visibles.length === 0 && (
                    <tr><td colSpan="7" className="tabla-vacia">No hay corredores para mostrar</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api';
import { dorsalTxt, formatoTiempo } from '../../utils/formato';
import SelectorCarrera from '../../components/SelectorCarrera';

export default function Participantes() {
  const [carrera, setCarrera] = useState(null);
  const [participantes, setParticipantes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [distancia, setDistancia] = useState('');
  const [categoria, setCategoria] = useState('');

  useEffect(() => {
    if (!carrera) return;
    setDistancia('');
    setCategoria('');
    api(`/admin/carreras/${carrera.id}/participantes`).then(setParticipantes);
  }, [carrera]);

  // Filtrado: se recalcula solo cuando cambia algo de esto
  const filtrados = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();
    return participantes.filter((p) =>
      (!distancia || p.distancia_id === Number(distancia)) &&
      (!categoria || p.categoria_id === Number(categoria)) &&
      (!texto ||
        `${p.nombre} ${p.apellido}`.toLowerCase().includes(texto) ||
        p.dni.includes(texto) ||
        dorsalTxt(p.dorsal).includes(texto))
    );
  }, [participantes, busqueda, distancia, categoria]);

  const llegaron = participantes.filter((p) => p.tiempo_ms).length;

  return (
    <>
      <div className="encabezado-pagina">
        <div>
          <p className="sobretitulo">Verificación</p>
          <h1>Participantes</h1>
        </div>
        <SelectorCarrera valor={carrera} onCambiar={setCarrera} />
      </div>

      {carrera && (
        <>
          <div className="stats">
            <div className="stat"><span>Inscriptos</span><strong>{participantes.length}</strong></div>
            {carrera.distancias.map((d) => (
              <div className="stat" key={d.id}>
                <span>{d.nombre}</span>
                <strong>{participantes.filter((p) => p.distancia_id === d.id).length}</strong>
              </div>
            ))}
            <div className="stat stat-acento"><span>Llegaron</span><strong>{llegaron}</strong></div>
          </div>

          <div className="panel">
            <div className="filtros">
              <input
                className="buscador"
                placeholder="Buscar por nombre, DNI o dorsal..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
              <select value={distancia} onChange={(e) => setDistancia(e.target.value)}>
                <option value="">Todas las distancias</option>
                {carrera.distancias.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
              </select>
              <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                <option value="">Todas las categorías</option>
                {carrera.categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>

            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Dorsal</th><th>Corredor</th><th>DNI</th><th>Sexo</th><th>Edad</th>
                    <th>Distancia</th><th>Categoría</th><th>Localidad</th><th>Team</th><th>Teléfono</th><th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((p) => (
                    <tr key={p.inscripcion_id}>
                      <td><span className="dorsal">{dorsalTxt(p.dorsal)}</span></td>
                      <td>
                        <strong>{p.apellido}, {p.nombre}</strong>
                        <div className="texto-suave chico">{p.email}</div>
                      </td>
                      <td>{p.dni}</td>
                      <td>{p.sexo}</td>
                      <td>{p.edad}</td>
                      <td><span className="chip">{p.distancia}</span></td>
                      <td>{p.categoria}</td>
                      <td>{p.localidad || '-'}</td>
                      <td>{p.team || 'Libre'}</td>
                      <td>{p.telefono || '-'}</td>
                      <td>
                        {p.tiempo_ms
                          ? <span className="chip chip-exito">{formatoTiempo(p.tiempo_ms, false)}</span>
                          : <span className="chip">Inscripto</span>}
                      </td>
                    </tr>
                  ))}
                  {filtrados.length === 0 && (
                    <tr><td colSpan="11" className="tabla-vacia">No hay participantes con esos filtros</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="texto-suave chico">Mostrando {filtrados.length} de {participantes.length}</p>
          </div>
        </>
      )}
    </>
  );
}

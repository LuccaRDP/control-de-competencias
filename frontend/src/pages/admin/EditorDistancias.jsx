import { useEffect, useState } from 'react';
import { api } from '../../api';

const DISTANCIA_VACIA = { nombre: '', km: '' };

// Agregar, editar, dar de baja y eliminar las distancias de UNA carrera
export default function EditorDistancias({ carreraId, onCambio }) {
  const [distancias, setDistancias] = useState([]);
  const [nueva, setNueva] = useState(DISTANCIA_VACIA);
  const [editando, setEditando] = useState(null);
  const [borrando, setBorrando] = useState(null);
  const [aviso, setAviso] = useState(null);

  async function cargar() {
    setDistancias(await api(`/admin/carreras/${carreraId}/distancias`));
  }

  useEffect(() => {
    setEditando(null);
    setBorrando(null);
    setAviso(null);
    cargar();
  }, [carreraId]);

  async function ejecutar(accion, textoOk) {
    try {
      await accion();
      setAviso({ tipo: 'ok', texto: textoOk });
      await cargar();
      onCambio?.(); // avisa a la página para que actualice la lista de carreras
      return true;
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message });
      return false;
    }
  }

  async function agregar(e) {
    e.preventDefault();
    const ok = await ejecutar(
      () => api(`/admin/carreras/${carreraId}/distancias`, { method: 'POST', body: { nombre: nueva.nombre, km: Number(nueva.km) } }),
      `Distancia ${nueva.nombre} agregada`
    );
    if (ok) setNueva(DISTANCIA_VACIA);
  }

  async function guardarEdicion() {
    const ok = await ejecutar(
      () => api(`/admin/distancias/${editando.id}`, {
        method: 'PUT', body: { nombre: editando.nombre, km: Number(editando.km), activa: Boolean(editando.activa) },
      }),
      'Cambios guardados'
    );
    if (ok) setEditando(null);
  }

  // Dar de baja o volver a activar
  async function cambiarEstado(d) {
    const activa = !d.activa;
    await ejecutar(
      () => api(`/admin/distancias/${d.id}`, { method: 'PUT', body: { nombre: d.nombre, km: Number(d.km), activa } }),
      activa ? `${d.nombre} activada de nuevo` : `${d.nombre} dada de baja: ya no aparece para inscribirse`
    );
  }

  async function eliminar(d) {
    await ejecutar(() => api(`/admin/distancias/${d.id}`, { method: 'DELETE' }), `Distancia ${d.nombre} eliminada`);
    setBorrando(null);
  }

  // Al escribir los km, propone el nombre (21.1 -> "21K") si todavía está vacío
  function cambiarKm(valor) {
    const sugerido = valor ? `${Math.round(Number(valor))}K` : '';
    const nombreAuto = !nueva.nombre || nueva.nombre === `${Math.round(Number(nueva.km))}K`;
    setNueva({ km: valor, nombre: nombreAuto ? sugerido : nueva.nombre });
  }

  return (
    <section className="panel">
      <div className="panel-titulo">
        <h3>Distancias</h3>
        <span className="texto-suave">{distancias.filter((d) => d.activa).length} activas</span>
      </div>

      <form className="form-distancia" onSubmit={agregar}>
        <label>Kilómetros
          <input type="number" step="0.1" min="0.1" value={nueva.km} placeholder="Ej: 21.1" onChange={(e) => cambiarKm(e.target.value)} required />
        </label>
        <label>Nombre que ve el corredor
          <input value={nueva.nombre} placeholder="Ej: 21K" onChange={(e) => setNueva({ ...nueva, nombre: e.target.value })} required />
        </label>
        <button className="btn btn-primario">+ Agregar</button>
      </form>

      {aviso && <div className={`alerta ${aviso.tipo === 'ok' ? 'alerta-ok' : 'alerta-error'}`}>{aviso.texto}</div>}

      <div className="tabla-contenedor" style={{ marginTop: 16 }}>
        <table className="tabla">
          <thead>
            <tr><th>Nombre</th><th>Kilómetros</th><th>Estado</th><th>Inscriptos</th><th></th></tr>
          </thead>
          <tbody>
            {distancias.map((d) =>
              editando?.id === d.id ? (
                <tr key={d.id} className="fila-editando">
                  <td><input value={editando.nombre} onChange={(e) => setEditando({ ...editando, nombre: e.target.value })} /></td>
                  <td><input type="number" step="0.1" value={editando.km} onChange={(e) => setEditando({ ...editando, km: e.target.value })} style={{ width: 100 }} /></td>
                  <td>{d.activa ? 'Activa' : 'De baja'}</td>
                  <td>{d.inscriptos}</td>
                  <td className="acciones">
                    <button className="btn btn-primario btn-chico" onClick={guardarEdicion}>Guardar</button>
                    <button className="btn btn-fantasma-claro btn-chico" onClick={() => setEditando(null)}>Cancelar</button>
                  </td>
                </tr>
              ) : (
                <tr key={d.id} className={d.activa ? '' : 'fila-baja'}>
                  <td><strong>{d.nombre}</strong></td>
                  <td>{Number(d.km)} km</td>
                  <td>{d.activa ? <span className="chip chip-exito">Activa</span> : <span className="chip">De baja</span>}</td>
                  <td>{d.inscriptos}</td>
                  <td className="acciones">
                    {borrando === d.id ? (
                      <>
                        <span className="texto-suave chico">¿Eliminar?</span>
                        <button className="btn btn-peligro btn-chico" onClick={() => eliminar(d)}>Sí</button>
                        <button className="btn btn-fantasma-claro btn-chico" onClick={() => setBorrando(null)}>No</button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-fantasma-claro btn-chico" onClick={() => cambiarEstado(d)}>
                          {d.activa ? 'Dar de baja' : 'Reactivar'}
                        </button>
                        <button className="btn-icono" title="Editar" onClick={() => { setBorrando(null); setEditando({ ...d }); }}>✎</button>
                        <button
                          className="btn-icono btn-icono-peligro"
                          title={d.inscriptos > 0 ? 'Tiene inscriptos: podés darla de baja' : 'Eliminar'}
                          disabled={d.inscriptos > 0}
                          onClick={() => { setEditando(null); setBorrando(d.id); }}
                        >✕</button>
                      </>
                    )}
                  </td>
                </tr>
              )
            )}
            {distancias.length === 0 && (
              <tr><td colSpan="5" className="tabla-vacia">Agregá la primera distancia de la carrera</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="texto-suave chico">
        <strong>Dar de baja</strong>: la distancia deja de aparecer para inscribirse, pero los que ya están inscriptos la mantienen.
        Solo se puede <strong>eliminar</strong> si no tiene inscriptos.
      </p>
    </section>
  );
}

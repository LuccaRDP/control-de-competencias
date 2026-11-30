import { useEffect, useState } from 'react';
import { api } from '../../api';

const CATEGORIA_VACIA = { nombre: '', sexo: 'F', edad_min: '', edad_max: '' };

// Agregar, editar y eliminar las categorías de UNA carrera
export default function EditorCategorias({ carreraId }) {
  const [categorias, setCategorias] = useState([]);
  const [nueva, setNueva] = useState(CATEGORIA_VACIA);
  const [editando, setEditando] = useState(null);  // { id, nombre, sexo, edad_min, edad_max }
  const [borrando, setBorrando] = useState(null);  // id de la que se está por borrar
  const [aviso, setAviso] = useState(null);        // { tipo, texto }

  async function cargar() {
    setCategorias(await api(`/admin/carreras/${carreraId}/categorias`));
  }

  useEffect(() => {
    setEditando(null);
    setBorrando(null);
    setAviso(null);
    cargar();
  }, [carreraId]);

  // Envuelve cada acción: muestra el resultado y recarga la lista
  async function ejecutar(accion, textoOk) {
    try {
      await accion();
      setAviso({ tipo: 'ok', texto: textoOk });
      await cargar();
      return true;
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message });
      return false;
    }
  }

  async function agregar(e) {
    e.preventDefault();
    const ok = await ejecutar(
      () => api(`/admin/carreras/${carreraId}/categorias`, { method: 'POST', body: aNumeros(nueva) }),
      `Categoría "${nueva.nombre}" agregada`
    );
    if (ok) setNueva(CATEGORIA_VACIA);
  }

  async function guardarEdicion() {
    const ok = await ejecutar(
      () => api(`/admin/categorias/${editando.id}`, { method: 'PUT', body: aNumeros(editando) }),
      'Cambios guardados'
    );
    if (ok) setEditando(null);
  }

  async function eliminar(cat) {
    await ejecutar(() => api(`/admin/categorias/${cat.id}`, { method: 'DELETE' }), `Categoría "${cat.nombre}" eliminada`);
    setBorrando(null);
  }

  return (
    <section className="panel">
      <div className="panel-titulo">
        <h3>Categorías</h3>
        <span className="texto-suave">{categorias.length} categorías</span>
      </div>

      {/* Formulario para agregar */}
      <form className="form-categoria" onSubmit={agregar}>
        <label>Nombre
          <input value={nueva.nombre} placeholder="Ej: Damas 60+" onChange={(e) => setNueva({ ...nueva, nombre: e.target.value })} required />
        </label>
        <label>Sexo
          <select value={nueva.sexo} onChange={(e) => setNueva({ ...nueva, sexo: e.target.value })}>
            <option value="F">Femenino</option>
            <option value="M">Masculino</option>
          </select>
        </label>
        <label>Edad mín.
          <input type="number" min="0" max="120" value={nueva.edad_min} onChange={(e) => setNueva({ ...nueva, edad_min: e.target.value })} required />
        </label>
        <label>Edad máx.
          <input type="number" min="0" max="120" value={nueva.edad_max} onChange={(e) => setNueva({ ...nueva, edad_max: e.target.value })} required />
        </label>
        <button className="btn btn-primario">+ Agregar</button>
      </form>

      {aviso && <div className={`alerta ${aviso.tipo === 'ok' ? 'alerta-ok' : 'alerta-error'}`}>{aviso.texto}</div>}

      <div className="tabla-contenedor" style={{ marginTop: 16 }}>
        <table className="tabla">
          <thead>
            <tr><th>Nombre</th><th>Sexo</th><th>Edades</th><th>Inscriptos</th><th></th></tr>
          </thead>
          <tbody>
            {categorias.map((c) =>
              editando?.id === c.id ? (
                <tr key={c.id} className="fila-editando">
                  <td><input value={editando.nombre} onChange={(e) => setEditando({ ...editando, nombre: e.target.value })} /></td>
                  <td>
                    <select value={editando.sexo} onChange={(e) => setEditando({ ...editando, sexo: e.target.value })}>
                      <option value="F">F</option>
                      <option value="M">M</option>
                    </select>
                  </td>
                  <td>
                    <div className="rango">
                      <input type="number" value={editando.edad_min} onChange={(e) => setEditando({ ...editando, edad_min: e.target.value })} />
                      <span>a</span>
                      <input type="number" value={editando.edad_max} onChange={(e) => setEditando({ ...editando, edad_max: e.target.value })} />
                    </div>
                  </td>
                  <td>{c.inscriptos}</td>
                  <td className="acciones">
                    <button className="btn btn-primario btn-chico" onClick={guardarEdicion}>Guardar</button>
                    <button className="btn btn-fantasma-claro btn-chico" onClick={() => setEditando(null)}>Cancelar</button>
                  </td>
                </tr>
              ) : (
                <tr key={c.id}>
                  <td><strong>{c.nombre}</strong></td>
                  <td><span className="chip">{c.sexo === 'F' ? 'Femenino' : 'Masculino'}</span></td>
                  <td>{c.edad_min} a {c.edad_max} años</td>
                  <td>{c.inscriptos}</td>
                  <td className="acciones">
                    {borrando === c.id ? (
                      <>
                        <span className="texto-suave chico">¿Eliminar?</span>
                        <button className="btn btn-peligro btn-chico" onClick={() => eliminar(c)}>Sí</button>
                        <button className="btn btn-fantasma-claro btn-chico" onClick={() => setBorrando(null)}>No</button>
                      </>
                    ) : (
                      <>
                        <button className="btn-icono" title="Editar" onClick={() => { setBorrando(null); setEditando({ ...c }); }}>✎</button>
                        <button
                          className="btn-icono btn-icono-peligro"
                          title={c.inscriptos > 0 ? 'Tiene inscriptos: no se puede eliminar' : 'Eliminar'}
                          disabled={c.inscriptos > 0}
                          onClick={() => { setEditando(null); setBorrando(c.id); }}
                        >✕</button>
                      </>
                    )}
                  </td>
                </tr>
              )
            )}
            {categorias.length === 0 && (
              <tr><td colSpan="5" className="tabla-vacia">Esta carrera no tiene categorías todavía</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="texto-suave chico">Una categoría con inscriptos se puede editar, pero no eliminar.</p>
    </section>
  );
}

// Los inputs devuelven texto: pasamos las edades a número antes de mandarlas
function aNumeros(cat) {
  return { nombre: cat.nombre, sexo: cat.sexo, edad_min: Number(cat.edad_min), edad_max: Number(cat.edad_max) };
}

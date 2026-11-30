import { useEffect, useState } from 'react';
import { api } from '../../api';
import { fechaLarga } from '../../utils/formato';
import EditorDistancias from './EditorDistancias';
import EditorCategorias from './EditorCategorias';

const TIPOS = { trail: 'Trail running', calle: 'Calle', ciclismo: 'Ciclismo' };
const CARRERA_VACIA = { nombre: '', tipo: 'calle', fecha: '', hora: '08:00', lugar: '', descripcion: '' };

// Armar cada carrera a medida con el organizador: datos, distancias y categorías
export default function CarrerasAdmin() {
  const [carreras, setCarreras] = useState([]);
  const [elegidaId, setElegidaId] = useState(null);   // null = ninguna, 'nueva' = creando
  const [form, setForm] = useState(CARRERA_VACIA);
  const [estandar, setEstandar] = useState(true);     // cargar categorías estándar al crear
  const [aviso, setAviso] = useState(null);
  const [borrando, setBorrando] = useState(false);

  async function cargarLista(seleccionar) {
    const lista = await api('/carreras');
    setCarreras(lista);
    const id = seleccionar ?? elegidaId ?? lista[0]?.id ?? null;
    if (id !== 'nueva') elegir(lista.find((c) => c.id === id) ?? lista[0]);
  }

  useEffect(() => { cargarLista(); }, []);

  // Solo vuelve a traer la lista (sin tocar el formulario)
  async function refrescarLista() {
    setCarreras(await api('/carreras'));
  }

  function elegir(carrera) {
    setAviso(null);
    setBorrando(false);
    if (!carrera) { setElegidaId(null); return; }
    setElegidaId(carrera.id);
    setForm({
      nombre: carrera.nombre, tipo: carrera.tipo, fecha: carrera.fecha, hora: carrera.hora,
      lugar: carrera.lugar, descripcion: carrera.descripcion || '',
    });
  }

  function nueva() {
    setAviso(null);
    setBorrando(false);
    setElegidaId('nueva');
    setForm(CARRERA_VACIA);
    setEstandar(true);
  }

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function guardar(e) {
    e.preventDefault();
    try {
      if (elegidaId === 'nueva') {
        const r = await api('/admin/carreras', { method: 'POST', body: { ...form, categorias_estandar: estandar } });
        await cargarLista(r.id);
        setAviso({ tipo: 'ok', texto: 'Carrera creada. Ahora agregale las distancias.' });
      } else {
        await api(`/admin/carreras/${elegidaId}`, { method: 'PUT', body: form });
        await cargarLista(elegidaId);
        setAviso({ tipo: 'ok', texto: 'Datos guardados' });
      }
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message });
    }
  }

  async function eliminar() {
    try {
      await api(`/admin/carreras/${elegidaId}`, { method: 'DELETE' });
      setElegidaId(null);
      await cargarLista(null);
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message });
    }
    setBorrando(false);
  }

  const elegida = carreras.find((c) => c.id === elegidaId);

  return (
    <>
      <div className="encabezado-pagina">
        <div>
          <p className="sobretitulo">Formato de cada evento</p>
          <h1>Carreras</h1>
        </div>
        <button className="btn btn-primario" onClick={nueva}>+ Nueva carrera</button>
      </div>

      <div className="grid-carreras-admin">
        {/* Lista de carreras */}
        <aside className="lista-carreras">
          {carreras.map((c) => (
            <button key={c.id} className={`item-carrera ${c.id === elegidaId ? 'activa' : ''}`} onClick={() => elegir(c)}>
              <strong>{c.nombre}</strong>
              <span>{fechaLarga(c.fecha)} · {TIPOS[c.tipo]}</span>
              <span>{c.distancias.filter((d) => d.activa).map((d) => d.nombre).join(' · ') || 'Sin distancias'}</span>
            </button>
          ))}
          {elegidaId === 'nueva' && (
            <div className="item-carrera activa"><strong>Nueva carrera</strong><span>Completá los datos</span></div>
          )}
          {carreras.length === 0 && elegidaId !== 'nueva' && <p className="texto-suave">Todavía no hay carreras.</p>}
        </aside>

        {/* Editor */}
        {elegidaId && (
          <div className="editor-carrera">
            <section className="panel">
              <div className="panel-titulo">
                <h3>{elegidaId === 'nueva' ? 'Nueva carrera' : 'Datos de la carrera'}</h3>
                {elegida && elegida.estado !== 'inscripcion' && (
                  <span className="chip chip-info">{elegida.estado === 'en_curso' ? 'En curso' : 'Finalizada'}</span>
                )}
              </div>
              <form className="form-carrera" onSubmit={guardar}>
                <label className="col-2">Nombre del evento *
                  <input name="nombre" value={form.nombre} onChange={cambiar} placeholder="Ej: Maratón de Tafí del Valle" required />
                </label>
                <label>Tipo *
                  <select name="tipo" value={form.tipo} onChange={cambiar}>
                    {Object.entries(TIPOS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                  </select>
                </label>
                <label>Lugar *
                  <input name="lugar" value={form.lugar} onChange={cambiar} placeholder="Ej: Tafí del Valle, Tucumán" required />
                </label>
                <label>Fecha *
                  <input type="date" name="fecha" value={form.fecha} onChange={cambiar} required />
                </label>
                <label>Hora de largada *
                  <input type="time" name="hora" value={form.hora} onChange={cambiar} required />
                </label>
                <label className="col-2">Descripción
                  <textarea name="descripcion" rows="3" value={form.descripcion} onChange={cambiar}
                    placeholder="Recorrido, hidratación, qué incluye la inscripción..." />
                </label>
                {elegidaId === 'nueva' && (
                  <label className="col-2 check">
                    <input type="checkbox" checked={estandar} onChange={(e) => setEstandar(e.target.checked)} />
                    Empezar con las categorías estándar (Damas y Caballeros por edad). Después las podés cambiar.
                  </label>
                )}
                <div className="col-2 botones-fila">
                  <button className="btn btn-primario">{elegidaId === 'nueva' ? 'Crear carrera' : 'Guardar cambios'}</button>
                  {elegidaId === 'nueva' && (
                    <button type="button" className="btn btn-fantasma-claro" onClick={() => elegir(carreras[0])}>Cancelar</button>
                  )}
                </div>
              </form>
              {aviso && <div className={`alerta ${aviso.tipo === 'ok' ? 'alerta-ok' : 'alerta-error'}`}>{aviso.texto}</div>}
            </section>

            {elegida && (
              <>
                <EditorDistancias carreraId={elegida.id} onCambio={refrescarLista} />
                <EditorCategorias carreraId={elegida.id} />

                <section className="panel zona-peligro">
                  <div>
                    <h3>Eliminar carrera</h3>
                    <p className="texto-suave chico">Solo se puede si todavía no habilitaste ningún número de corredor.</p>
                  </div>
                  {borrando ? (
                    <div className="botones-fila">
                      <span className="texto-suave chico">¿Seguro? No se puede deshacer.</span>
                      <button className="btn btn-peligro" onClick={eliminar}>Sí, eliminar</button>
                      <button className="btn btn-fantasma-claro" onClick={() => setBorrando(false)}>No</button>
                    </div>
                  ) : (
                    <button className="btn btn-fantasma-claro" onClick={() => setBorrando(true)}>Eliminar carrera</button>
                  )}
                </section>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}

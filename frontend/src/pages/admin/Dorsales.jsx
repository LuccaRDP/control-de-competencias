import { useEffect, useState } from 'react';
import { useHref } from 'react-router-dom';
import { api } from '../../api';
import { dorsalTxt } from '../../utils/formato';
import SelectorCarrera from '../../components/SelectorCarrera';

// Cuando alguien PAGA, el admin habilita un número de corredor.
// El sistema genera un código y arma el mensaje para mandarle por WhatsApp.
export default function Dorsales() {
  const [carrera, setCarrera] = useState(null);
  const [lista, setLista] = useState([]);
  const [cantidad, setCantidad] = useState(1);
  const [nota, setNota] = useState('');
  const [nuevos, setNuevos] = useState([]);        // los recién habilitados
  const [filtro, setFiltro] = useState('');
  const [borrando, setBorrando] = useState(null);
  const [aviso, setAviso] = useState(null);
  const hrefInscripcion = useHref('/inscripcion'); // sirve para armar el link

  async function cargar() {
    if (carrera) setLista(await api(`/admin/carreras/${carrera.id}/dorsales`));
  }

  useEffect(() => {
    setNuevos([]);
    setAviso(null);
    cargar();
  }, [carrera]);

  // Link de inscripción que ya trae carrera, número y código cargados
  function linkDe(fila) {
    const base = new URL(hrefInscripcion, window.location.href).href;
    return `${base}?carrera=${carrera.id}&dorsal=${fila.dorsal}&codigo=${fila.codigo}`;
  }

  function mensajeDe(fila) {
    return `¡Hola! Tu pago para *${carrera.nombre}* está confirmado ✅\n\n` +
      `Tu número de corredor: *${dorsalTxt(fila.dorsal)}*\n` +
      `Tu código: *${fila.codigo}*\n\n` +
      `Completá tus datos acá:\n${linkDe(fila)}`;
  }

  async function copiar(fila) {
    try {
      await navigator.clipboard.writeText(mensajeDe(fila));
      setAviso({ tipo: 'ok', texto: `Mensaje del ${dorsalTxt(fila.dorsal)} copiado` });
    } catch {
      setAviso({ tipo: 'error', texto: 'No se pudo copiar. Usá el botón de WhatsApp.' });
    }
  }

  const linkWhatsapp = (fila) => `https://wa.me/?text=${encodeURIComponent(mensajeDe(fila))}`;

  async function habilitar(e) {
    e.preventDefault();
    try {
      const creados = await api(`/admin/carreras/${carrera.id}/dorsales`, {
        method: 'POST', body: { cantidad: Number(cantidad), nota },
      });
      setNuevos(creados);
      setNota('');
      setCantidad(1);
      setAviso(null);
      await cargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message });
    }
  }

  async function borrar(fila) {
    try {
      await api(`/admin/dorsales/${fila.id}`, { method: 'DELETE' });
      setAviso({ tipo: 'ok', texto: `Número ${dorsalTxt(fila.dorsal)} borrado` });
      setNuevos(nuevos.filter((n) => n.dorsal !== fila.dorsal));
      await cargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message });
    }
    setBorrando(null);
  }

  const inscriptos = lista.filter((f) => f.estado === 'inscripto').length;
  const pendientes = lista.length - inscriptos;
  const visibles = lista.filter((f) => !filtro || f.estado === filtro);

  return (
    <>
      <div className="encabezado-pagina">
        <div>
          <p className="sobretitulo">Pagos</p>
          <h1>Números y pagos</h1>
        </div>
        <SelectorCarrera valor={carrera} onCambiar={setCarrera} />
      </div>

      <div className="stats">
        <div className="stat"><span>Pagados</span><strong>{lista.length}</strong></div>
        <div className="stat"><span>Completaron datos</span><strong>{inscriptos}</strong></div>
        <div className="stat stat-acento"><span>Faltan completar</span><strong>{pendientes}</strong></div>
      </div>

      {/* Habilitar número cuando alguien paga */}
      <section className="panel">
        <div className="panel-titulo"><h3>Registrar un pago</h3></div>
        <form className="form-pago" onSubmit={habilitar}>
          <label>¿Quién pagó? (nota interna)
            <input value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ej: Juan Pérez · transferencia" />
          </label>
          <label>Cantidad de números
            <input type="number" min="1" max="200" value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
          </label>
          <button className="btn btn-primario">Habilitar número</button>
        </form>
        <p className="texto-suave chico">Usá cantidad mayor a 1 si un team paga varias inscripciones juntas.</p>

        {nuevos.length > 0 && (
          <div className="nuevos">
            {nuevos.map((n) => (
              <div key={n.dorsal} className="nuevo">
                <div className="nuevo-datos">
                  <div><span>Número</span><strong>{dorsalTxt(n.dorsal)}</strong></div>
                  <div><span>Código</span><strong>{n.codigo}</strong></div>
                </div>
                <pre className="mensaje">{mensajeDe(n)}</pre>
                <div className="botones-fila">
                  <a className="btn btn-whatsapp" href={linkWhatsapp(n)} target="_blank" rel="noreferrer">Enviar por WhatsApp</a>
                  <button className="btn btn-fantasma-claro" onClick={() => copiar(n)}>Copiar mensaje</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {aviso && <div className={`alerta ${aviso.tipo === 'ok' ? 'alerta-ok' : 'alerta-error'}`}>{aviso.texto}</div>}

      {/* Lista de todos los números */}
      <section className="panel">
        <div className="panel-titulo">
          <h3>Todos los números</h3>
          <select className="select-chico" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todos</option>
            <option value="habilitado">Faltan completar datos</option>
            <option value="inscripto">Inscriptos</option>
          </select>
        </div>
        <div className="tabla-contenedor">
          <table className="tabla">
            <thead>
              <tr><th>Número</th><th>Código</th><th>Estado</th><th>Corredor</th><th>Nota</th><th></th></tr>
            </thead>
            <tbody>
              {visibles.map((f) => (
                <tr key={f.id}>
                  <td><span className="dorsal">{dorsalTxt(f.dorsal)}</span></td>
                  <td className="tiempo">{f.codigo}</td>
                  <td>
                    {f.estado === 'inscripto'
                      ? <span className="chip chip-exito">Inscripto</span>
                      : <span className="chip chip-info">Falta completar</span>}
                  </td>
                  <td>{f.nombre ? <strong>{f.apellido}, {f.nombre}</strong> : <span className="texto-suave">—</span>}</td>
                  <td className="texto-suave">{f.nota || '—'}</td>
                  <td className="acciones">
                    {borrando === f.id ? (
                      <>
                        <span className="texto-suave chico">¿Borrar?</span>
                        <button className="btn btn-peligro btn-chico" onClick={() => borrar(f)}>Sí</button>
                        <button className="btn btn-fantasma-claro btn-chico" onClick={() => setBorrando(null)}>No</button>
                      </>
                    ) : f.estado === 'habilitado' ? (
                      <>
                        <a className="btn-icono btn-icono-link" title="Enviar por WhatsApp" href={linkWhatsapp(f)} target="_blank" rel="noreferrer">💬</a>
                        <button className="btn-icono" title="Copiar mensaje" onClick={() => copiar(f)}>⧉</button>
                        <button className="btn-icono btn-icono-peligro" title="Borrar número" onClick={() => setBorrando(f.id)}>✕</button>
                      </>
                    ) : null}
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr><td colSpan="6" className="tabla-vacia">Todavía no hay números habilitados</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

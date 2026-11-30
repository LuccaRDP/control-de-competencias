import { useEffect, useRef, useState } from 'react';
import { api } from '../../api';
import { dorsalTxt, formatoTiempo } from '../../utils/formato';
import { useReconocimientoVoz } from '../../hooks/useReconocimientoVoz';
import { useGrabadora } from '../../hooks/useGrabadora';
import SelectorCarrera from '../../components/SelectorCarrera';

export default function Cronometro() {
  const [seleccion, setSeleccion] = useState(null);   // carrera elegida en las pestañas
  const [carrera, setCarrera] = useState(null);       // datos frescos (estado, largada)
  const [participantes, setParticipantes] = useState([]);
  const [llegadas, setLlegadas] = useState([]);
  const [desfase, setDesfase] = useState(0);          // diferencia reloj servidor - reloj compu
  const [ahora, setAhora] = useState(Date.now());
  const [dorsal, setDorsal] = useState('');
  const [aviso, setAviso] = useState(null);           // { tipo: 'ok' | 'error', texto }
  const [microfonoActivo, setMicrofonoActivo] = useState(true); // viene de Configuración

  const inputRef = useRef(null);
  const metodoRef = useRef('teclado');                // cómo se cargó el último dorsal
  const revisionRef = useRef(null);                   // <video> para revisar la grabación

  // ---------- 1. Cargar datos de la carrera ----------
  async function cargarCarrera(id) {
    const [c, p, l, hora] = await Promise.all([
      api(`/carreras/${id}`),
      api(`/admin/carreras/${id}/participantes`),
      api(`/admin/carreras/${id}/llegadas`),
      api('/hora'),
    ]);
    setCarrera(c);
    setParticipantes(p);
    setLlegadas(l);
    setDesfase(hora.ahora - Date.now());
  }

  useEffect(() => {
    if (seleccion) cargarCarrera(seleccion.id);
  }, [seleccion]);

  // Leemos de Configuración si el micrófono está habilitado
  useEffect(() => {
    api('/admin/configuracion').then((c) => setMicrofonoActivo(c.microfono_activo));
  }, []);

  // ---------- 2. El reloj: se actualiza 10 veces por segundo ----------
  useEffect(() => {
    const intervalo = setInterval(() => setAhora(Date.now()), 100);
    return () => clearInterval(intervalo);
  }, []);

  function tiempoDeCarrera(momento = Date.now()) {
    if (!carrera?.largada_ms) return 0;
    if (carrera.estado === 'finalizada') return carrera.fin_ms - carrera.largada_ms;
    return momento + desfase - carrera.largada_ms;
  }
  const tiempo = tiempoDeCarrera(ahora);
  const enCurso = carrera?.estado === 'en_curso';

  // ---------- 3. Cámara (con el cronómetro pegado en el video) ----------
  const camara = useGrabadora(() => ({
    izquierda: `${carrera?.nombre ?? ''}  ·  ${new Date().toLocaleTimeString('es-AR')}`,
    derecha: formatoTiempo(tiempoDeCarrera()),
  }));

  // ---------- 4. Voz: cuando entiende un número, lo escribe en el campo ----------
  const voz = useReconocimientoVoz((numero) => {
    metodoRef.current = 'voz';
    setDorsal(String(numero));
    inputRef.current?.focus();
  });

  // Si tocás un número o Enter estando en otro lado de la página, el foco vuelve al campo
  useEffect(() => {
    function alTocarTecla(e) {
      const escribiendo = ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName);
      if (!escribiendo && /^[0-9]$/.test(e.key)) inputRef.current?.focus();
    }
    window.addEventListener('keydown', alTocarTecla);
    return () => window.removeEventListener('keydown', alTocarTecla);
  }, []);

  // ---------- 5. Buscar al corredor según el dorsal escrito ----------
  const numero = Number(dorsal);
  const corredor = dorsal ? participantes.find((p) => p.dorsal === numero) : null;
  const yaLlego = corredor && llegadas.some((l) => l.dorsal === numero);

  // ---------- 6. ENTER: guardar la llegada ----------
  async function guardarLlegada() {
    if (!dorsal) return;
    if (!enCurso) return setAviso({ tipo: 'error', texto: 'Primero tenés que dar la largada' });
    if (!corredor) return setAviso({ tipo: 'error', texto: `No hay un corredor inscripto con el ${dorsalTxt(numero)}` });
    if (yaLlego) return setAviso({ tipo: 'error', texto: `El dorsal ${dorsalTxt(numero)} ya llegó` });

    const datos = { dorsal: numero, metodo: metodoRef.current, video_seg: camara.segundoDelVideo() };
    setDorsal('');
    metodoRef.current = 'teclado';
    try {
      const r = await api(`/admin/carreras/${carrera.id}/llegadas`, { method: 'POST', body: datos });
      setAviso({
        tipo: 'ok',
        texto: `${dorsalTxt(numero)} · ${corredor.nombre} ${corredor.apellido} — ${formatoTiempo(r.tiempo_ms)}`,
      });
      setLlegadas(await api(`/admin/carreras/${carrera.id}/llegadas`));
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message });
    }
    inputRef.current?.focus();
  }

  // ---------- 7. Botones de control ----------
  async function darLargada() {
    if (!confirm(`¿Dar la largada de "${carrera.nombre}"?`)) return;
    await api(`/admin/carreras/${carrera.id}/largada`, { method: 'POST' });
    if (camara.camaraActiva) camara.iniciarGrabacion(); // la grabación arranca con la largada
    await cargarCarrera(carrera.id);
    inputRef.current?.focus();
  }

  async function finalizar() {
    if (!confirm('¿Finalizar la carrera? El cronómetro se detiene.')) return;
    await api(`/admin/carreras/${carrera.id}/finalizar`, { method: 'POST' });
    camara.detenerGrabacion();
    await cargarCarrera(carrera.id);
  }

  async function reiniciar() {
    if (!confirm('¿Reiniciar? Se BORRAN todas las llegadas de esta carrera (solo para pruebas).')) return;
    await api(`/admin/carreras/${carrera.id}/reiniciar`, { method: 'POST' });
    setAviso(null);
    await cargarCarrera(carrera.id);
  }

  async function borrarLlegada(l) {
    if (!confirm(`¿Borrar la llegada del dorsal ${dorsalTxt(l.dorsal)}?`)) return;
    await api(`/admin/llegadas/${l.id}`, { method: 'DELETE' });
    setLlegadas(await api(`/admin/carreras/${carrera.id}/llegadas`));
  }

  // ---------- 8. Revisar el video en el segundo de una llegada ----------
  function verEnVideo(l) {
    const video = revisionRef.current;
    if (!video || l.video_seg == null) return;
    video.currentTime = Math.max(0, Number(l.video_seg) - 3); // 3 segundos antes
    video.play();
    video.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // Los videos de MediaRecorder no traen duración: este truco la calcula para poder adelantar
  function arreglarDuracion(e) {
    const v = e.target;
    if (v.duration === Infinity) {
      v.currentTime = 1e101;
      v.ontimeupdate = () => { v.ontimeupdate = null; v.currentTime = 0; };
    }
  }

  // Posiciones (las llegadas ya vienen ordenadas por tiempo).
  // Se cuentan DENTRO de cada distancia: un corredor de 8K no compite con uno de 25K.
  const contadorDistancia = {};
  const contadorCategoria = {};
  const llegadasConPuesto = llegadas.map((l) => {
    const claveCat = `${l.distancia}|${l.categoria}`;
    contadorDistancia[l.distancia] = (contadorDistancia[l.distancia] || 0) + 1;
    contadorCategoria[claveCat] = (contadorCategoria[claveCat] || 0) + 1;
    return { ...l, puesto: contadorDistancia[l.distancia], puestoCategoria: contadorCategoria[claveCat] };
  });

  return (
    <>
      <div className="encabezado-pagina">
        <div>
          <p className="sobretitulo">Meta</p>
          <h1>Cronómetro y llegadas</h1>
        </div>
        <SelectorCarrera valor={seleccion} onCambiar={setSeleccion} />
      </div>

      {carrera && (
        <>
          {/* ===== RELOJ ===== */}
          <section className={`reloj ${enCurso ? 'reloj-vivo' : ''}`}>
            <div className="reloj-info">
              <span className={`chip ${enCurso ? 'chip-vivo' : carrera.estado === 'finalizada' ? 'chip-oscuro' : 'chip-info'}`}>
                {enCurso ? '● EN CURSO' : carrera.estado === 'finalizada' ? 'FINALIZADA' : 'ESPERANDO LARGADA'}
              </span>
              <h2>{carrera.nombre}</h2>
              <p>{llegadas.length} de {participantes.length} corredores llegaron</p>
            </div>
            <div className="reloj-numeros">{formatoTiempo(tiempo)}</div>
            <div className="reloj-botones">
              {carrera.estado === 'inscripcion' && (
                <button className="btn btn-largada" onClick={darLargada}>▶ Dar largada</button>
              )}
              {enCurso && <button className="btn btn-peligro" onClick={finalizar}>■ Finalizar</button>}
              {carrera.estado !== 'inscripcion' && (
                <button className="btn btn-fantasma" onClick={reiniciar}>↺ Reiniciar</button>
              )}
            </div>
          </section>

          <div className="grid-meta">
            {/* ===== REGISTRO DE LLEGADA ===== */}
            <section className="panel">
              <div className="panel-titulo">
                <h3>Registrar llegada</h3>
                {!microfonoActivo ? (
                  <span className="chip">🎙 Desactivado en Configuración</span>
                ) : voz.soportado ? (
                  <button
                    className={`btn-microfono ${voz.escuchando ? 'escuchando' : ''}`}
                    onClick={voz.escuchando ? voz.detener : voz.iniciar}
                  >
                    🎙 {voz.escuchando ? 'Escuchando...' : 'Activar micrófono'}
                  </button>
                ) : (
                  <span className="texto-suave chico">La voz funciona en Google Chrome</span>
                )}
              </div>

              <label className="etiqueta-dorsal">Número de corredor</label>
              <input
                ref={inputRef}
                className="input-dorsal"
                value={dorsal}
                inputMode="numeric"
                placeholder="0000"
                autoFocus
                onChange={(e) => { metodoRef.current = 'teclado'; setDorsal(e.target.value.replace(/\D/g, '')); }}
                onKeyDown={(e) => e.key === 'Enter' && guardarLlegada()}
              />

              {microfonoActivo && voz.escuchando && (
                <p className="transcripcion">Escuché: <em>"{voz.texto || '...'}"</em></p>
              )}
              {voz.error && <div className="alerta alerta-error">{voz.error}</div>}

              {/* Ficha del corredor encontrado */}
              {dorsal && (
                corredor ? (
                  <div className={`ficha ${yaLlego ? 'ficha-alerta' : ''}`}>
                    <div className="ficha-dorsal">{dorsalTxt(corredor.dorsal)}</div>
                    <div>
                      <strong>{corredor.nombre} {corredor.apellido}</strong>
                      <p>{corredor.categoria} · {corredor.distancia} · {corredor.team || 'Libre'}</p>
                      {yaLlego
                        ? <span className="chip chip-error">Ya tiene llegada registrada</span>
                        : <span className="chip chip-exito">Presioná ENTER para guardar</span>}
                    </div>
                  </div>
                ) : (
                  <div className="ficha ficha-alerta">
                    <div className="ficha-dorsal">?</div>
                    <div><strong>Dorsal {dorsalTxt(numero)} no encontrado</strong><p>Revisá el número</p></div>
                  </div>
                )
              )}

              {aviso && (
                <div className={`alerta ${aviso.tipo === 'ok' ? 'alerta-ok' : 'alerta-error'}`}>
                  {aviso.tipo === 'ok' ? '✓ Guardado: ' : ''}{aviso.texto}
                </div>
              )}

              <ol className="ayuda">
                <li>Dictá el número (o escribilo)</li>
                <li>Verificá que el corredor sea el correcto</li>
                <li>Presioná <kbd>Enter</kbd>: se guarda el tiempo exacto</li>
              </ol>
            </section>

            {/* ===== CÁMARA ===== */}
            <section className="panel">
              <div className="panel-titulo">
                <h3>Cámara de meta</h3>
                {camara.grabando && <span className="chip chip-vivo">● REC</span>}
              </div>

              <div className="camara">
                <video ref={camara.videoRef} muted playsInline className="oculto" />
                <canvas ref={camara.canvasRef} className={camara.camaraActiva ? '' : 'oculto'} />
                {!camara.camaraActiva && (
                  <div className="camara-vacia">
                    <span>📷</span>
                    <p>La cámara graba toda la carrera con el cronómetro sobreimpreso como prueba.</p>
                  </div>
                )}
              </div>

              {camara.error && <div className="alerta alerta-error">{camara.error}</div>}

              <div className="camara-botones">
                {!camara.camaraActiva && (
                  <button className="btn btn-secundario" onClick={camara.activarCamara}>Activar cámara</button>
                )}
                {camara.camaraActiva && !camara.grabando && (
                  <button className="btn btn-secundario" onClick={camara.iniciarGrabacion}>● Grabar</button>
                )}
                {camara.grabando && (
                  <button className="btn btn-secundario" onClick={camara.detenerGrabacion}>■ Detener grabación</button>
                )}
                {camara.videoUrl && (
                  <a className="btn btn-fantasma-claro" href={camara.videoUrl} download={`meta-${carrera.nombre}.webm`}>
                    ⬇ Descargar video
                  </a>
                )}
              </div>
              <p className="texto-suave chico">
                Si la cámara está activa, la grabación empieza sola al dar la largada. Descargá el video al terminar: si recargás la página se pierde.
              </p>
            </section>
          </div>

          {/* ===== REVISIÓN DEL VIDEO ===== */}
          {camara.videoUrl && (
            <section className="panel">
              <div className="panel-titulo"><h3>Revisión de llegadas</h3></div>
              <video
                ref={revisionRef}
                src={camara.videoUrl}
                controls
                className="video-revision"
                onLoadedMetadata={arreglarDuracion}
              />
              <p className="texto-suave chico">Tocá ▶ en una llegada para ver ese momento del video.</p>
            </section>
          )}

          {/* ===== LISTA DE LLEGADAS ===== */}
          <section className="panel">
            <div className="panel-titulo">
              <h3>Llegadas</h3>
              <span className="texto-suave">{llegadas.length} registradas</span>
            </div>
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Pos. dist.</th><th>Dorsal</th><th>Corredor</th><th>Distancia</th><th>Categoría</th>
                    <th>Pos. cat.</th><th>Tiempo</th><th>Carga</th><th>Video</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {llegadasConPuesto.map((l) => (
                    <tr key={l.id}>
                      <td><span className={`puesto ${l.puesto <= 3 ? `podio-${l.puesto}` : ''}`}>{l.puesto}</span></td>
                      <td><span className="dorsal">{dorsalTxt(l.dorsal)}</span></td>
                      <td><strong>{l.apellido}, {l.nombre}</strong></td>
                      <td><span className="chip">{l.distancia}</span></td>
                      <td>{l.categoria}</td>
                      <td>{l.puestoCategoria}°</td>
                      <td className="tiempo">{formatoTiempo(l.tiempo_ms)}</td>
                      <td title={l.metodo === 'voz' ? 'Dictado por voz' : 'Escrito con teclado'}>
                        {l.metodo === 'voz' ? '🎙' : '⌨'}
                      </td>
                      <td>
                        <button
                          className="btn-icono"
                          disabled={!camara.videoUrl || l.video_seg == null}
                          title={camara.videoUrl ? 'Ver en el video' : 'Disponible al detener la grabación'}
                          onClick={() => verEnVideo(l)}
                        >▶</button>
                      </td>
                      <td><button className="btn-icono btn-icono-peligro" title="Borrar" onClick={() => borrarLlegada(l)}>✕</button></td>
                    </tr>
                  ))}
                  {llegadas.length === 0 && (
                    <tr><td colSpan="10" className="tabla-vacia">Todavía no hay llegadas</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}

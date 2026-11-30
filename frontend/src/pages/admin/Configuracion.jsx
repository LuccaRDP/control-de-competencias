import { useEffect, useState } from 'react';
import { api } from '../../api';

export default function Configuracion() {
  return (
    <>
      <div className="encabezado-pagina">
        <div>
          <p className="sobretitulo">Ajustes</p>
          <h1>Configuración</h1>
        </div>
      </div>
      <ConfigMicrofono />
      <p className="texto-suave chico">Las distancias y categorías de cada carrera se editan en la sección <strong>Carreras</strong>.</p>
    </>
  );
}

// ---------------------------------------------------------------
// 1. Micrófono: activar o desactivar el dictado por voz
// ---------------------------------------------------------------
function ConfigMicrofono() {
  const [activo, setActivo] = useState(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    api('/admin/configuracion').then((c) => setActivo(c.microfono_activo));
  }, []);

  async function cambiar() {
    const nuevo = !activo;
    setActivo(nuevo); // se ve el cambio al instante
    try {
      await api('/admin/configuracion', { method: 'PUT', body: { microfono_activo: nuevo } });
      setAviso(nuevo ? 'Micrófono activado' : 'Micrófono desactivado');
    } catch (err) {
      setActivo(!nuevo); // si falló, volvemos atrás
      setAviso(err.message);
    }
  }

  return (
    <section className="panel">
      <div className="panel-titulo"><h3>Cronometraje</h3></div>
      <div className="ajuste">
        <div>
          <strong>Dictado por micrófono</strong>
          <p className="texto-suave">
            Si está activado, en la pantalla de meta aparece el botón para dictar los números de corredor.
            Si está desactivado, las llegadas se cargan solo con el teclado.
          </p>
        </div>
        <button
          className={`interruptor ${activo ? 'encendido' : ''}`}
          onClick={cambiar}
          disabled={activo === null}
          aria-pressed={Boolean(activo)}
          aria-label="Dictado por micrófono"
        >
          <span />
        </button>
      </div>
      {aviso && <p className="texto-suave chico">{aviso}</p>}
    </section>
  );
}

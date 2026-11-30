import { useEffect, useState } from 'react';
import { api } from '../../api';

// Pestañas para elegir la carrera. Elige la primera automáticamente.
export default function SelectorCarrera({ valor, onCambiar }) {
  const [carreras, setCarreras] = useState([]);

  useEffect(() => {
    api('/carreras').then((lista) => {
      setCarreras(lista);
      if (!valor && lista.length) onCambiar(lista[0]);
    });
  }, []);

  return (
    <div className="selector-carrera">
      {carreras.map((c) => (
        <button
          key={c.id}
          className={valor?.id === c.id ? 'activa' : ''}
          onClick={() => onCambiar(c)}
        >
          {c.nombre}
        </button>
      ))}
    </div>
  );
}

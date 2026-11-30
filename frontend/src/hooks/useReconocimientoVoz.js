import { useEffect, useRef, useState } from 'react';
import { textoANumero } from '../utils/numerosVoz';

// Usa el reconocimiento de voz que ya trae Google Chrome (gratis, sin instalar nada).
// Cada vez que entiende un número, llama a onNumero(numero).
export function useReconocimientoVoz(onNumero) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const soportado = Boolean(SR);

  const [escuchando, setEscuchando] = useState(false);
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');

  const recRef = useRef(null);
  const activoRef = useRef(false);   // si el usuario quiere que siga escuchando
  const callbackRef = useRef(onNumero);
  callbackRef.current = onNumero;    // siempre la versión más nueva de la función

  function iniciar() {
    if (!soportado) return;
    setError('');
    const rec = new SR();
    rec.lang = 'es-AR';
    rec.continuous = true;      // no se corta después de cada frase
    rec.interimResults = true;  // muestra lo que va entendiendo mientras hablás

    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const frase = e.results[i][0].transcript;
        setTexto(frase);
        const numero = textoANumero(frase);
        if (numero !== null) callbackRef.current(numero);
      }
    };

    rec.onerror = (e) => {
      if (e.error === 'not-allowed') {
        activoRef.current = false;
        setError('Permiso de micrófono denegado');
      }
    };

    // Chrome corta solo después de un rato de silencio: si seguimos activos, lo reiniciamos
    rec.onend = () => {
      if (activoRef.current) rec.start();
      else setEscuchando(false);
    };

    activoRef.current = true;
    rec.start();
    recRef.current = rec;
    setEscuchando(true);
  }

  function detener() {
    activoRef.current = false;
    recRef.current?.stop();
    setEscuchando(false);
  }

  // Al salir de la página apagamos el micrófono
  useEffect(() => () => {
    activoRef.current = false;
    recRef.current?.abort();
  }, []);

  return { soportado, escuchando, texto, error, iniciar, detener };
}

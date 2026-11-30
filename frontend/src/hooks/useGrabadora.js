import { useEffect, useRef, useState } from 'react';

// Maneja la cámara y la grabación de la carrera.
// Truco: dibujamos el video en un <canvas> y le "pegamos" encima el cronómetro.
// Lo que se graba es el canvas, así cada cuadro del video muestra el tiempo oficial.
// Esa es la prueba si hay un reclamo.
export function useGrabadora(obtenerTextoOverlay) {
  const videoRef = useRef(null);   // <video> oculto que recibe la cámara
  const canvasRef = useRef(null);  // <canvas> visible: cámara + cronómetro
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const inicioRef = useRef(null);  // Date.now() cuando arrancó la grabación
  const rafRef = useRef(null);
  const overlayRef = useRef(obtenerTextoOverlay);
  overlayRef.current = obtenerTextoOverlay;

  const [camaraActiva, setCamaraActiva] = useState(false);
  const [grabando, setGrabando] = useState(false);
  const [videoUrl, setVideoUrl] = useState(null);
  const [error, setError] = useState('');

  // Dibuja 1 cuadro: imagen de la cámara + barra con el tiempo
  function dibujar() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas && video.readyState >= 2) {
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const t = overlayRef.current?.();
      if (t) {
        const e = canvas.height / 640;  // escala: el texto se adapta a la resolución de la cámara
        const alto = 64 * e;
        ctx.fillStyle = 'rgba(10, 14, 26, 0.75)';
        ctx.fillRect(0, canvas.height - alto, canvas.width, alto);
        ctx.fillStyle = '#ff5a1f';
        ctx.fillRect(0, canvas.height - alto, 10 * e, alto);
        ctx.fillStyle = '#ffffff';
        ctx.font = `600 ${26 * e}px Inter, sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText(t.izquierda, 30 * e, canvas.height - 23 * e);
        ctx.font = `700 ${40 * e}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'right';
        ctx.fillText(t.derecha, canvas.width - 24 * e, canvas.height - 18 * e);
      }
    }
    rafRef.current = requestAnimationFrame(dibujar);
  }

  async function activarCamara() {
    try {
      setError('');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();
      canvasRef.current.width = video.videoWidth || 1280;
      canvasRef.current.height = video.videoHeight || 720;
      cancelAnimationFrame(rafRef.current);
      dibujar();
      setCamaraActiva(true);
    } catch {
      setError('No se pudo acceder a la cámara. Revisá que esté conectada y con permiso.');
    }
  }

  function iniciarGrabacion() {
    if (!streamRef.current || recorderRef.current?.state === 'recording') return;
    chunksRef.current = [];
    setVideoUrl(null);

    const stream = canvasRef.current.captureStream(30); // 30 cuadros por segundo
    const tipo = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType: tipo });

    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setVideoUrl(URL.createObjectURL(blob));
    };

    recorder.start(1000); // guarda un pedacito cada 1 segundo
    recorderRef.current = recorder;
    inicioRef.current = Date.now();
    setGrabando(true);
  }

  function detenerGrabacion() {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    inicioRef.current = null;
    setGrabando(false);
  }

  // Segundo del video en este instante (para vincular cada llegada al video)
  function segundoDelVideo() {
    return inicioRef.current ? (Date.now() - inicioRef.current) / 1000 : null;
  }

  // Al salir de la página apagamos todo
  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current);
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
  }, []);

  return {
    videoRef, canvasRef, camaraActiva, grabando, videoUrl, error,
    activarCamara, iniciarGrabacion, detenerGrabacion, segundoDelVideo,
  };
}

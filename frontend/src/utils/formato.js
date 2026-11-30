// Dorsal siempre con 4 dígitos: 32 -> "0032"
export const dorsalTxt = (n) => String(n).padStart(4, '0');

// Milisegundos -> "01:23:45.6"
export function formatoTiempo(ms, conDecimas = true) {
  if (ms == null) return '--:--:--';
  const t = Math.max(0, ms);
  const h = Math.floor(t / 3600000);
  const m = Math.floor(t / 60000) % 60;
  const s = Math.floor(t / 1000) % 60;
  const d = Math.floor(t / 100) % 10;
  const base = [h, m, s].map((x) => String(x).padStart(2, '0')).join(':');
  return conDecimas ? `${base}.${d}` : base;
}

// Ritmo en minutos por kilómetro: "4:35 /km"
export function ritmo(ms, km) {
  if (!ms || !km) return '-';
  const segPorKm = ms / 1000 / Number(km);
  return `${Math.floor(segPorKm / 60)}:${String(Math.floor(segPorKm % 60)).padStart(2, '0')} /km`;
}

// "2026-12-13" -> "sábado, 13 de diciembre"
export function fechaLarga(fecha) {
  const [y, m, d] = fecha.split('-');
  return new Date(y, m - 1, d).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function edadDesde(fechaNacimiento) {
  const [y, m, d] = fechaNacimiento.split('-').map(Number);
  const hoy = new Date();
  let edad = hoy.getFullYear() - y;
  if (hoy.getMonth() + 1 < m || (hoy.getMonth() + 1 === m && hoy.getDate() < d)) edad--;
  return edad;
}

export const sexoTxt = (s) => (s === 'F' ? 'Femenino' : 'Masculino');

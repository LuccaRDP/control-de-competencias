import { useAuthStore } from './store/authStore';

// Función única para hablar con el backend.
// Agrega el token automáticamente y devuelve el JSON (o tira el error del servidor).
export async function api(ruta, opciones = {}) {
  const token = useAuthStore.getState().token;

  const res = await fetch('/api' + ruta, {
    method: opciones.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: opciones.body ? JSON.stringify(opciones.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && token) useAuthStore.getState().logout(); // sesión vencida
  if (!res.ok) throw new Error(data.error || 'Error de conexión con el servidor');
  return data;
}

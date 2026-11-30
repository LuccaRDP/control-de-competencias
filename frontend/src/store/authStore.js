import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Guarda el usuario logueado y su token.
// "persist" lo guarda en localStorage para que no se pierda al recargar.
export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      usuario: null,
      login: (token, usuario) => set({ token, usuario }),
      logout: () => set({ token: null, usuario: null }),
    }),
    { name: 'sesion-carreras' }
  )
);

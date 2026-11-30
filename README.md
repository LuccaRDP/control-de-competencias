# Sistema Carreras

Sistema de inscripción y cronometraje para carreras (trail, calle, ciclismo).
Hecho con **React + Vite + Zustand** (frontend), **Express** (backend) y **MySQL** (base de datos).

## Qué tiene

**Sitio público (sin cuenta, sin login)**
- **Carreras:** las próximas carreras (vienen 2 ficticias: *Trail Cerro San Javier* y *Nocturna Ciudad de Tucumán*)
- **Inscribirme:** el corredor pone su **número de corredor + código** (se lo da el organizador cuando paga), completa sus datos y elige distancia y categoría
- **Resultados:** tabla de tiempos de todos, por distancia, con podio, buscador y filtro por categoría. Durante la carrera se actualiza sola cada 10 segundos.

**Cómo se sabe quién pagó**
1. El corredor le paga al organizador.
2. El admin entra a **Números y pagos** → *Habilitar número*. El sistema crea el número y un código de 4 letras.
3. Se le manda el mensaje armado por **WhatsApp** (incluye el link con todo cargado).
4. Sin número + código correctos no se puede inscribir. Cada número se usa una sola vez.

**Panel del organizador (con login)**
- **Carreras:** crear, editar y eliminar carreras; agregar, editar, dar de baja o eliminar distancias; manejar las categorías de cada una
- **Participantes:** todos los inscriptos con sus datos, buscador y filtros
- **Números y pagos:** habilitar números, ver quién completó sus datos, reenviar el mensaje
- **Cronómetro y llegadas:** largada, dictado por micrófono o teclado + Enter, cámara con el tiempo sobreimpreso
- **Configuración:** activar/desactivar el micrófono

## Cómo levantarlo

### 1. Base de datos
Abrí `database/schema.sql` en MySQL Workbench y ejecutalo completo.
Crea la base `sistema_carreras`, las tablas y las 2 carreras.

> **¿Ya tenías la base creada de antes?** Para no perder datos, ejecutá `database/migracion-distancias.sql`.
> Si no te importa perder los datos de prueba, ejecutá `schema.sql` completo de nuevo.

### 2. Backend
```bash
cd backend
npm install
```
Copiá `.env.example` como `.env` y poné tu contraseña de MySQL. Si tu MySQL no usa el puerto 3306, cambiá `DB_PORT` (ojo: `PORT` es el del backend, no el de MySQL). Después:
```bash
npm run dev
```
Al iniciar crea el admin: **admin@carreras.com / admin123**

Opcional, para tener corredores de prueba (30 inscriptos + 5 números pagados sin completar).
Para probar la inscripción usá el **número 31** con el código **DEMO**:
```bash
npm run demo
```

### 3. Frontend (en otra terminal)
```bash
cd frontend
npm install
npm run dev
```
Abrí **http://localhost:5173** en **Google Chrome** (el micrófono por voz funciona en Chrome).

## Uso en la meta
1. Conectá la webcam y el micrófono a la notebook.
2. Entrá como admin → *Cronómetro y llegadas* → elegí la carrera.
3. **Activar cámara** → **Dar largada** (la grabación arranca sola).
4. **Activar micrófono** y dictá: *"treinta y dos"* → verificás la ficha → **Enter**.
5. Al terminar: **Finalizar** → **Descargar video** (si recargás la página antes, el video se pierde).

## Estructura
```
database/schema.sql            tablas + 2 carreras de prueba
backend/src/
  index.js                     servidor y creación del admin
  db.js                        conexión a MySQL
  middlewares/auth.js          verificar login y rol admin
  routes/auth.routes.js        login del admin
  routes/carreras.routes.js    carreras con distancias y categorías
  routes/inscripciones.routes.js  inscripción pública con número + código
  routes/resultados.routes.js  tabla de tiempos pública
  routes/config.routes.js      configuración y categorías
  routes/carrerasAdmin.routes.js  crear/editar carreras y distancias
  routes/admin.routes.js       números y pagos, participantes, largada, llegadas
  demo.js                      corredores de prueba
frontend/src/
  store/authStore.js           sesión (Zustand)
  api.js                       fetch al backend con el token
  hooks/useReconocimientoVoz.js   micrófono → número
  hooks/useGrabadora.js        cámara + cronómetro en el video
  utils/numerosVoz.js          "treinta y dos" → 32
  pages/Login.jsx                (solo admin)
  pages/publico/Carreras.jsx, Inscripcion.jsx, Resultados.jsx
  pages/admin/Carreras.jsx, EditorDistancias.jsx, EditorCategorias.jsx
  pages/admin/Participantes.jsx, Dorsales.jsx, Cronometro.jsx, Configuracion.jsx
```

## Capturas

**Sitio público**

![Próximas carreras](imagenes-muestra/carreras.png)
![Resultados con podio](imagenes-muestra/resultados.png)
![Inscripción con número + código](imagenes-muestra/inscripcion.png)

**Panel del organizador**

![Cronómetro y llegadas](imagenes-muestra/admin-cronometro.png)
![Participantes](imagenes-muestra/admin-participantes.png)
![Números y pagos](imagenes-muestra/admin-dorsales.png)

---
Desarrollado por Lucca Ritorto

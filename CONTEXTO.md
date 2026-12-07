# CONTEXTO — EventHub Frontend

Fuente de verdad para desarrollar el frontend. **Antes de usar un endpoint o un campo, verificar aquí.**
Si algo no está en este archivo, se confirma en el código del backend antes de escribirlo; no se inventan campos.

- Backend: https://github.com/KRS1806/Backend-API-PrograWeb (revisado en commit `38fa6b8`, 2026-12-06)
- API desplegada: https://backend-api-prograweb.onrender.com — docs Swagger en `/docs/`
- Repo frontend: https://github.com/Bau7y/Front-PrograWebII-ProyectoII
- Enunciado: `PROYECTO_FINAL.docx` (EventHub, 40 % de la nota; frontend vale 7/80 pero la defensa es individual sobre todo el sistema)

---

## 1. Stack y decisiones (para la defensa)

| Pieza | Elección | Justificación |
|---|---|---|
| Build | Vite 8, puerto **5173** fijo (`strictPort`) | El backend ya tiene `CORS_ORIGINS` y `URL_FRONTEND` en `http://localhost:5173`; los correos enlazan ahí. |
| UI | Vue 3 + TypeScript (SPA) | Recomendado por el enunciado. SPA en vez de Nuxt: el access token vive en memoria y el refresh en cookie httpOnly; SSR complicaría la sesión sin aportar al requerimiento. TS tipa el contrato del API (`src/api/tipos.ts`). |
| Rutas | Vue Router 5 | Guards por `meta.requiere_sesion`, `meta.roles`, `meta.solo_invitados`. Solo UX: **la autorización real la hace el backend**. |
| Estado | Pinia | Un store (`sesion`) con usuario, token y renovación. |
| HTTP | `fetch` nativo (`src/api/cliente.ts`) | Sin axios. Agrega `Bearer`, `credentials: 'include'`, reintenta 1 vez tras renovar ante 401, convierte errores en `ErrorApi`. |
| Estilos | Tailwind CSS v4 (`@tailwindcss/vite`) | Tokens en `@theme` dentro de `src/estilos/principal.css` (kebab-case, requerido por Tailwind). Variables propias fuera de `@theme` en `snake_case`. Solo se emiten las clases usadas. |
| Dirección visual | Skill `minimalist-ui` | Monocromo cálido, Geist + Instrument Serif, bordes `#EAEAEA`, radios 6/12 px, sin sombras fuertes ni gradientes, sin emojis. |
| Iconos | `@phosphor-icons/vue` (peso `bold`) | Importación por icono (tree-shaking). |
| Lector QR | `jsqr` | Funciona en todos los navegadores (`BarcodeDetector` no existe en Chrome de Windows, Firefox ni Safari). Se carga con `import()` solo en `/organizador/validar`. |
| Gráficas | SVG propio (`GraficaBarras.vue`) | Una sola gráfica de barras: no justifica una librería; incluye tabla oculta para lectores de pantalla. |
| Pruebas | Vitest + @vue/test-utils + jsdom | `yarn test`. |
| Gestor | **yarn** (v1) | No mezclar con npm: solo `yarn.lock`. |
| Deploy | Vercel | `vercel.json` reescribe `/api/*` → Render (mismo origen, la cookie no es de terceros) y el resto → `index.html`. |

### Accesibilidad y responsive (F6)
- **Contraste:** texto secundario `#6b6a67` (5.2:1 sobre el lienzo). El tono anterior, `#787774`, no llegaba a AA.
- **Foco visible:** `:focus-visible` global; los campos agregan `ring-1`.
- **Foco al primer error:** al enviar con errores se enfoca el primer `[aria-invalid="true"]` (`utils/foco.ts`).
- **Foco al cambiar de página:** se enfoca `<main>` solo cuando cambia la ruta, no la query, para que los filtros no roben el foco.
- **Encabezado fijo:** `scroll-padding-top` evita que tape el elemento enfocado.
- **Puntos de quiebre:**
  - La navegación de escritorio aparece desde `lg` (1024 px); antes se usa el menú.
  - Las tablas de administración ocultan columnas secundarias en móvil y las muestran bajo la primera celda.
- **Desplazamiento horizontal:** los contenedores con `overflow-x-auto` llevan `relative`. Si no, los textos `sr-only` (posición absoluta) se salen del contenedor y crean desplazamiento horizontal en la página.

### Skills permitidas (no abusar)
- `minimalist-ui`: dirección visual y espaciado.
- `web-design-guidelines`: revisión de accesibilidad al final (F6).
Ninguna skill escribe lógica de negocio.

---

## 2. Cómo se conecta con el backend

| Comando | Front | `/api` se reenvía a | Archivo de modo |
|---|---|---|---|
| `yarn dev` | http://localhost:5173 | https://backend-api-prograweb.onrender.com | `.env.development` |
| `yarn dev:local` | http://localhost:5173 | http://localhost:3000 (backend en la misma máquina) | `.env.api-local` |
| Producción (`yarn build`) | dominio de Vercel | Render (rewrite en `vercel.json`) | `.env.production` |

- En ambos modos el front corre en **5173** (`strictPort`: si el puerto está ocupado, falla en vez de cambiar de puerto, porque CORS, Google y los correos dependen de 5173).
- El código **siempre** llama a rutas relativas `/api/...`. Nunca escribir la URL de Render ni de localhost en componentes.
- La portada muestra `API en línea · Render` o `· Local` para saber contra cuál se está probando.
- Backend local: su `.env` debe tener `CORS_ORIGINS=http://localhost:5173` y `URL_FRONTEND=http://localhost:5173` (son los valores por defecto del `.env.example` del backend).
- `.env.local` (no versionado) queda para valores personales como `VITE_GOOGLE_CLIENT_ID`.
- Render gratuito se duerme: la primera petición puede tardar ~50 s. La portada muestra el estado del API (`GET /api/health`).

### Sesión (crítico)
- `POST /auth/login|google|renew` responden `{ usuario, tokenAcceso }` y setean cookie `tokenRefresco` (httpOnly, `path=/api/auth`, 7 días).
- Access token: JWT 15 min, **solo en memoria** (Pinia). Nunca localStorage.
- Al cargar la app: `sesion.restaurar()` → `POST /auth/renew`. Si falla, invitado.
- **El backend rota el refresh token y, si detecta reutilización, revoca TODAS las sesiones del usuario.** Por eso `renovar()` comparte una sola promesa en curso. No llamar `/auth/renew` desde otro lugar.
- `autenticar` del backend lee rol y estado desde la BD en cada petición: un usuario suspendido recibe 403 aunque su token sea válido.

### Google
- Mismo flujo que `prueba.html`: Google Identity Services → `credential` → `POST /api/auth/google` (vía 5173).
- `VITE_GOOGLE_CLIENT_ID` debe ser el mismo `GOOGLE_CLIENT_ID` configurado en Render.
- Google Cloud Console → *Authorized JavaScript origins*: `http://localhost:5173` y el dominio de Vercel.

---

## 3. Formato de respuestas

```ts
// Éxito
{ exito: true, datos: T }
// Paginado (datos es arreglo)
{ exito: true, datos: T[], paginacion: { pagina, limite, total, totalPaginas }, resumen? }
// Error
{ exito: false, error: { codigo, mensaje, detalles? } }
```
Códigos: `SOLICITUD_INVALIDA` 400 (Zod; `detalles: { origen: "body"|"query"|"params", campo: "ubicacion.ciudad", mensaje }[]`), `JSON_INVALIDO` 400, `NO_AUTENTICADO` 401, `PROHIBIDO` 403, `NO_ENCONTRADO` 404, `CONFLICTO` 409, `ERROR_INTERNO` 500. Rate limit → 429: global 300 peticiones/15 min, rutas de auth 20/15 min.
Paginación por query: `page` (≥1, def. 1), `limit` (1–50, def. 10).
**Los nombres de query van en inglés** (`page`, `status`, `category`, `city`, `from`, `to`, `search`, `sort`), **los campos del body y las respuestas en español**.

Roles: `administrador` · `organizador` · `asistente`
Estados — usuario: `activo|suspendido` · evento: `borrador|publicado|cancelado|finalizado` · reservación: `confirmada|cancelada` · entrada: `valida|usada|anulada`

---

## 4. Endpoints (base `/api`)

Leyenda: 🔓 público · 🔑 con sesión · rol entre corchetes.

### Auth `/auth`
| Método | Ruta | Acceso | Body | `datos` |
|---|---|---|---|---|
| POST | `/register` | 🔓 | `{ nombre(2-100), email, contrasena(≥8, letras y números, ≤72 bytes) }` | `{ usuario }` 201 |
| POST | `/verify-email` | 🔓 | `{ token }` | `{ mensaje }` |
| POST | `/resend-verification` | 🔓 | `{ email }` | `{ mensaje }` |
| POST | `/forgot-password` | 🔓 | `{ email }` | `{ mensaje }` (genérico siempre) |
| POST | `/reset-password` | 🔓 | `{ token, contrasena }` | `{ mensaje }` |
| POST | `/login` | 🔓 | `{ email, contrasena }` | `{ usuario, tokenAcceso }` + cookie |
| POST | `/google` | 🔓 | `{ credential }` | `{ usuario, tokenAcceso }` + cookie |
| POST | `/renew` | cookie | — | `{ usuario, tokenAcceso }` + cookie nueva |
| POST | `/logout` | cookie | — | `{ mensaje }` |
| GET | `/me` | 🔑 | — | `{ usuario }` |

Enlaces de correo (rutas fijas del backend, implementadas): `/verify-email?token=...` y `/reset-password?token=...`. Ambas vistas quitan el token de la URL al leerlo.
Rutas propias del front: `/login`, `/registro`, `/recuperar-contrasena` (solo invitados).
Login no exige correo verificado; si un usuario sin verificar entra con Google, el backend descarta su contraseña (anti secuestro de cuenta).

### Categorías `/categories`
| GET `/` 🔓 → `{ categorias: Categoria[] }` (sin paginar) · POST `/` [admin] `{ nombre(2-60), descripcion?(≤300) }` · PATCH `/:id` [admin] · DELETE `/:id` [admin] |

### Eventos `/events`
| Método | Ruta | Acceso | Notas |
|---|---|---|---|
| GET | `/` | 🔓 | Solo publicados **y con fecha futura** (`from` anterior a hoy se ignora). Query: `category, city, from, to, search, sort, page, limit`. `sort`: `date` (def.), `-date`, `price`, `-price`, `name`, `-name`. |
| GET | `/mine` | [org, admin] | Query: `status, sort(def. -date), page, limit` |
| GET | `/:id` | 🔓 (sesión opcional) | Borradores solo visibles para su dueño/admin |
| POST | `/` | [org, admin] | `{ nombre(3-150), descripcion(10-3000), categoria(id), ubicacion:{direccion, ciudad}, fecha(futura, ISO), capacidadMaxima(1-100000), precio(≥0, ≤10 000 000, def. 0), imagenClave?(eventos/<uuid>.jpg\|png\|webp) }` → `{ evento }` 201 (queda en `borrador`) |
| PATCH | `/:id` | [org dueño, admin] | Mismos campos opcionales (al menos uno); `imagenClave: null` quita la imagen; capacidad no menor a reservas confirmadas. Solo `borrador` o `publicado`. El front envía solo lo que cambió |
| POST | `/:id/publish` | [org dueño, admin] | Solo desde `borrador`; falla si la fecha ya pasó |
| POST | `/:id/cancel` | [org dueño, admin] | Cancela reservaciones asociadas |
| GET | `/:id/reservations` | [org dueño, admin] | Query `status, page, limit` → `ReservacionDeEvento[]` |
| GET | `/:id/comments` | 🔓 | Paginado + `resumen: { promedio, total }` |
| POST | `/:id/comments` | 🔑 | `{ calificacion(1-5 entero), texto?(≤1000) }`. Reglas: evento no borrador ni cancelado, **ya ocurrido**, el usuario reservó, un comentario por usuario/evento |

### Reservaciones `/reservations` (🔑)
POST `/` `{ evento }` → `{ reservacion, entrada: { id, codigo } }` 201. **Cualquier rol** con sesión puede reservar. 409 con motivo: ya reservaste, sin cupo, ya ocurrió, no disponible. Envía correo de confirmación · GET `/` (`status, page, limit`) · GET `/:id` · POST `/:id/cancel` (hasta **24 h** antes del evento; si no, 409).

### Entradas `/tickets` (🔑)
GET `/` (`status, page, limit`) · GET `/:id` → incluye `qr` (data URL PNG) **solo si `estado === 'valida'`** · POST `/validate` [org, admin] `{ codigo }` donde `codigo` es **el contenido completo leído del QR** (`<codigo>.<firma>` HMAC), no `entrada.codigo`: ese contenido solo existe dentro de la imagen QR, por eso el front lo lee con cámara o foto (jsQR). Marca la entrada como `usada`. Errores: 400 QR inválido, 404, 403 evento ajeno, 409 usada/anulada/evento no activo.

### Comentarios `/comments` (🔑)
PATCH `/:id` `{ calificacion?, texto? }` (propios) · DELETE `/:id` (propios o admin → moderación).

### Dashboard `/dashboard` (🔑)
GET `/organizer` [org, admin] → `DashboardOrganizador` · GET `/admin` [admin] → `DashboardAdministrador` (ver `src/api/tipos.ts`).

### Admin `/admin` [admin]
GET `/events` (filtros de eventos + `status, organizer`) · GET `/reservations` (`status, event, user`) · GET `/comments` (`event, user`).

### Usuarios `/users` [admin]
GET `/` (`role, status, search, page, limit`) · GET `/:id` · PATCH `/:id/role` `{ rol }` · PATCH `/:id/status` `{ estado }`. Sobre la **propia cuenta** responde 403. Suspender revoca todos sus refresh tokens; el login y cualquier petición de un suspendido responden 403 "Tu cuenta está suspendida".

### Almacenamiento `/uploads`
POST `/presign` [org, admin] `{ tipoContenido: image/jpeg|png|webp, tamano(bytes ≤5MB) }` → `{ url, clave, expiraEnSegundos: 300 }`. El front hace `PUT url` con el archivo y header `Content-Type` igual al declarado, **sin** `Authorization` ni cookies (`src/api/almacenamiento.ts`). Requiere que el bucket tenga CORS que permita `PUT` desde el origen del front. La `clave` se guarda en el evento como `imagenClave`.
GET `/url?clave=eventos/...|reportes/...` 🔑 → `{ url, clave, expiraEnSegundos: 900 }` (asistente no puede leer `reportes/`).

### Reportes `/reports` [org, admin]
POST `/` `{ formato?: 'pdf'|'csv' (def. pdf), organizadorId? }` → `{ url, clave, expiraEnSegundos: 900, formato, eventos }`.
- **Cómo funciona:** es síncrono. El backend invoca la Lambda por API Gateway, que guarda el archivo en S3 (`reportes/...`), y devuelve la URL firmada de descarga.
- **`organizadorId`:**
  - Solo lo usa el administrador; sin él, el reporte es de sus propios eventos.
  - Un organizador que pide uno ajeno recibe 403.
- **Errores:** 502 `SERVICIO_NO_DISPONIBLE` si la Lambda no responde (espera máxima de 30 s) o falla.
- **Listado:** no hay endpoint para listar reportes ya generados.
- **En el front:** `src/api/reportes.ts` y `components/organizador/GenerarReporte.vue`.

### Salud
GET `/health` 🔓 → `{ estado, baseDatos: 'conectada'|'desconectada' }`.

---

## 5. Brechas del backend detectadas (no inventar en el front)

| ID | Brecha | Impacto en front | Responsable |
|---|---|---|---|
| B1 | ~~Imagen del evento no expuesta~~ | **Resuelto** en backend PR #1: `imagenClave` en crear/editar (`null` la quita) e `imagenUrl` firmada (15 min) en cada evento | Backend |
| B2 | ~~Reportes sin función serverless ni endpoint~~ | **Resuelto** en backend `b485582`: `POST /reports` (Lambda + API Gateway + S3). No hay listado de reportes generados | Backend/infra |
| B3 | No hay cron (RC-04) ni correo de recordatorio (RF-10.5) | Ninguno en UI; solo evidencia | Backend/infra |
| B4 | ~~Forma de `eventosMasReservados` sin confirmar~~ | **Resuelto:** top 5 `{ id, nombre, fecha, reservaciones }` | Front |
| B5 | ~~Moneda de `precio` no definida~~ | **Resuelto:** colones (₡), 0 = "Gratis" (`utils/formato.ts`) | Equipo |

Cuando el backend cierre una brecha: actualizar esta tabla, `src/api/tipos.ts` y el checklist.

---

## 6. Estructura del frontend

```
src/
  api/          cliente.ts (fetch), tipos.ts (contrato), un archivo por recurso (auth.ts, eventos.ts...)
  stores/       sesion.ts (Pinia)
  router/       index.ts (rutas + guards; cada fase agrega sus rutas)
  layouts/      LayoutPrincipal.vue (encabezado por rol, pie)
  views/        una vista por página: <Nombre>Vista.vue
  components/   ui/ (BotonBase, InsigniaEstado, AvisoMensaje, PaginadorLista, CampoFormulario, EstadoVacio, DialogoConfirmacion, SelectorSegmentado) + carpeta por dominio (autenticacion/, eventos/)
  composables/  lógica reutilizable con estado (useIngreso.ts, useListaPaginada.ts)
  utils/        funciones puras (navegacion.ts, formato.ts...)
  estilos/      principal.css (Tailwind + tokens)
  __tests__/    *.spec.ts
```
Convenciones: código y nombres en español; componentes en PascalCase con sufijo (`Vista`, `Base`); variables locales en `snake_case` o camelCase consistente con el archivo; ninguna llamada `fetch` fuera de `src/api/`.

---

## 7. Trabajo con varias cuentas de Git

| Cuenta | Correo de commits | Fases |
|---|---|---|
| SebasR0jas | 157191856+Bau7y@users.noreply.github.com | F0, F1, F5, F6 (+ imagen de eventos en el backend) |
| SebasCR27 | cuquisalazar27@gmail.com | F2, F3 |
| KRS1806 | kendallrodri1@gmail.com | F4 + reportes (Lambda, API Gateway, cron) en backend y su conexión en el front |

- Las 3 cuentas deben ser colaboradoras del repo `Bau7y/Front-PrograWebII-ProyectoII`.
- GitHub atribuye el commit por el **correo** del autor: debe coincidir con un correo verificado de esa cuenta.
- Si se trabaja en la misma máquina, configurar autor **por clon** (no global):
  ```bash
  git config user.name "SebasCR27"
  git config user.email "cuquisalazar27@gmail.com"
  ```
- Ramas con nombre descriptivo de lo que contienen, con prefijo de Conventional Commits; **no** usar el número de fase:

  | Fase | Rama |
  |---|---|
  | F0 | `feat/configuracion-base` |
  | F1 | `feat/autenticacion` |
  | F2 | `feat/catalogo-eventos` |
  | F3 | `feat/reservaciones-y-entradas` |
  | F4 | `feat/gestion-eventos-organizador` |
  | F5 | `feat/panel-administracion` |
  | F6 | `chore/despliegue-y-accesibilidad` |
  | Correcciones | `fix/<lo-que-corrige>` (p. ej. `fix/renovacion-sesion`) |

- Flujo: `main` → rama → commits → PR → merge → **borrar la rama fusionada** (local y remota).
- Commits: `<tipo>(<alcance>): <descripción en español, imperativo, sin punto>`. Tipos: `feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert`. Alcances usados: `setup, api, auth, router, ui, eventos, reservaciones, entradas, organizador, admin`. Commits pequeños: código, pruebas y docs por separado.
- Commits sin atribución a IA.

---

## 8. Comandos

```bash
yarn            # instalar
yarn dev        # http://localhost:5173, /api → Render
yarn dev:local  # http://localhost:5173, /api → http://localhost:3000
yarn test       # pruebas
yarn build      # type-check + build
```

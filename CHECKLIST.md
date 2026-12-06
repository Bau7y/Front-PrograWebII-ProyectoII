# CHECKLIST — EventHub Frontend

Marcar `[x]` al terminar cada punto. Cada fase se trabaja en una rama con nombre descriptivo (no `f1`, `f2`...) y se integra con un PR.
Estado actual: **F0 completa · siguiente: F1**

Leyenda de autor (propuesta, confirmar en equipo): `[SR]` SebasR0jas · `[SC]` SebasCR27 · `[KR]` KRS1806

---

## F0 — Base técnica `[SR]` · rama `feat/configuracion-base`
- [x] Vite + Vue 3 + TS con yarn, puerto 5173 fijo
- [x] Proxy `/api` en el puerto 5173 con dos modos: `yarn dev` → Render, `yarn dev:local` → `localhost:3000`
- [x] Portada indica qué API está activa (Render / Local)
- [x] Tailwind v4 + tokens de diseño (`src/estilos/principal.css`)
- [x] Fuentes Geist / Geist Mono / Instrument Serif autoalojadas
- [x] Tipos del contrato (`src/api/tipos.ts`)
- [x] Cliente HTTP con renovación automática ante 401 (`src/api/cliente.ts`)
- [x] Store de sesión: token en memoria, renovación única, restaurar al cargar
- [x] Router con guards (`requiere_sesion`, `roles`, `solo_invitados`) y título por ruta
- [x] Layout responsive con navegación por rol y menú móvil
- [x] Componentes UI base: BotonBase, InsigniaEstado, AvisoMensaje, PaginadorLista
- [x] Portada con estado del API
- [x] Vistas 403 y 404
- [x] `vercel.json` (rewrite `/api` + SPA)
- [x] Pruebas: cliente, sesión, guards, navegación (14)
- [x] CONTEXTO.md y CHECKLIST.md

## F1 — Autenticación `[SR]` · rama `feat/autenticacion` · RF-01, RF-02
- [ ] `src/api/auth.ts`: register, login, google, verify-email, resend-verification, forgot-password, reset-password
- [ ] Componente `CampoFormulario` (label, error por campo desde `detalles` de Zod)
- [ ] Utilidad para mapear `ErrorApi.detalles` → errores por campo
- [ ] `/login` (email + contraseña) con `redirigir` de vuelta
- [ ] Botón Google (GIS) en login y registro → `POST /auth/google`
- [ ] `/registro` con validación local equivalente a Zod (≥8, letras y números)
- [ ] Pantalla "revisa tu correo" + reenviar verificación
- [ ] `/verify-email?token=` (éxito / token inválido o vencido)
- [ ] `/forgot-password` (mensaje genérico)
- [ ] `/reset-password?token=` (nueva contraseña + confirmar)
- [ ] Logout desde el layout (ya existe la acción)
- [ ] Manejo de 429 (demasiados intentos) y 403 (cuenta suspendida)
- [ ] Pruebas: formularios y mapeo de errores
- [ ] Confirmar en Google Cloud: origen `http://localhost:5173` autorizado

## F2 — Catálogo público `[SC]` · rama `feat/catalogo-eventos` · RF-04 (consulta), RF-07 (lectura)
- [ ] Definir con el equipo formato de precio (brecha B5)
- [ ] `src/api/eventos.ts`, `src/api/categorias.ts`, `src/api/comentarios.ts`
- [ ] `utils/formato.ts`: fecha/hora local, precio, "Gratis"
- [ ] `/eventos`: grilla de tarjetas, filtros (categoría, ciudad, desde/hasta, búsqueda), orden, paginación
- [ ] Filtros sincronizados con la query de la URL
- [ ] Estados: cargando (skeleton), vacío, error (con reintento por Render dormido)
- [ ] `/eventos/:id`: detalle, cupos disponibles, organizador, estado
- [ ] Comentarios paginados + promedio (`resumen`)
- [ ] Botón "Reservar" (si no hay sesión → login con `redirigir`)
- [ ] Imagen del evento (bloqueado por B1; placeholder mientras tanto)
- [ ] Pruebas: formato y filtros→query

## F3 — Asistente `[SC]` · rama `feat/reservaciones-y-entradas` · RF-05, RF-06, RF-07
- [ ] `src/api/reservaciones.ts`, `src/api/entradas.ts`
- [ ] Reservar desde el detalle; manejar 409 (sin cupo / ya reservado) con mensaje del backend
- [ ] `/mis-reservaciones`: lista paginada, filtro por estado, cancelar con confirmación
- [ ] `/mis-entradas`: lista con estado (válida/usada/anulada)
- [ ] `/mis-entradas/:id`: QR grande, datos del evento y asistente, apto para mostrar en celular
- [ ] Publicar comentario y calificación (solo si el evento ya ocurrió y reservó; mostrar el error del backend si no)
- [ ] Editar / eliminar comentario propio
- [ ] Pruebas: flujo reservar→entrada (mock del API)

## F4 — Organizador `[KR]` · rama `feat/gestion-eventos-organizador` · RF-04, RF-06 (validación), RF-08
- [ ] `/organizador`: dashboard (resumen, ocupación, próximos, reservaciones por día en SVG)
- [ ] `/organizador/eventos`: mis eventos con filtro por estado
- [ ] Crear / editar evento (formulario con categorías)
- [ ] Subir imagen: `POST /uploads/presign` → `PUT` a S3 → guardar `imagenClave` (requiere B1)
- [ ] Publicar / cancelar con confirmación
- [ ] Reservaciones por evento (lista de asistentes, paginada)
- [ ] `/organizador/validar`: lector QR con `BarcodeDetector` (cámara) + entrada manual del código
- [ ] Descargar reportes (bloqueado por B2)
- [ ] Pruebas: formulario de evento y cálculo de gráfica

## F5 — Administrador `[KR]` · rama `feat/panel-administracion` · RF-03, RF-09
- [ ] Confirmar forma de `eventosMasReservados` (B4) y tiparla
- [ ] `/admin`: dashboard global
- [ ] `/admin/usuarios`: lista, filtros (rol, estado, búsqueda), cambiar rol, suspender/activar
- [ ] `/admin/categorias`: CRUD
- [ ] `/admin/eventos`: todos los eventos con filtros de estado y organizador
- [ ] `/admin/reservaciones`: todas, filtros
- [ ] `/admin/comentarios`: moderación (eliminar)
- [ ] Pruebas: acciones de administración

## F6 — Cierre `[SR]` · rama `chore/despliegue-y-accesibilidad`
- [ ] Revisión de accesibilidad con `web-design-guidelines`
- [ ] Revisar responsive en 390 px, 768 px y 1366 px
- [ ] Deploy en Vercel + `VITE_GOOGLE_CLIENT_ID` + origen autorizado en Google
- [ ] Pedir al backend: agregar dominio de Vercel a `CORS_ORIGINS` y `URL_FRONTEND`
- [ ] README final: instalación, variables, capturas
- [ ] Capturas de evidencia (correos, QR, dashboards)
- [ ] Declaración de uso de IA (sección 12 del enunciado)

---

## Dependencias del backend (seguimiento)
- [ ] B1 `imagenClave` en validador y presenter de eventos
- [ ] B2 Función serverless + API Gateway + reportes en S3
- [ ] B3 Cron + correo de recordatorio

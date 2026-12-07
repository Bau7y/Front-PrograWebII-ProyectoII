# CHECKLIST — EventHub Frontend

Marcar `[x]` al terminar cada punto. Cada fase se trabaja en una rama con nombre descriptivo (no `f1`, `f2`...) y se integra con un PR.
Estado actual: **F0–F6 completas y desplegadas en https://eventhub-prograweb.vercel.app · reportes conectados · faltan configuración externa, cron (B3) y evidencias**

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
- [x] `src/api/auth.ts`: register, login, google, verify-email, resend-verification, forgot-password, reset-password, renew, logout, me
- [x] `CampoFormulario` accesible (label, `aria-invalid`, mensaje de error/ayuda, mostrar/ocultar contraseña)
- [x] `utils/errores.ts`: `ErrorApi.detalles` (Zod) → errores por campo; mensaje genérico sin conexión
- [x] `utils/validaciones.ts`: espejo de `auth.validator.js` (≥8, letras y números, ≤72 bytes)
- [x] `utils/redireccion.ts`: `?redirigir=` solo acepta rutas internas (evita open redirect)
- [x] `/login` con retorno a `redirigir`
- [x] Botón Google (GIS) en login y registro → `POST /auth/google`
- [x] `/registro` + pantalla "revisa tu correo" con reenviar enlace
- [x] `/verify-email?token=` (token se quita de la URL; actualiza el usuario si hay sesión)
- [x] `/recuperar-contrasena` (mensaje genérico del backend)
- [x] `/reset-password?token=` (token se quita de la URL)
- [x] Aviso en el layout si el correo no está verificado, con reenviar
- [x] Rutas de invitado redirigen al inicio si ya hay sesión
- [x] 429, 403 (suspendida) y 401 muestran el mensaje del backend
- [x] Pruebas: validaciones, errores, redirección y `LoginVista` (9 nuevas, 23 en total)
- [ ] Confirmar en Google Cloud: origen `http://localhost:5173` autorizado y que `VITE_GOOGLE_CLIENT_ID` = `GOOGLE_CLIENT_ID` de Render
- [ ] Prueba manual contra Render: registro → correo → verificar → login → recarga → logout
- [x] Redirigir tras login según rol si no hay `redirigir` (organizador → `/organizador`, administrador → `/admin`)

## F2 — Catálogo público `[SC]` · rama `feat/catalogo-eventos` · RF-04 (consulta), RF-07 (lectura)
- [x] Formato de precio definido: colones (₡), 0 = "Gratis" (brecha B5 cerrada)
- [x] `src/api/eventos.ts`, `src/api/categorias.ts`, `src/api/comentarios.ts`
- [x] `utils/formato.ts`: precio, fecha larga/corta, hora, texto de cupo y "poco cupo" (≤15 %)
- [x] `/eventos`: grilla de tarjetas, filtros (categoría, ciudad, desde/hasta, búsqueda), orden, paginación
- [x] Filtros sincronizados con la URL (`utils/filtrosEventos.ts`); búsqueda y ciudad con espera de 400 ms
- [x] "Hasta" incluye el día completo en hora local (el backend compara con `$lte`)
- [x] Filtros plegables en móvil
- [x] Estados: cargando (skeleton), aviso si Render tarda en despertar, vacío (con y sin filtros), error con reintento
- [x] Se ignoran respuestas viejas si el usuario cambia filtros rápido
- [x] `/eventos/:id`: detalle, cupos, organizador, ubicación, estado, motivo si no se puede reservar
- [x] 404 / id inválido → "Este evento no existe"
- [x] Opiniones paginadas ("Ver más") + promedio y total (`resumen`)
- [x] Botón "Inicia sesión para reservar" (invitado → login con `redirigir`)
- [x] Portada tipográfica por categoría mientras no exista la imagen (B1)
- [x] Pruebas: formato, cupo y filtros ↔ URL ↔ API (9 nuevas, 32 en total)
- [ ] Prueba manual contra Render con eventos reales

## F3 — Asistente `[SC]` · rama `feat/reservaciones-y-entradas` · RF-05, RF-06, RF-07
- [x] `src/api/reservaciones.ts`, `src/api/entradas.ts`; crear/editar/eliminar en `src/api/comentarios.ts`
- [x] Botón "Reservar mi espacio" en el detalle (cualquier rol con sesión); al reservar se recarga el cupo y se enlaza a la entrada
- [x] 409 del backend (ya reservaste, sin cupo, ya ocurrió) se muestran tal cual
- [x] `/mis-reservaciones`: filtro por estado, paginación, cancelar con diálogo de confirmación
- [x] Cancelar se deshabilita con menos de 24 h (misma regla que el backend) y no se ofrece si el evento ya ocurrió
- [x] `/mis-entradas`: lista con filtro (válidas, usadas, anuladas)
- [x] `/mis-entradas/:id`: boleto con QR (solo si es válida), fecha de uso si se usó, aviso si se anuló
- [x] Opinar: formulario con estrellas accesibles (radios) si el evento ya ocurrió y no está cancelado; el backend valida que reservó
- [x] Editar / eliminar la opinión propia; el administrador puede eliminar cualquiera (moderación)
- [x] Componentes reutilizables: `DialogoConfirmacion` (`<dialog>` nativo), `SelectorSegmentado`, `useListaPaginada`
- [x] Pruebas: regla de 24 h, lista paginada y formulario de opinión (6 nuevas, 38 en total)
- [ ] Prueba manual contra Render: reservar → correo → QR → cancelar → correo

## F4 — Organizador `[KR]` · rama `feat/gestion-eventos-organizador` · RF-04, RF-06 (validación), RF-08
- [x] `/organizador`: métricas (eventos, activos, reservaciones, ocupación), próximos eventos con barra de ocupación, reservaciones por día (SVG propio, 30 días completados con 0, hora de Costa Rica)
- [x] `/organizador/eventos`: lista con filtro por estado, miniatura, ocupación y acciones según estado
- [x] Crear evento: guardar borrador o crear y publicar (si publicar falla, no se duplica el evento)
- [x] Editar evento: solo envía los campos que cambiaron
- [x] Validaciones locales espejo de `eventos.validator.js`; errores del backend por campo (`ubicacion.ciudad`...)
- [x] Subir imagen: `POST /uploads/presign` → `PUT` directo a S3 → `imagenClave`; vista previa, cambiar y quitar
- [x] Imagen real en tarjetas, detalle y lista (respaldo tipográfico si no hay imagen o la URL firmada venció)
- [x] Publicar / cancelar con diálogo de confirmación
- [x] `/organizador/eventos/:id/reservaciones`: tabla de asistentes con filtro y paginación
- [x] `/organizador/validar`: cámara (getUserMedia + jsQR), subir foto del QR o pegar el contenido; historial de la sesión
- [x] jsQR se carga solo en la pantalla de validar (chunk aparte)
- [x] Tras login, el organizador va a `/organizador`
- [x] Pruebas: validación de evento, cambios al editar, días completados, subida a S3, destino por rol (9 nuevas, 47 en total)
- [ ] Verificar en Render que los eventos traen `imagenClave` e `imagenUrl` (backend PR #1 fusionado)
- [ ] Verificar CORS del bucket S3: debe permitir `PUT` desde `http://localhost:5173` y el dominio de Vercel
- [ ] Probar la cámara en celular (requiere HTTPS: en producción, o `vite --host` con certificado)
- [x] Generar y descargar el reporte de eventos (PDF o CSV) desde el panel

## F5 — Administrador `[SR]` · rama `feat/panel-administracion` · RF-03, RF-09
- [x] `eventosMasReservados` tipado (B4 cerrada): top 5 `{ id, nombre, fecha, reservaciones }`
- [x] Layout de administración con pestañas; en el encabezado solo "Administración" y "Validar entradas"
- [x] `/admin`: usuarios, eventos activos, reservaciones, ocupación, entradas, calificación promedio, categorías, reservaciones por día, top 5 y eventos por estado
- [x] `/admin/usuarios`: búsqueda (espera de 400 ms), filtros por rol y estado, cambiar rol y suspender/reactivar con confirmación; la cuenta propia no tiene acciones (el backend responde 403)
- [x] `/admin/categorias`: crear, editar en línea (solo lo que cambió) y eliminar; 409 por nombre duplicado o categoría con eventos
- [x] `/admin/eventos`: todos los estados, búsqueda, filtro por organizador desde usuarios; publicar, editar, cancelar y ver reservaciones
- [x] `/admin/reservaciones`: filtro por estado y por usuario desde la página de usuarios
- [x] `/admin/comentarios`: moderación con eliminación confirmada
- [x] Tras login, el administrador va a `/admin`
- [x] Pruebas: rutas protegidas, destino por rol y búsqueda diferida (4 nuevas, 51 en total)
- [x] Reporte de un organizador desde Eventos filtrados por organizador

## F6 — Cierre `[SR]` · rama `chore/despliegue-y-accesibilidad`
- [x] Revisión de accesibilidad con `web-design-guidelines`:
  - [x] Texto secundario con contraste AA (`#6b6a67`, 5.2:1).
  - [x] Anillo de foco en los controles.
  - [x] Foco al primer error al enviar.
  - [x] Foco al contenido al cambiar de página.
  - [x] `scroll-padding` para el encabezado fijo.
  - [x] Iconos decorativos ocultos.
  - [x] Id único en los diálogos.
  - [x] Sin corrector en correo y contraseña.
  - [x] Cifras tabulares.
  - [x] `touch-action: manipulation`.
  - [x] `theme-color`.
- [x] Revisión responsive en 390, 768 y 1366 px, sin desplazamiento horizontal en ninguna vista:
  - [x] Navegación de escritorio desde `lg`.
  - [x] Reserva antes de las opiniones en móvil.
  - [x] Tablas apiladas en móvil.
  - [x] Pestañas de administración en varias líneas.
- [x] Pruebas: foco al primer error (1 nueva, 52 en total).
- [x] `.env.production` con `VITE_GOOGLE_CLIENT_ID` y `VITE_NOMBRE_API` para el build.
- [x] Deploy en Vercel: proyecto `eventhub-prograweb`, producción en https://eventhub-prograweb.vercel.app (cada push a `main` despliega).
- [ ] Google Cloud: agregar el dominio de Vercel a *Authorized JavaScript origins*.
- [ ] Backend en Render: agregar el dominio de Vercel a `CORS_ORIGINS` y cambiar `URL_FRONTEND`.
- [ ] Bucket S3: CORS con `PUT` desde el dominio de Vercel.
- [x] README final: funcionalidades por rol, arquitectura, integraciones, instalación, variables, despliegue, pruebas y accesibilidad.
- [ ] Capturas de evidencia (lista en `docs/evidencias/README.md`).
- [x] Declaración de uso de IA (sección 12 del enunciado), en el README.

---

## Reportes `[KR]` (backend + front)
Kendall implementa RC-01, RC-02 y RC-04 en el backend y la nube (backend commit `b485582`).
- [x] `POST /api/reports` síncrono, con la URL de descarga en la respuesta (ver CONTEXTO §4).
- [x] Códigos de error: 400, 401, 403 y 502 `SERVICIO_NO_DISPONIBLE`.
- [x] Swagger actualizado y desplegado en Render.
- [ ] Endpoint para listar reportes generados: no existe. El front no muestra historial; cada reporte se genera al momento.
- [x] Front: `GenerarReporte.vue` (PDF o CSV, enlace de descarga con su hora de vencimiento):
  - En el panel del organizador.
  - En Administración → Eventos cuando se filtra por organizador (envía `organizadorId`).
- [x] Pruebas: formato y `organizadorId` enviados, enlace de descarga, error 502 (2 nuevas, 54 en total).

## Dependencias del backend (seguimiento)
- [x] B1 `imagenClave` en validador y `imagenUrl` en la respuesta (backend PR #1, `feat/imagen-eventos`)
- [x] B2 Función serverless + API Gateway + reportes en S3 (`POST /reports`)
- [ ] B3 Cron + correo de recordatorio

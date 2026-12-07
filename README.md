# EventHub — Frontend

SPA en Vue 3 + TypeScript que consume el [API de EventHub](https://github.com/KRS1806/Backend-API-PrograWeb) por HTTP.
Proyecto final de Programación Web II, UTN Sede San Carlos.

- Producción: https://eventhub-prograweb.vercel.app
- API: https://backend-api-prograweb.onrender.com · Swagger en [`/docs`](https://backend-api-prograweb.onrender.com/docs/)
- Contrato del API, decisiones técnicas y convenciones: [CONTEXTO.md](CONTEXTO.md)
- Avance por fases: [CHECKLIST.md](CHECKLIST.md)

## Funcionalidades por rol

| Rol | Pantallas |
|---|---|
| Invitado | Portada, catálogo con filtros, detalle del evento con opiniones, registro, login (correo o Google), verificar correo, recuperar y restablecer contraseña |
| Asistente | Reservar, mis reservaciones (cancelar hasta 24 h antes), mis entradas con QR, opinar sobre eventos a los que asistió |
| Organizador | Panel con métricas y reservaciones por día, crear/editar/publicar/cancelar eventos con imagen en S3, asistentes por evento, validar entradas con cámara o foto del QR, reporte de eventos en PDF o CSV |
| Administrador | Panel global, usuarios (rol y suspensión), categorías, todos los eventos, todas las reservaciones, moderación de opiniones, reporte de los eventos de un organizador |

La autorización real la hace el backend; los guards del router solo evitan mostrar pantallas que el usuario no puede usar.

## Arquitectura

```mermaid
flowchart LR
  subgraph Navegador
    V[views/] --> C[components/]
    V --> CO[composables/]
    V --> S[stores/sesion]
    V --> A[api/*.ts]
    CO --> A
    S --> A
    A --> CL[api/cliente.ts<br/>fetch + Bearer + renovación ante 401]
  end
  CL -- "/api (mismo origen)" --> P{Vite proxy en dev<br/>rewrite de Vercel en prod}
  P --> R[(API Express en Render)]
  A -- "PUT firmado" --> S3[(Amazon S3)]
  V -- "Google Identity Services" --> G[Google]
```

- Ninguna vista llama a `fetch`: todo pasa por `src/api/` (un archivo por recurso) y los tipos del contrato están en `src/api/tipos.ts`.
- Sesión: el access token vive solo en memoria (Pinia) y el refresh token en una cookie httpOnly. Como `/api` es del mismo origen (proxy en desarrollo, rewrite en Vercel), la cookie no es de terceros.
- Imágenes: el front pide una URL firmada (`POST /api/uploads/presign`) y sube el archivo directo a S3 con `PUT`; el evento guarda la `imagenClave`.

### Integraciones externas
| Servicio | Uso en el front |
|---|---|
| API EventHub (Render) | Todos los datos, vía `/api` |
| Google Identity Services | Botón "Continuar con Google"; el `credential` se envía a `POST /api/auth/google` |
| Amazon S3 | Subida directa de la imagen del evento con URL firmada; lectura con `imagenUrl` firmada por el backend |
| Reportes (Lambda + API Gateway, vía backend) | `POST /api/reports` genera el PDF o CSV en S3 y devuelve una URL de descarga que vence en 15 minutos |

## Stack
Vue 3, TypeScript, Vite 8, Vue Router, Pinia, Tailwind CSS v4, Phosphor Icons, jsQR, Vitest + Vue Test Utils. Justificación de cada pieza en [CONTEXTO.md §1](CONTEXTO.md).

## Instalación

Requisitos: Node.js 20 o superior y yarn 1.x.

```bash
git clone https://github.com/Bau7y/Front-PrograWebII-ProyectoII.git
cd Front-PrograWebII-ProyectoII
yarn
yarn dev          # http://localhost:5173 contra la API en Render
yarn dev:local    # http://localhost:5173 contra el backend en http://localhost:3000
```

El puerto 5173 es fijo: el backend tiene ese origen en `CORS_ORIGINS` y `URL_FRONTEND`, y Google lo tiene autorizado.

## Scripts

| Comando | Uso |
|---|---|
| `yarn dev` | Desarrollo contra la API en Render |
| `yarn dev:local` | Desarrollo contra el backend local (puerto 3000) |
| `yarn test` | Pruebas automatizadas (Vitest) |
| `yarn build` | Verificación de tipos y build de producción en `dist/` |
| `yarn preview` | Sirve el build localmente |

## Variables de entorno

Todas son públicas (quedan dentro del JavaScript del navegador); ninguna es secreta.

| Variable | Dónde se define | Descripción |
|---|---|---|
| `VITE_PROXY_DESTINO` | `.env.development`, `.env.api-local` | Backend al que el servidor de Vite reenvía `/api` (solo desarrollo) |
| `VITE_NOMBRE_API` | `.env.development`, `.env.api-local`, `.env.production` | Etiqueta del backend activo que se muestra en la portada |
| `VITE_GOOGLE_CLIENT_ID` | los tres archivos | Client ID de Google OAuth; debe ser el mismo `GOOGLE_CLIENT_ID` del backend |

`.env.local` (no versionado) sirve para sobrescribir valores solo en una máquina. Plantilla: [.env.example](.env.example).

## Despliegue en Vercel

1. En Vercel: **Add New → Project → Import** el repositorio. Vercel detecta Vite; dejar *Build Command* `yarn build` y *Output Directory* `dist`.
2. `vercel.json` ya incluye:
   - `/api/*` → `https://backend-api-prograweb.onrender.com/api/*` (mismo origen para la cookie de sesión).
   - Cualquier otra ruta → `index.html`, para que funcionen las rutas de la SPA al recargar.
3. Tras el primer despliegue, con el dominio de Vercel:
   - **Google Cloud Console** → *Authorized JavaScript origins*: agregar `https://<dominio-de-vercel>`.
   - **Render (backend)** → agregar el dominio a `CORS_ORIGINS` y cambiar `URL_FRONTEND` al dominio de Vercel, para que los enlaces de los correos de verificación y recuperación abran el sitio desplegado.
   - **S3** → en la configuración CORS del bucket, permitir `PUT` desde `https://<dominio-de-vercel>` además de `http://localhost:5173`.

## Pruebas

```bash
yarn test
```

54 pruebas en `src/__tests__/` cubren:
- **Cliente HTTP:** renovación ante 401 y renovación única compartida.
- **Sesión:** store de sesión y guards por rol.
- **Validaciones:** las mismas reglas que los validadores del backend.
- **Filtros:** sincronización de los filtros con la URL.
- **Reservaciones:** la regla de cancelación con 24 h de anticipación.
- **Imágenes:** la subida a S3.
- **Rutas:** el destino según el rol después del login.
- **Reportes:** el formato y el organizador enviados, el enlace de descarga y el error 502.
- **Accesibilidad:** el foco va al primer campo con error.

## Accesibilidad y responsive

Revisado con las [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) y en anchos de 390, 768 y 1366 px:
- **Navegación con teclado:**
  - Enlace "Saltar al contenido".
  - Foco visible en todos los controles.
  - Al cambiar de página, el foco pasa al contenido.
  - El encabezado fijo no tapa el elemento enfocado.
- **Formularios:**
  - Cada campo tiene su etiqueta y su error está asociado con `aria-describedby`.
  - Al enviar con errores, el foco va al primer campo inválido.
  - Los mensajes se anuncian con `role="status"` o `role="alert"`.
- **Contraste AA:** el texto secundario tiene 5.2:1 sobre el fondo.
- **Diálogos:** usan `<dialog>` nativo, que atrapa el foco y se cierra con Esc.
- **Gráfica de reservaciones:** incluye una tabla equivalente para lectores de pantalla.
- **Móvil:**
  - Menú de navegación desplegable.
  - En las tablas de administración, las columnas secundarias pasan debajo del nombre, así que no hay desplazamiento horizontal.

## Evidencias

Ver [docs/evidencias/](docs/evidencias/README.md).

## Equipo y Git

| Cuenta | Trabajo en el front |
|---|---|
| SebasR0jas | Base técnica, autenticación, panel de administración, despliegue y accesibilidad |
| SebasCR27 | Catálogo, reservaciones y entradas |
| KRS1806 | Gestión de eventos del organizador y reportes |

Flujo: rama descriptiva desde `main` → commits con [Conventional Commits](https://www.conventionalcommits.org/es/) → PR → merge → borrar la rama.

## Uso de herramientas de IA

Declaración según la sección 12 del enunciado:

- **Herramienta:** se usó Claude (Anthropic) como asistente durante el desarrollo del frontend.
- **En qué contribuyó:**
  - Propuesta del stack.
  - Redacción inicial de componentes, vistas y pruebas.
  - Revisión del contrato contra el código del backend.
  - Revisión de accesibilidad y responsive.
- **Cómo se validó:**
  - Cada cambio se verificó con las pruebas automatizadas, el type-check, un backend simulado y pruebas manuales contra la API.
  - Las decisiones de arquitectura están documentadas en [CONTEXTO.md](CONTEXTO.md) para poder explicarlas en la defensa.
- **Responsabilidad:** el equipo revisó, ajustó y es responsable de todo el código entregado.

# EventHub — Frontend

SPA en Vue 3 + TypeScript que consume el [API de EventHub](https://github.com/KRS1806/Backend-API-PrograWeb).
Proyecto final de Programación Web II.

## Requisitos
- Node.js 20+
- yarn 1.x

## Ejecutar localmente
```bash
yarn
cp .env.example .env.local   # ajustar VITE_GOOGLE_CLIENT_ID
yarn dev                     # http://localhost:5173 contra Render
yarn dev:local               # http://localhost:5173 contra el backend en localhost:3000
```

## Scripts
| Comando | Uso |
|---|---|
| `yarn dev` | Desarrollo en 5173 contra la API en Render |
| `yarn dev:local` | Desarrollo en 5173 contra el backend local (puerto 3000) |
| `yarn test` | Pruebas (Vitest) |
| `yarn build` | Type-check + build de producción |

## Variables de entorno
| Variable | Descripción |
|---|---|
| `VITE_PROXY_DESTINO` | Backend al que se reenvía `/api` (definido en `.env.development` y `.env.api-local`) |
| `VITE_NOMBRE_API` | Etiqueta del backend activo que se muestra en la portada |
| `VITE_GOOGLE_CLIENT_ID` | Client ID de Google OAuth (igual al del backend) |

## Documentación
- [CONTEXTO.md](CONTEXTO.md): stack, contrato del API, sesión y convenciones
- [CHECKLIST.md](CHECKLIST.md): avance por fases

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
yarn dev                     # http://localhost:5173
```
En desarrollo, Vite reenvía `/api` al backend en Render. Para usar un backend local:
`VITE_PROXY_DESTINO=http://localhost:3000` en `.env.local`.

## Scripts
| Comando | Uso |
|---|---|
| `yarn dev` | Servidor de desarrollo en el puerto 5173 |
| `yarn test` | Pruebas (Vitest) |
| `yarn build` | Type-check + build de producción |

## Variables de entorno
| Variable | Descripción |
|---|---|
| `VITE_PROXY_DESTINO` | Backend al que se reenvía `/api` en desarrollo |
| `VITE_GOOGLE_CLIENT_ID` | Client ID de Google OAuth (igual al del backend) |

## Documentación
- [CONTEXTO.md](CONTEXTO.md): stack, contrato del API, sesión y convenciones
- [CHECKLIST.md](CHECKLIST.md): avance por fases

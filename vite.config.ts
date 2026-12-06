/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// En desarrollo el navegador solo habla con localhost:5173.
// Vite reenvía /api al backend, así el front y el API quedan en el mismo origen:
// sin CORS y con la cookie de refresco funcionando.
//   yarn dev        -> .env.development -> Render
//   yarn dev:local  -> .env.api-local   -> http://localhost:3000
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const destino_api = env.VITE_PROXY_DESTINO || 'https://backend-api-prograweb.onrender.com'
  if (command === 'serve' && mode !== 'test') console.log(`\n  API (${env.VITE_NOMBRE_API ?? 'sin nombre'}): /api -> ${destino_api}\n`)

  return {
    plugins: [vue(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        '/api': {
          target: destino_api,
          changeOrigin: true,
          // Render usa HTTPS con certificado válido; el backend local es HTTP
          secure: destino_api.startsWith('https'),
          cookieDomainRewrite: '',
        },
      },
    },
    test: {
      environment: 'jsdom',
    },
  }
})

/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// En desarrollo el navegador solo habla con localhost:5173.
// Vite reenvía /api al backend (Render por defecto), así el front y el API
// quedan en el mismo origen: sin CORS y con la cookie de refresco funcionando.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const destino_api = env.VITE_PROXY_DESTINO || 'https://backend-api-prograweb.onrender.com'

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
          secure: true,
          cookieDomainRewrite: '',
        },
      },
    },
    test: {
      environment: 'jsdom',
    },
  }
})

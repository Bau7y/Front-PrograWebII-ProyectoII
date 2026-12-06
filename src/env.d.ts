/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PROXY_DESTINO: string
  // Etiqueta visible en la portada: "Render" o "Local"
  readonly VITE_NOMBRE_API?: string
  readonly VITE_GOOGLE_CLIENT_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

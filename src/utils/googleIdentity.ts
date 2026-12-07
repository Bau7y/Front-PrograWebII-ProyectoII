// Tipos mínimos de Google Identity Services: solo lo que usa la app.
interface RespuestaCredencial {
  credential: string
}

interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (opciones: {
        client_id: string
        callback: (respuesta: RespuestaCredencial) => void
        use_fedcm_for_prompt?: boolean
      }) => void
      renderButton: (elemento: HTMLElement, opciones: Record<string, string | number>) => void
    }
  }
}

declare global {
  interface Window {
    google?: GoogleIdentity
  }
}

const URL_SCRIPT = 'https://accounts.google.com/gsi/client'
let carga: Promise<GoogleIdentity> | null = null

// El script se inyecta una sola vez, solo en las páginas que muestran el botón.
export const cargarGoogleIdentity = (): Promise<GoogleIdentity> => {
  if (window.google) return Promise.resolve(window.google)
  carga ??= new Promise((resolver, rechazar) => {
    const script = document.createElement('script')
    script.src = URL_SCRIPT
    script.async = true
    script.onload = () => (window.google ? resolver(window.google) : rechazar(new Error('GIS no disponible')))
    script.onerror = () => {
      carga = null
      rechazar(new Error('No se pudo cargar Google Identity Services'))
    }
    document.head.appendChild(script)
  })
  return carga
}

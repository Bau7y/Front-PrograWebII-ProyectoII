import { onBeforeUnmount, ref, type Ref } from 'vue'

// Lector de QR con la cámara: getUserMedia + jsQR sobre un <canvas>.
// jsQR funciona en todos los navegadores (BarcodeDetector no existe en Chrome de Windows ni en Firefox/Safari)
// y se carga con import() solo en esta pantalla, así no pesa en el resto de la app.
export const useLectorQr = (video: Ref<HTMLVideoElement | undefined>, alLeer: (contenido: string) => void) => {
  const activo = ref(false)
  const error = ref('')

  let flujo: MediaStream | null = null
  let cuadro = 0
  let ultimo = ''
  const lienzo = document.createElement('canvas')
  const contexto = lienzo.getContext('2d', { willReadFrequently: true })

  const detener = () => {
    cancelAnimationFrame(cuadro)
    flujo?.getTracks().forEach((pista) => pista.stop())
    flujo = null
    activo.value = false
  }

  const iniciar = async () => {
    error.value = ''
    if (!navigator.mediaDevices?.getUserMedia) {
      error.value = 'Este navegador no permite usar la cámara. Usa la opción de subir una foto del QR.'
      return
    }
    try {
      const { default: jsQR } = await import('jsqr')
      flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      if (!video.value) return detener()
      video.value.srcObject = flujo
      await video.value.play()
      activo.value = true
      ultimo = ''

      const analizar = () => {
        const v = video.value
        if (!activo.value || !v || !contexto) return
        if (v.readyState === v.HAVE_ENOUGH_DATA) {
          lienzo.width = v.videoWidth
          lienzo.height = v.videoHeight
          contexto.drawImage(v, 0, 0, lienzo.width, lienzo.height)
          const imagen = contexto.getImageData(0, 0, lienzo.width, lienzo.height)
          const codigo = jsQR(imagen.data, imagen.width, imagen.height, { inversionAttempts: 'dontInvert' })
          // Se ignora el mismo QR repetido mientras sigue frente a la cámara
          if (codigo?.data && codigo.data !== ultimo) {
            ultimo = codigo.data
            alLeer(codigo.data)
          }
        }
        cuadro = requestAnimationFrame(analizar)
      }
      cuadro = requestAnimationFrame(analizar)
    } catch (e) {
      detener()
      error.value =
        e instanceof DOMException && e.name === 'NotAllowedError'
          ? 'Se negó el permiso de la cámara. Actívalo en el navegador o sube una foto del QR.'
          : 'No se pudo abrir la cámara. Sube una foto del QR o pega su contenido.'
    }
  }

  // Permite volver a leer el mismo QR (por ejemplo, después de un error de red)
  const reiniciarUltimo = () => (ultimo = '')

  onBeforeUnmount(detener)
  return { activo, error, iniciar, detener, reiniciarUltimo }
}

// Lee un QR desde una foto (para equipos sin cámara o sin permiso)
export const leerQrDeImagen = async (archivo: File): Promise<string | null> => {
  const { default: jsQR } = await import('jsqr')
  const mapa = await createImageBitmap(archivo)
  const lienzo = document.createElement('canvas')
  lienzo.width = mapa.width
  lienzo.height = mapa.height
  const contexto = lienzo.getContext('2d')
  if (!contexto) return null
  contexto.drawImage(mapa, 0, 0)
  const imagen = contexto.getImageData(0, 0, lienzo.width, lienzo.height)
  return jsQR(imagen.data, imagen.width, imagen.height)?.data ?? null
}

import { peticion } from './cliente'
import type { RespuestaExito } from './tipos'

export const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp'] as const
export type TipoImagen = (typeof TIPOS_IMAGEN)[number]
export const TAMANO_MAXIMO_IMAGEN = 5 * 1024 * 1024

interface UrlSubida {
  url: string
  clave: string
  expiraEnSegundos: number
}

export const esTipoImagen = (tipo: string): tipo is TipoImagen => (TIPOS_IMAGEN as readonly string[]).includes(tipo)

export class ErrorSubida extends Error {}

// Subida directa a S3 en dos pasos: el backend firma una URL (no recibe el archivo) y el
// navegador hace PUT a S3. Devuelve la clave que luego se guarda en el evento como imagenClave.
export const subirImagenDeEvento = async (archivo: File): Promise<string> => {
  if (!esTipoImagen(archivo.type)) throw new ErrorSubida('La imagen debe ser JPG, PNG o WebP')
  if (archivo.size > TAMANO_MAXIMO_IMAGEN) throw new ErrorSubida('La imagen no puede superar los 5 MB')

  const { datos } = await peticion<RespuestaExito<UrlSubida>>('/uploads/presign', {
    metodo: 'POST',
    cuerpo: { tipoContenido: archivo.type, tamano: archivo.size },
  })

  // Sin Authorization ni cookies: la autorización va en la firma de la URL.
  // Content-Type debe coincidir con el firmado o S3 responde 403.
  let respuesta: Response
  try {
    respuesta = await fetch(datos.url, { method: 'PUT', body: archivo, headers: { 'Content-Type': archivo.type } })
  } catch {
    // Un error de red aquí suele ser CORS del bucket (debe permitir PUT desde este origen)
    throw new ErrorSubida('No se pudo subir la imagen al almacenamiento. Revisa la configuración CORS del bucket')
  }
  if (!respuesta.ok) throw new ErrorSubida('El almacenamiento rechazó la imagen. Intenta de nuevo')
  return datos.clave
}

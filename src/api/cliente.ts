import type { DetalleErrorApi } from './tipos'

// Siempre relativo: en dev lo atiende el proxy de Vite y en producción el rewrite de Vercel.
const BASE_API = '/api'

export class ErrorApi extends Error {
  readonly estado: number
  readonly codigo: string
  readonly detalles?: unknown

  constructor(estado: number, { codigo, mensaje, detalles }: DetalleErrorApi) {
    super(mensaje)
    this.name = 'ErrorApi'
    this.estado = estado
    this.codigo = codigo
    this.detalles = detalles
  }
}

type Metodo = 'GET' | 'POST' | 'PATCH' | 'DELETE'
type ValorConsulta = string | number | boolean | undefined | null

export interface OpcionesPeticion {
  metodo?: Metodo
  cuerpo?: unknown
  consulta?: Record<string, ValorConsulta>
  // Rutas de /auth que no deben disparar la renovación automática (login, renew, logout...)
  sin_reintento?: boolean
}

// El cliente no conoce Pinia: el store de sesión le inyecta cómo leer el token
// y cómo renovarlo. Así el cliente se puede probar aislado.
interface ProveedorSesion {
  obtenerToken: () => string | null
  renovar: () => Promise<boolean>
}

let proveedor_sesion: ProveedorSesion = {
  obtenerToken: () => null,
  renovar: async () => false,
}

export const configurarSesion = (proveedor: ProveedorSesion) => {
  proveedor_sesion = proveedor
}

const armarUrl = (ruta: string, consulta?: Record<string, ValorConsulta>) => {
  const parametros = new URLSearchParams()
  for (const [clave, valor] of Object.entries(consulta ?? {})) {
    if (valor !== undefined && valor !== null && valor !== '') parametros.set(clave, String(valor))
  }
  const texto = parametros.toString()
  return `${BASE_API}${ruta}${texto ? `?${texto}` : ''}`
}

const ejecutar = (ruta: string, { metodo = 'GET', cuerpo, consulta }: OpcionesPeticion) => {
  const encabezados: Record<string, string> = { Accept: 'application/json' }
  const token = proveedor_sesion.obtenerToken()
  if (token) encabezados.Authorization = `Bearer ${token}`
  if (cuerpo !== undefined) encabezados['Content-Type'] = 'application/json'

  return fetch(armarUrl(ruta, consulta), {
    method: metodo,
    headers: encabezados,
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    credentials: 'include',
  })
}

const leerError = async (respuesta: Response): Promise<ErrorApi> => {
  try {
    const json = await respuesta.json()
    if (json?.error?.codigo) return new ErrorApi(respuesta.status, json.error)
  } catch {
    // Respuesta sin JSON (p. ej. Render despertando o caído)
  }
  return new ErrorApi(respuesta.status, {
    codigo: 'SIN_RESPUESTA_VALIDA',
    mensaje: 'No se pudo comunicar con el servidor. Intenta de nuevo en unos segundos',
  })
}

// Devuelve el JSON completo del backend ({ exito, datos, paginacion? }).
// Si el access token expiró (401), intenta renovar una vez con la cookie y repite.
export const peticion = async <T>(ruta: string, opciones: OpcionesPeticion = {}): Promise<T> => {
  let respuesta = await ejecutar(ruta, opciones)

  if (respuesta.status === 401 && !opciones.sin_reintento && (await proveedor_sesion.renovar())) {
    respuesta = await ejecutar(ruta, opciones)
  }

  if (!respuesta.ok) throw await leerError(respuesta)
  return respuesta.json() as Promise<T>
}

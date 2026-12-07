import { peticion } from './cliente'
import type { RespuestaExito, Sesion, Usuario } from './tipos'

type Mensaje = RespuestaExito<{ mensaje: string }>

// Todas las rutas de /auth van con sin_reintento: un 401 aquí significa credenciales
// o token inválidos, no un access token vencido que haya que renovar.
const post = <T>(ruta: string, cuerpo?: unknown) =>
  peticion<T>(`/auth${ruta}`, { metodo: 'POST', cuerpo, sin_reintento: true })

export interface DatosRegistro {
  nombre: string
  email: string
  contrasena: string
}

export const registrar = async (datos: DatosRegistro) =>
  (await post<RespuestaExito<{ usuario: Usuario }>>('/register', datos)).datos.usuario

export const iniciarSesion = async (email: string, contrasena: string) =>
  (await post<RespuestaExito<Sesion>>('/login', { email, contrasena })).datos

export const iniciarSesionConGoogle = async (credential: string) =>
  (await post<RespuestaExito<Sesion>>('/google', { credential })).datos

export const verificarCorreo = async (token: string) =>
  (await post<Mensaje>('/verify-email', { token })).datos.mensaje

export const reenviarVerificacion = async (email: string) =>
  (await post<Mensaje>('/resend-verification', { email })).datos.mensaje

export const solicitarRecuperacion = async (email: string) =>
  (await post<Mensaje>('/forgot-password', { email })).datos.mensaje

export const restablecerContrasena = async (token: string, contrasena: string) =>
  (await post<Mensaje>('/reset-password', { token, contrasena })).datos.mensaje

export const renovarSesion = async () => (await post<RespuestaExito<Sesion>>('/renew')).datos

export const cerrarSesion = () => post<Mensaje>('/logout')

export const obtenerUsuarioActual = async () =>
  (await peticion<RespuestaExito<{ usuario: Usuario }>>('/auth/me')).datos.usuario

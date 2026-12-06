import { peticion } from './cliente'
import type { RespuestaExito, Sesion, Usuario } from './tipos'

// F0: solo lo necesario para restaurar y cerrar sesión.
// F1 agrega register, login, google, verify-email, resend-verification, forgot-password y reset-password.

export const renovarSesion = async () =>
  (await peticion<RespuestaExito<Sesion>>('/auth/renew', { metodo: 'POST', sin_reintento: true })).datos

export const cerrarSesion = () =>
  peticion<RespuestaExito<{ mensaje: string }>>('/auth/logout', { metodo: 'POST', sin_reintento: true })

export const obtenerUsuarioActual = async () =>
  (await peticion<RespuestaExito<{ usuario: Usuario }>>('/auth/me')).datos.usuario

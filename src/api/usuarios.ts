import { peticion } from './cliente'
import type { EstadoUsuario, RespuestaExito, RespuestaPaginada, Rol, Usuario } from './tipos'

// Solo administrador. El backend no deja cambiar el rol ni el estado de la propia cuenta (403)

export const listarUsuarios = (filtros: { role?: Rol; status?: EstadoUsuario; search?: string; page?: number; limit?: number }) =>
  peticion<RespuestaPaginada<Usuario>>('/users', { consulta: { ...filtros } })

export const cambiarRolUsuario = async (id: string, rol: Rol) =>
  (await peticion<RespuestaExito<{ usuario: Usuario }>>(`/users/${encodeURIComponent(id)}/role`, { metodo: 'PATCH', cuerpo: { rol } }))
    .datos.usuario

// Suspender revoca todas sus sesiones (refresh tokens) y su access token deja de servir en la siguiente petición
export const cambiarEstadoUsuario = async (id: string, estado: EstadoUsuario) =>
  (await peticion<RespuestaExito<{ usuario: Usuario }>>(`/users/${encodeURIComponent(id)}/status`, { metodo: 'PATCH', cuerpo: { estado } }))
    .datos.usuario

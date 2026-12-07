import { peticion } from './cliente'
import type { DashboardAdministrador, DashboardOrganizador, RespuestaExito } from './tipos'

// Organizador: sus eventos. Administrador que lo consulta: los suyos también
export const obtenerDashboardOrganizador = async () =>
  (await peticion<RespuestaExito<DashboardOrganizador>>('/dashboard/organizer')).datos

export const obtenerDashboardAdministrador = async () =>
  (await peticion<RespuestaExito<DashboardAdministrador>>('/dashboard/admin')).datos

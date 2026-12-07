// Tipos espejo del backend (Backend-API-PrograWeb, src/utils/presentar*.js y src/utils/constantes.js).
// Si el backend cambia un presenter, se actualiza aquí primero. Ver CONTEXTO.md.

export type Rol = 'administrador' | 'organizador' | 'asistente'
export type EstadoUsuario = 'activo' | 'suspendido'
export type EstadoEvento = 'borrador' | 'publicado' | 'cancelado' | 'finalizado'
export type EstadoReservacion = 'confirmada' | 'cancelada'
export type EstadoEntrada = 'valida' | 'usada' | 'anulada'

export interface RespuestaExito<T> {
  exito: true
  datos: T
}

export interface Paginacion {
  pagina: number
  limite: number
  total: number
  totalPaginas: number
}

export interface RespuestaPaginada<T, Extra = object> {
  exito: true
  datos: T[]
  paginacion: Paginacion
  resumen?: Extra
}

export interface DetalleErrorApi {
  codigo: string
  mensaje: string
  detalles?: unknown
}

export interface Usuario {
  id: string
  nombre: string
  email: string
  rol: Rol
  estado: EstadoUsuario
  correoVerificado: boolean
  creadoEn: string
}

export interface Sesion {
  usuario: Usuario
  tokenAcceso: string
}

export interface Categoria {
  id: string
  nombre: string
  descripcion?: string
}

export interface Ubicacion {
  direccion: string
  ciudad: string
}

export interface Evento {
  id: string
  nombre: string
  descripcion: string
  categoria: { id: string; nombre: string }
  ubicacion: Ubicacion
  fecha: string
  capacidadMaxima: number
  espaciosDisponibles: number
  precio: number
  estado: EstadoEvento
  // Clave en S3 y URL firmada de lectura (vence en 15 min). null si el evento no tiene imagen.
  // Opcionales mientras Render no tenga desplegado el backend con feat/imagen-eventos
  imagenClave?: string | null
  imagenUrl?: string | null
  organizador: { id: string; nombre: string }
  creadoEn: string
}

export interface EventoResumido {
  id: string
  nombre: string
  fecha: string
  ubicacion: Ubicacion
  estado: EstadoEvento
}

export interface Reservacion {
  id: string
  estado: EstadoReservacion
  evento: EventoResumido
  creadaEn: string
  canceladaEn?: string
}

export interface Asistente {
  id: string
  nombre: string
  email: string
}

export interface ReservacionDeEvento {
  id: string
  estado: EstadoReservacion
  asistente: Asistente
  creadaEn: string
  canceladaEn?: string
}

export interface ReservacionParaAdministrador extends Reservacion {
  asistente: Asistente
}

export interface Entrada {
  id: string
  codigo: string
  estado: EstadoEntrada
  evento: EventoResumido
  asistente: { nombre: string; email: string }
  reservadaEn: string
  usadaEn?: string
  // Data URL PNG; solo viene en GET /tickets/:id
  qr?: string
}

export interface Comentario {
  id: string
  calificacion: number
  texto?: string
  autor: { id: string; nombre: string }
  creadoEn: string
  actualizadoEn: string
}

export interface ComentarioParaModeracion extends Comentario {
  evento: { id: string; nombre: string }
}

export interface ResumenComentarios {
  promedio: number | null
  total: number
}

export interface Ocupacion {
  capacidadTotal: number
  espaciosDisponibles: number
  espaciosOcupados: number
  porcentaje: number
}

export interface ConteoPorDia {
  fecha: string
  total: number
}

export interface DashboardOrganizador {
  resumen: {
    eventosCreados: number
    eventosActivos: number
    eventosPorEstado: Record<EstadoEvento, number>
    reservaciones: { confirmadas: number; canceladas: number }
    ocupacion: Ocupacion
  }
  eventosProximos: {
    id: string
    nombre: string
    fecha: string
    capacidadMaxima: number
    espaciosDisponibles: number
    reservaciones: number
    porcentajeOcupacion: number
  }[]
  reservacionesPorDia: ConteoPorDia[]
}

export interface DashboardAdministrador {
  resumen: {
    usuarios: {
      total: number
      porRol: Record<Rol, number>
      porEstado: Record<EstadoUsuario, number>
    }
    eventos: {
      total: number
      activos: number
      porEstado: Record<EstadoEvento, number>
      ocupacion: Ocupacion
    }
    reservaciones: { total: number; confirmadas: number; canceladas: number }
    entradas: Record<EstadoEntrada, number>
    comentarios: { total: number; promedioCalificacion: number | null }
    categorias: number
  }
  // Top 5 por reservaciones confirmadas (reservacionRepository.calcularEventosMasReservados)
  eventosMasReservados: { id: string; nombre: string; fecha: string; reservaciones: number }[]
  reservacionesPorDia: ConteoPorDia[]
}

// POST /reports (reportes.service.js): la Lambda genera el archivo en S3 y el backend devuelve
// una URL firmada de descarga que vence en 15 minutos
export type FormatoReporte = 'pdf' | 'csv'
export interface ReporteGenerado {
  url: string
  clave: string
  expiraEnSegundos: number
  formato: FormatoReporte
  eventos: number
}

export interface Salud {
  estado: string
  baseDatos: 'conectada' | 'desconectada'
}

// Elemento de `error.detalles` cuando el código es SOLICITUD_INVALIDA (middleware validar.js)
export interface DetalleValidacion {
  origen: 'body' | 'query' | 'params'
  campo: string
  mensaje: string
}

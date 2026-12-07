import type { Rol } from '@/api/tipos'

export interface EnlaceNavegacion {
  etiqueta: string
  ruta: string
}

// Enlaces del encabezado según el rol. Las rutas se van creando por fase (ver CHECKLIST.md);
// mientras no existan caen en la vista 404.
const ENLACES_PUBLICOS: EnlaceNavegacion[] = [{ etiqueta: 'Eventos', ruta: '/eventos' }]

const ENLACES_POR_ROL: Record<Rol, EnlaceNavegacion[]> = {
  asistente: [
    { etiqueta: 'Mis reservaciones', ruta: '/mis-reservaciones' },
    { etiqueta: 'Mis entradas', ruta: '/mis-entradas' },
  ],
  organizador: [
    { etiqueta: 'Panel', ruta: '/organizador' },
    { etiqueta: 'Mis eventos', ruta: '/organizador/eventos' },
    { etiqueta: 'Validar entradas', ruta: '/organizador/validar' },
  ],
  // Las secciones de administración van como pestañas dentro de LayoutAdmin
  administrador: [
    { etiqueta: 'Administración', ruta: '/admin' },
    { etiqueta: 'Validar entradas', ruta: '/organizador/validar' },
  ],
}

export const enlacesParaRol = (rol: Rol | null): EnlaceNavegacion[] =>
  rol ? [...ENLACES_PUBLICOS, ...ENLACES_POR_ROL[rol]] : ENLACES_PUBLICOS

// Destino tras iniciar sesión cuando no hay ?redirigir=
const INICIO_POR_ROL: Record<Rol, string> = {
  administrador: '/admin',
  organizador: '/organizador',
  asistente: '/eventos',
}
export const rutaInicioPorRol = (rol: Rol): string => INICIO_POR_ROL[rol]

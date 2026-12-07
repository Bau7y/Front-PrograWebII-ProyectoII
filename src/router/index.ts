import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router'
import type { Rol } from '@/api/tipos'
import { useSesionStore } from '@/stores/sesion'
import LayoutPrincipal from '@/layouts/LayoutPrincipal.vue'

declare module 'vue-router' {
  interface RouteMeta {
    titulo?: string
    requiere_sesion?: boolean
    // Si se define, además de sesión se exige uno de estos roles
    roles?: Rol[]
    // Solo para invitados (login, registro): con sesión redirige al inicio
    solo_invitados?: boolean
  }
}

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (_to, _from, guardada) => guardada ?? { top: 0 },
  routes: [
    {
      path: '/',
      component: LayoutPrincipal,
      children: [
        { path: '', name: 'inicio', component: () => import('@/views/InicioVista.vue'), meta: { titulo: 'Inicio' } },
        {
          path: 'login',
          name: 'login',
          component: () => import('@/views/autenticacion/LoginVista.vue'),
          meta: { titulo: 'Iniciar sesión', solo_invitados: true },
        },
        {
          path: 'registro',
          name: 'registro',
          component: () => import('@/views/autenticacion/RegistroVista.vue'),
          meta: { titulo: 'Crear cuenta', solo_invitados: true },
        },
        {
          path: 'recuperar-contrasena',
          name: 'recuperar-contrasena',
          component: () => import('@/views/autenticacion/RecuperarContrasenaVista.vue'),
          meta: { titulo: 'Recuperar contraseña', solo_invitados: true },
        },
        // Estas dos rutas las fija el backend en los enlaces de los correos (correo.service.js)
        {
          path: 'verify-email',
          name: 'verificar-correo',
          component: () => import('@/views/autenticacion/VerificarCorreoVista.vue'),
          meta: { titulo: 'Verificar correo' },
        },
        {
          path: 'reset-password',
          name: 'restablecer-contrasena',
          component: () => import('@/views/autenticacion/RestablecerContrasenaVista.vue'),
          meta: { titulo: 'Nueva contraseña' },
        },
        {
          path: 'eventos',
          name: 'eventos',
          component: () => import('@/views/eventos/EventosVista.vue'),
          meta: { titulo: 'Eventos' },
        },
        {
          path: 'eventos/:id',
          name: 'evento',
          component: () => import('@/views/eventos/EventoDetalleVista.vue'),
          props: true,
          meta: { titulo: 'Evento' },
        },
        // Cualquier rol con sesión puede reservar (el backend no restringe por rol)
        {
          path: 'mis-reservaciones',
          name: 'mis-reservaciones',
          component: () => import('@/views/asistente/MisReservacionesVista.vue'),
          meta: { titulo: 'Mis reservaciones', requiere_sesion: true },
        },
        {
          path: 'mis-entradas',
          name: 'mis-entradas',
          component: () => import('@/views/asistente/MisEntradasVista.vue'),
          meta: { titulo: 'Mis entradas', requiere_sesion: true },
        },
        {
          path: 'mis-entradas/:id',
          name: 'entrada',
          component: () => import('@/views/asistente/EntradaVista.vue'),
          props: true,
          meta: { titulo: 'Entrada', requiere_sesion: true },
        },
        // Gestión de eventos: organizador (sus eventos) y administrador (cualquiera; el backend lo permite)
        {
          path: 'organizador',
          name: 'organizador',
          component: () => import('@/views/organizador/PanelOrganizadorVista.vue'),
          meta: { titulo: 'Panel', roles: ['organizador', 'administrador'] },
        },
        {
          path: 'organizador/eventos',
          name: 'mis-eventos',
          component: () => import('@/views/organizador/MisEventosVista.vue'),
          meta: { titulo: 'Mis eventos', roles: ['organizador', 'administrador'] },
        },
        {
          path: 'organizador/eventos/nuevo',
          name: 'nuevo-evento',
          component: () => import('@/views/organizador/FormularioEventoVista.vue'),
          meta: { titulo: 'Nuevo evento', roles: ['organizador', 'administrador'] },
        },
        {
          path: 'organizador/eventos/:id/editar',
          name: 'editar-evento',
          component: () => import('@/views/organizador/FormularioEventoVista.vue'),
          props: true,
          meta: { titulo: 'Editar evento', roles: ['organizador', 'administrador'] },
        },
        {
          path: 'organizador/eventos/:id/reservaciones',
          name: 'reservaciones-evento',
          component: () => import('@/views/organizador/ReservacionesEventoVista.vue'),
          props: true,
          meta: { titulo: 'Reservaciones del evento', roles: ['organizador', 'administrador'] },
        },
        {
          path: 'organizador/validar',
          name: 'validar-entradas',
          component: () => import('@/views/organizador/ValidarEntradasVista.vue'),
          meta: { titulo: 'Validar entradas', roles: ['organizador', 'administrador'] },
        },
        {
          path: 'admin',
          component: () => import('@/layouts/LayoutAdmin.vue'),
          meta: { roles: ['administrador'] },
          children: [
            { path: '', name: 'admin', component: () => import('@/views/admin/PanelAdminVista.vue'), meta: { titulo: 'Administración' } },
            { path: 'usuarios', name: 'admin-usuarios', component: () => import('@/views/admin/UsuariosAdminVista.vue'), meta: { titulo: 'Usuarios' } },
            { path: 'categorias', name: 'admin-categorias', component: () => import('@/views/admin/CategoriasAdminVista.vue'), meta: { titulo: 'Categorías' } },
            { path: 'eventos', name: 'admin-eventos', component: () => import('@/views/admin/EventosAdminVista.vue'), meta: { titulo: 'Eventos' } },
            {
              path: 'reservaciones',
              name: 'admin-reservaciones',
              component: () => import('@/views/admin/ReservacionesAdminVista.vue'),
              meta: { titulo: 'Reservaciones' },
            },
            { path: 'comentarios', name: 'admin-comentarios', component: () => import('@/views/admin/ComentariosAdminVista.vue'), meta: { titulo: 'Opiniones' } },
          ],
        },
        {
          path: 'no-autorizado',
          name: 'no-autorizado',
          component: () => import('@/views/NoAutorizadoVista.vue'),
          meta: { titulo: 'Acceso restringido' },
        },
        {
          path: ':ruta(.*)*',
          name: 'no-encontrado',
          component: () => import('@/views/NoEncontradoVista.vue'),
          meta: { titulo: 'Página no encontrada' },
        },
      ],
    },
  ],
})

// Los guards solo mejoran la experiencia; la autorización real la valida el backend en cada endpoint.
export const resolverAcceso = (destino: RouteLocationNormalized, sesion: ReturnType<typeof useSesionStore>) => {
  const { requiere_sesion, roles, solo_invitados } = destino.meta

  if (solo_invitados && sesion.autenticado) return { name: 'inicio' }
  if ((requiere_sesion || roles) && !sesion.autenticado) {
    return { name: 'login', query: { redirigir: destino.fullPath } }
  }
  if (roles && !sesion.tieneRol(...roles)) return { name: 'no-autorizado' }
  return true
}

router.beforeEach(async (destino) => {
  const sesion = useSesionStore()
  await sesion.restaurar()
  return resolverAcceso(destino, sesion)
})

router.afterEach((destino) => {
  document.title = destino.meta.titulo ? `${destino.meta.titulo} · EventHub` : 'EventHub'
})

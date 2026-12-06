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
        // F1: login, registro, verify-email, forgot-password, reset-password
        // F2: eventos, eventos/:id
        // F3: mis-reservaciones, mis-entradas, mis-entradas/:id
        // F4: organizador/*
        // F5: admin/*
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

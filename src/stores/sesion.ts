import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { configurarSesion } from '@/api/cliente'
import * as authApi from '@/api/auth'
import type { Rol, Sesion, Usuario } from '@/api/tipos'

// El access token vive solo en memoria (nunca en localStorage): un XSS no puede leerlo de disco.
// El refresh token lo guarda el navegador en una cookie httpOnly que JS no puede leer;
// al recargar la página la sesión se recupera con POST /auth/renew.
export const useSesionStore = defineStore('sesion', () => {
  const usuario = ref<Usuario | null>(null)
  const token_acceso = ref<string | null>(null)
  const restaurada = ref(false)

  let renovacion_en_curso: Promise<boolean> | null = null

  const autenticado = computed(() => usuario.value !== null && token_acceso.value !== null)
  const rol = computed<Rol | null>(() => usuario.value?.rol ?? null)

  const establecer = (sesion: Sesion) => {
    usuario.value = sesion.usuario
    token_acceso.value = sesion.tokenAcceso
  }

  // Tras verificar el correo u otro cambio del perfil, sin tocar el token
  const actualizarUsuario = (datos: Usuario) => {
    usuario.value = datos
  }

  const limpiar = () => {
    usuario.value = null
    token_acceso.value = null
  }

  // Varias peticiones pueden recibir 401 al mismo tiempo: todas esperan la misma renovación.
  // El backend rota el refresh token, así que dos renovaciones en paralelo invalidarían la sesión.
  const renovar = () => {
    renovacion_en_curso ??= authApi
      .renovarSesion()
      .then((sesion) => {
        establecer(sesion)
        return true
      })
      .catch(() => {
        limpiar()
        return false
      })
      .finally(() => {
        renovacion_en_curso = null
      })
    return renovacion_en_curso
  }

  const restaurar = async () => {
    if (restaurada.value) return
    await renovar()
    restaurada.value = true
  }

  const cerrar = async () => {
    try {
      await authApi.cerrarSesion()
    } finally {
      limpiar()
    }
  }

  const tieneRol = (...roles: Rol[]) => rol.value !== null && roles.includes(rol.value)

  configurarSesion({ obtenerToken: () => token_acceso.value, renovar })

  return { usuario, autenticado, rol, restaurada, establecer, actualizarUsuario, renovar, restaurar, cerrar, tieneRol }
})

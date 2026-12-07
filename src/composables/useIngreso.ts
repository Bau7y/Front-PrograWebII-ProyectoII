import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import * as authApi from '@/api/auth'
import type { Sesion } from '@/api/tipos'
import { useSesionStore } from '@/stores/sesion'
import { mensajeDeError } from '@/utils/errores'
import { destinoSeguro } from '@/utils/redireccion'
import { rutaInicioPorRol } from '@/utils/navegacion'

// Lógica compartida por login y registro: guardar la sesión y volver a donde iba el usuario.
export const useIngreso = () => {
  const sesion = useSesionStore()
  const ruta = useRoute()
  const router = useRouter()

  const error_google = ref('')
  const cargando_google = ref(false)

  const completar = async (datos: Sesion) => {
    sesion.establecer(datos)
    await router.replace(destinoSeguro(ruta.query.redirigir, rutaInicioPorRol(datos.usuario.rol)))
  }

  const ingresarConGoogle = async (credencial: string) => {
    error_google.value = ''
    cargando_google.value = true
    try {
      await completar(await authApi.iniciarSesionConGoogle(credencial))
    } catch (error) {
      error_google.value = mensajeDeError(error)
    } finally {
      cargando_google.value = false
    }
  }

  return { completar, ingresarConGoogle, error_google, cargando_google }
}

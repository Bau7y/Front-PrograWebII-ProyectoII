<script setup lang="ts">
import { computed, ref } from 'vue'
import { PhMagnifyingGlass, PhUsers } from '@phosphor-icons/vue'
import { cambiarEstadoUsuario, cambiarRolUsuario, listarUsuarios } from '@/api/usuarios'
import type { EstadoUsuario, Rol, Usuario } from '@/api/tipos'
import { useListaPaginada } from '@/composables/useListaPaginada'
import { useBusquedaDiferida } from '@/composables/useBusquedaDiferida'
import { useSesionStore } from '@/stores/sesion'
import { mensajeDeError } from '@/utils/errores'
import { ESTADOS_USUARIO, ROLES } from '@/utils/estados'
import { formatearFechaCorta } from '@/utils/formato'
import InsigniaEstado from '@/components/ui/InsigniaEstado.vue'
import PaginadorLista from '@/components/ui/PaginadorLista.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import DialogoConfirmacion from '@/components/ui/DialogoConfirmacion.vue'

const sesion = useSesionStore()
const esUnoMismo = (usuario: Usuario) => usuario.id === sesion.usuario?.id

const { texto: busqueda, aplicado: busqueda_aplicada } = useBusquedaDiferida()
const rol = ref<Rol | ''>('')
const estado = ref<EstadoUsuario | ''>('')

const filtro = computed(() => ({ search: busqueda_aplicada.value, role: rol.value, status: estado.value }))
const { elementos, paginacion, pagina, cargando, error, cargar } = useListaPaginada(filtro, (f, page) =>
  listarUsuarios({ search: f.search || undefined, role: f.role || undefined, status: f.status || undefined, page, limit: 15 }),
)

const aviso = ref('')

// Cambio de rol: se elige en el diálogo y se confirma
const editando_rol = ref<Usuario | null>(null)
const rol_nuevo = ref<Rol>('asistente')
const abrirCambioRol = (usuario: Usuario) => {
  editando_rol.value = usuario
  rol_nuevo.value = usuario.rol
  error_accion.value = ''
  aviso.value = ''
}

// Suspender / reactivar
const cambiando_estado = ref<Usuario | null>(null)

const procesando = ref(false)
const error_accion = ref('')

const guardarRol = async () => {
  if (!editando_rol.value || rol_nuevo.value === editando_rol.value.rol) {
    editando_rol.value = null
    return
  }
  procesando.value = true
  error_accion.value = ''
  try {
    const actualizado = await cambiarRolUsuario(editando_rol.value.id, rol_nuevo.value)
    aviso.value = `Rol de ${actualizado.nombre} cambiado a ${ROLES[actualizado.rol].texto.toLowerCase()}.`
    editando_rol.value = null
    await cargar()
  } catch (e) {
    error_accion.value = mensajeDeError(e)
  } finally {
    procesando.value = false
  }
}

const guardarEstado = async () => {
  if (!cambiando_estado.value) return
  const nuevo: EstadoUsuario = cambiando_estado.value.estado === 'activo' ? 'suspendido' : 'activo'
  procesando.value = true
  error_accion.value = ''
  try {
    const actualizado = await cambiarEstadoUsuario(cambiando_estado.value.id, nuevo)
    aviso.value =
      nuevo === 'suspendido'
        ? `Se suspendió la cuenta de ${actualizado.nombre} y se cerraron sus sesiones.`
        : `Se reactivó la cuenta de ${actualizado.nombre}.`
    cambiando_estado.value = null
    await cargar()
  } catch (e) {
    error_accion.value = mensajeDeError(e)
  } finally {
    procesando.value = false
  }
}

const clase_control = 'rounded-control border border-borde bg-superficie px-3 py-2 text-sm text-tinta outline-none focus:border-tinta focus:ring-1 focus:ring-tinta'
</script>

<template>
  <section class="contenedor py-12 sm:py-16">
    <header class="flex flex-col gap-3">
      <h1 class="titulo_editorial text-5xl">Usuarios</h1>
      <p class="text-tenue">Cambia roles y suspende cuentas. No puedes modificar tu propia cuenta.</p>
    </header>

    <div class="mt-8 flex flex-col gap-6">
      <div class="flex flex-col gap-3 sm:flex-row" role="search">
        <div class="relative flex-1">
          <PhMagnifyingGlass :size="16" weight="bold" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tenue" aria-hidden="true" />
          <label for="buscar-usuario" class="sr-only">Buscar por nombre o correo</label>
          <input id="buscar-usuario" v-model="busqueda" type="search" maxlength="100" placeholder="Buscar por nombre o correo" :class="[clase_control, 'w-full pl-9']" />
        </div>
        <label class="sr-only" for="filtro-rol">Rol</label>
        <select id="filtro-rol" v-model="rol" :class="clase_control">
          <option value="">Todos los roles</option>
          <option v-for="(datos, valor) in ROLES" :key="valor" :value="valor">{{ datos.texto }}</option>
        </select>
        <label class="sr-only" for="filtro-estado">Estado</label>
        <select id="filtro-estado" v-model="estado" :class="clase_control">
          <option value="">Todos los estados</option>
          <option v-for="(datos, valor) in ESTADOS_USUARIO" :key="valor" :value="valor">{{ datos.texto }}</option>
        </select>
      </div>

      <AvisoMensaje v-if="aviso" tipo="exito">{{ aviso }}</AvisoMensaje>

      <div v-if="cargando" class="h-72 animate-pulse rounded-tarjeta bg-hueso" aria-busy="true" />

      <div v-else-if="error" class="flex flex-col items-start gap-4">
        <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
        <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
      </div>

      <EstadoVacio v-else-if="!elementos.length" titulo="Ningún usuario coincide con la búsqueda">
        <template #icono><PhUsers :size="28" weight="bold" class="text-tenue" aria-hidden="true" /></template>
      </EstadoVacio>

      <template v-else>
        <div class="relative overflow-x-auto rounded-tarjeta border border-borde bg-superficie">
          <table class="w-full text-left text-sm">
            <caption class="sr-only">Usuarios registrados</caption>
            <thead class="border-b border-borde text-xs text-tenue">
              <tr>
                <th scope="col" class="px-5 py-3 font-medium">Usuario</th>
                <th scope="col" class="hidden px-5 py-3 font-medium sm:table-cell">Rol</th>
                <th scope="col" class="hidden px-5 py-3 font-medium sm:table-cell">Estado</th>
                <th scope="col" class="hidden px-5 py-3 font-medium lg:table-cell">Registro</th>
                <th scope="col" class="px-5 py-3 font-medium"><span class="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-borde">
              <tr v-for="usuario in elementos" :key="usuario.id">
                <td class="px-5 py-3">
                  <span class="block text-tinta">
                    {{ usuario.nombre }}
                    <span v-if="esUnoMismo(usuario)" class="text-xs text-tenue">(tú)</span>
                  </span>
                  <span class="text-xs text-tenue">
                    {{ usuario.email }}<template v-if="!usuario.correoVerificado"> · sin verificar</template>
                  </span>
                  <!-- En móvil, rol y estado van bajo el nombre -->
                  <span class="mt-1.5 flex flex-wrap gap-1.5 sm:hidden">
                    <InsigniaEstado :tono="ROLES[usuario.rol].tono">{{ ROLES[usuario.rol].texto }}</InsigniaEstado>
                    <InsigniaEstado :tono="ESTADOS_USUARIO[usuario.estado].tono">{{ ESTADOS_USUARIO[usuario.estado].texto }}</InsigniaEstado>
                  </span>
                </td>
                <td class="hidden px-5 py-3 sm:table-cell"><InsigniaEstado :tono="ROLES[usuario.rol].tono">{{ ROLES[usuario.rol].texto }}</InsigniaEstado></td>
                <td class="hidden px-5 py-3 sm:table-cell">
                  <InsigniaEstado :tono="ESTADOS_USUARIO[usuario.estado].tono">{{ ESTADOS_USUARIO[usuario.estado].texto }}</InsigniaEstado>
                </td>
                <td class="hidden px-5 py-3 font-mono text-xs text-tenue lg:table-cell">{{ formatearFechaCorta(usuario.creadoEn) }}</td>
                <td class="px-5 py-3">
                  <div class="flex flex-wrap justify-end gap-1 whitespace-nowrap">
                    <RouterLink
                      v-if="usuario.rol !== 'asistente'"
                      :to="{ path: '/admin/eventos', query: { organizador: usuario.id, nombre: usuario.nombre } }"
                      class="rounded-control px-2.5 py-1.5 text-tenue hover:bg-hueso hover:text-tinta"
                    >
                      Eventos
                    </RouterLink>
                    <RouterLink
                      :to="{ path: '/admin/reservaciones', query: { usuario: usuario.id, nombre: usuario.nombre } }"
                      class="rounded-control px-2.5 py-1.5 text-tenue hover:bg-hueso hover:text-tinta"
                    >
                      Reservaciones
                    </RouterLink>
                    <template v-if="!esUnoMismo(usuario)">
                      <button type="button" class="rounded-control px-2.5 py-1.5 text-tenue hover:bg-hueso hover:text-tinta" @click="abrirCambioRol(usuario)">
                        Cambiar rol
                      </button>
                      <button
                        type="button"
                        class="rounded-control px-2.5 py-1.5 hover:bg-hueso"
                        :class="usuario.estado === 'activo' ? 'text-rojo-texto' : 'text-verde-texto'"
                        @click="cambiando_estado = usuario; aviso = ''; error_accion = ''"
                      >
                        {{ usuario.estado === 'activo' ? 'Suspender' : 'Reactivar' }}
                      </button>
                    </template>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <PaginadorLista v-if="paginacion" :paginacion="paginacion" @cambiar="pagina = $event" />
      </template>
    </div>

    <DialogoConfirmacion
      :abierto="editando_rol !== null"
      :titulo="`Cambiar rol de ${editando_rol?.nombre ?? ''}`"
      confirmar="Guardar rol"
      :cargando="procesando"
      @confirmar="guardarRol"
      @cerrar="editando_rol = null"
    >
      <fieldset class="flex flex-col gap-2">
        <legend class="sr-only">Rol</legend>
        <label v-for="(datos, valor) in ROLES" :key="valor" class="flex cursor-pointer items-start gap-3 rounded-control border border-borde p-3 has-[:checked]:border-tinta">
          <input v-model="rol_nuevo" type="radio" name="rol-nuevo" :value="valor" class="mt-1 accent-tinta" />
          <span>
            <span class="block font-medium text-tinta">{{ datos.texto }}</span>
            <span class="text-xs text-tenue">{{ datos.descripcion }}</span>
          </span>
        </label>
      </fieldset>
      <AvisoMensaje v-if="error_accion" class="mt-3" tipo="error">{{ error_accion }}</AvisoMensaje>
    </DialogoConfirmacion>

    <DialogoConfirmacion
      :abierto="cambiando_estado !== null"
      :titulo="cambiando_estado?.estado === 'activo' ? '¿Suspender esta cuenta?' : '¿Reactivar esta cuenta?'"
      :confirmar="cambiando_estado?.estado === 'activo' ? 'Suspender' : 'Reactivar'"
      :peligroso="cambiando_estado?.estado === 'activo'"
      :cargando="procesando"
      @confirmar="guardarEstado"
      @cerrar="cambiando_estado = null"
    >
      <p v-if="cambiando_estado?.estado === 'activo'">
        <strong class="text-tinta">{{ cambiando_estado.nombre }}</strong> no podrá iniciar sesión y se cerrarán todas sus sesiones
        abiertas. Sus reservaciones y eventos no se modifican.
      </p>
      <p v-else-if="cambiando_estado">
        <strong class="text-tinta">{{ cambiando_estado.nombre }}</strong> podrá volver a iniciar sesión.
      </p>
      <AvisoMensaje v-if="error_accion" class="mt-3" tipo="error">{{ error_accion }}</AvisoMensaje>
    </DialogoConfirmacion>
  </section>
</template>

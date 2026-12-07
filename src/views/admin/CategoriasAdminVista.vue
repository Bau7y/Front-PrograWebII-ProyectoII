<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { crearCategoria, editarCategoria, eliminarCategoria, listarCategorias } from '@/api/categorias'
import type { Categoria } from '@/api/tipos'
import { enfocarPrimerError } from '@/utils/foco'
import { erroresPorCampo, mensajeDeError } from '@/utils/errores'
import CampoFormulario from '@/components/ui/CampoFormulario.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'
import DialogoConfirmacion from '@/components/ui/DialogoConfirmacion.vue'

// Mismas reglas que categorias.validator.js
const validar = (nombre: string, descripcion: string): Record<string, string> => {
  const errores: Record<string, string> = {}
  if (nombre.trim().length < 2) errores.nombre = 'El nombre debe tener al menos 2 caracteres'
  else if (nombre.trim().length > 60) errores.nombre = 'El nombre no puede superar los 60 caracteres'
  if (descripcion.trim().length > 300) errores.descripcion = 'La descripción no puede superar los 300 caracteres'
  return errores
}

const categorias = ref<Categoria[]>([])
const cargando = ref(true)
const error = ref('')
const aviso = ref('')

const cargar = async () => {
  cargando.value = true
  error.value = ''
  try {
    categorias.value = await listarCategorias()
  } catch (e) {
    error.value = mensajeDeError(e)
  } finally {
    cargando.value = false
  }
}
onMounted(cargar)

// Crear
const nueva = reactive({ nombre: '', descripcion: '' })
const errores_nueva = ref<Record<string, string>>({})
const error_nueva = ref('')
const creando = ref(false)

const crear = async () => {
  error_nueva.value = ''
  errores_nueva.value = validar(nueva.nombre, nueva.descripcion)
  if (Object.keys(errores_nueva.value).length) return void enfocarPrimerError()
  creando.value = true
  try {
    const creada = await crearCategoria({ nombre: nueva.nombre.trim(), descripcion: nueva.descripcion.trim() || undefined })
    aviso.value = `Categoría "${creada.nombre}" creada.`
    nueva.nombre = ''
    nueva.descripcion = ''
    await cargar()
  } catch (e) {
    errores_nueva.value = erroresPorCampo(e)
    void enfocarPrimerError()
    error_nueva.value = Object.keys(errores_nueva.value).length ? '' : mensajeDeError(e)
  } finally {
    creando.value = false
  }
}

// Editar en línea
const editando = ref<string | null>(null)
const edicion = reactive({ nombre: '', descripcion: '' })
const errores_edicion = ref<Record<string, string>>({})
const error_edicion = ref('')
const guardando = ref(false)

const empezarEdicion = (categoria: Categoria) => {
  editando.value = categoria.id
  edicion.nombre = categoria.nombre
  edicion.descripcion = categoria.descripcion ?? ''
  errores_edicion.value = {}
  error_edicion.value = ''
  aviso.value = ''
}

const guardarEdicion = async (categoria: Categoria) => {
  error_edicion.value = ''
  errores_edicion.value = validar(edicion.nombre, edicion.descripcion)
  if (Object.keys(errores_edicion.value).length) return void enfocarPrimerError()
  // Solo se envía lo que cambió (el backend exige al menos un campo)
  const cambios: { nombre?: string; descripcion?: string } = {}
  if (edicion.nombre.trim() !== categoria.nombre) cambios.nombre = edicion.nombre.trim()
  if (edicion.descripcion.trim() !== (categoria.descripcion ?? '')) cambios.descripcion = edicion.descripcion.trim()
  if (!Object.keys(cambios).length) {
    editando.value = null
    return
  }
  guardando.value = true
  try {
    await editarCategoria(categoria.id, cambios)
    aviso.value = 'Categoría actualizada.'
    editando.value = null
    await cargar()
  } catch (e) {
    errores_edicion.value = erroresPorCampo(e)
    void enfocarPrimerError()
    error_edicion.value = Object.keys(errores_edicion.value).length ? '' : mensajeDeError(e)
  } finally {
    guardando.value = false
  }
}

// Eliminar
const por_eliminar = ref<Categoria | null>(null)
const eliminando = ref(false)
const error_eliminar = ref('')

const confirmarEliminar = async () => {
  if (!por_eliminar.value) return
  eliminando.value = true
  error_eliminar.value = ''
  try {
    await eliminarCategoria(por_eliminar.value.id)
    aviso.value = `Categoría "${por_eliminar.value.nombre}" eliminada.`
    por_eliminar.value = null
    await cargar()
  } catch (e) {
    // 409 si tiene eventos asociados
    error_eliminar.value = mensajeDeError(e)
  } finally {
    eliminando.value = false
  }
}
</script>

<template>
  <section class="contenedor py-12 sm:py-16">
    <header class="flex flex-col gap-3">
      <h1 class="titulo_editorial text-5xl">Categorías</h1>
      <p class="text-tenue">Los organizadores eligen una al crear un evento. Una categoría con eventos no se puede eliminar.</p>
    </header>

    <div class="mt-8 grid gap-6 lg:grid-cols-[22rem_1fr]">
      <form class="flex flex-col gap-4 self-start rounded-tarjeta border border-borde bg-superficie p-6" novalidate @submit.prevent="crear">
        <h2 class="font-medium text-tinta">Nueva categoría</h2>
        <AvisoMensaje v-if="error_nueva" tipo="error">{{ error_nueva }}</AvisoMensaje>
        <CampoFormulario v-model="nueva.nombre" etiqueta="Nombre" maxlength="60" requerido :error="errores_nueva.nombre" />
        <CampoFormulario v-model="nueva.descripcion" etiqueta="Descripción (opcional)" maxlength="300" :error="errores_nueva.descripcion" />
        <BotonBase tipo="submit" :cargando="creando">Crear categoría</BotonBase>
      </form>

      <div class="flex flex-col gap-4">
        <AvisoMensaje v-if="aviso" tipo="exito">{{ aviso }}</AvisoMensaje>

        <div v-if="cargando" class="h-64 animate-pulse rounded-tarjeta bg-hueso" aria-busy="true" />

        <div v-else-if="error" class="flex flex-col items-start gap-4">
          <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
          <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
        </div>

        <EstadoVacio v-else-if="!categorias.length" titulo="Todavía no hay categorías" descripcion="Crea al menos una para que los organizadores puedan publicar eventos." />

        <ul v-else class="flex flex-col divide-y divide-borde rounded-tarjeta border border-borde bg-superficie">
          <li v-for="categoria in categorias" :key="categoria.id" class="p-5">
            <form v-if="editando === categoria.id" class="flex flex-col gap-3" novalidate @submit.prevent="guardarEdicion(categoria)">
              <AvisoMensaje v-if="error_edicion" tipo="error">{{ error_edicion }}</AvisoMensaje>
              <CampoFormulario v-model="edicion.nombre" etiqueta="Nombre" maxlength="60" requerido :error="errores_edicion.nombre" />
              <CampoFormulario v-model="edicion.descripcion" etiqueta="Descripción" maxlength="300" :error="errores_edicion.descripcion" />
              <div class="flex gap-2">
                <BotonBase tipo="submit" :cargando="guardando">Guardar</BotonBase>
                <BotonBase variante="fantasma" @click="editando = null">Cancelar</BotonBase>
              </div>
            </form>
            <div v-else class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p class="font-medium text-tinta">{{ categoria.nombre }}</p>
                <p v-if="categoria.descripcion" class="text-sm text-tenue">{{ categoria.descripcion }}</p>
              </div>
              <div class="flex shrink-0 gap-1">
                <button type="button" class="rounded-control px-2.5 py-1.5 text-sm text-tenue hover:bg-hueso hover:text-tinta" @click="empezarEdicion(categoria)">
                  Editar
                </button>
                <button
                  type="button"
                  class="rounded-control px-2.5 py-1.5 text-sm text-tenue hover:bg-hueso hover:text-rojo-texto"
                  @click="por_eliminar = categoria; error_eliminar = ''; aviso = ''"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <DialogoConfirmacion
      :abierto="por_eliminar !== null"
      titulo="¿Eliminar esta categoría?"
      confirmar="Eliminar"
      peligroso
      :cargando="eliminando"
      @confirmar="confirmarEliminar"
      @cerrar="por_eliminar = null"
    >
      <p v-if="por_eliminar">
        Se eliminará <strong class="text-tinta">{{ por_eliminar.nombre }}</strong>. Si tiene eventos asociados, el sistema no lo permitirá.
      </p>
      <AvisoMensaje v-if="error_eliminar" class="mt-3" tipo="error">{{ error_eliminar }}</AvisoMensaje>
    </DialogoConfirmacion>
  </section>
</template>

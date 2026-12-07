<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { PhArrowLeft } from '@phosphor-icons/vue'
import { listarCategorias } from '@/api/categorias'
import { crearEvento, editarEvento, obtenerEvento, publicarEvento, type DatosEvento } from '@/api/eventos'
import { ErrorApi } from '@/api/cliente'
import type { Categoria, Evento } from '@/api/tipos'
import { enfocarPrimerError } from '@/utils/foco'
import { erroresPorCampo, mensajeDeError } from '@/utils/errores'
import { aValorFechaHoraLocal } from '@/utils/fechas'
import { cambiosEntre, datosDesdeFormulario, validarEvento, type FormularioEvento } from '@/utils/validacionesEvento'
import CampoFormulario from '@/components/ui/CampoFormulario.vue'
import SubidaImagen from '@/components/organizador/SubidaImagen.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'

// Sin id: crear. Con id: editar (la ruta pasa el id como prop)
const props = defineProps<{ id?: string }>()
const router = useRouter()
const es_edicion = computed(() => Boolean(props.id))

const formulario = reactive<FormularioEvento>({
  nombre: '',
  descripcion: '',
  categoria: '',
  direccion: '',
  ciudad: '',
  fecha: '',
  capacidadMaxima: '',
  precio: '0',
})
const imagen_clave = ref<string | null>(null)
const subiendo_imagen = ref(false)

const categorias = ref<Categoria[]>([])
const original = ref<Evento | null>(null)
const cargando = ref(true)
const error_carga = ref('')
const no_editable = ref('')

const errores = ref<Record<string, string>>({})
const error_general = ref('')
const guardando = ref<'borrador' | 'publicar' | null>(null)

const MAXIMO_DESCRIPCION = 3000

// Al corregir un campo se borra su error (los de ubicación usan la ruta del backend)
const CLAVE_ERROR: Partial<Record<keyof FormularioEvento, string>> = {
  direccion: 'ubicacion.direccion',
  ciudad: 'ubicacion.ciudad',
}
watch(
  () => ({ ...formulario }),
  (nuevo, anterior) => {
    for (const campo of Object.keys(nuevo) as (keyof FormularioEvento)[]) {
      if (nuevo[campo] !== anterior[campo]) delete errores.value[CLAVE_ERROR[campo] ?? campo]
    }
  },
)

onMounted(async () => {
  try {
    const [lista, evento] = await Promise.all([listarCategorias(), props.id ? obtenerEvento(props.id) : Promise.resolve(null)])
    categorias.value = lista
    if (evento) {
      original.value = evento
      if (evento.estado !== 'borrador' && evento.estado !== 'publicado') {
        no_editable.value = `Este evento está ${evento.estado} y ya no se puede editar.`
      }
      Object.assign(formulario, {
        nombre: evento.nombre,
        descripcion: evento.descripcion,
        categoria: evento.categoria.id,
        direccion: evento.ubicacion.direccion,
        ciudad: evento.ubicacion.ciudad,
        fecha: aValorFechaHoraLocal(evento.fecha),
        capacidadMaxima: String(evento.capacidadMaxima),
        precio: String(evento.precio),
      })
      imagen_clave.value = evento.imagenClave ?? null
    }
  } catch (e) {
    error_carga.value = e instanceof ErrorApi && e.estado === 404 ? 'Este evento no existe.' : mensajeDeError(e)
  } finally {
    cargando.value = false
  }
})

const guardar = async (modo: 'borrador' | 'publicar') => {
  error_general.value = ''
  errores.value = validarEvento(formulario)
  if (Object.keys(errores.value).length) return void enfocarPrimerError()

  const datos: DatosEvento = { ...datosDesdeFormulario(formulario), imagenClave: imagen_clave.value }
  guardando.value = modo
  try {
    if (original.value) {
      const anterior: DatosEvento = {
        nombre: original.value.nombre,
        descripcion: original.value.descripcion,
        categoria: original.value.categoria.id,
        ubicacion: original.value.ubicacion,
        fecha: new Date(original.value.fecha).toISOString(),
        capacidadMaxima: original.value.capacidadMaxima,
        precio: original.value.precio,
        imagenClave: original.value.imagenClave ?? null,
      }
      const cambios = cambiosEntre(anterior, datos)
      if (Object.keys(cambios).length) await editarEvento(original.value.id, cambios)
      await router.push({ path: '/organizador/eventos', query: { guardado: 'editado' } })
    } else {
      // Crear no acepta imagenClave null: se omite si no hay imagen
      const { imagenClave, ...resto } = datos
      const creado = await crearEvento(imagenClave ? datos : resto)
      let guardado = 'creado'
      if (modo === 'publicar') {
        // Si la publicación falla, el evento ya existe en borrador: se sale del formulario
        // para que un segundo clic no cree un duplicado
        guardado = await publicarEvento(creado.id).then(
          () => 'publicado',
          () => 'sin-publicar',
        )
      }
      await router.push({ path: '/organizador/eventos', query: { guardado } })
    }
  } catch (e) {
    errores.value = erroresPorCampo(e)
    void enfocarPrimerError()
    error_general.value = Object.keys(errores.value).length
      ? 'Revisa los campos marcados.'
      : mensajeDeError(e)
  } finally {
    guardando.value = null
  }
}

const clase_control =
  'w-full rounded-control border bg-superficie px-3 py-2.5 text-tinta outline-none focus:border-tinta focus:ring-1 focus:ring-tinta'
</script>

<template>
  <section class="contenedor py-10 sm:py-14">
    <RouterLink to="/organizador/eventos" class="inline-flex items-center gap-2 text-sm text-tenue hover:text-tinta">
      <PhArrowLeft :size="16" weight="bold" aria-hidden="true" />
      Mis eventos
    </RouterLink>

    <div class="mx-auto mt-6 max-w-2xl">
      <h1 class="titulo_editorial text-5xl">{{ es_edicion ? 'Editar evento' : 'Nuevo evento' }}</h1>
      <p v-if="!es_edicion" class="mt-3 text-tenue">Se guarda en borrador; nadie lo ve hasta que lo publiques.</p>
      <p v-else-if="original?.estado === 'publicado'" class="mt-3 text-tenue">
        El evento está publicado: los cambios se verán de inmediato en el catálogo.
      </p>

      <div v-if="cargando" class="mt-8 flex flex-col gap-4" aria-busy="true">
        <div v-for="n in 5" :key="n" class="h-14 animate-pulse rounded-control bg-hueso" />
      </div>

      <EstadoVacio v-else-if="error_carga || no_editable" class="mt-8" :titulo="error_carga || no_editable">
        <BotonBase a="/organizador/eventos">Volver a mis eventos</BotonBase>
      </EstadoVacio>

      <form v-else class="mt-8 flex flex-col gap-6" novalidate @submit.prevent="guardar('borrador')">
        <AvisoMensaje v-if="error_general" tipo="error">{{ error_general }}</AvisoMensaje>

        <SubidaImagen v-model="imagen_clave" :url-actual="original?.imagenUrl" @subiendo="subiendo_imagen = $event" />

        <CampoFormulario v-model="formulario.nombre" etiqueta="Nombre" maxlength="150" requerido :error="errores.nombre" />

        <div class="flex flex-col gap-1.5">
          <label for="evento-descripcion" class="text-sm font-medium text-tinta">Descripción</label>
          <textarea
            id="evento-descripcion"
            v-model="formulario.descripcion"
            rows="6"
            :maxlength="MAXIMO_DESCRIPCION"
            :aria-invalid="errores.descripcion ? 'true' : undefined"
            aria-describedby="evento-descripcion-mensaje"
            :class="[clase_control, 'resize-y', errores.descripcion ? 'border-rojo-texto' : 'border-borde']"
          />
          <p id="evento-descripcion-mensaje" class="flex justify-between text-xs" :class="errores.descripcion ? 'text-rojo-texto' : 'text-tenue'">
            <span>{{ errores.descripcion }}</span>
            <span class="font-mono">{{ formulario.descripcion.length }}/{{ MAXIMO_DESCRIPCION }}</span>
          </p>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="evento-categoria" class="text-sm font-medium text-tinta">Categoría</label>
          <select
            id="evento-categoria"
            v-model="formulario.categoria"
            :aria-invalid="errores.categoria ? 'true' : undefined"
            :aria-describedby="errores.categoria ? 'evento-categoria-error' : undefined"
            :class="[clase_control, errores.categoria ? 'border-rojo-texto' : 'border-borde']"
          >
            <option value="" disabled>Elige una categoría</option>
            <option v-for="categoria in categorias" :key="categoria.id" :value="categoria.id">{{ categoria.nombre }}</option>
          </select>
          <p v-if="errores.categoria" id="evento-categoria-error" class="text-xs text-rojo-texto">{{ errores.categoria }}</p>
        </div>

        <fieldset class="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <legend class="sr-only">Ubicación</legend>
          <CampoFormulario v-model="formulario.direccion" etiqueta="Dirección" requerido :error="errores['ubicacion.direccion']" />
          <CampoFormulario v-model="formulario.ciudad" etiqueta="Ciudad" requerido :error="errores['ubicacion.ciudad']" />
        </fieldset>

        <div class="grid gap-4 sm:grid-cols-3">
          <CampoFormulario v-model="formulario.fecha" etiqueta="Fecha y hora" tipo="datetime-local" requerido :error="errores.fecha" />
          <CampoFormulario
            v-model="formulario.capacidadMaxima"
            etiqueta="Capacidad"
            tipo="number"
            min="1"
            max="100000"
            step="1"
            requerido
            :error="errores.capacidadMaxima"
            :ayuda="original?.estado === 'publicado' ? 'No puede ser menor a las reservas confirmadas' : undefined"
          />
          <CampoFormulario
            v-model="formulario.precio"
            etiqueta="Precio (₡)"
            tipo="number"
            min="0"
            step="any"
            ayuda="0 = gratis"
            :error="errores.precio"
          />
        </div>

        <div class="flex flex-wrap gap-2 border-t border-borde pt-6">
          <template v-if="es_edicion">
            <BotonBase tipo="submit" :cargando="guardando === 'borrador'" :deshabilitado="subiendo_imagen">Guardar cambios</BotonBase>
          </template>
          <template v-else>
            <BotonBase :cargando="guardando === 'publicar'" :deshabilitado="subiendo_imagen || guardando !== null" @click="guardar('publicar')">
              Crear y publicar
            </BotonBase>
            <BotonBase tipo="submit" variante="secundario" :cargando="guardando === 'borrador'" :deshabilitado="subiendo_imagen || guardando !== null">
              Guardar borrador
            </BotonBase>
          </template>
          <BotonBase variante="fantasma" a="/organizador/eventos">Cancelar</BotonBase>
        </div>
      </form>
    </div>
  </section>
</template>

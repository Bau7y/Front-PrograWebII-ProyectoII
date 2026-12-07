import type { DatosEvento } from '@/api/eventos'

// Espejo de src/validators/eventos.validator.js del backend; el backend valida de nuevo
export interface FormularioEvento {
  nombre: string
  descripcion: string
  categoria: string
  direccion: string
  ciudad: string
  fecha: string // valor de datetime-local
  capacidadMaxima: string
  precio: string
}

export const validarEvento = (f: FormularioEvento, ahora = new Date()): Record<string, string> => {
  const errores: Record<string, string> = {}
  const nombre = f.nombre.trim()
  const descripcion = f.descripcion.trim()
  const capacidad = Number(f.capacidadMaxima)
  const precio = Number(f.precio)

  if (nombre.length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres'
  else if (nombre.length > 150) errores.nombre = 'El nombre no puede superar los 150 caracteres'
  if (descripcion.length < 10) errores.descripcion = 'La descripción debe tener al menos 10 caracteres'
  else if (descripcion.length > 3000) errores.descripcion = 'La descripción no puede superar los 3000 caracteres'
  if (!f.categoria) errores.categoria = 'Elige una categoría'
  if (f.direccion.trim().length < 3) errores['ubicacion.direccion'] = 'La dirección es obligatoria'
  if (f.ciudad.trim().length < 2) errores['ubicacion.ciudad'] = 'La ciudad es obligatoria'
  if (!f.fecha || Number.isNaN(new Date(f.fecha).getTime())) errores.fecha = 'Indica la fecha y hora'
  else if (new Date(f.fecha) <= ahora) errores.fecha = 'La fecha del evento debe ser futura'
  if (f.capacidadMaxima === '' || !Number.isInteger(capacidad) || capacidad < 1 || capacidad > 100000) {
    errores.capacidadMaxima = 'La capacidad debe ser un número entero entre 1 y 100 000'
  }
  if (f.precio === '' || Number.isNaN(precio) || precio < 0) errores.precio = 'El precio no puede ser negativo'
  else if (precio > 10000000) errores.precio = 'El precio es demasiado alto'
  return errores
}

export const datosDesdeFormulario = (f: FormularioEvento): Omit<DatosEvento, 'imagenClave'> => ({
  nombre: f.nombre.trim(),
  descripcion: f.descripcion.trim(),
  categoria: f.categoria,
  ubicacion: { direccion: f.direccion.trim(), ciudad: f.ciudad.trim() },
  fecha: new Date(f.fecha).toISOString(),
  capacidadMaxima: Number(f.capacidadMaxima),
  precio: Number(f.precio),
})

// Al editar solo se envía lo que cambió: así un evento publicado cuya fecha no se toca
// no choca con la regla "fecha futura", y la capacidad solo se valida si se modificó
export const cambiosEntre = <T extends object>(original: T, nuevo: T): Partial<T> => {
  const cambios: Partial<T> = {}
  for (const clave of Object.keys(nuevo) as (keyof T)[]) {
    if (JSON.stringify(original[clave]) !== JSON.stringify(nuevo[clave])) cambios[clave] = nuevo[clave]
  }
  return cambios
}

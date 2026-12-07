// Validaciones locales equivalentes a src/validators/auth.validator.js del backend.
// Solo adelantan el error al usuario: el backend vuelve a validar todo.

const PATRON_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAXIMO_BYTES_BCRYPT = 72

export const validarNombre = (valor: string): string | null => {
  const limpio = valor.trim()
  if (limpio.length < 2) return 'El nombre debe tener al menos 2 caracteres'
  if (limpio.length > 100) return 'El nombre no puede superar los 100 caracteres'
  return null
}

export const validarEmail = (valor: string): string | null => {
  if (!valor.trim()) return 'El correo electrónico es obligatorio'
  if (!PATRON_EMAIL.test(valor.trim())) return 'El correo electrónico no es válido'
  return null
}

export const validarContrasenaNueva = (valor: string): string | null => {
  if (valor.length < 8) return 'La contraseña debe tener al menos 8 caracteres'
  if (new TextEncoder().encode(valor).length > MAXIMO_BYTES_BCRYPT) return 'La contraseña es demasiado larga'
  if (!/[A-Za-z]/.test(valor) || !/\d/.test(valor)) return 'La contraseña debe incluir letras y números'
  return null
}

export const validarConfirmacion = (contrasena: string, confirmacion: string): string | null =>
  contrasena === confirmacion ? null : 'Las contraseñas no coinciden'

// Devuelve solo los errores presentes; un objeto vacío significa formulario válido
export const recolectarErrores = (reglas: Record<string, string | null>): Record<string, string> =>
  Object.fromEntries(Object.entries(reglas).filter((entrada): entrada is [string, string] => entrada[1] !== null))

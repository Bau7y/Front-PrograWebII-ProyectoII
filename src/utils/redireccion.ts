import type { LocationQueryValue } from 'vue-router'

// El parámetro ?redirigir= viene de la URL y cualquiera puede manipularlo.
// Solo se aceptan rutas internas: "/eventos" sí; "//sitio.com", "https://..." o "/\\sitio.com" no.
export const destinoSeguro = (
  valor: LocationQueryValue | LocationQueryValue[] | undefined,
  porDefecto = '/',
): string => {
  const ruta = Array.isArray(valor) ? valor[0] : valor
  if (typeof ruta !== 'string' || !ruta.startsWith('/') || ruta.startsWith('//') || ruta.startsWith('/\\')) {
    return porDefecto
  }
  return ruta
}

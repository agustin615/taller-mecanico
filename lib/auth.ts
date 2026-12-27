// Credenciales de la demo pública.
//
// OJO: esto NO es autenticación real. Es una puerta para que un visitante
// pueda probar la app sin poder borrar los datos de ejemplo. Las credenciales
// están a la vista en la pantalla de login a propósito.
//
// Este archivo no importa nada a propósito: lo usa `proxy.ts`, que corre
// antes del render y no debe cargar módulos del servidor de Next.

export const COOKIE_SESION = "sesion_taller";
export const VALOR_SESION = "demo";

export const USUARIO_DEMO = "demo";
export const CLAVE_DEMO = "demo123";

export function credencialesValidas(usuario: string, clave: string) {
  return usuario === USUARIO_DEMO && clave === CLAVE_DEMO;
}

// Evita que el login sirva de puente hacia otro sitio ("//evil.com" o "/\\evil.com").
export function destinoSeguro(destino: string) {
  if (!destino.startsWith("/") || destino.startsWith("//") || destino.includes("\\")) {
    return "/";
  }
  return destino;
}

/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  /** Dirección pública de la app (para el link y la imagen al compartir) */
  readonly VITE_SITE_URL?: string
  /** Backend de la casa compartida (control-aire-back). Si falta, la app funciona sólo local. */
  readonly VITE_API_URL?: string
}

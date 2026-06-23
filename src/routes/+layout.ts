// App 100% cliente: usa localStorage (colección) y cámara (escaneo QR), nada
// que renderizar en el servidor. Desactivar SSR evita mismatches de hidratación
// y referencias a `localStorage`/`navigator` durante el render del servidor.
export const ssr = false;

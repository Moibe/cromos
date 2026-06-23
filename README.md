# Cromos

App **web** para coleccionar estampitas e intercambiarlas por QR. Port a SvelteKit
de la app móvil [coleccionador](../coleccionador) (Flutter). Funciona 100% en el
cliente (sin backend): la colección se guarda en `localStorage` y los intercambios
se hacen escaneando un QR (o pegando el código).

> Configurada para el álbum **Mundial 2026** (980 estampas). Para cambiar de álbum
> edita [`src/lib/config.ts`](src/lib/config.ts).

## Stack

- **SvelteKit 2** + **Svelte 5** (runes mode) + **TypeScript**
- **Vite 8** (la config de SvelteKit vive en [`vite.config.ts`](vite.config.ts))
- `qrcode` para generar el QR · `qr-scanner` (Nimiq) para la cámara
- App 100% cliente: `ssr = false` ([`src/routes/+layout.ts`](src/routes/+layout.ts))

## Secciones (nav lateral)

| Ruta | Sección | Qué hace |
|------|---------|----------|
| `/` | **Coleccionador** | Grid paginado de estampas. Click = marcar / +1 repetida. Click derecho o "×" = quitar. |
| `/repetidas` | **Repetidas** | Lista de estampas con repetidas y controles −/+. |
| `/estadisticas` | **Estadísticas** | Anillo de completitud, totales y progreso por página. |
| `/intercambio` | **Intercambio** | Tu QR + escanear cámara / pegar código → comparación de quién le da qué a quién. |

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
```

Otros scripts:

```bash
npm run build    # build de producción
npm run preview  # previsualiza el build
npm run check    # svelte-check (tipos)
npx tsx scripts/verify-exchange.ts   # tests del codec de intercambio
```

## Intercambio por QR

La colección se serializa en un formato binario compacto (bitmap de 1 bit por
estampa + entradas para las repetidas), codificado en base64. Lógica en
[`src/lib/exchange.ts`](src/lib/exchange.ts).

El formato es **byte-idéntico** al de la app móvil (mismo layout, little-endian,
base64 estándar), así que un QR generado en el móvil se puede escanear en la web
y al revés. [`scripts/verify-exchange.ts`](scripts/verify-exchange.ts) verifica
la paridad de bytes, round-trips y la lógica de comparación.

La cámara (`qr-scanner`) requiere contexto seguro: funciona en `localhost` y en
HTTPS. Si no hay cámara o se niega el permiso, hay un fallback para pegar el código.

## Estructura

```
src/
├── lib/
│   ├── config.ts                    Config del álbum + páginas
│   ├── exchange.ts                  Codec QR (encode/decode) + compare()
│   ├── stores/collection.svelte.ts  Store reactivo (localStorage)
│   ├── styles/app.css               Sistema de diseño (paleta índigo)
│   ├── TopNav.svelte                Barra superior (título + progreso)
│   └── Sidebar.svelte               Navegación de secciones
└── routes/
    ├── +layout.svelte               Gradiente índigo + chrome de vidrio
    ├── +page.svelte                 Coleccionador
    ├── repetidas/+page.svelte
    ├── estadisticas/+page.svelte
    └── intercambio/+page.svelte
```

## Despliegue

Usa `@sveltejs/adapter-auto`. Para desplegar como sitio estático (p. ej. en
DigitalOcean App Platform / static site) cambia a `@sveltejs/adapter-static`
en [`vite.config.ts`](vite.config.ts) con un `fallback` (SPA), dado que
`ssr = false`.

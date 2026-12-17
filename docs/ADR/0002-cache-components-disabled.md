# ADR 0002 — `cacheComponents` deshabilitado en el MVP

- Estado: aceptada · Fecha: 2026-12-16

## Contexto
El scaffold de Next.js 16 activó `cacheComponents: true` (PPR), que hace el fetching
dinámico por defecto y exige envolver accesos dinámicos (`cookies()`) en Suspense o
marcar cachés explícitas. El MVP usa `cookies()` para la sesión anónima en varias rutas.

## Decisión
Deshabilitar `cacheComponents` y `partialPrefetching` (`next.config.ts`). Renderizado
dinámico estándar, más simple de razonar con sesiones basadas en cookies.

## Consecuencias
- Páginas con `cookies()` se renderizan dinámicamente (`ƒ`), lo esperado en el MVP.
- Menos superficie de errores de prerender durante el build.
- Reversible: al madurar el producto puede reactivarse para optimizar caché, añadiendo
  Suspense y directivas `use cache` donde convenga.

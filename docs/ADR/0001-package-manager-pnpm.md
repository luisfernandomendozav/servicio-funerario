# ADR 0001 — Gestor de paquetes: pnpm

- Estado: aceptada · Fecha: 2026-12-16

## Contexto
El scaffold se creó con npm, pero `npm install` fallaba de forma reproducible con
`TypeError: Cannot read properties of null (reading 'edgesOut')` (bug de arborist en
npm 10.9.2) al resolver el grafo de peers de vitest 4+/@vitejs/plugin-react.

## Decisión
Usar **pnpm 10** (ya disponible en el entorno) como gestor de paquetes. Resuelve el
grafo sin el bug y maneja mejor dependencias nativas (esbuild).

## Consecuencias
- `pnpm-lock.yaml` es el lockfile. Scripts documentados con `pnpm`.
- `pnpm.onlyBuiltDependencies` aprueba el build de `esbuild`.
- `pnpm.overrides.esbuild ">=0.25.0"` elimina la vulnerabilidad transitiva dev-only
  que arrastra `drizzle-kit` vía `@esbuild-kit`. `pnpm audit` queda limpio.
- Reversible: se podría volver a npm en otra versión que corrija el bug.

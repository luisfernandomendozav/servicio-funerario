# ADR 0003 — Persistencia demo en memoria (sin base de datos)

- Estado: aceptada · Fecha: 2026-12-16

## Contexto
El MVP debe funcionar localmente en modo demo con datos ficticios, sin exigir Neon ni
credenciales. El Master Prompt pide persistir la sesión de evaluación y la solicitud de
consulta, pero también “implementar adaptadores falsos bien identificados” si faltan
credenciales.

## Decisión
Usar un **store en memoria del proceso** (Map, singleton resistente a HMR) para las
sesiones de intake (`src/modules/intake/store.ts`) y las solicitudes de consulta
(`src/modules/appointments/consultations.ts`), detrás de interfaces de servicio.

## Consecuencias
- La demo arranca sin base de datos ni claves; la cookie anónima referencia la sesión.
- Los datos se pierden al reiniciar el proceso (aceptable en demo).
- El esquema Drizzle (`src/db/schema`) y los scripts de migración/seed ya respaldan la
  fase 2; la sustitución se hace tras la **misma interfaz** de servicio, sin tocar la UI.
- Reversible/evolutivo: fase 2 conecta Neon y persiste `intake_sessions`,
  `intake_facts`, `conversation_messages` y `appointments`.

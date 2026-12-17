# Estado de implementación

Actualizado: 2026-12-16. Fase alcanzada: **0 y 1 completas** (repositorio +
documentación + entrega vertical de landing y evaluación).

## ✅ Implementado y verificado

### Fase 0 — Repositorio y documentación
- Scaffold Next.js 16 (App Router) + React 19 + TS strict + Tailwind v4, **pnpm**.
- `.env.example` con validación central (`src/lib/env.ts`, Zod) e invariantes de
  producción (p. ej. `DEMO_LOGIN_ENABLED` debe ser false en `production`).
- Esquema Drizzle completo (`src/db/schema/`) con aislamiento por organización y
  separación plataforma/proveedor; migración SQL generada en `drizzle/`.
  Scripts `db:generate`, `db:migrate`, `seed` (seed idempotente solo demo).
- Documentación en `docs/` + `CLAUDE.md` + `README.md`.
- `pnpm build`, `pnpm typecheck` y `pnpm test` (28 pruebas) en verde. 0 vulnerabilidades.

### Fase 1 — Landing + evaluación (vertical funcional)
- Páginas públicas: `/`, `/servicios`, `/servicios/[slug]`, `/como-funciona`,
  `/preguntas-frecuentes`, `/privacidad` (borrador), `/terminos` (borrador),
  `/login` (placeholder fase 2), `/consulta`.
- Sistema de diseño: paleta aprobada, tipografías serif/sans, foco accesible,
  mobile-first, banner de modo demo.
- **Evaluación `/evaluacion`**: dos modalidades equivalentes (chat con streaming
  NDJSON + formulario) sobre una única fuente de preguntas; alternar sin repetir.
- **Motor de trámites**: DSL trivalente + 6 plantillas demo (acta, seguro,
  sucesión, pensiones, AFORE, cuentas) + revisiones transversales (menores,
  conflicto, jurisdicción, representación).
- **Resumen `/evaluacion/resumen`**: confirmación/corrección de hechos antes de
  evaluar; resultados agrupados (posible / revisión humana / falta info / no
  indicado) con avisos; lista de hechos confirmados.
- **Solicitud de consulta**: Server Action con validación Zod, estado “pendiente
  de confirmación por el despacho”, vínculo solo con la sesión anónima propia,
  notificación en modo preview (no envía correo real).
- Cabeceras de seguridad base en `next.config.ts`.

## 🚧 Pendiente (fases 2–5, orden del Master Prompt)

- **Fase 2 — Auth y organizaciones:** Auth.js, roles, aislamiento multi-tenant
  real, conversión de sesión anónima a cuenta verificada (token de un solo uso),
  dashboard cliente y bandeja de despacho. Persistir intake en Neon.
- **Fase 3 — IA real:** adaptadores Anthropic/OpenAI tras `AIProvider` con el
  system prompt versionado y salida estructurada Zod; métricas sin PII; pruebas de
  prompt injection y herramientas no autorizadas. El mock sigue cubriendo demo/tests.
- **Fase 4 — Gestión:** expedientes, tareas, citas, mensajes, documentos
  (adaptador local + S3, cuarentena/escaneo), auditoría, outbox de notificaciones.
- **Fase 5 — Hardening:** E2E (Playwright), accesibilidad, seguridad, validación de
  privacidad, revisión jurídica, go-live.
- **Fase 6 (no automático):** RAG pgvector, OCR, inventario patrimonial,
  marketplace verificado, pagos, integraciones oficiales.

## 🧩 Deuda técnica / notas
- **Persistencia demo en memoria** (`intake/store.ts`, `appointments/consultations.ts`):
  se pierde al reiniciar el proceso. Reemplazar por Neon en fase 2 tras la misma interfaz.
- **`AIProvider` real** no implementado: la fábrica degrada a mock e informa en consola.
- **`NotificationProvider`** solo tiene adaptador preview.
- Residual dev-only: `drizzle-kit` arrastra `esbuild` antiguo vía
  `@esbuild-kit`; mitigado con `pnpm.overrides.esbuild>=0.25` → `pnpm audit` limpio.

## ❓ Decisiones que requieren revisión del despacho (bloqueantes para producción)
1. **Identidad y contacto reales** del despacho (nombre, domicilio, teléfono,
   correo) — hoy ocultos/null en `src/config/brand.ts`.
2. **Validación jurídica** de las 6 plantillas de trámites, sus fuentes, vigencias
   y plazos antes de publicar (`status: draft` → `published`).
3. **Textos legales** (aviso de privacidad y términos) — hoy borradores etiquetados.
4. Alcance de honorarios vs. trámites gratuitos (sin tarifas inventadas).
5. Evaluación de privacidad y contratos de tratamiento antes de usar IA real o
   enviar comunicaciones reales (ver `docs/PRIVACY_REVIEW.md`).

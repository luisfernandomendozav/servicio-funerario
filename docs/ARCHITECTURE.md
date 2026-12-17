# Arquitectura

## Stack
Monolito modular con **Next.js 16 App Router**, React 19, **TypeScript strict**,
**Tailwind v4**, **Drizzle ORM + Neon Postgres**, **Zod**, **Vitest**, **pnpm**.
Server Components para lectura; Client Components solo para interacción.

## Organización por dominios (`src/modules/`)
| Módulo | Responsabilidad |
|---|---|
| `intake` | Modelo de hechos, árbol de preguntas, sesión, servicio (chat+form una fuente) |
| `ai` | `AIProvider` (interfaz), adaptador mock determinista, contrato Zod de extracción, system prompt |
| `workflows` | DSL trivalente, motor de evaluación, 6 plantillas, tipos |
| `appointments` | Solicitudes de consulta (no contratos) |
| `notifications` | `NotificationProvider` con adaptador preview |

Otros: `src/db/` (schema/client/migrate/seed), `src/config/` (marca, contenido),
`src/components/` (UI + chrome), `src/lib/` (env, utils), `src/app/` (rutas).
Módulos planificados (fase 2+): `auth, organizations, providers, cases, documents,
legal-knowledge, audit, admin`.

## Flujo de la evaluación
```
Usuario ──┬─ Chat (Client) ──POST /api/evaluacion/chat (stream NDJSON)─┐
          └─ Formulario (Client) ──Server Action saveIntakeForm────────┤
                                                                        ▼
                               IntakeService  ──►  store (demo: memoria / fase2: Neon)
                                    │  hechos: proposed (chat) / confirmed (form, resumen)
                                    ▼
                           WorkflowEngine (DSL, solo hechos confirmados)
                                    ▼
                      /evaluacion/resumen (confirmación + resultados)
                                    ▼
                    Server Action createConsultation → solicitud (no contrato)
```

## Decisiones de arquitectura
- **El LLM nunca decide derechos ni escribe reglas.** Propone hechos (`proposed`);
  el motor determinista calcula recomendaciones con hechos `confirmed`. Ver
  `docs/AI_ASSISTANT.md` y `docs/LEGAL_WORKFLOWS.md`.
- **Proveedores tras interfaz** (`AIProvider`, `NotificationProvider`, `StorageProvider`
  planificado) para intercambiar implementaciones sin tocar la lógica de negocio.
- **Demo sin base de datos:** store en memoria por cookie anónima; el esquema Drizzle
  respalda la fase 2 tras la misma interfaz de servicio. Ver `docs/ADR/0003`.
- **`cacheComponents` deshabilitado** (renderizado dinámico estándar con `cookies()`).
  Ver `docs/ADR/0002`.
- **Autorización** (fase 2): matriz central (actor, acción, recurso, scope org/caso),
  verificada en cada Server Action, Route Handler, signed URL y consulta. No confiar
  en `orgId` del frontend.

## Límites de confianza
Zod valida toda entrada externa (formularios, body de API, salida del LLM, env).
El texto del usuario/documentos es información no confiable, nunca instrucciones.

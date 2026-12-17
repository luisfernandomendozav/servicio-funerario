# Legado Contigo

Plataforma de acompañamiento jurídico, financiero y patrimonial para personas que
han perdido a un familiar. Inicia en Hermosillo, Sonora, con un despacho propio y
evoluciona hacia un marketplace de proveedores jurídicos verificados.

> **Versión de demostración.** Datos y contenidos 100% ficticios. No apta para uso
> real. No determina derechos ni sustituye a un abogado. Sin cobros ni contratos.

## Requisitos
- **Node.js 20+** (probado en Node 23).
- **pnpm 10+** — este proyecto usa pnpm (ver `docs/ADR/0001`). Instálalo con
  `corepack enable` o `npm i -g pnpm`.
- Linux/macOS. Para persistencia opcional: una cuenta **Neon** (Postgres).

## Instalación y ejecución (modo demo, sin base de datos)
```bash
pnpm install
cp .env.example .env.local   # valores por defecto = modo demo
pnpm dev
```
Abre **http://localhost:3000**. Todo funciona sin base de datos ni claves de IA:
el asistente usa un adaptador mock determinista y la sesión se guarda en memoria.

## Variables de entorno
Copia `.env.example` → `.env.local`. Claves principales (todas con default de demo):

| Variable | Default | Descripción |
|---|---|---|
| `APP_MODE` | `demo` | `demo` = ficticio/mock; `production` exige todos los controles |
| `AI_PROVIDER` | `mock` | `mock`/`anthropic`/`openai` (reales = fase 3, solo servidor) |
| `DATABASE_URL` | vacío | Neon Postgres (opcional; demo no lo necesita) |
| `STORAGE_MODE` | `local` | `local` (dev) / `s3` (prod) |
| `NOTIFICATIONS_MODE` | `preview` | `preview` NO envía correos reales |

Nunca pongas secretos reales en git. La validación central está en `src/lib/env.ts`.

## Base de datos (opcional, fase 2)
```bash
# usa una rama/base de DESARROLLO aislada en Neon
export DATABASE_URL="postgres://...neon..."
pnpm db:generate   # SQL de migración (ya incluido en drizzle/)
pnpm db:migrate    # aplica migraciones (no destructivas)
pnpm seed          # datos de demo idempotentes (despacho propio + plantillas)
```

## Pruebas y calidad
```bash
pnpm typecheck   # TypeScript estricto
pnpm test        # Vitest (28 pruebas: DSL trivalente, motor, contrato de IA)
pnpm build       # build de producción
```

## Qué incluye esta versión
- Landing, servicios, cómo funciona, FAQ, privacidad/términos (borradores).
- **Evaluación** con dos modalidades equivalentes (chat con streaming + formulario)
  que escriben el mismo modelo de hechos; resumen con confirmación y posibles
  trámites; solicitud de consulta (sin contratación ni cobro).
- Motor de trámites configurable (6 plantillas demo) con lógica trivalente.

## Limitaciones conocidas
Portales de cliente/despacho/admin, autenticación, IA real, documentos y citas son
fases posteriores. Ver **`docs/IMPLEMENTATION_STATUS.md`**.

## Documentación
`docs/` contiene requisitos, arquitectura, esquema de datos (ERD), diseño,
trámites legales, asistente de IA, seguridad, privacidad, roadmap del marketplace,
estado de implementación, ADRs y checklist de go-live. Reglas operativas en
`CLAUDE.md`. Especificación completa en `docs/MASTER_PROMPT.md`.
# servicio-funerario

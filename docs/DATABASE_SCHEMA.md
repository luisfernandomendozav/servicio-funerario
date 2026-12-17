# Esquema de base de datos

Definido en `src/db/schema/index.ts` (Drizzle). UUID, timestamps con zona,
índices y restricciones. Diseñado desde la primera migración para aislamiento
multi-tenant y separación plataforma/proveedor. En modo demo la app no usa la base
de datos (store en memoria); el esquema respalda la fase 2.

## Principios
- **Aislamiento por organización**: `cases.organization_id`; acceso del proveedor al
  caso vía `case_provider_assignments` (no por defecto). No confiar en el frontend.
- **Minimización**: `deceased_persons` solo datos mínimos; archivos en storage
  privado, nunca en Postgres (`documents.storage_key` aleatorio, sin PII).
- **Versionado inmutable**: `case_workflows` referencia una `workflow_versions`
  concreta; los casos no mutan si cambian las reglas.
- **Separación por diseño**: `internal_case_notes` (nunca al cliente) vs
  `client_visible_updates`.
- **Confirmación de hechos**: `intake_facts.status` ∈ proposed/confirmed/declined.

## ERD (Mermaid)
```mermaid
erDiagram
  organizations ||--o{ provider_profiles : tiene
  organizations ||--o{ organization_members : agrupa
  users ||--o{ organization_members : pertenece
  organizations ||--o{ cases : posee
  users ||--o{ cases : cliente
  deceased_persons ||--o{ cases : sobre
  cases ||--o{ case_participants : incluye
  cases ||--o{ case_provider_assignments : asignada
  cases ||--o{ case_staff_assignments : asignada
  organizations ||--o{ case_provider_assignments : atiende

  intake_sessions ||--o{ intake_facts : recopila
  intake_sessions ||--o{ conversation_threads : genera
  conversation_threads ||--o{ conversation_messages : contiene
  users ||--o{ intake_sessions : reclama

  workflow_templates ||--o{ workflow_versions : versiona
  workflow_versions ||--o{ case_workflows : aplica
  workflow_versions ||--o{ workflow_evaluations : produce
  cases ||--o{ case_workflows : trabaja
  cases ||--o{ workflow_evaluations : evalua
  cases ||--o{ tasks : organiza
  legal_sources ||--o{ workflow_versions : respalda

  cases ||--o{ documents : contiene
  documents ||--o{ document_reviews : revisada
  cases ||--o{ appointments : agenda
  users ||--o{ appointments : atiende

  cases ||--o{ internal_case_notes : notas_internas
  cases ||--o{ client_visible_updates : actualizaciones
  users ||--o{ consents : otorga
  users ||--o{ privacy_requests : solicita
  users ||--o{ audit_logs : actor
```

## Tablas (resumen)
Plataforma: `organizations`, `provider_profiles`, `users`, `organization_members`.
Entrevista: `intake_sessions`, `intake_facts`, `conversation_threads`,
`conversation_messages`. Expedientes: `deceased_persons`, `cases`,
`case_participants`, `case_provider_assignments`, `case_staff_assignments`.
Trámites: `legal_sources`, `workflow_templates`, `workflow_versions`,
`case_workflows`, `workflow_evaluations`, `tasks`. Documentos: `documents`,
`document_reviews`. Operación: `appointments`, `notification_outbox`.
Gobernanza: `audit_logs`, `consents`, `privacy_requests`, `internal_case_notes`,
`client_visible_updates`.

Futuro: `auth_accounts/sessions` (Auth.js), `questionnaires`, `document_versions`,
`case_document_links`, `assets`, `liabilities`, `policies`, `beneficiary_claims`,
`estimates`, `payments`, `provider_verification_records`.

## RLS
No declarado aún. Si se adopta PostgreSQL RLS en fase 2, documentar roles de
conexión y **probarlo**; no afirmar que RLS existe si solo hay filtros de aplicación.
El MVP aísla en la capa de servicios.

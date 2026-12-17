import {
  pgTable,
  pgEnum,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  date,
  jsonb,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";

/**
 * Esquema Drizzle — Legado Contigo.
 *
 * Diseñado desde la primera migración para: (1) aislamiento multi-tenant por
 * organización, (2) separación plataforma / organizaciones proveedoras /
 * asignaciones (marketplace futuro), (3) minimización de datos sensibles,
 * (4) notas internas separadas de actualizaciones visibles al cliente.
 *
 * El aislamiento NO se confía al frontend: se aplica también en la capa de
 * servicios y, si se adopta, mediante RLS documentado y probado (ver
 * docs/SECURITY_POLICY.md). En el MVP (modo demo) la app funciona sin base de
 * datos; estas tablas respaldan la fase 2.
 */

// --- Enumeraciones -----------------------------------------------------------
export const userRole = pgEnum("user_role", [
  "client",
  "authorized_participant",
  "lawyer",
  "legal_assistant",
  "org_admin",
  "platform_admin",
]);

export const caseStatus = pgEnum("case_status", [
  "solicitud",
  "evaluacion_juridica",
  "pendiente_contratacion",
  "activo",
  "cerrado",
  "cancelado",
]);

export const workflowStatus = pgEnum("workflow_status", [
  "draft",
  "in_review",
  "published",
  "retired",
]);

export const caseWorkflowStatus = pgEnum("case_workflow_status", [
  "pendiente_evaluacion",
  "documentacion_pendiente",
  "revision_juridica",
  "listo_para_presentar",
  "presentado",
  "en_espera_resolucion",
  "concluido",
  "no_aplica",
]);

export const documentStatus = pgEnum("document_status", [
  "requerido",
  "recibido",
  "en_revision",
  "validado",
  "requiere_correccion",
  "rechazado",
]);

export const factStatus = pgEnum("fact_status", ["proposed", "confirmed", "declined"]);

export const consultationStatus = pgEnum("consultation_status", [
  "pendiente_confirmacion",
  "confirmada",
  "reprogramada",
  "rechazada",
  "concluida",
  "cancelada",
]);

export const providerVerification = pgEnum("provider_verification", [
  "unverified",
  "pending",
  "verified",
]);

// --- Plataforma / organizaciones / proveedores ------------------------------
export const organizations = pgTable("organizations", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  // Marca la organización-despacho propia (seed), sin hardcodear el ID.
  isPlatformOwner: boolean("is_platform_owner").notNull().default(false),
  contactEmail: text("contact_email"),
  city: text("city"),
  state: text("state"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const providerProfiles = pgTable("provider_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  specialties: jsonb("specialties").$type<string[]>().default([]),
  region: text("region"),
  modality: text("modality"),
  verification: providerVerification("verification").notNull().default("unverified"),
  active: boolean("active").notNull().default(true),
});

// --- Usuarios / sesiones de auth (Auth.js, fase 2) --------------------------
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull(),
  name: text("name"),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("users_email_uq").on(t.email)]);

export const organizationMembers = pgTable(
  "organization_members",
  {
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: userRole("role").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.organizationId, t.userId] })],
);

// --- Entrevista / hechos / conversación -------------------------------------
export const intakeSessions = pgTable("intake_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  // Null mientras es anónima; se vincula a un usuario tras verificación.
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  claimToken: uuid("claim_token").notNull().defaultRandom(),
  claimed: boolean("claimed").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
});

export const intakeFacts = pgTable(
  "intake_facts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => intakeSessions.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    value: text("value").notNull(),
    status: factStatus("status").notNull().default("proposed"),
    sourceMessageId: uuid("source_message_id"),
    evidenceExcerpt: text("evidence_excerpt"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("intake_facts_session_key_uq").on(t.sessionId, t.key)],
);

export const conversationThreads = pgTable("conversation_threads", {
  id: uuid("id").defaultRandom().primaryKey(),
  sessionId: uuid("session_id").references(() => intakeSessions.id, {
    onDelete: "cascade",
  }),
  caseId: uuid("case_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const conversationMessages = pgTable(
  "conversation_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    threadId: uuid("thread_id")
      .notNull()
      .references(() => conversationThreads.id, { onDelete: "cascade" }),
    role: text("role").notNull(), // 'user' | 'assistant'
    content: text("content").notNull(),
    // No se persiste el razonamiento interno del modelo.
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("conversation_messages_thread_idx").on(t.threadId)],
);

// --- Expedientes -------------------------------------------------------------
export const deceasedPersons = pgTable("deceased_persons", {
  id: uuid("id").defaultRandom().primaryKey(),
  // Minimización: solo datos mínimos de identificación.
  displayName: text("display_name"),
  deathState: text("death_state"),
  deathDate: date("death_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const cases = pgTable(
  "cases",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id),
    clientUserId: uuid("client_user_id")
      .notNull()
      .references(() => users.id),
    deceasedId: uuid("deceased_id").references(() => deceasedPersons.id),
    status: caseStatus("status").notNull().default("solicitud"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("cases_org_idx").on(t.organizationId)],
);

export const caseParticipants = pgTable("case_participants", {
  id: uuid("id").defaultRandom().primaryKey(),
  caseId: uuid("case_id").notNull().references(() => cases.id, { onDelete: "cascade" }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  relationship: text("relationship"),
  // El acceso NO se concede por parentesco; requiere autorización explícita.
  accessGranted: boolean("access_granted").notNull().default(false),
});

export const caseProviderAssignments = pgTable("case_provider_assignments", {
  id: uuid("id").defaultRandom().primaryKey(),
  caseId: uuid("case_id").notNull().references(() => cases.id, { onDelete: "cascade" }),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  scope: text("scope").notNull().default("full"),
  assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
});

export const caseStaffAssignments = pgTable("case_staff_assignments", {
  id: uuid("id").defaultRandom().primaryKey(),
  caseId: uuid("case_id").notNull().references(() => cases.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: userRole("role").notNull(),
});

// --- Catálogo de trámites / fuentes -----------------------------------------
export const legalSources = pgTable("legal_sources", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  url: text("url").notNull(),
  authority: text("authority").notNull(),
  jurisdiction: text("jurisdiction").notNull(),
  consultedAt: date("consulted_at"),
  verified: boolean("verified").notNull().default(false),
  approvedBy: uuid("approved_by").references(() => users.id),
});

export const workflowTemplates = pgTable("workflow_templates", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  jurisdiction: text("jurisdiction").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("workflow_templates_code_uq").on(t.code)]);

export const workflowVersions = pgTable(
  "workflow_versions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    templateId: uuid("template_id")
      .notNull()
      .references(() => workflowTemplates.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    definition: jsonb("definition").notNull(), // criterios, pasos, requisitos (DSL)
    status: workflowStatus("status").notNull().default("draft"),
    effectiveDate: date("effective_date"),
    approvedBy: uuid("approved_by").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("workflow_versions_uq").on(t.templateId, t.version)],
);

export const caseWorkflows = pgTable("case_workflows", {
  id: uuid("id").defaultRandom().primaryKey(),
  caseId: uuid("case_id").notNull().references(() => cases.id, { onDelete: "cascade" }),
  // Referencia a la VERSIÓN aplicada; los casos no mutan si cambia la regla.
  workflowVersionId: uuid("workflow_version_id")
    .notNull()
    .references(() => workflowVersions.id),
  status: caseWorkflowStatus("status").notNull().default("pendiente_evaluacion"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const workflowEvaluations = pgTable("workflow_evaluations", {
  id: uuid("id").defaultRandom().primaryKey(),
  caseId: uuid("case_id").notNull().references(() => cases.id, { onDelete: "cascade" }),
  workflowVersionId: uuid("workflow_version_id")
    .notNull()
    .references(() => workflowVersions.id),
  outcome: text("outcome").notNull(),
  reasons: jsonb("reasons").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  caseId: uuid("case_id").notNull().references(() => cases.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  assignedToUserId: uuid("assigned_to_user_id").references(() => users.id),
  doneAt: timestamp("done_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// --- Documentos --------------------------------------------------------------
export const documents = pgTable("documents", {
  id: uuid("id").defaultRandom().primaryKey(),
  caseId: uuid("case_id").notNull().references(() => cases.id, { onDelete: "cascade" }),
  // Clave aleatoria sin PII; el archivo vive en storage privado, no en Postgres.
  storageKey: text("storage_key").notNull(),
  originalName: text("original_name"),
  mimeType: text("mime_type"),
  sizeBytes: integer("size_bytes"),
  status: documentStatus("status").notNull().default("requerido"),
  scanClean: boolean("scan_clean").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const documentReviews = pgTable("document_reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  documentId: uuid("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
  reviewerUserId: uuid("reviewer_user_id").references(() => users.id),
  status: documentStatus("status").notNull(),
  reason: text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// --- Citas / notificaciones --------------------------------------------------
export const appointments = pgTable("appointments", {
  id: uuid("id").defaultRandom().primaryKey(),
  caseId: uuid("case_id").references(() => cases.id, { onDelete: "cascade" }),
  // Null hasta que el despacho confirme; no se muestra abogado antes de aprobar.
  lawyerUserId: uuid("lawyer_user_id").references(() => users.id),
  status: consultationStatus("status").notNull().default("pendiente_confirmacion"),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  modality: text("modality"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const notificationOutbox = pgTable("notification_outbox", {
  id: uuid("id").defaultRandom().primaryKey(),
  template: text("template").notNull(),
  recipient: text("recipient").notNull(),
  payload: jsonb("payload").notNull(),
  // Worker idempotente: solo se envía una vez.
  sentAt: timestamp("sent_at", { withTimezone: true }),
  attempts: integer("attempts").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// --- Auditoría / privacidad / notas -----------------------------------------
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actorUserId: uuid("actor_user_id").references(() => users.id),
    action: text("action").notNull(),
    resource: text("resource").notNull(),
    result: text("result").notNull(),
    organizationId: uuid("organization_id"),
    caseId: uuid("case_id"),
    // No se copia payload sensible completo.
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("audit_logs_actor_idx").on(t.actorUserId)],
);

export const consents = pgTable("consents", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  purpose: text("purpose").notNull(),
  version: text("version").notNull(),
  grantedAt: timestamp("granted_at", { withTimezone: true }).notNull().defaultNow(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
});

export const privacyRequests = pgTable("privacy_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  type: text("type").notNull(), // acceso, rectificacion, cancelacion, oposicion
  status: text("status").notNull().default("recibida"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const internalCaseNotes = pgTable("internal_case_notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  caseId: uuid("case_id").notNull().references(() => cases.id, { onDelete: "cascade" }),
  authorUserId: uuid("author_user_id").references(() => users.id),
  // NUNCA se serializa hacia el cliente.
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const clientVisibleUpdates = pgTable("client_visible_updates", {
  id: uuid("id").defaultRandom().primaryKey(),
  caseId: uuid("case_id").notNull().references(() => cases.id, { onDelete: "cascade" }),
  authorUserId: uuid("author_user_id").references(() => users.id),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

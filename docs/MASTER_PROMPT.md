# Master Prompt — Legado Contigo (especificación de producto)

> Documento fuente del producto. `CLAUDE.md` es el resumen operativo; aquí vive la
> especificación completa. Nombre provisional; marca/colores/contacto en config
> editable (`src/config/brand.ts`). No inventar identidad, cédulas, testimonios ni
> datos reales.

## 1. Visión y decisiones confirmadas
Acompañar a quienes perdieron a un familiar (viudas, viudos, parejas, hijos, padres,
familiares, beneficiarios, albaceas, representantes) a entender y organizar asuntos
legales, financieros y patrimoniales posteriores al fallecimiento. Inicia en
Hermosillo, Sonora, con despacho propio; evoluciona a marketplace de proveedores
verificados (nosotros también proveedores).
- Modelo híbrido: despacho propio → marketplace después.
- Contratación inicial mediante consulta con abogado. **Sin** checkout, cobros,
  comisiones, suscripciones ni contratos vinculantes en el MVP.
- Asistente IA = componente principal, con alternativa de formulario desde el primer
  recorrido.
- Stack obligatorio: Next.js, TypeScript, Tailwind, Neon Postgres.
- Todo lo visible en español de México; código/tablas/tipos en inglés.
- Sonora + reglas federales cuando corresponda; no extrapolar a todo México.
- MXN, zona America/Hermosillo; instantes en UTC, fechas civiles como DATE.
- Orienta, no representa automáticamente ni sustituye al abogado; no promete resultados.

## 2. Instrucciones de trabajo
Inspeccionar repo; documentar primero; implementar por entregas verticales con pruebas
y migraciones; usar defaults razonables y registrar decisiones reversibles; preguntar
solo ante bloqueo real/credenciales/riesgo jurídico; trabajar en modo demo con datos
ficticios; sin API keys en cliente/git/logs/docs; no simular trámites/notificaciones/
verificaciones no ocurridas; tras cada entrega: lint, typecheck, pruebas y reporte real.

## 3. Arquitectura y stack
Monolito modular Next.js App Router + React + TS strict + Tailwind + shadcn/ui.
Server Components para lectura; Server Actions/Route Handlers con servicios de dominio.
Postgres Neon + Drizzle (conexiones de app/migración/test separadas; rama de dev
aislada). Auth.js (sesiones seguras, expiración, revocación, MFA de staff; login demo
jamás en producción). Zod + React Hook Form. S3 privado para documentos tras interfaz
`StorageProvider` (adaptador local de dev). `AIProvider` (Anthropic/OpenAI por SDK
oficial; mock determinista para demo/tests; Claude Code NO como backend productivo).
Vitest + Playwright. Resend tras `NotificationProvider` con preview/sandbox. Jobs por
tabla outbox + worker idempotente. Vercel como destino futuro. pgvector para RAG
posterior. Recharts solo si ayuda a gestión. Stripe/n8n/WhatsApp/videollamadas = después.

Dominios: `src/app`, `src/modules/{auth,organizations,providers,intake,ai,cases,
workflows,documents,appointments,notifications,legal-knowledge,audit,admin}`,
`src/db/{schema,queries}`, `src/components`, `src/lib`, `tests`, `drizzle`, `docs`.

## 4. Producto público
Landing profesional y humana (sin estética de tribunal ni iconos funerarios).
Encabezado (marca, cómo funciona, servicios, FAQ, acceso). Hero: “No tienes que
resolverlo todo por tu cuenta.” CTA principal “Comenzar mi evaluación”; secundario
“Hablar con un abogado”. Servicios: seguros de vida, herencias, pensiones, AFORE,
cuentas bancarias, documentos. Evaluación preliminar sin contratación. Transparencia
trámites gratuitos vs honorarios (sin tarifas inventadas). Presencia en Hermosillo sin
inventar domicilio/teléfono/estadísticas (ocultar si no hay dato). Enlaces a privacidad
y términos (borradores etiquetados). Identidad visual: marfil #F8F6F0, azul #243B53,
salvia #8FA99B, arena #E7DFD2, texto #334155; contraste AA; mobile-first y accesible.

## 5. Entrevista inicial (dos modalidades equivalentes)
Ruta `/evaluacion`: “Conversar con el asistente” y “Responder un formulario”, ambas
escriben el mismo modelo de hechos; alternar sin repetir; informar que la IA puede
equivocarse y que el abogado revisa. Flujo: explicar finalidad/privacidad; sesión
anónima temporal minimizando datos (sin INE/CURP/NSS/bancarios/contraseñas/archivos);
preguntar relación, residencia, lugar/tiempo del fallecimiento, acta, testamento,
estado civil, hijos menores (sin datos identificables), seguridad social, seguros,
AFORE, cuentas, inmuebles, vehículos, créditos, prestaciones, empresas; una pregunta por
turno con “Sí/No/No lo sé/Prefiero no responder”; distinguir desconocido/omitido/falso/
no aplicable; progreso cualitativo; confirmar hechos antes de evaluar; motor determinista
genera áreas potenciales; CTA “Solicitar una consulta”; crear solicitud (no contrato),
asignar al despacho propio, mostrar “pendiente de confirmación”; ayuda humana en cualquier
momento.

## 6. Asistente conversacional (núcleo)
Chat real con streaming si es viable, estados carga/error/reintento y fallback al
formulario. Componentes: `AIProvider` (stream/extract/structured + mock), `IntakeService`,
`WorkflowEngine` (el LLM no decide derechos ni escribe reglas/fechas),
`LegalKnowledgeService`, `ConversationPolicy`, `CustomerAssistantService` (portal).
Persistir conforme a consentimiento/finalidad/retención; no persistir razonamiento del
modelo. Controlar tokens/tamaño/concurrencia/timeouts/cuotas/rate limit; sanitizar texto;
Markdown seguro, no HTML arbitrario. **System prompt** versionado en código
(`src/modules/ai/provider.ts`). Contrato de extracción Zod: `facts[]` (key, value,
sourceMessageId, status proposed/confirmed/declined, evidenceExcerpt),
`nextQuestionKey|null`, `reviewFlags[]`, `reply`, `needsHumanReview`; sin campos
desconocidos; no usar `confidence` como verdad; el backend calcula con hechos
confirmados. Herramientas permitidas/prohibidas y revalidación en servidor: ver
`AI_ASSISTANT.md`. No enviar documentos sensibles a IA en el MVP.

## 7. Motor configurable de trámites
Reglas como datos; DSL seguro `all/any/equals/in/exists/unknown` validado con Zod;
resultado `possible/needs_information/not_indicated/manual_review` (“no indicado” ≠ sin
derecho). Cada plantilla/versión: código, nombre, descripción simple, jurisdicción,
institución, criterios, pasos, dependencias, requisitos documentales, fuentes, revisión
requerida, vigencia si verificada, responsable, estado draft/in_review/published/retired.
Publicar solo con revisión jurídica registrada; casos conservan versión aplicada; no
mutar expedientes previos. Prioridades pronta/normal/opcional. Fechas con fuente/evento/
método/jurisdicción/verificación/responsable; hasta validar: “Fecha por confirmar con tu
abogado”. Categorías semilla A–F (acta, seguro, sucesión, pensiones, AFORE, cuentas) +
revisiones transversales. Fuentes (NO publicar como asesoría verificada): Registro de
defunción Sonora, Congreso de Sonora, CONDUSEF (SIAB-VIDA/beneficiarios), IMSS, CONSAR,
ISSSTE/ISSSTESON. Ver `LEGAL_WORKFLOWS.md`.

## 8. Portal cliente `/portal` (fase 2+)
Home (“Tu siguiente paso”), expedientes y su detalle, trámites por expediente,
documentos (bóveda privada), consultas, mensajes (distinto del chat IA), asistente
contextual, perfil (privacidad/ARCO/sesiones). Inventario patrimonial mínimo opcional.
Estados de expediente/trámite/documento definidos; distinguir tareas de cliente, abogado
e instituciones.

## 9. Portal despacho `/despacho` (fase 2+)
Dashboard operativo; bandeja de intake (hechos confirmados, sugerencias del motor,
desconocidos, flags, transcripción autorizada); conflicto de interés y capacidad;
bloquear contratación automática; gestión de casos/tareas/trámites/documentos/mensajes;
catálogo de trámites/fuentes; configuración; bitácora. Sin pago en MVP.

## 10. Marketplace
No completo en MVP; separar plataforma/organizaciones/asignaciones desde la 1ª
migración. Despacho propio como proveedor seed (sin hardcode de ID). Aislamiento entre
proveedores; superadmin sin acceso universal. Ver `MARKETPLACE_ROADMAP.md`.

## 11. Modelo de datos y permisos
Esquema Drizzle normalizado (UUID, timestamps, índices, FKs, unique). Aislamiento por
org/caso en datos y servicios; no confiar en `orgId` del frontend. Roles CLIENT,
AUTHORIZED_PARTICIPANT, LAWYER, LEGAL_ASSISTANT, ORG_ADMIN, PLATFORM_ADMIN; matriz central
de autorización verificada en cada punto de acceso. Invariantes de aislamiento. Ver
`DATABASE_SCHEMA.md` y `SECURITY_POLICY.md`.

## 12. Documentos y seguridad
Subida con autorización en servidor, allowlist + magic bytes, nombre sanitizado, clave
aleatoria, cuarentena + escaneo antes de liberar; bucket privado cifrado, URLs firmadas
de corta duración. Cubrir CSRF/XSS/inyección/IDOR/SSRF/path traversal/prompt injection.
Logs sin PII; auditoría; HTTPS, cookies seguras, rate limits, backups, retención. LFPDPPP
y ARCO. Sin firma electrónica/representación/cobro/presentación de escritos en MVP. Ver
`SECURITY_POLICY.md` y `PRIVACY_REVIEW.md`.

## 13. Rutas iniciales
Públicas: `/`, `/servicios`, `/servicios/[slug]`, `/como-funciona`,
`/preguntas-frecuentes`, `/evaluacion`, `/evaluacion/resumen`, `/consulta`, `/login`,
`/privacidad`, `/terminos`. Cliente: `/portal` + subrutas. Staff: `/despacho` + subrutas.
Admin: `/admin/proveedores`, `/admin/auditoria-operativa`. Rutas protegidas por servidor,
no solo middleware. Interfaz a 360px/tablet/desktop.

## 14. Plan de implementación (orden obligatorio)
0. Repo + documentación + scaffolding + migraciones + seeds + guía local.
1. Landing + evaluación vertical (chat mock/formulario, persistencia, resumen, motor con
   6 plantillas demo).
2. Autenticación y organizaciones (roles, aislamiento; cuenta/solicitud; dashboards).
3. IA (proveedor configurable, extracción validada, confirmación, streaming/fallback,
   métricas sin PII, seguridad del chat).
4. Gestión (expedientes, tareas, reglas, citas, mensajes, documentos local+S3, auditoría,
   outbox).
5. Hardening (E2E, accesibilidad, seguridad, privacidad, revisión jurídica, go-live).
6. Futuro (no automático): RAG pgvector, OCR, inventario, marketplace verificado, SaaS,
   pagos, integraciones, n8n.

## 15. Criterios de aceptación y pruebas
E2E del recorrido viuda (chat/formulario, corregir dato, resumen, solicitar consulta,
cuenta demo, expediente; staff revisa flags, confirma cita, crea tarea, pide documento;
cliente sube PDF ficticio, staff revisa; sin cobro/contrato). Unitarias: DSL trivalente,
desconocidos, versiones, extracción inválida de IA, estados, fechas no verificadas,
permisos, redacción de PII. Integración/seguridad: cross-tenant/IDOR/roles/notas/IDs/
revisión/duplicados/intake ajeno/prompt injection/herramienta no autorizada/proveedor
caído/sesión expirada. Quality gates: install reproducible, lint, typecheck, tests,
build, E2E; sin secretos ni vulnerabilidades críticas; seed idempotente de demo;
migraciones no destructivas.

## 16. Entregables persistentes
`CLAUDE.md`, `README.md`, `docs/` (este archivo + PRODUCT_REQUIREMENTS, ARCHITECTURE,
DATABASE_SCHEMA con ERD, DESIGN_SYSTEM, LEGAL_WORKFLOWS, AI_ASSISTANT, SECURITY_POLICY,
PRIVACY_REVIEW, MARKETPLACE_ROADMAP, IMPLEMENTATION_STATUS, ADR/, GO_LIVE_CHECKLIST),
`.env.example` con validación central, código, migraciones, seed y pruebas.

## 17. Empieza ahora
Inspeccionar, resumir, documentar, scaffolding y continuar con la primera entrega
funcional (landing + evaluación conversacional + formulario equivalente + solicitud de
consulta), con datos 100% ficticios. No publicar ni enviar datos/comunicaciones reales.

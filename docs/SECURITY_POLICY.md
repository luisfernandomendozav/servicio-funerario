# Política de seguridad

## Estado en el MVP (demo)
- Cabeceras base en `next.config.ts`: `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy`.
- Validación de toda entrada externa con **Zod** (formularios, body de API, salida de
  IA, variables de entorno en `src/lib/env.ts`).
- Cookie de sesión anónima `httpOnly`, `sameSite=lax`, `secure` en producción,
  expiración 6h. Vínculo de intake solo con la propia sesión (cookie), nunca por ID
  del frontend.
- Chat: límites de longitud (2000) y de número de mensajes por sesión; sanitización
  de espacios; render de texto plano (sin HTML arbitrario).
- Logs sin PII: notificaciones registran destinatario enmascarado; errores redactados.

## Autorización (fase 2, obligatoria antes de datos reales)
- **Matriz central** (actor, acción, recurso, scope org/caso) verificada en cada
  Server Action, Route Handler, signed URL y consulta. No confiar en `orgId` del cliente.
- Roles: `CLIENT`, `AUTHORIZED_PARTICIPANT` (acceso granular, no por parentesco),
  `LAWYER` (casos asignados), `LEGAL_ASSISTANT`, `ORG_ADMIN`, `PLATFORM_ADMIN`
  (sin acceso universal a expedientes sensibles salvo mecanismo excepcional registrado).
- Invariantes: usuarios de A nunca ven expedientes de B; archivos de A no reutilizables
  por B; cliente no puede autoasignarse permisos; staff no aprueba fuera de su
  autorización; notas internas nunca se serializan al cliente.

## Documentos (fase 4)
Autorización en servidor, tamaño configurable (p. ej. 15MB demo), allowlist
PDF/JPG/PNG + verificación de magic bytes, nombre sanitizado, clave aleatoria sin PII,
cuarentena + escaneo antimalware antes de liberar. Sin scanner → estado “bloqueado”,
no aprobar falsamente. Bucket privado cifrado, URLs firmadas de corta duración tras
reautorizar, sin enlaces públicos persistentes.

## Amenazas a cubrir
CSRF (cuando aplique), XSS, inyección, IDOR/BOLA, SSRF, path traversal, abuso del
chat y prompt injection. No permitir URLs externas arbitrarias en herramientas de
lectura. Rate limits en auth y chat por sesión/usuario/IP.

## Secretos y registro
Ninguna API key en cliente, git, logs ni docs. `.env.example` sin secretos; claves
solo servidor. Auditoría con actor, acción, recurso, resultado, timestamp, scope
org/caso; sin copiar payload sensible completo. No registrar INE, CURP, NSS, contenido
completo de mensajes/documentos ni tokens.

## Pruebas de seguridad pendientes (fase 5)
Dos organizaciones + dos clientes: intentos de IDOR, descarga de archivo ajeno, cambio
de rol, acceso a notas privadas, manipulación de provider/case ID, salto de revisión
jurídica, duplicado de cita/job, vínculo de intake ajeno → todos deben fallar seguro.

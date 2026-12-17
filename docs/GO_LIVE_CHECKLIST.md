# Checklist de go-live

> **Bloqueo de producción:** la aplicación NO debe operar públicamente mientras esté
> en modo demo o falten los controles abajo. `src/lib/env.ts` ya impide
> `APP_MODE=production` con login demo habilitado o sin `DATABASE_URL`/`AUTH_SECRET`.

## Contenido y legal (despacho)
- [ ] Identidad y contacto reales del despacho en `src/config/brand.ts`.
- [ ] Aviso de privacidad y términos validados (quitar etiqueta “borrador”).
- [ ] 6 plantillas de trámites revisadas jurídicamente → `status: published`,
      `effectiveDate` y `approvedBy` registrados; fuentes `verified: true`.
- [ ] Alcance de honorarios vs. trámites gratuitos, sin tarifas inventadas.

## Seguridad y privacidad
- [ ] Autenticación (Auth.js) con sesiones seguras, expiración, revocación y MFA de staff.
- [ ] Matriz de autorización probada; pruebas de IDOR/BOLA/cross-tenant en verde.
- [ ] Escaneo antimalware de documentos operativo; sin liberar sin escaneo aprobado.
- [ ] Evaluación de riesgos y contratos de tratamiento con proveedores externos.
- [ ] HTTPS, cookies seguras, CSP/headers, rate limits, backups y recuperación.
- [ ] Logs sin PII; auditoría activa; secretos rotables y fuera de git.

## IA
- [ ] Adaptador real tras `AIProvider` con system prompt versionado y salida Zod.
- [ ] Pruebas de prompt injection, herramienta no autorizada, salida inválida,
      proveedor caído, sesión expirada.
- [ ] Ningún dato sensible enviado a IA sin aprobación de privacidad.

## Calidad
- [ ] `pnpm install` reproducible, `lint`, `typecheck`, `test`, `build` en verde.
- [ ] E2E (Playwright) del recorrido completo.
- [ ] Accesibilidad (teclado, lector de pantalla, contraste AA real, estados
      loading/error/empty/offline).
- [ ] Sin vulnerabilidades críticas conocidas sin resolución (`pnpm audit`).
- [ ] Seed idempotente exclusivo de demo deshabilitado/segregado en producción.

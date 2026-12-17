# Roadmap del marketplace

**No** se construye el marketplace completo en el MVP, pero la arquitectura lo separa
desde la primera migración.

## Hoy (arquitectura preparada)
- `organizations` + `provider_profiles` + `case_provider_assignments` separan
  plataforma, organizaciones proveedoras y relaciones de asignación.
- El **despacho propio** es el proveedor inicial vía seed/configuración
  (`organizations.is_platform_owner`), sin hardcodear un ID.
- La cuenta del cliente pertenece al ámbito plataforma; el acceso del proveedor al
  caso requiere asignación explícita y alcance autorizado.
- Un proveedor **no** ve leads/casos de otros proveedores por defecto.

## Invariantes
- No compartir transcripciones, documentos ni información identificable con otros
  despachos sin consentimiento específico y registrado.
- `PLATFORM_ADMIN` gestiona proveedores y metadatos operativos; **no** obtiene acceso
  universal a expedientes sensibles.
- Asignación y transferencia auditadas; en el MVP no hay derivación externa automática.
- Prohibido cualquier ranking basado en información de duelo o sospecha de patrimonio.

## Fase futura
Alta de proveedores, verificación de cédula y despacho, aprobación, perfiles públicos,
disponibilidad, búsqueda por zona/especialidad, selección expresa del cliente,
conflicto de interés, acuerdos, reputación transparente y facturación/comisiones
(solo si se valida legalmente).

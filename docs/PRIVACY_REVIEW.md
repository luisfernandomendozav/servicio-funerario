# Revisión de privacidad

> Marco: Ley Federal de Protección de Datos Personales en Posesión de los Particulares
> (LFPDPPP). Texto a revisar con el despacho:
> https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf
> Este documento es una guía de trabajo, no una evaluación jurídica aprobada.

## Minimización en el MVP
- La sesión anónima de evaluación **no** solicita INE, CURP, NSS, datos bancarios,
  contraseñas ni archivos; solo el árbol controlado de hechos.
- Opciones “No lo sé” y “Prefiero no responder” distinguen desconocido de omitido.
- No se solicitan datos identificables de menores.
- No se persiste el razonamiento interno del modelo; las respuestas estructuradas se
  guardan por separado del texto libre.

## Finalidades y consentimiento
- Finalidad: orientar sobre posibles trámites y permitir su revisión por un abogado.
- Consentimiento versionado (tabla `consents`) antes de persistir expediente completo.
- No compartir transcripciones/documentos con otros despachos sin consentimiento
  específico y registrado.

## Derechos ARCO
Tabla `privacy_requests` para acceso, rectificación, cancelación y oposición.
Procedimiento y medios de contacto se definen en el aviso validado.

## Terceros, familiares y menores
Advertir al usuario de no proporcionar datos de terceros sin su conocimiento. Tratar
datos de familiares con la misma cautela. Manejo específico para menores.

## Pendiente antes de datos reales (bloqueante)
1. Aviso de privacidad y términos **validados** (hoy borradores etiquetados).
2. Identificación del responsable (despacho) con datos verificados.
3. Evaluación de riesgos y **contratos de tratamiento/transferencia** con proveedores
   externos (IA, correo, storage) antes de enviarles cualquier dato real.
4. Proceso de incidentes, retención y backups.
5. Ningún dato sensible a IA real hasta aprobar esta operación.

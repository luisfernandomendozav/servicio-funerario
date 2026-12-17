# Requisitos de producto

## Visión
Legado Contigo acompaña a personas que han perdido a un familiar (viudas, viudos,
parejas, hijos, padres, otros familiares, beneficiarios, albaceas, representantes)
a entender y organizar sus asuntos legales, financieros y patrimoniales posteriores
al fallecimiento. Inicia en Hermosillo, Sonora, con un despacho propio; evoluciona a
un marketplace de proveedores jurídicos verificados.

## Principios
- **Orientación, no representación.** No determina derechos, montos, plazos ni
  beneficiarios; no promete resultados. Un abogado revisa todo.
- **Sin cobros en el MVP.** La contratación se concreta en consulta humana.
- **IA como componente central**, con alternativa de formulario siempre disponible.
- **Minimización de datos** y privacidad por diseño.
- **Sonora + reglas federales** cuando corresponda; no extrapolar a todo México.

## Usuarios y necesidades
- **Cliente/solicitante:** entender qué trámites podrían corresponder, con empatía
  y sin presión; organizar documentos; hablar con un abogado cuando quiera.
- **Despacho (staff):** recibir solicitudes, revisar hechos y banderas, confirmar
  citas, gestionar expedientes y documentos (fases 2–4).
- **Plataforma (admin):** gestionar proveedores y operación técnica (fase futura),
  sin acceso universal a expedientes sensibles.

## Alcance del MVP (implementado)
1. Sitio público profesional y humano (sin estética de tribunal ni iconos funerarios).
2. Evaluación en dos modalidades equivalentes (chat IA + formulario) sobre un único
   modelo de hechos, con confirmación antes de evaluar.
3. Motor determinista de trámites (6 plantillas demo) con resultado trivalente.
4. Resumen de posibles trámites + solicitud de consulta (sin contrato ni cobro).

## Fuera del MVP (fases posteriores)
Autenticación/portales, IA real, documentos/citas/mensajería, marketplace, pagos,
RAG legal, integraciones oficiales. Ver `IMPLEMENTATION_STATUS.md` y `MASTER_PROMPT.md`.

## Criterios de aceptación (resumen)
- Una viuda ficticia inicia la evaluación, alterna chat/formulario, corrige un dato,
  obtiene un resumen con posibles trámites y solicita consulta. No hay cobro ni
  contrato automático. (Flujo verificado manualmente; E2E Playwright = fase 5.)
- Pruebas unitarias del DSL trivalente, versiones, extracción inválida de IA,
  estados permitidos y fechas no verificadas. (28 pruebas en verde.)

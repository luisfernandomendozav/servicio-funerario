# Motor configurable de trámites

Las reglas son **datos**, no código. Nada de `if/else` dispersos ni `eval`.
Implementación: `src/modules/workflows/`.

## DSL (`dsl.ts`)
Operadores permitidos (validados con Zod): `all`, `any`, `equals`, `in`, `exists`,
`unknown`. Evaluación **trivalente**: `true` / `false` / `unknown`.

- `equals` / `in`: `unknown` si el hecho falta o es `no_se`/`prefiero_no_responder`.
- `exists`: `true` con valor afirmativo; `false` con `no`/`ninguna`/`ninguno`;
  `unknown` si falta o es no informativo.
- `unknown`: `true` cuando NO hay dato informativo (sirve para “investigar si se desconoce”).
- `all`: `false` si algún hijo `false`; si no, `unknown` si hay alguno; si no `true`.
- `any`: `true` si algún hijo `true`; si no, `unknown` si hay alguno; si no `false`.

Solo se evalúan hechos **confirmados** (`status: confirmed`). Los hechos propuestos
por el chat no cuentan hasta que el usuario los confirme.

## Resultado orientado a producto (`engine.ts`)
`possible` (podría aplicar) · `needs_information` (falta confirmar) ·
`not_indicated` (no se indica — **no** significa “sin derecho”) · `manual_review`
(requiere abogado). Revisiones transversales fuerzan `manual_review` y banderas:
menores, conflicto familiar, bienes fuera de Sonora, representante.

## Plantillas semilla (`templates.ts`) — BORRADOR/DEMO
Todas con `status: draft`, `isDemoContent: true`, `effectiveDate: null`
(“Fecha por confirmar con tu abogado”) y fuentes `verified: false`.

| Código | Categoría | Institución | Criterio (resumen) |
|---|---|---|---|
| `acta-defuncion` | A | Registro Civil Sonora | falta acta de defunción |
| `seguro-vida` | B | CONDUSEF/aseguradora | seguro = sí o desconocido |
| `sucesion` | C | Notaría/Juzgado | testamento/inmuebles/vehículos presentes o inciertos |
| `pensiones` | D | IMSS/ISSSTE/ISSSTESON | régimen conocido o desconocido |
| `afore` | E | AFORE/CONSAR | AFORE = sí o desconocido |
| `cuentas-bancarias` | F | CONDUSEF/banco | cuentas = sí o desconocido |

Revisión humana específica: `sucesion` y `pensiones` → `manual_review` si hay hijos
menores (y sucesión también con conflicto o bienes fuera de Sonora).

## Fuentes de investigación (NO publicar como asesoría verificada)
Registradas con `verified: false`. Cada fuente en producción debe tener título, URL
oficial, autoridad, jurisdicción, fecha de consulta, vigencia, resumen propio,
versión y aprobación de un abogado.
- Registro de defunción (Gob. Sonora), Congreso de Sonora, CONDUSEF (SIAB-VIDA y
  beneficiarios de depósitos), IMSS Pensiones, CONSAR, ISSSTE/ISSSTESON (verificar).

## Publicación y versionado
Una plantilla solo pasa a `published` con revisión jurídica registrada
(`approvedBy`). Los casos conservan referencia a la versión aplicada; al cambiar
hechos/reglas se reevalúa con revisión, sin mutar silenciosamente expedientes previos.

## Fechas legales
Nunca inventar cuentas regresivas. Hasta validar: “Fecha por confirmar con tu
abogado”. Una fecha válida requiere fuente, evento inicial, método de cálculo,
jurisdicción, verificación y abogado responsable.

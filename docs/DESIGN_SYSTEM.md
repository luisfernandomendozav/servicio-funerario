# Sistema de diseño

Tono: profesional, humano y sobrio. Sin estética de tribunal caricaturesca, sin
iconos funerarios, sin gradientes llamativos ni falsa urgencia. Mobile-first,
accesible por teclado, foco visible, estados vacíos/carga/error claros.

## Paleta (tokens en `src/app/globals.css`)
| Token | Hex | Uso |
|---|---|---|
| `marfil` | `#F8F6F0` | Fondo base |
| `azul` | `#243B53` | Primario, títulos, CTAs |
| `salvia` | `#8FA99B` | Acento (decorativo) |
| `salvia-700` | `#5F7A6D` | Verde oscuro **para texto/acento accesible** |
| `arena` | `#E7DFD2` | Bordes, superficies suaves |
| `tinta` | `#334155` | Texto principal |

> **Contraste:** el verde salvia claro (`#8FA99B`) **no** alcanza AA sobre marfil
> para texto; usar `salvia-700` para texto/iconos sobre fondos claros. Verificar
> cada combinación con una herramienta de contraste antes de producción.

## Tipografía
- **Serif (Lora)** para `h1–h3`: elegante, títulos.
- **Sans (Inter)** para cuerpo e interfaz: legible.
- Cargadas con `next/font` (sin peticiones externas en runtime).

## Componentes (`src/components/ui/`)
`Button` (primary/secondary/accent/ghost/link; tamaños sm/md/lg con altura mínima
táctil ≥44px en lg), `LinkButton`, `Card`, `Badge` (neutral/info/success/warning/
review). Chrome del sitio en `src/components/site/` (header, footer, banner demo).

## Accesibilidad
- `lang="es-MX"`, foco `:focus-visible` de 3px azul en todo interactivo.
- `prefers-reduced-motion` respetado.
- Navegación por teclado; `aria-live` en el chat; etiquetas en todos los campos.
- Objetivos táctiles amplios; errores con `role="alert"`.

## Responsividad
Diseñado para 360px (móvil), tablet y desktop. Navegación móvil con barra de
secciones desplazable.

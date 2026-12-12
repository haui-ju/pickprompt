# Design

## Context

`project/ui` ya tiene variables de diseño (`theme/tokens.css`), tonos y variantes (`components/common/`) y una carpeta por componente. Los estilos se unen en `ui/styles.ts` y se aplican al Shadow DOM con `adoptedStyleSheets`. La referencia visual es `docs/design/mockup.html`.

## Goals / Non-Goals

**Goals:** las 28 piezas del proposal, genéricas, probadas y visibles en una página de muestra.

**Non-Goals:** bloques de pantalla y lógica del Pick. Tampoco un sistema de posicionamiento que esquive los bordes de la ventana.

## Decisions

| Decisión | Motivo | Alternativa descartada |
| --- | --- | --- |
| Componentes propios | El overlay usa Preact y CSS propio con un límite de 15 KB | Radix, Base UI o Headless UI exigen `preact/compat` y añaden peso (no medido) |
| Elementos nativos donde existen: `input`, radios, casillas, `details`, `button` | Teclado y lector de pantalla salen gratis | Recrearlos con `div` y ARIA |
| `Popover` posicionado con CSS respecto a su disparador (arriba o abajo) y cierre con `composedPath` | Funciona dentro del Shadow DOM y no pesa | `@floating-ui/dom`: se reevalúa en el change 6 si hace falta esquivar bordes. API `popover` con anclaje CSS: el anclaje aún no está en todos los navegadores |
| Un solo gancho de cierre compartido por `Popover` y `Modal` | Misma regla de `Esc` y clic fuera; los oyentes existen solo mientras está abierto | Repetirlo en cada uno |
| `Button` con `size="icon"` y `aria-label` obligatorio por tipos | Un solo botón | `IconButton` aparte |
| El botón de enviar pasa a `tone="brand" variant="solid"` | Un solo aspecto para la acción principal, con un degradado que se puede leer | Mantener el degradado claro solo para iconos |
| El alto máximo de `Field` se define solo en el código | Una sola fuente | Leerlo del CSS calculado |
| El CSS de un componente entra en `styles.ts` cuando una pantalla lo usa | No pagar peso por piezas sin usar | Incluirlo todo desde el principio |
| Muestra en `project/ui/gallery/`, con su propio comando de compilación | Permite revisar todo en claro y oscuro sin entrar en el bundle | Storybook: demasiado para esto |

## Risks / Trade-offs

- [Piezas sin uso pueden no encajar al montar las pantallas] → se revisan en la muestra y se ajustan en el change que las use.
- [El CSS que falte en `styles.ts` no se nota hasta ver la pantalla] → la prueba de navegador comprueba el estilo aplicado de lo que usa el panel.
- [El peso crece al usar más piezas] → medir `overlay.js` gzip en este change y en cada uno que añada CSS.
- [El degradado del botón de enviar se ve algo más oscuro que en la maqueta] → se revisa en la muestra.

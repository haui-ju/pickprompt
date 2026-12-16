# pickprompt — diseño

Este documento manda sobre el aspecto del panel. Los valores salen de la maqueta aprobada, [design/mockup.html](design/mockup.html), que queda como referencia visual. En el código viven como variables CSS con prefijo `--pickprompt-` en [tokens.css](../project/ui/src/theme/tokens.css); ningún otro archivo escribe colores a mano, salvo el logo.

## Principios

| Principio | Qué significa |
| --- | --- |
| Neutro primero | Negro y blanco; el color solo marca lo principal y el estado |
| Suave | Esquinas redondeadas, sombras amplias y transiciones cortas |
| Aislado | Todo vive en Shadow DOM: ni hereda ni modifica los estilos de la app |
| Ligero | Sin librerías de estilos ni de iconos; el panel no pasa de 31,2 KB gzip y el cargador de 1,9 KB |

## Color

El tema sigue al sistema. `data-theme="light"` o `"dark"` en el anfitrión lo fuerza (F1.28).

| Variable | Claro | Oscuro | Uso |
| --- | --- | --- | --- |
| `--pickprompt-bg` | `#ffffff` | `#0a0a0a` | Fondo de etiquetas |
| `--pickprompt-surface` | `#ffffff` | `#111111` | Paneles |
| `--pickprompt-raised` | `#f4f4f5` | `#1a1a1a` | Campos, botones activos, código |
| `--pickprompt-border` | `#e4e4e7` | `#2a2a2a` | Bordes y separadores |
| `--pickprompt-text` | `#0a0a0a` | `#ededed` | Texto |
| `--pickprompt-muted` | `#71717a` | `#8f8f8f` | Texto secundario |
| `--pickprompt-accent` | `#7c3aed` | `#a78bfa` | Selección, foco, bordes activos |
| `--pickprompt-accent-soft` | violeta al 10 % | violeta al 12 % | Fondo de lo seleccionado |
| `--pickprompt-glow` | violeta al 28 % | violeta al 35 % | Halo de lo principal |

**Degradado principal** (`--pickprompt-gradient`), igual en los dos temas, a 135°: `#3b82f6` 0 %, `#7c3aed` 36 %, `#d946ef` 68 %, `#fb7185` 100 %.

### Tonos y variantes

Se definen una vez en `components/common/` y se combinan libremente. El **tono** elige el color y la **variante** cómo se pinta.

| Tono | Uso |
| --- | --- |
| `neutral` | Lo que no destaca |
| `brand` | Acción principal; en `solid` usa un degradado más oscuro que se puede leer |
| `info`, `success`, `warning`, `error` | Estados |

| Variante | Fondo | Borde | Texto |
| --- | --- | --- | --- |
| `solid` | Color puro | No | Contrario al fondo |
| `soft` | Color al 10 % | No | Del tono |
| `outline` | Ninguno | Color al 45 % | Del tono |
| `soft-outline` | Color al 10 % | Color al 45 % | Del tono |
| `ghost` | Ninguno | No | Del tono |

En `neutral`, el borde es `--pickprompt-border`. Al pasar el cursor, `soft` sube al 20 %. Para otra opacidad se usa `color-mix` con `--pickprompt-tone`, sin escribir colores nuevos.

**Estados:** correcto `--pickprompt-success` `#22c55e`, aviso `--pickprompt-warning` `#f59e0b`, error `--pickprompt-error` `#ef4444`. El fondo del resaltado usa `--pickprompt-success-soft` y `--pickprompt-error-soft`, al 14 %.

### Contraste

| Combinación | Contraste |
| --- | --- |
| Texto sobre panel | 19,8 claro, 16,1 oscuro |
| Texto secundario sobre panel | 4,8 claro, 5,8 oscuro |
| Acento sobre panel | 5,7 claro, 6,9 oscuro |
| Blanco sobre azul, violeta, fucsia, rosa | 3,7 · 5,7 · 3,5 · 2,7 |

Sobre el degradado van **iconos** centrados, no texto pequeño: en sus extremos el blanco no llega a 4,5.

## Tipografía

| Uso | Valor |
| --- | --- |
| Texto | `13px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif` |
| Código, rutas, selectores | `11px` o `12px`, `ui-monospace, monospace` |
| Título de panel | `15px`, peso 700 |
| Título de sección | `11px`, peso 600, color secundario |

## Espaciado, radios y sombras

| Elemento | Valor |
| --- | --- |
| Escala de espaciado | 4, 6, 8, 12, 14, 16 px |
| Radio de teclas y chips | 6 a 7 px |
| Radio de botones y campos | 8 a 10 px |
| Radio de paneles | 14 a 18 px |
| Botón de icono | 32 × 32 px |
| Sombra de panel, claro | `0 16px 40px rgba(0,0,0,.14), 0 2px 8px rgba(0,0,0,.08)` |
| Sombra de panel, oscuro | `0 16px 40px rgba(0,0,0,.45), 0 2px 8px rgba(0,0,0,.35)` |

## Movimiento

| Caso | Valor |
| --- | --- |
| Entrada de un panel | 220 ms, `cubic-bezier(.2,.9,.3,1.2)`, desde 6 px abajo y escala .97 |
| Cambio de fondo o color | 180 ms |
| Resaltado de elemento | 120 ms `ease-out` |

Con `prefers-reduced-motion` no hay animaciones.

## Iconos y logo

- Iconos en línea, `viewBox 0 0 24 24`, trazo 1,7, extremos redondeados, `currentColor`.
- Los tipos de plantilla usan solo diez: `edit`, `ask`, `style`, `text`, `a11y`, `bug`, `layout`, `data`, `speed`, `insert`.
- El logo es [design/logo.svg](design/logo.svg), un cursor haciendo clic. No se recolorea. A menos de 22 px las marcas del clic casi desaparecen.

## Componentes

Cada componente es una carpeta en `project/ui/src/components/` cuyo `index.tsx` es el componente, con su CSS al lado. Al importarlo registra su CSS (`registerStyles`), de modo que el panel adopta los estilos de los componentes que usa sin ninguna lista aparte. Los componentes propios de la aplicación (Dock, Composer, los diálogos…) siguen la misma regla en `project/ui/src/components-app/`. Lo común está en `components/common/`: tonos y variantes, `surface` (cajas flotantes), `control` (entradas) y el cierre con `Esc` y clic fuera.

Para verlos todos en claro y oscuro: `pnpm --filter @pickprompt/ui gallery` y abrir `project/ui/gallery/index.html`.

| Componente | Para qué | Reglas |
| --- | --- | --- |
| `Button` | Acción | Con `size="icon"` exige `aria-label`; `active` lo convierte en interruptor |
| `SegmentedControl` | Una opción entre varias | Radios nativos: se cambia con las flechas |
| `Field` | Varias líneas | Máximo 128 px y luego scroll; `Enter` envía, `Shift + Enter` salta de línea |
| `TextInput` | Una línea | Necesita nombre |
| `Checkbox` | Marcar | Casilla nativa |
| `MultiSelect` | Varias opciones | No se cierra al marcar |
| `Card` | Caja con borde | Cabecera opcional |
| `Modal` | Diálogo | Retiene el foco y lo devuelve al cerrar |
| `Popover` | Caja junto a su botón | Arriba o abajo; no esquiva los bordes de la ventana |
| `Collapsible` | Plegable | `details` nativo |
| `Notice` | Aviso dentro de un panel | Icono según el tono |
| `Toast` | Aviso flotante | Acciones y cierre opcionales |
| `Tooltip` | Texto de ayuda | Al pasar el cursor y al enfocar |
| `Spinner` | Espera | Con nombre accesible |
| `Highlight` | Capa sobre un elemento | `hover`, `loading`, `done`, `error`, `insert`; no intercepta el ratón |
| `Chip` | Etiqueta o filtro | No es un botón; para pulsarlo se envuelve |
| `Badge` | Dato sobre otra cosa | Diminuto |
| `StatusDot` | Estado | Con nombre accesible |
| `Pin` | Número sobre un elemento | Lleno o vacío |
| `Kbd` | Tecla | — |
| `ListItem` | Fila | Es un botón solo si tiene acción |
| `CodeBlock` | Código | Copia y lo confirma |
| `Table` | Tabla | Última columna a la derecha |
| `EmptyState` | Sin resultados | — |
| `Divider` | Separador | Horizontal o vertical |
| `Icon` | Icono en línea | Nombres en `icons/iconPaths.ts` |
| `Logo` | El logo | No se recolorea |

Para que un popup se arrastre se usa `DraggablePopup` (`components/`): caja flotante con su asa, que recibe el contenido y dónde anclarse. Por dentro usa `useDrag` (`lib/drag`), que dada la referencia de la caja devuelve su posición y lo que se le pone al asa. La barra y el botón minimizado usan `startDrag`, porque recuerdan su sitio y el cargador no tiene Preact.

## Estados del panel

Sin agente (ámbar), servidor apagado (rojo), enviado, trabajando (con actividad y segundos), hecho (verde), respuesta, error (rojo). Los de aprobación pendiente, interrumpido y en cola están dibujados en la maqueta y llegan con sus características.

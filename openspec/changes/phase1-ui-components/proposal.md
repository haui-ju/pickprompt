# Proposal

## Why

Los changes que quedan de la fase 1 (barra, pines, historial, diálogos, respuestas) se montan sobre piezas que hoy no existen: el overlay solo tiene botón, botón de icono, campo, panel, aviso, icono y logo, y algunos con fallos. Construir primero las piezas genéricas evita escribirlas a ciegas y repetidas dentro de cada pantalla. Implementa F1.27 (fase 1, change 2c), que se amplía a esta lista.

## What Changes

- 28 componentes en `project/ui/src/components/`, cada uno en su carpeta con código, CSS e `index.ts`:
  - Acciones y formulario: `Button`, `SegmentedControl`, `Field`, `TextInput`, `Checkbox`, `MultiSelect`.
  - Contenedores: `Panel`, `Card`, `Modal`, `Popover`, `Collapsible`.
  - Avisos y carga: `Notice`, `Toast`, `Tooltip`, `Spinner`, `Highlight`.
  - Etiquetas y contenido: `Chip`, `Badge`, `StatusDot`, `Pin`, `Kbd`, `ListItem`, `CodeBlock`, `Table`, `EmptyState`.
  - Base: `Divider`, `Icon`, `Logo`.
- Los componentes con color usan los tonos y variantes comunes (`VARIANTS`).
- **BREAKING** (interno): desaparece `IconButton`; es `Button` con `size="icon"` envuelto en `Tooltip`.
- `Button` acepta los atributos de un botón y, si es solo de icono, exige nombre accesible.
- `Field` deja de tener el alto máximo escrito dos veces.
- El panel actual usa `Button`, `Tooltip` y `Highlight`, sin cambiar lo que hace.
- Página de muestra local con todos los componentes en los dos temas.

Fuera de alcance: los bloques (barra, botón de reposo, caja para escribir, bandeja del multi-pick, popup de respuesta, historial, atajos, rejilla de tipos, bloques de endpoint, archivos y preguntas); el resaltado al pasar el cursor y el de carga mientras Claude trabaja (change 6 los conecta, aquí solo existe la pieza visual); el botón de tema (change 4).

## Capabilities

### New Capabilities
- `ui-components`: comportamiento y accesibilidad de las piezas reutilizables del overlay.

### Modified Capabilities

## Impact

- `project/ui`, `docs/DESIGN.md`, `docs/FEATURES.md` (F1.27) y `docs/ROADMAP.md`.
- Sin dependencias nuevas.
- El overlay pesa 11,9 KB gzip; el límite sigue en 15 KB.

# Proposal

## Why

Los atajos solo se cambian a mano en `shortcuts.yaml` (F1.10) y el overlay siempre luce igual. Implementa F4.7, F4.8 y F4.9.

## What Changes

- **Atajos (F4.7):** botón «Atajos» en el dock abre un diálogo con una fila por acción; pulsar el atajo de una fila y la nueva combinación lo cambia, se guarda en `.pickprompt/shortcuts.yaml` y aplica al instante. «Restablecer» vuelve a los valores por defecto. Enter y Esc son fijos y se muestran sin edición.
- Acciones con atajo: Pick (`Alt+P`), Apartar capa (`Tab`), y las nuevas Área (`Alt+S`), Pausar animaciones (`Alt+A`) y Copiar como markdown (`Alt+M`).
- **Look de Rupert (F4.8):** `look: rupert` en `.pickprompt/config.yaml` aplica el preset de colores de la maqueta.
- **Temas por variables (F4.9):** `.pickprompt/theme.css` (opcional) se aplica al panel; cualquier proyecto redefine `--pickprompt-*` ahí o desde el CSS de su página sobre `[data-pickprompt]`.

## Capabilities

### New Capabilities
- `shortcuts-editor`
- `overlay-look`

## Impact

- `common` (claves de atajos), `server` (módulo `shortcuts` con controlador y servicio, `look`, `theme.css`, handshake), `ui` (diálogo, dock, atajos en el panel, hoja de tema), skill, pruebas, `docs/`.

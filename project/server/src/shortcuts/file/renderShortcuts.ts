import type { Shortcuts } from '../schema/shortcutsSchema';

export const renderShortcuts = (
  shortcuts: Shortcuts,
) => `# Atajos de pickprompt. Se comparte por git. Enter envía y Esc cierra: son fijos.
pick: ${shortcuts.pick} # enciende y apaga Pick
through: ${shortcuts.through} # con Pick activo, aparta lo que cubre; hasta dos niveles
area: ${shortcuts.area} # enciende y apaga el modo área
pause: ${shortcuts.pause} # pausa o reanuda las animaciones
markdown: ${shortcuts.markdown} # con el compositor abierto, copia el pedido como markdown
`;

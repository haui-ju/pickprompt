# Design

## Decisiones

- **Todo en `toActivity`.** Es el único sitio que convierte un hook en texto; no se toca el servidor ni el panel, que ya muestran cualquier `text`.
- **Comando sin descripción.** Se usa la primera línea del comando, sin espacios repetidos y recortada a 80 caracteres con `…`. Se descartan los que contienen `pickprompt` (son las respuestas de Claude). Se evaluó mostrar un texto genérico ("Ejecutando un comando"): se descartó porque no dice nada útil.
- **Subagente.** Se añade `Agent` (y `Task`, su nombre anterior) al matcher del `PreToolUse`. El texto es `Subagente (haiku): <description>`, o `Subagente: <description>` sin `model`. Los hooks de la skill no se disparan dentro del subagente (comprobado en `hooks.log`), así que este único aviso cubre todo el tiempo que trabaja.
- Ya no hay `$` ni comentarios: se mantiene el límite de 500 caracteres de `activitySchema`.

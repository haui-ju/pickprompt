# Design

- **Encabezado.** `styles: true` usa `DEFAULT_STYLE_PROPERTIES` (color, fondo, tipografía, caja y `display`); `styles: color, padding` o una lista YAML usa esas. Solo se aceptan nombres de propiedad (`[a-z-]+`), máximo 30, para que un encabezado no pueda forzar lecturas raras.
- **Quién lee.** El navegador, no el servidor: el panel recibe la lista en el resumen de plantillas (`TemplateSummary.styles`) y llama a `getComputedStyle` solo al enviar, nunca en reposo.
- **Evento.** `element.styles` es un `Record<string, string>` con valores de hasta 200 caracteres; se omiten los vacíos. Viaja igual en un pick suelto y en cada pick de un envío múltiple. El historial no lo guarda (no es parte de la entrada).
- **Peso.** Una función de pocas líneas en el panel, sin dependencias; se mide contra el tope.

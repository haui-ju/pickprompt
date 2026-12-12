## 1. Prueba construida (F2.29)

- [x] 1.1 Comando `activity`, reenvío del servidor y vista en el panel. Verificación: pruebas en verde.
- [x] 1.2 Hooks en la skill e instrucción para responder preguntas en el chat. Verificación: el frontmatter es válido.
- [x] 1.3 Instalar en la app de prueba con enlace local. Verificación: el ciclo completo funciona con un hook simulado.

## 2. Prueba real

- [x] 2.1 En una sesión interactiva, preguntar desde el panel. Verificación: se anota si aparecen la actividad y el texto por tandas.
- [x] 2.3 Registro de ejecuciones de los hooks en `.pickprompt/hooks.log`. Verificación: pruebas en verde.
- [x] 2.4 Quitar el texto en vivo y enviar la respuesta completa con `reply --stdin`. Verificación: pruebas en verde y, en la app de prueba, una pregunta muestra la explicación completa sin pedir permiso.
